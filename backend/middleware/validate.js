const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Runs after an array of express-validator check() rules and converts
 * any validation failures into a single ApiError with a list of messages.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const formatted = errors.array().map((e) => `${e.path}: ${e.msg}`);
  next(new ApiError(400, 'Validation failed', formatted));
};

module.exports = validate;
