const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const User = require('../models/User');
const Player = require('../models/Player');
const Session = require('../models/Session');
const AuditLog = require('../models/AuditLog');
const sendEmail = require('../utils/sendEmail');
const logAction = require('../utils/audit');
const logger = require('../config/logger');
const { notifyUser } = require('../services/notificationService');
const { generateOtp, generateResetToken, hashToken } = require('../utils/otp');
const { parseDeviceLabel } = require('../utils/deviceParser');
const { otpEmailTemplate, passwordResetEmailTemplate, welcomeEmailTemplate } = require('../utils/emailTemplates');
const { issueCsrfToken, csrfCookieOptions } = require('../middleware/csrf');
const {
  generateAccessToken,
  signRefreshToken,
  createSession,
  sendTokenResponse,
  refreshCookieOptions,
} = require('../utils/generateToken');

const OTP_EXPIRE_MINUTES = parseInt(process.env.OTP_EXPIRE_MINUTES, 10) || 10;
const OTP_RESEND_COOLDOWN_SECONDS = parseInt(process.env.OTP_RESEND_COOLDOWN_SECONDS, 10) || 60;
const RESET_TOKEN_EXPIRE_MINUTES = parseInt(process.env.RESET_TOKEN_EXPIRE_MINUTES, 10) || 15;

const issueAndSendOtp = async (user) => {
  const otp = generateOtp();
  user.otpCode = hashToken(otp);
  user.otpExpires = Date.now() + OTP_EXPIRE_MINUTES * 60 * 1000;
  user.otpLastSentAt = new Date();
  await user.save({ validateBeforeSave: false });

  const { subject, html, text } = otpEmailTemplate({
    name: user.name,
    otp,
    expiresInMinutes: OTP_EXPIRE_MINUTES,
  });
  if (process.env.NODE_ENV !== 'production') {
    logger.info(`[DEV ONLY] OTP for ${user.email} is: ${otp}`);
  }

  sendEmail({ to: user.email, subject, html, text }).catch((err) => {
    logger.error(`Failed to send verification OTP email to ${user.email}: ${err.message}`);
  });
};

/**
 * @desc    Register a new Player account (public self-registration)
 * @route   POST /api/v1/auth/register
 * @access  Public
 */
const registerPlayer = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const user = await User.create({ name, email, password, phone, role: 'player', isVerified: false });
  let playerCreated = false;

  try {
    // Create an empty shell Player profile the user will complete later
    await Player.create({ user: user._id, role: 'Unspecified', basePrice: 0 });
    playerCreated = true;

    await issueAndSendOtp(user);
  } catch (error) {
    // Clean up created documents on failure to prevent inconsistent database state
    if (playerCreated) {
      await Player.deleteOne({ user: user._id });
    }
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  res.status(201).json(
    new ApiResponse(
      201,
      { email: user.email },
      `Registration successful. A verification code has been sent to ${user.email}.`
    )
  );
});

/**
 * @desc    Verify a newly registered account's email using the OTP sent.
 *          On success: marks the account verified, sends a Welcome email,
 *          and immediately logs the user in (creates their first session).
 * @route   POST /api/v1/auth/verify-email
 * @access  Public
 */
const verifyEmail = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email }).select('+otpCode +otpExpires');
  if (!user) throw new ApiError(404, 'No account found with this email.');
  if (user.isVerified) throw new ApiError(400, 'This account is already verified.');

  if (!user.otpCode || !user.otpExpires || user.otpExpires < Date.now()) {
    throw new ApiError(400, 'OTP has expired. Please request a new one.');
  }

  if (hashToken(otp) !== user.otpCode) {
    throw new ApiError(400, 'Invalid OTP. Please try again.');
  }

  user.isVerified = true;
  user.otpCode = undefined;
  user.otpExpires = undefined;
  await user.save({ validateBeforeSave: false });

  const { subject, html, text } = welcomeEmailTemplate({ name: user.name });
  sendEmail({ to: user.email, subject, html, text }).catch((err) => {
    logger.error(`Failed to send welcome email to verified user ${user.email}: ${err.message}`);
  });

  await sendTokenResponse(user, 200, res, 'Email verified successfully. You are now logged in.', req);
});

/**
 * @desc    Resend the email-verification OTP (rate-limited by cooldown)
 * @route   POST /api/v1/auth/resend-otp
 * @access  Public
 */
const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email }).select('+otpLastSentAt');
  if (!user) throw new ApiError(404, 'No account found with this email.');
  if (user.isVerified) throw new ApiError(400, 'This account is already verified.');

  if (user.otpLastSentAt) {
    const secondsSinceLastSend = (Date.now() - user.otpLastSentAt.getTime()) / 1000;
    if (secondsSinceLastSend < OTP_RESEND_COOLDOWN_SECONDS) {
      const wait = Math.ceil(OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSend);
      throw new ApiError(429, `Please wait ${wait} seconds before requesting another code.`);
    }
  }

  await issueAndSendOtp(user);

  res.status(200).json(new ApiResponse(200, null, `A new verification code has been sent to ${user.email}.`));
});

