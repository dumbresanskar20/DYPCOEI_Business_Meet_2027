const { z } = require('zod');
const { normalizeEmail, normalizePhoneNumber, trimString } = require('../utils/normalizers');

const eventSettingsUpdateSchema = z.object({
  eventName: z.string().transform(trimString).optional(),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Event date must be YYYY-MM-DD.').optional(),
  eventStartTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time must be HH:MM (24-hour).').optional(),
  eventEndTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time must be HH:MM (24-hour).').optional(),
  venue: z.string().transform(trimString).optional(),
  registrationStatus: z.enum(['Open', 'Closed']).optional(),
  registrationDeadline: z.union([z.string(), z.null()]).optional(),
  maxCapacity: z.union([z.number().int().positive(), z.string(), z.null()]).optional(),
  organizerEmail: z.string().optional(),
  organizerPhone: z.string().optional(),
  announcementMessage: z.string().max(500).optional(),
  dataRetentionDays: z.coerce.number().int().min(30).max(3650).optional(),
});

function validateEventSettingsUpdate(rawBody) {
  const parsed = eventSettingsUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0] || 'form')] = issue.message;
    }
    return { valid: false, fieldErrors, data: null };
  }

  const d = parsed.data;
  const fieldErrors = {};
  const clean = {};

  if (d.eventName !== undefined) {
    if (d.eventName.length < 3 || d.eventName.length > 150) {
      fieldErrors.eventName = 'Event name must be between 3 and 150 characters.';
    } else {
      clean.eventName = d.eventName;
    }
  }

  if (d.eventDate !== undefined) clean.eventDate = d.eventDate;
  if (d.eventStartTime !== undefined) clean.eventStartTime = d.eventStartTime;
  if (d.eventEndTime !== undefined) clean.eventEndTime = d.eventEndTime;

  if (d.venue !== undefined) {
    if (d.venue.length < 3 || d.venue.length > 250) {
      fieldErrors.venue = 'Venue must be between 3 and 250 characters.';
    } else {
      clean.venue = d.venue;
    }
  }

  if (d.registrationStatus !== undefined) {
    clean.registrationStatus = d.registrationStatus;
  }

  if (d.registrationDeadline !== undefined) {
    if (d.registrationDeadline === null || d.registrationDeadline === '') {
      clean.registrationDeadline = null;
    } else {
      const dt = new Date(d.registrationDeadline);
      if (Number.isNaN(dt.getTime())) {
        fieldErrors.registrationDeadline = 'Please provide a valid registration deadline date.';
      } else {
        clean.registrationDeadline = dt;
      }
    }
  }

  if (d.maxCapacity !== undefined) {
    if (d.maxCapacity === null || d.maxCapacity === '') {
      clean.maxCapacity = null;
    } else {
      const num = Number(d.maxCapacity);
      if (!Number.isInteger(num) || num < 1 || num > 100000) {
        fieldErrors.maxCapacity = 'Maximum capacity must be a positive whole number (or leave blank for unlimited).';
      } else {
        clean.maxCapacity = num;
      }
    }
  }

  if (d.organizerEmail !== undefined) {
    const trimmed = d.organizerEmail.trim();
    if (!trimmed) {
      clean.organizerEmail = '';
    } else {
      const emailRes = normalizeEmail(trimmed);
      if (!emailRes.valid) {
        fieldErrors.organizerEmail = emailRes.error;
      } else {
        clean.organizerEmail = emailRes.normalized;
      }
    }
  }

  if (d.organizerPhone !== undefined) {
    const trimmed = d.organizerPhone.trim();
    if (!trimmed) {
      clean.organizerPhone = '';
    } else {
      const phoneRes = normalizePhoneNumber(trimmed, 'IN');
      if (!phoneRes.valid) {
        fieldErrors.organizerPhone = phoneRes.error;
      } else {
        clean.organizerPhone = phoneRes.normalized;
      }
    }
  }

  if (d.announcementMessage !== undefined) {
    clean.announcementMessage = d.announcementMessage.trim();
  }

  if (d.dataRetentionDays !== undefined) {
    clean.dataRetentionDays = d.dataRetentionDays;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors, data: null };
  }

  return { valid: true, fieldErrors: {}, data: clean };
}

module.exports = {
  validateEventSettingsUpdate,
};
