const nodemailer = require('nodemailer');
const logger = require('../config/logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  connectionTimeout: 5000, // 5 seconds connection timeout
  greetingTimeout: 5000,   // 5 seconds greeting timeout
  socketTimeout: 5000,     // 5 seconds socket inactivity timeout
});

/**
 * Sends a transactional email (approval, rejection, auction results, etc.)
 */
const sendEmail = async ({ to, subject, html, text }) => {
  const fromAddress = process.env.EMAIL_FROM || `"Auction11" <${process.env.SMTP_USER}>`;

  // 1. Try primary transporter
  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text: text || undefined,
      html: html || undefined,
    });
    logger.info(`Email sent to ${to}: ${subject}`);
    return info;
  } catch (primaryError) {
    logger.warn(`Primary SMTP transport failed: ${primaryError.message}. Attempting fallback to port 465 (SSL/TLS)...`);
  }

  // 2. Fallback to Port 465 SSL/TLS if the primary transporter fails
  try {
    const fallbackTransporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
    });

    const info = await fallbackTransporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text: text || undefined,
      html: html || undefined,
    });
    logger.info(`Email sent to ${to} via fallback port 465: ${subject}`);
    return info;
  } catch (fallbackError) {
    logger.error(`Failed to send email to ${to} (all transports exhausted): ${fallbackError.message}`);
    throw fallbackError;
  }
};

const verifySmtpConnection = async () => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      logger.warn('SMTP credentials missing. Skipping SMTP validation.');
      return false;
    }
    await transporter.verify();
    logger.info('SMTP server connection verified successfully.');
    return true;
  } catch (error) {
    logger.error(`SMTP Connection verification failed: ${error.message}`);
    if (error.code === 'EAUTH') {
      logger.error('SMTP Authentication failure. Please make sure process.env.SMTP_PASS is a valid 16-character Gmail App Password (not your standard password) and process.env.SMTP_USER matches your Gmail address.');
    }
    return false;
  }
};

module.exports = sendEmail;
module.exports.verifySmtpConnection = verifySmtpConnection;
