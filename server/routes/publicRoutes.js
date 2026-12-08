const express = require('express');
const createPublicController = require('../controllers/publicController');

function createPublicRoutes(getEnv, rateLimiters) {
  const router = express.Router();
  const controller = createPublicController(getEnv);

  router.get('/health', controller.healthCheck);
  router.get('/event', controller.getEventDetails);
  router.post('/registrations', rateLimiters.registrationLimiter, controller.submitRegistration);

  return router;
}

module.exports = createPublicRoutes;
