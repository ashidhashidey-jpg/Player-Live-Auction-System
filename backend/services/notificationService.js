const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');
const logger = require('../config/logger');

/**
 * Creates an in-app notification and, optionally, sends a corresponding
 * email. Used across registration approval/rejection, auction start/end,
 * player sold events, and manager account creation.
 */
const notifyUser = async ({ recipientId, title, message, type = 'General', relatedEntity = null, email = null }) => {
  try {
    await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      relatedEntity,
    });

    if (email) {
      sendEmail({
        to: email,
        subject: title,
        text: message,
        html: `<p>${message}</p>`,
      }).catch((err) => {
        logger.error(`Failed to send email notification to ${email}: ${err.message}`);
      });
    }
  } catch (error) {
    logger.error(`Failed to create notification for user ${recipientId}: ${error.message}`);
  }
};

module.exports = { notifyUser };
