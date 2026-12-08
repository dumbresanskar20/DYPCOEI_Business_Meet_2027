const { getOrCreateEventSettings } = require('../services/eventSettingsService');
const { validateEventSettingsUpdate } = require('../validators/settingsValidator');
const { recordAuditLog } = require('../services/auditService');
const AppError = require('../utils/errors');

function createAdminSettingsController(getEnv) {
  async function getEventSettings(_req, res, next) {
    try {
      const envConfig = getEnv();
      const settings = await getOrCreateEventSettings(envConfig);
      return res.status(200).json({
        success: true,
        settings,
      });
    } catch (error) {
      return next(error);
    }
  }

  async function updateEventSettings(req, res, next) {
    try {
      const envConfig = getEnv();
      const validation = validateEventSettingsUpdate(req.body || {});
      if (!validation.valid) {
        return next(
          new AppError('Please correct the highlighted event settings fields.', 400, {
            code: 'VALIDATION_ERROR',
            fieldErrors: validation.fieldErrors,
          })
        );
      }

      const settings = await getOrCreateEventSettings(envConfig);
      Object.assign(settings, validation.data);
      await settings.save();

      await recordAuditLog({
        action: 'EVENT_SETTINGS_UPDATED',
        actorType: 'admin',
        actorId: req.admin._id.toString(),
        actorEmail: req.admin.email,
        targetType: 'eventSettings',
        targetId: settings.singletonKey,
        details: {
          registrationStatus: settings.registrationStatus,
          eventDate: settings.eventDate,
          maxCapacity: settings.maxCapacity,
        },
        ipAddress: req.ip,
      });

      return res.status(200).json({
        success: true,
        message: 'Event settings updated successfully.',
        settings,
      });
    } catch (error) {
      return next(error);
    }
  }

  return {
    getEventSettings,
    updateEventSettings,
  };
}

module.exports = createAdminSettingsController;
