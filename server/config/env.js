const path = require('path');
const dotenv = require('dotenv');

function loadEnv() {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

function getEnvConfig({ requireDb = true, requireJwt = true } = {}) {
  const missing = [];

  if (requireDb && !process.env.MONGODB_URI) {
    missing.push('MONGODB_URI');
  }

  if (requireJwt && !process.env.JWT_SECRET) {
    missing.push('JWT_SECRET');
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy server/.env.example to server/.env and configure all required values.'
    );
  }

  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpConfigured = Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      !Number.isNaN(smtpPort)
  );

  return {
    port: Number(process.env.PORT || 5000),
    nodeEnv: process.env.NODE_ENV || 'development',
    isProduction: process.env.NODE_ENV === 'production',
    mongodbUri: process.env.MONGODB_URI || '',
    mongodbDbName: process.env.MONGODB_DB_NAME || 'business_meetup_2027',
    jwtSecret: process.env.JWT_SECRET || '',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    smtp: {
      configured: smtpConfigured,
      host: process.env.SMTP_HOST || '',
      port: smtpPort,
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
      from: process.env.EMAIL_FROM || process.env.SMTP_USER || '',
    },
    organizerEmail: (process.env.ORGANIZER_EMAIL || '').trim(),
    organizerPhone: (process.env.ORGANIZER_PHONE || '').trim(),
    dataRetentionDays: Number(process.env.DATA_RETENTION_DAYS || 365),
    serveClient: process.env.SERVE_CLIENT === 'true',
  };
}

module.exports = {
  loadEnv,
  getEnvConfig,
};
