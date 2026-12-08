const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const AppError = require('../utils/errors');

const ADMIN_COOKIE_NAME = 'bm2027_admin_token';

function computeCsrfToken(jti, secret) {
  return crypto.createHmac('sha256', secret).update(`csrf:${jti}`).digest('hex');
}

function isCrossOriginHttpsRequest(req) {
  const origin = req?.get?.('origin');
  if (!origin || !origin.startsWith('https://')) return false;
  try {
    const originHost = new URL(origin).host;
    const reqHost = req.get('x-forwarded-host') || req.get('host');
    return Boolean(originHost && reqHost && originHost !== reqHost);
  } catch {
    return false;
  }
}

function getCookieOptions(envConfig, maxAgeMs, req) {
  const crossSite = envConfig.isProduction && isCrossOriginHttpsRequest(req);
  return {
    httpOnly: true,
    secure: envConfig.isProduction || crossSite,
    sameSite: crossSite ? 'none' : 'lax',
    path: '/',
    ...(typeof maxAgeMs === 'number' ? { maxAge: maxAgeMs } : {}),
  };
}

function parseExpiresInMs(expiresIn) {
  if (typeof expiresIn === 'number') return expiresIn * 1000;
  const match = String(expiresIn || '8h').match(/^(\d+)([smhd])$/);
  if (!match) return 8 * 60 * 60 * 1000;
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return amount * multipliers[unit];
}

function signAdminSession(admin, envConfig) {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role,
      jti,
    },
    envConfig.jwtSecret,
    { expiresIn: envConfig.jwtExpiresIn }
  );

  const csrfToken = computeCsrfToken(jti, envConfig.jwtSecret);
  const maxAgeMs = parseExpiresInMs(envConfig.jwtExpiresIn);

  return { token, csrfToken, jti, maxAgeMs };
}

function createAuthMiddleware(getEnv) {
  async function requireAdminAuth(req, _res, next) {
    try {
      const envConfig = getEnv();
      const token = req.cookies?.[ADMIN_COOKIE_NAME];

      if (!token) {
        return next(
          new AppError('Authentication required. Please log in as administrator.', 401, {
            code: 'UNAUTHORIZED',
          })
        );
      }

      let decoded;
      try {
        decoded = jwt.verify(token, envConfig.jwtSecret);
      } catch {
        return next(
          new AppError('Your session has expired or is invalid. Please log in again.', 401, {
            code: 'INVALID_SESSION',
          })
        );
      }

      const admin = await Admin.findById(decoded.sub);
      if (!admin || admin.accountStatus !== 'Active') {
        return next(
          new AppError('Administrator account is unavailable or disabled.', 403, {
            code: 'FORBIDDEN',
          })
        );
      }

      req.admin = admin;
      req.jwtJti = decoded.jti;
      req.csrfToken = computeCsrfToken(decoded.jti, envConfig.jwtSecret);
      return next();
    } catch (error) {
      return next(error);
    }
  }

  function requireCsrf(req, _res, next) {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      return next();
    }

    const headerToken = req.get('X-CSRF-Token');
    const expectedToken = req.csrfToken;

    if (!headerToken || !expectedToken) {
      return next(
        new AppError('Missing security CSRF token. Please refresh and try again.', 403, {
          code: 'CSRF_INVALID',
        })
      );
    }

    const a = Buffer.from(String(headerToken));
    const b = Buffer.from(String(expectedToken));

    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return next(
        new AppError('Invalid security CSRF token. Please refresh and try again.', 403, {
          code: 'CSRF_INVALID',
        })
      );
    }

    return next();
  }

  return {
    requireAdminAuth,
    requireCsrf,
  };
}

module.exports = {
  ADMIN_COOKIE_NAME,
  getCookieOptions,
  signAdminSession,
  createAuthMiddleware,
};
