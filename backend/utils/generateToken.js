const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Session = require('../models/Session');
const { hashToken } = require('./otp');
const { parseDeviceLabel } = require('./deviceParser');
const { issueCsrfToken } = require('../middleware/csrf');

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Generates a short-lived JWT access token containing the user id and role.
 */
const generateAccessToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
};

/**
 * Refresh tokens carry a `sid` (session id) rather than being validated
 * purely by signature — the session document is the actual source of
 * truth, which is what makes multi-device sessions, rotation, and
 * per-device revocation possible.
 */
const signRefreshToken = (userId, sessionId, rememberMe) => {
  return jwt.sign({ id: userId, sid: String(sessionId) }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: rememberMe ? '30d' : process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
};

const refreshCookieOptions = (rememberMe = false) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: rememberMe ? THIRTY_DAYS_MS : SEVEN_DAYS_MS,
  path: '/api/v1/auth',
});

/**
 * Creates a brand-new Session document (one per device/browser) and signs
 * a refresh token bound to it. Only the token's hash is ever persisted.
 */
const createSession = async (user, req, rememberMe) => {
  const sessionId = new mongoose.Types.ObjectId();
  const refreshToken = signRefreshToken(user._id, sessionId, rememberMe);
  const userAgent = req.get('user-agent') || '';
  const ttl = rememberMe ? THIRTY_DAYS_MS : SEVEN_DAYS_MS;

  await Session.create({
    _id: sessionId,
    user: user._id,
    refreshTokenHash: hashToken(refreshToken),
    userAgent,
    deviceLabel: parseDeviceLabel(userAgent),
    ipAddress: req.ip,
    rememberMe: Boolean(rememberMe),
    lastUsedAt: new Date(),
    expiresAt: new Date(Date.now() + ttl),
  });

  return refreshToken;
};

/**
 * Issues a fresh access token + a brand-new session (refresh token +
 * httpOnly cookie + CSRF cookie) and writes the JSON response. Used by
 * login and post-OTP-verification "auto login".
 */
const sendTokenResponse = async (user, statusCode, res, message = 'Success', req, rememberMe = false) => {
  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = await createSession(user, req, rememberMe);

  res.cookie('refreshToken', refreshToken, refreshCookieOptions(rememberMe));
  issueCsrfToken(res);

  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    isVerified: user.isVerified,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };

  res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data: {
      user: safeUser,
      accessToken,
    },
  });
};

module.exports = {
  generateAccessToken,
  signRefreshToken,
  createSession,
  sendTokenResponse,
  refreshCookieOptions,
};
