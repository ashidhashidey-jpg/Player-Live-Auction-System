const nodemailer = require('nodemailer');
const logger = require('../config/logger');

/**
 * Sends a transactional email (approval, rejection, auction results, etc.)
 * Fails silently (logs only) so email issues never break the core auction flow.
 */
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text: text || undefined,
      html: html || undefined,
    });

    logger.info(`Email sent to ${to}: ${subject}`);
  }catch (error) {
  console.error("EMAIL ERROR:");
  console.error(error);

  throw error;
}
};

module.exports = sendEmail;
