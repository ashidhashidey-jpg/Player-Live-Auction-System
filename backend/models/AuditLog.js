const mongoose = require('mongoose');

/**
 * Records sensitive/administrative actions (manager creation/deletion,
 * auction start/end, player approval, budget changes, etc.) for
 * accountability and dispute resolution.
 */
const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true, // e.g. 'CREATE_MANAGER', 'START_AUCTION', 'APPROVE_REGISTRATION'
    },
    entityType: {
      type: String, // e.g. 'User', 'Auction', 'Registration'
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
    },
  },
  { timestamps: true }
);

auditLogSchema.index({ actor: 1, createdAt: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
