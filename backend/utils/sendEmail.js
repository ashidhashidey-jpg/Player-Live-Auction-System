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
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `"Auction11" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text: text || undefined,
      html: html || undefined,
    });

    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error.message}`);
    throw error;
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
