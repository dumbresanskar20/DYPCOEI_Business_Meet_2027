const { z } = require('zod');
const {
  INDIAN_STATES_AND_UTS,
  BUSINESS_CATEGORIES,
  REGISTRATION_STATUSES,
  ATTENDANCE_STATUSES,
} = require('../config/constants');
const {
  trimString,
  normalizeMultilineString,
  normalizePhoneNumber,
  normalizeEmail,
  normalizeWebsiteUrl,
} = require('../utils/normalizers');

function resolveBusinessCategory(category, customCategory) {
  const cleanCategory = trimString(category);
  const cleanCustom = trimString(customCategory);

  if (!cleanCategory) {
    return { valid: false, value: '', error: 'Business category is required.' };
  }

  if (cleanCategory === 'Other') {
    if (!cleanCustom || cleanCustom.length < 2) {
      return {
        valid: false,
        value: '',
        error: 'Please specify your business category when selecting Other.',
      };
    }
    if (cleanCustom.length > 120) {
      return {
        valid: false,
        value: '',
        error: 'Business category cannot exceed 120 characters.',
      };
    }
    return { valid: true, value: cleanCustom, error: null };
  }

  if (!BUSINESS_CATEGORIES.includes(cleanCategory)) {
    // Allow previously stored custom categories during admin edit
    if (cleanCategory.length >= 2 && cleanCategory.length <= 120) {
      return { valid: true, value: cleanCategory, error: null };
    }
    return { valid: false, value: '', error: 'Please select a valid business category.' };
  }

  return { valid: true, value: cleanCategory, error: null };
}

const baseRegistrationSchema = z.object({
  fullName: z.string({ required_error: 'Full name is required.' }).transform(trimString),
  mobileNumber: z.string({ required_error: 'Mobile number is required.' }),
  whatsappNumber: z.string({ required_error: 'WhatsApp number is required.' }),
  email: z.string({ required_error: 'Email address is required.' }),
  city: z.string({ required_error: 'City is required.' }).transform(trimString),
  state: z.string({ required_error: 'State is required.' }).transform(trimString),
  businessName: z.string({ required_error: 'Business name is required.' }).transform(trimString),
  designation: z.string({ required_error: 'Designation is required.' }).transform(trimString),
  businessCategory: z.string({ required_error: 'Business category is required.' }).transform(trimString),
  customBusinessCategory: z.string().optional().default(''),
  companyWebsite: z.string().optional().default(''),
  businessAddress: z
    .string({ required_error: 'Business address is required.' })
    .transform(normalizeMultilineString),
});

