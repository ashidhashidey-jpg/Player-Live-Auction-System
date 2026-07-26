const ApiError = require('../utils/ApiError');

/**
 * Restricts access to specific roles. Usage: authorize('admin', 'manager')
 * Must be used AFTER the `protect` middleware, since it relies on req.user.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authorized. Please log in.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Role '${req.user.role}' is not permitted to access this resource.`)
      );
    }

    next();
  };
};

module.exports = authorize;
