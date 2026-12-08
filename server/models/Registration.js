const mongoose = require('mongoose');
const {
  REGISTRATION_STATUSES,
  ATTENDANCE_STATUSES,
  CONSENT_POLICY_VERSION,
} = require('../config/constants');

const registrationSchema = new mongoose.Schema(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^BM2027-\d{4,}$/,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [120, 'Full name cannot exceed 120 characters'],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    normalizedMobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    whatsappNumber: {
      type: String,
      required: [true, 'WhatsApp number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
    },
    normalizedEmail: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: [100, 'State cannot exceed 100 characters'],
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      maxlength: [160, 'Business name cannot exceed 160 characters'],
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      maxlength: [120, 'Designation cannot exceed 120 characters'],
    },
    businessCategory: {
      type: String,
      required: [true, 'Business category is required'],
      trim: true,
      maxlength: [120, 'Business category cannot exceed 120 characters'],
    },
    companyWebsite: {
      type: String,
      trim: true,
      default: '',
      maxlength: [300, 'Website URL cannot exceed 300 characters'],
    },
    businessAddress: {
      type: String,
      required: [true, 'Business address is required'],
      trim: true,
      maxlength: [500, 'Business address cannot exceed 500 characters'],
    },
    privacyConsent: {
      type: Boolean,
      required: [true, 'Privacy policy consent is required'],
      validate: {
        validator: (value) => value === true,
        message: 'You must agree to the privacy policy to register.',
      },
    },
    futureCommunicationConsent: {
      type: Boolean,
      default: false,
    },
    consentTimestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    consentWithdrawnAt: {
      type: Date,
      default: null,
    },
    consentPolicyVersion: {
      type: String,
      required: true,
      default: CONSENT_POLICY_VERSION,
    },
    registrationStatus: {
      type: String,
      enum: REGISTRATION_STATUSES,
      default: 'Confirmed',
    },
    attendanceStatus: {
      type: String,
      enum: ATTENDANCE_STATUSES,
      default: 'Not Checked In',
    },
    attendanceMarkedAt: {
      type: Date,
      default: null,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Admin notes cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
    collection: 'registrations',
  }
);

registrationSchema.index({ businessCategory: 1 });
registrationSchema.index({ city: 1 });
registrationSchema.index({ state: 1 });
registrationSchema.index({ createdAt: -1 });
registrationSchema.index({ registrationStatus: 1, attendanceStatus: 1 });

const Registration =
  mongoose.models.Registration || mongoose.model('Registration', registrationSchema);

module.exports = Registration;
