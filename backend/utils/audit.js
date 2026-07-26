const AuditLog = require('../models/AuditLog');
const logger = require('../config/logger');

/**
 * Records an accountability entry (login, logout, create/update/delete,
 * auction lifecycle actions, etc.). Failures are logged but never thrown —
 * audit logging must never break the primary request flow.
 */
const logAction = async ({ actor, action, entityType, entityId, details = {}, ipAddress }) => {
  try {
    await AuditLog.create({ actor, action, entityType, entityId, details, ipAddress });
  } catch (err) {
    logger.error(`Audit log failed for action ${action}: ${err.message}`);
  }
};

module.exports = logAction;
