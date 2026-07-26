const mongoose = require('mongoose');

/**
 * One document per active login session (i.e. per device/browser). The
 * refresh token issued for a session is never stored raw — only its hash —
 * and is rotated (replaced) on every /auth/refresh call for that session.
 * This is what powers multi-device login, the "active sessions" page, and
 * "logout from all devices".
 */
const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
    },
    userAgent: {
      type: String,
      default: 'Unknown device',
    },
    deviceLabel: {
      type: String,
      default: 'Unknown device',
    },
    ipAddress: {
      type: String,
      default: null,
    },
    rememberMe: {
      type: Boolean,
      default: false,
    },
    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

// Mongo TTL index — expired sessions are automatically reaped, no cron needed
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Session', sessionSchema);