/**
 * @desc    Login for all roles (admin, manager, player). Creates a new
 *          Session (one per device) rather than a single shared token.
 * @route   POST /api/v1/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid email or password.');

  if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated.');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password.');

  if (!user.isVerified) {
    throw new ApiError(403, 'Please verify your email before logging in.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await logAction({
    actor: user._id,
    action: 'LOGIN',
    entityType: 'User',
    entityId: user._id,
    details: { email: user.email, rememberMe: Boolean(rememberMe), device: parseDeviceLabel(req.get('user-agent')) },
    ipAddress: req.ip,
  });

  await sendTokenResponse(user, 200, res, 'Login successful.', req, Boolean(rememberMe));
});

/**
 * @desc    Issue a new access + refresh token pair using the httpOnly
 *          refresh token cookie. Implements per-session rotation: the
 *          presented token is invalidated and a brand-new one issued for
 *          the SAME session record (device identity is preserved across
 *          rotations). If a token is presented that doesn't match what's
 *          on record for that session (an already-rotated/old token being
 *          replayed), only that one session is revoked — other devices
 *          stay logged in.
 * @route   POST /api/v1/auth/refresh
 * @access  Public (requires valid refresh token cookie + CSRF header)
 */
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'No refresh token provided.');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    res.clearCookie('refreshToken', refreshCookieOptions());
    throw new ApiError(401, 'Invalid or expired refresh token. Please log in again.');
  }

  const session = await Session.findById(decoded.sid).select('+refreshTokenHash');
  const presentedHash = hashToken(token);

  if (!session || presentedHash !== session.refreshTokenHash) {
    // Reuse of an old/rotated token, or the session was already revoked:
    // remove the session record entirely as a stolen-token countermeasure.
    if (session) await session.deleteOne();
    res.clearCookie('refreshToken', refreshCookieOptions());
    throw new ApiError(401, 'Refresh token reuse detected. Please log in again for your security.');
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    await session.deleteOne();
    res.clearCookie('refreshToken', refreshCookieOptions());
    throw new ApiError(401, 'User no longer exists or is deactivated.');
  }

  // Rotation: issue a brand-new refresh token for the SAME session id
  const newAccessToken = generateAccessToken(user._id, user.role);
  const newRefreshToken = signRefreshToken(user._id, session._id, session.rememberMe);

  session.refreshTokenHash = hashToken(newRefreshToken);
  session.lastUsedAt = new Date();
  session.expiresAt = new Date(Date.now() + (session.rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000);
  await session.save();

  res.cookie('refreshToken', newRefreshToken, refreshCookieOptions(session.rememberMe));
  issueCsrfToken(res);

  res.status(200).json(new ApiResponse(200, { accessToken: newAccessToken }, 'Access token refreshed.'));
});

/**
 * @desc    Logout from the CURRENT device only — deletes just this session
 * @route   POST /api/v1/auth/logout
 * @access  Private (requires valid refresh token cookie + CSRF header)
 */
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      await Session.deleteOne({ _id: decoded.sid, user: decoded.id });
    } catch (err) {
      // Token was already invalid/expired — nothing to clean up server-side
    }
  }

  await logAction({
    actor: req.user._id,
    action: 'LOGOUT',
    entityType: 'User',
    entityId: req.user._id,
    ipAddress: req.ip,
  });

  res.clearCookie('refreshToken', refreshCookieOptions());
  res.clearCookie('csrfToken', csrfCookieOptions());
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

/**
 * @desc    Logout from ALL devices — deletes every session for this user
 * @route   POST /api/v1/auth/logout-all
 * @access  Private (requires valid refresh token cookie + CSRF header)
 */
const logoutAllDevices = asyncHandler(async (req, res) => {
  const { deletedCount } = await Session.deleteMany({ user: req.user._id });

  await logAction({
    actor: req.user._id,
    action: 'LOGOUT_ALL_DEVICES',
    entityType: 'User',
    entityId: req.user._id,
    details: { sessionsRevoked: deletedCount },
    ipAddress: req.ip,
  });

  res.clearCookie('refreshToken', refreshCookieOptions());
  res.clearCookie('csrfToken', csrfCookieOptions());
  res.status(200).json(new ApiResponse(200, { sessionsRevoked: deletedCount }, 'Logged out from all devices.'));
});

/**
 * @desc    List the current user's active sessions/devices
 * @route   GET /api/v1/auth/sessions
 * @access  Private
 */
const getSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find({ user: req.user._id }).sort({ lastUsedAt: -1 });

  let currentSessionId = null;
  const token = req.cookies?.refreshToken;
  if (token) {
    try {
      currentSessionId = String(jwt.verify(token, process.env.JWT_REFRESH_SECRET).sid);
    } catch (err) {
      // Ignore — just won't be able to flag the current session
    }
  }

  const payload = sessions.map((s) => ({
    id: s._id,
    deviceLabel: s.deviceLabel,
    ipAddress: s.ipAddress,
    rememberMe: s.rememberMe,
    lastUsedAt: s.lastUsedAt,
    createdAt: s.createdAt,
    isCurrent: currentSessionId === String(s._id),
  }));

  res.status(200).json(new ApiResponse(200, payload, 'Active sessions fetched.'));
});

