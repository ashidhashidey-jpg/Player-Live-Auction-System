console.log("AUTH ROUTES LOADED");
const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/authController');

const protect = require('../middleware/auth');
const authorize = require('../middleware/role');
const validate = require('../middleware/validate');
const { verifyCsrfToken } = require('../middleware/csrf');
const {
  registerPlayerRules,
  loginRules,
  createManagerRules,
  changePasswordRules,
  verifyEmailRules,
  resendOtpRules,
  forgotPasswordRules,
  resetPasswordRules,
} = require('../validations/authValidation');

// Public routes
router.post('/register', registerPlayerRules, validate, registerPlayer);
router.post('/verify-email', verifyEmailRules, validate, verifyEmail);
router.post('/resend-otp', resendOtpRules, validate, resendOtp);
router.post('/login', loginRules, validate, login);

// Cookie-authenticated routes — require the CSRF double-submit header,
// since these are the only routes not protected by an explicit Bearer token.
router.post('/refresh', verifyCsrfToken, refreshToken);
router.post('/logout', protect, verifyCsrfToken, logout);
router.post('/logout-all', protect, verifyCsrfToken, logoutAllDevices);

router.post('/forgot-password', forgotPasswordRules, validate, forgotPassword);
router.post('/reset-password/:token', resetPasswordRules, validate, resetPassword);

// Private routes (any authenticated user)
router.get('/me', protect, getMe);
router.get('/sessions', protect, getSessions);
router.delete('/sessions/:id', protect, revokeSession);
router.put('/change-password', protect, changePasswordRules, validate, changePassword);

// Admin-only: create Auction Manager accounts
router.post('/managers', protect, authorize('admin'), createManagerRules, validate, createManager);

module.exports = router;
