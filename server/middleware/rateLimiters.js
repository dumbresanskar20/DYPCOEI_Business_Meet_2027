const rateLimit = require('express-rate-limit');

function createRateLimiters({ isTest = false } = {}) {
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 5000 : 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests from this network. Please wait a few minutes and try again.',
      code: 'RATE_LIMITED',
    },
  });

  const registrationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many registration submissions from this IP. Please try again shortly.',
      code: 'RATE_LIMITED',
    },
  });

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isTest ? 1000 : 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
      success: false,
      message: 'Too many failed login attempts. Please wait 15 minutes before trying again.',
      code: 'LOGIN_RATE_LIMITED',
    },
  });

  return {
    generalLimiter,
    registrationLimiter,
    loginLimiter,
  };
}

module.exports = createRateLimiters;
