const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');

/**
 * Converts unknown/thrown errors (Mongoose CastError, ValidationError,
 * duplicate key errors, JWT errors, etc.) into a well-formed ApiError so
 * every error response has a consistent shape.
 */
const errorConverter = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || 500;
    let message = error.message || 'Internal Server Error';
    let errors = [];

    // Mongoose bad ObjectId
    if (error.name === 'CastError') {
      statusCode = 400;
      message = `Invalid value for field '${error.path}': ${error.value}`;
    }

    // Mongoose validation error
    if (error.name === 'ValidationError') {
      statusCode = 400;
      errors = Object.values(error.errors).map((e) => e.message);
      message = 'Validation failed';
    }

    // Mongoose duplicate key error
    if (error.code === 11000) {
      statusCode = 409;
      const field = Object.keys(error.keyValue || {}).join(', ');
      message = `Duplicate value for field: ${field}`;
    }

    // Multer file size / upload error
    if (error.name === 'MulterError') {
      statusCode = 400;
      message = error.message;
    }

    error = new ApiError(statusCode, message, errors, false, err.stack);
  }

  next(error);
};

/**
 * Final error handler: logs the error and sends a JSON response to the client.
 */
const errorHandler = (err, req, res, next) => {
  const { statusCode = 500, message, errors = [] } = err;

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} - ${message}\n${err.stack}`);
  } else {
    logger.warn(`${req.method} ${req.originalUrl} - ${statusCode} - ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Catches requests to routes that don't exist.
 */
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

module.exports = { errorConverter, errorHandler, notFound };
