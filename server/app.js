const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const sanitizeRequestInput = require('./middleware/sanitize');
const createRateLimiters = require('./middleware/rateLimiters');
const errorHandler = require('./middleware/errorHandler');
const createPublicRoutes = require('./routes/publicRoutes');
const createAdminRoutes = require('./routes/adminRoutes');
const AppError = require('./utils/errors');

function createApp(getEnv, { isTest = false, clientDistDir = null } = {}) {
  const app = express();
  const envConfig = getEnv();
  const rateLimiters = createRateLimiters({ isTest });

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: envConfig.serveClient
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'"],
              fontSrc: ["'self'", 'data:'],
              imgSrc: ["'self'", 'data:', 'blob:'],
              connectSrc: ["'self'"],
            },
          }
        : false,
    })
  );

  const allowedOrigins = envConfig.clientUrl
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no Origin (e.g., same-origin, curl, Supertest)
        if (!origin) {
          return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new AppError('Origin not allowed by CORS policy.', 403, { code: 'CORS_DENIED' }));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());
  app.use(sanitizeRequestInput);

  app.use('/api', rateLimiters.generalLimiter);
  app.use('/api', createPublicRoutes(getEnv, rateLimiters));
  app.use('/api/admin', createAdminRoutes(getEnv, rateLimiters));

  // Unmatched API route
  app.use('/api/*', (_req, _res, next) => {
    next(new AppError('API endpoint not found.', 404, { code: 'NOT_FOUND' }));
  });

  // Optional same-origin SPA serving for production deployments
  if (envConfig.serveClient) {
    const resolvedDistDir = clientDistDir || path.resolve(__dirname, '../client/dist');
    if (fs.existsSync(resolvedDistDir)) {
      app.use(express.static(resolvedDistDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(resolvedDistDir, 'index.html'));
      });
    }
  }

  app.use(errorHandler);

  return app;
}

module.exports = createApp;
