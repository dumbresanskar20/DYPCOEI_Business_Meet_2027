const mongoose = require('mongoose');
const { DEFAULT_EVENT_SETTINGS } = require('../config/constants');

const eventSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      unique: true,
      default: 'default',
    },
    eventName: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.eventName,
    },
    eventDate: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.eventDate,
    },
    eventStartTime: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.eventStartTime,
    },
    eventEndTime: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.eventEndTime,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.venue,
    },
    registrationStatus: {
      type: String,
      enum: ['Open', 'Closed'],
      default: DEFAULT_EVENT_SETTINGS.registrationStatus,
    },
    registrationDeadline: {
      type: Date,
      default: null,
    },
    maxCapacity: {
      type: Number,
      default: null,
      min: [1, 'Maximum capacity must be at least 1 if configured'],
    },
    organizerEmail: {
      type: String,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.organizerEmail,
    },
    organizerPhone: {
      type: String,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.organizerPhone,
    },
    announcementMessage: {
      type: String,
      trim: true,
      default: DEFAULT_EVENT_SETTINGS.announcementMessage,
      maxlength: [500, 'Announcement message cannot exceed 500 characters'],
    },
    dataRetentionDays: {
      type: Number,
      default: DEFAULT_EVENT_SETTINGS.dataRetentionDays,
      min: [30, 'Data retention must be at least 30 days'],
      max: [3650, 'Data retention cannot exceed 3650 days'],
    },
  },
  {
    timestamps: true,
    collection: 'eventSettings',
  }
);

const EventSettings =
  mongoose.models.EventSettings || mongoose.model('EventSettings', eventSettingsSchema);

module.exports = EventSettings;
