const AppError = require('../utils/errors');

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      ...(err.fieldErrors ? { fieldErrors: err.fieldErrors } : {}),
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
      code: 'BAD_JSON',
    });
  }

  // Mongoose duplicate key error
  if (err?.code === 11000) {
    const dupFields = Object.keys(err.keyPattern || {});
    let message = 'A registration with these details already exists.';
    const fieldErrors = {};

    if (dupFields.includes('normalizedEmail') || dupFields.includes('email')) {
      message = 'This email address is already registered for Business Meetup 2027.';
      fieldErrors.email = message;
    } else if (dupFields.includes('normalizedMobile') || dupFields.includes('mobileNumber')) {
      message = 'This mobile number is already registered for Business Meetup 2027.';
      fieldErrors.mobileNumber = message;
    }

    return res.status(409).json({
      success: false,
      message,
      code: 'DUPLICATE_REGISTRATION',
      ...(Object.keys(fieldErrors).length ? { fieldErrors } : {}),
    });
  }

  // Mongoose validation error
  if (err?.name === 'ValidationError') {
    const fieldErrors = {};
    for (const [key, value] of Object.entries(err.errors || {})) {
      fieldErrors[key] = value.message;
    }
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please review your input fields.',
      code: 'VALIDATION_ERROR',
      fieldErrors,
    });
  }

  // Mongoose invalid ObjectId cast error
  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier provided.',
      code: 'INVALID_ID',
    });
  }

  // Safe unexpected error without leaking internal details or credentials
  console.error('[Server Error]', err?.message || 'Unexpected error');

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again later.',
    code: 'INTERNAL_ERROR',
  });
}

module.exports = errorHandler;
