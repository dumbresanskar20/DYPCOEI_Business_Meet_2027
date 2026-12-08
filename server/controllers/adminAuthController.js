const bcrypt = require('bcrypt');
const Admin = require('../models/Admin');
const { validateAdminLogin } = require('../validators/adminValidator');
const {
  ADMIN_COOKIE_NAME,
  getCookieOptions,
  signAdminSession,
} = require('../middleware/auth');
const { recordAuditLog } = require('../services/auditService');
const AppError = require('../utils/errors');

function createAdminAuthController(getEnv) {
  async function login(req, res, next) {
    try {
      const envConfig = getEnv();
      const validation = validateAdminLogin(req.body);
      if (!validation.valid) {
        return next(
          new AppError(validation.error, 400, {
            code: 'VALIDATION_ERROR',
          })
        );
      }

      const { email, password } = validation.data;
      const admin = await Admin.findOne({ email }).select('+hashedPassword');

      if (!admin) {
        await recordAuditLog({
          action: 'ADMIN_LOGIN_FAILED',
          actorType: 'public',
          actorEmail: email,
          details: { reason: 'unknown_email' },
          ipAddress: req.ip,
        });
        return next(
          new AppError('Invalid email address or password.', 401, {
            code: 'INVALID_CREDENTIALS',
          })
        );
      }

      if (admin.accountStatus !== 'Active') {
        return next(
          new AppError('This administrator account is currently disabled.', 403, {
            code: 'ACCOUNT_DISABLED',
          })
        );
      }

      const passwordMatches = await bcrypt.compare(password, admin.hashedPassword);
      if (!passwordMatches) {
        await recordAuditLog({
          action: 'ADMIN_LOGIN_FAILED',
          actorType: 'public',
          actorEmail: email,
          details: { reason: 'wrong_password' },
          ipAddress: req.ip,
        });
        return next(
          new AppError('Invalid email address or password.', 401, {
            code: 'INVALID_CREDENTIALS',
          })
        );
      }

      admin.lastLogin = new Date();
      await admin.save();

      const { token, csrfToken, maxAgeMs } = signAdminSession(admin, envConfig);
      res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions(envConfig, maxAgeMs));

      await recordAuditLog({
        action: 'ADMIN_LOGIN',
        actorType: 'admin',
        actorId: admin._id.toString(),
        actorEmail: admin.email,
        ipAddress: req.ip,
      });

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully.',
        admin: {
          id: admin._id.toString(),
          email: admin.email,
          role: admin.role,
          lastLogin: admin.lastLogin,
        },
        csrfToken,
      });
    } catch (error) {
      return next(error);
    }
  }

  async function logout(req, res, next) {
    try {
      const envConfig = getEnv();
      res.clearCookie(ADMIN_COOKIE_NAME, {
        httpOnly: true,
        secure: envConfig.isProduction,
        sameSite: 'lax',
        path: '/',
      });

      if (req.admin) {
        await recordAuditLog({
          action: 'ADMIN_LOGOUT',
          actorType: 'admin',
          actorId: req.admin._id.toString(),
          actorEmail: req.admin.email,
          ipAddress: req.ip,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Logged out successfully.',
      });
    } catch (error) {
      return next(error);
    }
  }

  async function me(req, res) {
    return res.status(200).json({
      success: true,
      admin: {
        id: req.admin._id.toString(),
        email: req.admin.email,
        role: req.admin.role,
        accountStatus: req.admin.accountStatus,
        lastLogin: req.admin.lastLogin,
      },
      csrfToken: req.csrfToken,
    });
  }

  return {
    login,
    logout,
    me,
  };
}

module.exports = createAdminAuthController;
