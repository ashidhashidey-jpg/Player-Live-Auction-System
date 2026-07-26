const crypto = require('crypto');

/**
 * Generates a secure random 6-digit numeric OTP.
 */
const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

/**
 * Generates a secure random token (used for password reset links) plus
 * its SHA-256 hash. Only the hash is ever persisted to the database;
 * the raw token is what gets emailed/returned to the user.
 */
const generateResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  return { rawToken, hashedToken };
};

/**
 * SHA-256 hash helper, reused for hashing refresh tokens before storing
 * them so that a leaked database never exposes usable tokens directly.
 */
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = { generateOtp, generateResetToken, hashToken };
