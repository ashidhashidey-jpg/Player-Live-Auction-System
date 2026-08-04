const crypto = require('crypto');
const ApiError = require('../utils/ApiError');

/**
 * Only /auth/refresh, /auth/logout, and /auth/logout-all authenticate via
 * the httpOnly refresh cookie rather than an Authorization header, which
 * makes them the only routes actually exposed to CSRF (a malicious page can
 * trigger a cookie-carrying request, but it can't read or set a *separate*
 * cookie's value into a custom header — that's the double-submit check).
 * Every other route requires a Bearer access token explicitly attached by
 * client JS, which a cross-site form/script cannot forge.
 */
const csrfCookieOptions = () => ({
  httpOnly: false, // must be readable by front-end JS so it can be echoed back in a header
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: '/',
});

const issueCsrfToken = (res) => {
  const token = crypto.randomBytes(24).toString('hex');
  res.cookie('csrfToken', token, csrfCookieOptions());
  return token;
};

const verifyCsrfToken = (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken;

  // User login ചെയ്തിട്ടില്ല
  if (!refreshToken) {
    return next(new ApiError(401, 'No refresh token.'));
  }

  const cookieToken = req.cookies?.csrfToken;
  const headerToken = req.get('X-CSRF-Token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(new ApiError(403, 'Invalid CSRF token.'));
  }

  next();
};
const attachCsrfToken = (req,res,next)=>{
    if(!req.cookies.csrfToken){
        issueCsrfToken(res);
    }
    next();
}

module.exports = {
    issueCsrfToken,
    verifyCsrfToken,
    attachCsrfToken,
    csrfCookieOptions,
}
