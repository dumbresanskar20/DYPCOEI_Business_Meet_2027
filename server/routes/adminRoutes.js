const express = require('express');
const createAdminAuthController = require('../controllers/adminAuthController');
const { getDashboardStats, getAnalytics } = require('../controllers/adminAnalyticsController');
const {
  listRegistrations,
  getRegistrationById,
  updateRegistration,
  deleteRegistration,
  updateAttendance,
  updateConsent,
  exportExcel,
  exportCsv,
} = require('../controllers/adminRegistrationController');
const createAdminSettingsController = require('../controllers/adminSettingsController');
const { createAuthMiddleware } = require('../middleware/auth');

function createAdminRoutes(getEnv, rateLimiters) {
  const router = express.Router();
  const authController = createAdminAuthController(getEnv);
  const settingsController = createAdminSettingsController(getEnv);
  const { requireAdminAuth, requireCsrf } = createAuthMiddleware(getEnv);

  // Public admin login (rate-limited)
  router.post('/login', rateLimiters.loginLimiter, authController.login);

  // All endpoints below require authenticated admin session
  router.use(requireAdminAuth);

  router.get('/me', authController.me);
  router.post('/logout', requireCsrf, authController.logout);

  router.get('/dashboard', getDashboardStats);
  router.get('/analytics', getAnalytics);

  router.get('/registrations', listRegistrations);
  router.get('/registrations/:id', getRegistrationById);
  router.patch('/registrations/:id', requireCsrf, updateRegistration);
  router.delete('/registrations/:id', requireCsrf, deleteRegistration);
  router.patch('/registrations/:id/attendance', requireCsrf, updateAttendance);
  router.patch('/registrations/:id/consent', requireCsrf, updateConsent);

  router.get('/export/excel', exportExcel);
  router.get('/export/csv', exportCsv);

  router.get('/event-settings', settingsController.getEventSettings);
  router.patch('/event-settings', requireCsrf, settingsController.updateEventSettings);

  return router;
}

module.exports = createAdminRoutes;