/**
 * @desc    Revoke a single session (log out one specific device remotely)
 * @route   DELETE /api/v1/auth/sessions/:id
 * @access  Private
 */
const revokeSession = asyncHandler(async (req, res) => {
  const session = await Session.findOne({ _id: req.params.id, user: req.user._id });
  if (!session) throw new ApiError(404, 'Session not found.');

  await session.deleteOne();

  await logAction({
    actor: req.user._id,
    action: 'REVOKE_SESSION',
    entityType: 'Session',
    entityId: session._id,
    details: { deviceLabel: session.deviceLabel },
    ipAddress: req.ip,
  });

  res.status(200).json(new ApiResponse(200, null, 'Session revoked.'));
});

/**
 * @desc    Get the currently authenticated user's profile
 * @route   GET /api/v1/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user.toSafeObject(), 'Current user fetched.'));
});

/**
 * @desc    Change the logged-in user's password. Revokes every session
 *          (all devices) since the old password could have been compromised.
 * @route   PUT /api/v1/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(400, 'Current password is incorrect.');

  user.password = newPassword;
  await user.save();

  await Session.deleteMany({ user: user._id });

  res.clearCookie('refreshToken', refreshCookieOptions());
  res.clearCookie('csrfToken', csrfCookieOptions());
  res.status(200).json(new ApiResponse(200, null, 'Password changed successfully. Please log in again.'));
});

/**
 * @desc    Request a password reset email (Gmail SMTP via Nodemailer)
 * @route   POST /api/v1/auth/forgot-password
 * @access  Public
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });

  // Always return a generic success message so this endpoint can't be used
  // to enumerate which emails have accounts.
  const genericMessage = 'If an account with that email exists, a password reset link has been sent.';
  if (!user) {
    return res.status(200).json(new ApiResponse(200, null, genericMessage));
  }

  const { rawToken, hashedToken } = generateResetToken();
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = Date.now() + RESET_TOKEN_EXPIRE_MINUTES * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${rawToken}`;
  const { subject, html, text } = passwordResetEmailTemplate({
    name: user.name,
    resetUrl,
    expiresInMinutes: RESET_TOKEN_EXPIRE_MINUTES,
  });

  try {
    await sendEmail({ to: user.email, subject, html, text });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError(500, 'Failed to send the password reset email. Please try again later.');
  }

  res.status(200).json(new ApiResponse(200, null, genericMessage));
});

/**
 * @desc    Reset password using the token emailed by /forgot-password.
 *          Revokes every session (all devices) as a security measure.
 * @route   POST /api/v1/auth/reset-password/:token
 * @access  Public
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = hashToken(token);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) throw new ApiError(400, 'Invalid or expired password reset token.');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  await Session.deleteMany({ user: user._id });

  res.clearCookie('refreshToken', refreshCookieOptions());
  res.clearCookie('csrfToken', csrfCookieOptions());
  res.status(200).json(new ApiResponse(200, null, 'Password reset successfully. Please log in with your new password.'));
});

/**
 * @desc    Administrator creates a new Auction Manager account
 * @route   POST /api/v1/auth/managers
 * @access  Private (Admin only)
 */
const createManager = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const manager = await User.create({
    name,
    email,
    password,
    phone,
    role: 'manager',
    isVerified: true, // admin-created accounts are trusted and pre-verified
    createdBy: req.user._id,
  });

  const { subject, html, text } = welcomeEmailTemplate({ name: manager.name });
  sendEmail({ to: manager.email, subject, html, text }).catch((err) => {
    logger.error(`Failed to send welcome email to manager ${manager.email}: ${err.message}`);
  });

  await AuditLog.create({
    actor: req.user._id,
    action: 'CREATE_MANAGER',
    entityType: 'User',
    entityId: manager._id,
    details: { email: manager.email },
    ipAddress: req.ip,
  });

  const admins = await User.find({ role: 'admin' });
  await Promise.all(
    admins.map((admin) =>
      notifyUser({
        recipientId: admin._id,
        title: 'New Auction Manager Added',
        message: `${manager.name} (${manager.email}) was added as an Auction Manager.`,
        type: 'ManagerCreated',
        relatedEntity: manager._id,
      })
    )
  );

  const io = req.app.get('io');
  if (io) io.emit('newManagerAdded', { id: manager._id, name: manager.name, email: manager.email });

  res.status(201).json(new ApiResponse(201, manager.toSafeObject(), 'Auction Manager created successfully.'));
});

module.exports = {
  registerPlayer,
  verifyEmail,
  resendOtp,
  login,
  refreshToken,
  logout,
  logoutAllDevices,
  getSessions,
  revokeSession,
  getMe,
  changePassword,
  forgotPassword,
  resetPassword,
  createManager,
};
