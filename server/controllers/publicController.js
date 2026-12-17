const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const Counter = require('../models/Counter');
const { CONSENT_POLICY_VERSION } = require('../config/constants');
const { validatePublicRegistration } = require('../validators/registrationValidator');
const { getPublicEventInfo } = require('../services/eventSettingsService');
const { sendConfirmationEmail } = require('../services/emailService');
const { recordAuditLog } = require('../services/auditService');
const AppError = require('../utils/errors');

function createPublicController(getEnv) {
  async function healthCheck(_req, res) {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(dbReady ? 200 : 503).json({
      success: dbReady,
      status: dbReady ? 'ok' : 'degraded',
      database: dbReady ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }

  async function getEventDetails(_req, res, next) {
    try {
      const envConfig = getEnv();
      const eventInfo = await getPublicEventInfo(envConfig);
      res.status(200).json({
        success: true,
        event: eventInfo,
      });
    } catch (error) {
      next(error);
    }
  }

  async function submitRegistration(req, res, next) {
    try {
      const envConfig = getEnv();
      const eventInfo = await getPublicEventInfo(envConfig);

      if (!eventInfo.isRegistrationOpen) {
        return next(
          new AppError(
            eventInfo.closedReason || 'Registration is currently closed.',
            403,
            { code: 'REGISTRATION_CLOSED' }
          )
        );
      }

      const validation = validatePublicRegistration(req.body);
      if (!validation.valid) {
        return next(
          new AppError('Please correct the highlighted registration fields.', 400, {
            code: 'VALIDATION_ERROR',
            fieldErrors: validation.fieldErrors,
          })
        );
      }

      const clean = validation.data;

      // Check duplicates before allocating a sequential registration ID
      const existing = await Registration.findOne({
        $or: [
          { normalizedEmail: clean.normalizedEmail },
          { normalizedMobile: clean.normalizedMobile },
        ],
      }).lean();

      if (existing) {
        const fieldErrors = {};
        if (existing.normalizedEmail === clean.normalizedEmail) {
          fieldErrors.email = 'This email address is already registered for Business Meetup 2027.';
        }
        if (existing.normalizedMobile === clean.normalizedMobile) {
          fieldErrors.mobileNumber =
            'This mobile number is already registered for Business Meetup 2027.';
        }
        return next(
          new AppError(
            'A registration with this email address or mobile number already exists.',
            409,
            {
              code: 'DUPLICATE_REGISTRATION',
              fieldErrors,
            }
          )
        );
      }

      const registrationId = await Counter.getNextRegistrationId();

      const registration = await Registration.create({
        ...clean,
        registrationId,
        consentTimestamp: new Date(),
        consentPolicyVersion: CONSENT_POLICY_VERSION,
        registrationStatus: 'Confirmed',
        attendanceStatus: 'Not Checked In',
      });

      const emailResult = await sendConfirmationEmail({
        registration,
        eventInfo,
        smtpConfig: envConfig.smtp,
      });

      await recordAuditLog({
        action: 'REGISTRATION_CREATED',
        actorType: 'public',
        targetType: 'registration',
        targetId: registration.registrationId,
        details: {
          registrationId: registration.registrationId,
          businessCategory: registration.businessCategory,
          city: registration.city,
          state: registration.state,
          futureCommunicationConsent: registration.futureCommunicationConsent,
          emailSent: emailResult.sent,
        },
        ipAddress: req.ip,
      });

      return res.status(201).json({
        success: true,
        message: 'Registration completed successfully.',
        confirmation: {
          registrationId: registration.registrationId,
          fullName: registration.fullName,
          designation: registration.designation,
          businessName: registration.businessName,
          eventName: eventInfo.eventName,
          displayDate: eventInfo.displayDate,
          displayTime: eventInfo.displayTime,
          venue: eventInfo.venue,
          whatsappGroupUrl: 'https://chat.whatsapp.com/Ls4soffWnrIBkeoGjagm2z?s=cl&p=a&iam=2',
          createdAt: registration.createdAt,
        },
        emailNotification: {
          sent: emailResult.sent,
          configured: emailResult.configured,
        },
      });
    } catch (error) {
      return next(error);
    }
  }

  return {
    healthCheck,
    getEventDetails,
    submitRegistration,
  };
}

module.exports = createPublicController;