function validateParticipantFields(rawBody, { requirePresetCategory = true } = {}) {
  const parsed = baseRegistrationSchema.safeParse(rawBody);
  const fieldErrors = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { valid: false, fieldErrors, data: null };
  }

  const d = parsed.data;

  if (!d.fullName || d.fullName.length < 2) {
    fieldErrors.fullName = 'Full name must be at least 2 characters.';
  } else if (d.fullName.length > 120) {
    fieldErrors.fullName = 'Full name cannot exceed 120 characters.';
  }

  const mobile = normalizePhoneNumber(d.mobileNumber, 'IN');
  if (!mobile.valid) {
    fieldErrors.mobileNumber = mobile.error;
  }

  const whatsapp = normalizePhoneNumber(d.whatsappNumber, 'IN');
  if (!whatsapp.valid) {
    fieldErrors.whatsappNumber = whatsapp.error;
  }

  const email = normalizeEmail(d.email);
  if (!email.valid) {
    fieldErrors.email = email.error;
  }

  if (!d.city || d.city.length < 2) {
    fieldErrors.city = 'City must be at least 2 characters.';
  } else if (d.city.length > 100) {
    fieldErrors.city = 'City cannot exceed 100 characters.';
  }

  if (!INDIAN_STATES_AND_UTS.includes(d.state)) {
    fieldErrors.state = 'Please select a valid Indian state or union territory.';
  }

  if (!d.businessName || d.businessName.length < 2) {
    fieldErrors.businessName = 'Business name must be at least 2 characters.';
  } else if (d.businessName.length > 160) {
    fieldErrors.businessName = 'Business name cannot exceed 160 characters.';
  }

  if (!d.designation || d.designation.length < 2) {
    fieldErrors.designation = 'Designation must be at least 2 characters.';
  } else if (d.designation.length > 120) {
    fieldErrors.designation = 'Designation cannot exceed 120 characters.';
  }

  const categoryResult = resolveBusinessCategory(d.businessCategory, d.customBusinessCategory);
  if (!categoryResult.valid) {
    fieldErrors[d.businessCategory === 'Other' ? 'customBusinessCategory' : 'businessCategory'] =
      categoryResult.error;
  } else if (
    requirePresetCategory &&
    d.businessCategory !== 'Other' &&
    !BUSINESS_CATEGORIES.includes(d.businessCategory)
  ) {
    fieldErrors.businessCategory = 'Please select a valid business category.';
  }

  const website = normalizeWebsiteUrl(d.companyWebsite);
  if (!website.valid) {
    fieldErrors.companyWebsite = website.error;
  }

  if (!d.businessAddress || d.businessAddress.length < 5) {
    fieldErrors.businessAddress = 'Please enter a complete business address (at least 5 characters).';
  } else if (d.businessAddress.length > 500) {
    fieldErrors.businessAddress = 'Business address cannot exceed 500 characters.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors, data: null };
  }

  return {
    valid: true,
    fieldErrors: {},
    data: {
      fullName: d.fullName,
      mobileNumber: mobile.normalized,
      normalizedMobile: mobile.normalized,
      whatsappNumber: whatsapp.normalized,
      email: email.normalized,
      normalizedEmail: email.normalized,
      city: d.city,
      state: d.state,
      businessName: d.businessName,
      designation: d.designation,
      businessCategory: categoryResult.value,
      companyWebsite: website.normalized,
      businessAddress: d.businessAddress,
    },
  };
}

function validatePublicRegistration(rawBody) {
  const result = validateParticipantFields(rawBody, { requirePresetCategory: true });
  const fieldErrors = { ...result.fieldErrors };

  if (rawBody?.privacyConsent !== true) {
    fieldErrors.privacyConsent =
      'You must agree to the privacy policy and data processing terms to complete registration.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors, data: null };
  }

  return {
    valid: true,
    fieldErrors: {},
    data: {
      ...result.data,
      privacyConsent: true,
      futureCommunicationConsent: Boolean(rawBody?.futureCommunicationConsent),
    },
  };
}

function validateAdminRegistrationUpdate(rawBody) {
  const result = validateParticipantFields(rawBody, { requirePresetCategory: false });
  const fieldErrors = { ...result.fieldErrors };

  if (
    rawBody.registrationStatus !== undefined &&
    !REGISTRATION_STATUSES.includes(rawBody.registrationStatus)
  ) {
    fieldErrors.registrationStatus = 'Invalid registration status.';
  }

  if (
    rawBody.attendanceStatus !== undefined &&
    !ATTENDANCE_STATUSES.includes(rawBody.attendanceStatus)
  ) {
    fieldErrors.attendanceStatus = 'Invalid attendance status.';
  }

  const adminNotes =
    rawBody.adminNotes !== undefined ? String(rawBody.adminNotes).trim() : undefined;
  if (adminNotes !== undefined && adminNotes.length > 1000) {
    fieldErrors.adminNotes = 'Admin notes cannot exceed 1000 characters.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors, data: null };
  }

  const updateData = { ...result.data };
  if (rawBody.registrationStatus !== undefined) {
    updateData.registrationStatus = rawBody.registrationStatus;
  }
  if (rawBody.attendanceStatus !== undefined) {
    updateData.attendanceStatus = rawBody.attendanceStatus;
    updateData.attendanceMarkedAt =
      rawBody.attendanceStatus === 'Not Checked In' ? null : new Date();
  }
  if (adminNotes !== undefined) {
    updateData.adminNotes = adminNotes;
  }
  if (rawBody.futureCommunicationConsent !== undefined) {
    updateData.futureCommunicationConsent = Boolean(rawBody.futureCommunicationConsent);
    updateData.consentWithdrawnAt = rawBody.futureCommunicationConsent ? null : new Date();
  }

  return { valid: true, fieldErrors: {}, data: updateData };
}

module.exports = {
  validatePublicRegistration,
  validateAdminRegistrationUpdate,
};
