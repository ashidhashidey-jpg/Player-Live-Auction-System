/**
 * Wraps an async Express route handler so any thrown/rejected error
 * is automatically forwarded to next() and handled by the global error middleware.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
