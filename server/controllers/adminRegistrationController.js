const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const { ATTENDANCE_STATUSES } = require('../config/constants');
const { validateAdminRegistrationUpdate } = require('../validators/registrationValidator');
const { generateExcelBuffer, generateCsvBuffer } = require('../services/exportService');
const { recordAuditLog } = require('../services/auditService');
const { escapeRegex } = require('../utils/normalizers');
const AppError = require('../utils/errors');

const ALLOWED_SORT_FIELDS = new Set([
  'createdAt',
  'registrationId',
  'fullName',
  'businessName',
  'businessCategory',
  'city',
  'state',
  'registrationStatus',
  'attendanceStatus',
]);

function buildFilterQuery(query) {
  const filter = {};

  if (query.ids) {
    const rawIds = String(query.ids)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawIds.length > 0) {
      const objectIds = rawIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
      const regIds = rawIds.filter((id) => /^BM2027-\d+$/i.test(id));
      const orClauses = [];
      if (objectIds.length) orClauses.push({ _id: { $in: objectIds } });
      if (regIds.length) orClauses.push({ registrationId: { $in: regIds } });
      if (orClauses.length) {
        filter.$or = orClauses;
      } else {
        filter._id = { $in: [] };
      }
      return filter;
    }
  }

  if (query.search) {
    const safeSearch = escapeRegex(String(query.search).trim());
    if (safeSearch) {
      const regex = new RegExp(safeSearch, 'i');
      filter.$or = [
        { registrationId: regex },
        { fullName: regex },
        { mobileNumber: regex },
        { whatsappNumber: regex },
        { email: regex },
        { businessName: regex },
      ];
    }
  }

  if (query.businessCategory) {
    filter.businessCategory = String(query.businessCategory).trim();
  }

  if (query.city) {
    filter.city = new RegExp(`^${escapeRegex(String(query.city).trim())}$`, 'i');
  }

  if (query.state) {
    filter.state = String(query.state).trim();
  }

  if (query.registrationStatus) {
    filter.registrationStatus = String(query.registrationStatus).trim();
  }

  if (query.attendanceStatus) {
    filter.attendanceStatus = String(query.attendanceStatus).trim();
  }

  if (query.futureCommunicationConsent === 'true') {
    filter.futureCommunicationConsent = true;
  } else if (query.futureCommunicationConsent === 'false') {
    filter.futureCommunicationConsent = false;
  }

  if (query.registrationDate && /^\d{4}-\d{2}-\d{2}$/.test(String(query.registrationDate))) {
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const [y, m, d] = String(query.registrationDate).split('-').map(Number);
    const startUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0) - istOffsetMs);
    const endUtc = new Date(startUtc.getTime() + 24 * 60 * 60 * 1000);
    filter.createdAt = { $gte: startUtc, $lt: endUtc };
  }

  return filter;
}

function buildSortObject(query) {
  const sortBy = ALLOWED_SORT_FIELDS.has(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  return { [sortBy]: sortOrder, _id: sortOrder };
}

async function listRegistrations(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
    const filter = buildFilterQuery(req.query);
    const sort = buildSortObject(req.query);

    const [registrations, total, categories, cities, states] = await Promise.all([
      Registration.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Registration.countDocuments(filter),
      Registration.distinct('businessCategory'),
      Registration.distinct('city'),
      Registration.distinct('state'),
    ]);

    res.status(200).json({
      success: true,
      registrations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      filterOptions: {
        categories: categories.sort(),
        cities: cities.sort(),
        states: states.sort(),
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getRegistrationById(req, res, next) {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { registrationId: id };

    const registration = await Registration.findOne(query).lean();
    if (!registration) {
      return next(new AppError('Registration record not found.', 404, { code: 'NOT_FOUND' }));
    }

    return res.status(200).json({
      success: true,
      registration,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateRegistration(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid registration identifier.', 400, { code: 'INVALID_ID' }));
    }

    const existing = await Registration.findById(id);
    if (!existing) {
      return next(new AppError('Registration record not found.', 404, { code: 'NOT_FOUND' }));
    }

    const validation = validateAdminRegistrationUpdate(req.body);
    if (!validation.valid) {
      return next(
        new AppError('Please correct the highlighted fields.', 400, {
          code: 'VALIDATION_ERROR',
          fieldErrors: validation.fieldErrors,
        })
      );
    }

    const clean = validation.data;

    // Check uniqueness against other registrations
    const conflict = await Registration.findOne({
      _id: { $ne: existing._id },
      $or: [
        { normalizedEmail: clean.normalizedEmail },
        { normalizedMobile: clean.normalizedMobile },
      ],
    }).lean();

    if (conflict) {
      const fieldErrors = {};
      if (conflict.normalizedEmail === clean.normalizedEmail) {
        fieldErrors.email = 'Another participant is already registered with this email.';
      }
      if (conflict.normalizedMobile === clean.normalizedMobile) {
        fieldErrors.mobileNumber =
          'Another participant is already registered with this mobile number.';
      }
      return next(
        new AppError('Duplicate email or mobile number conflict.', 409, {
          code: 'DUPLICATE_REGISTRATION',
          fieldErrors,
        })
      );
    }

    Object.assign(existing, clean);
    await existing.save();

    await recordAuditLog({
      action: 'REGISTRATION_UPDATED',
      actorType: 'admin',
      actorId: req.admin._id.toString(),
      actorEmail: req.admin.email,
      targetType: 'registration',
      targetId: existing.registrationId,
      details: {
        registrationStatus: existing.registrationStatus,
        attendanceStatus: existing.attendanceStatus,
      },
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: 'Registration updated successfully.',
      registration: existing,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteRegistration(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid registration identifier.', 400, { code: 'INVALID_ID' }));
    }

    const deleted = await Registration.findByIdAndDelete(id).lean();
    if (!deleted) {
      return next(new AppError('Registration record not found.', 404, { code: 'NOT_FOUND' }));
    }

    await recordAuditLog({
      action: 'REGISTRATION_DELETED',
      actorType: 'admin',
      actorId: req.admin._id.toString(),
      actorEmail: req.admin.email,
      targetType: 'registration',
      targetId: deleted.registrationId,
      details: {
        businessName: deleted.businessName,
      },
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: 'Registration deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}

async function updateAttendance(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid registration identifier.', 400, { code: 'INVALID_ID' }));
    }

    const { attendanceStatus } = req.body || {};
    if (!ATTENDANCE_STATUSES.includes(attendanceStatus)) {
      return next(
        new AppError('Invalid attendance status value.', 400, {
          code: 'VALIDATION_ERROR',
          fieldErrors: { attendanceStatus: 'Must be Not Checked In, Attended, or Absent.' },
        })
      );
    }

    const registration = await Registration.findByIdAndUpdate(
      id,
      {
        attendanceStatus,
        attendanceMarkedAt: attendanceStatus === 'Not Checked In' ? null : new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!registration) {
      return next(new AppError('Registration record not found.', 404, { code: 'NOT_FOUND' }));
    }

    await recordAuditLog({
      action: 'ATTENDANCE_UPDATED',
      actorType: 'admin',
      actorId: req.admin._id.toString(),
      actorEmail: req.admin.email,
      targetType: 'registration',
      targetId: registration.registrationId,
      details: { attendanceStatus },
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: `Attendance updated to "${attendanceStatus}".`,
      registration,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateConsent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid registration identifier.', 400, { code: 'INVALID_ID' }));
    }

    if (typeof req.body?.futureCommunicationConsent !== 'boolean') {
      return next(
        new AppError('futureCommunicationConsent must be a boolean.', 400, {
          code: 'VALIDATION_ERROR',
        })
      );
    }

    const optedIn = req.body.futureCommunicationConsent;
    const registration = await Registration.findByIdAndUpdate(
      id,
      {
        futureCommunicationConsent: optedIn,
        consentWithdrawnAt: optedIn ? null : new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!registration) {
      return next(new AppError('Registration record not found.', 404, { code: 'NOT_FOUND' }));
    }

    await recordAuditLog({
      action: 'CONSENT_UPDATED',
      actorType: 'admin',
      actorId: req.admin._id.toString(),
      actorEmail: req.admin.email,
      targetType: 'registration',
      targetId: registration.registrationId,
      details: { futureCommunicationConsent: optedIn },
      ipAddress: req.ip,
    });

    return res.status(200).json({
      success: true,
      message: optedIn
        ? 'Future communication consent recorded as Opted In.'
        : 'Future communication consent withdrawal recorded.',
      registration,
    });
  } catch (error) {
    return next(error);
  }
}

async function exportExcel(req, res, next) {
  try {
    const filter = buildFilterQuery(req.query);
    const sort = buildSortObject(req.query);
    const registrations = await Registration.find(filter).sort(sort).lean();
    const buffer = await generateExcelBuffer(registrations);

    await recordAuditLog({
      action: 'EXPORT_EXCEL',
      actorType: 'admin',
      actorId: req.admin._id.toString(),
      actorEmail: req.admin.email,
      details: { exportedCount: registrations.length },
      ipAddress: req.ip,
    });

    const filename = `business-meetup-2027-registrations-${new Date().toISOString().slice(0, 10)}.xlsx`;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(Buffer.from(buffer));
  } catch (error) {
    return next(error);
  }
}

async function exportCsv(req, res, next) {
  try {
    const filter = buildFilterQuery(req.query);
    const sort = buildSortObject(req.query);
    const registrations = await Registration.find(filter).sort(sort).lean();
    const buffer = generateCsvBuffer(registrations);

    await recordAuditLog({
      action: 'EXPORT_CSV',
      actorType: 'admin',
      actorId: req.admin._id.toString(),
      actorEmail: req.admin.email,
      details: { exportedCount: registrations.length },
      ipAddress: req.ip,
    });

    const filename = `business-meetup-2027-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(buffer);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listRegistrations,
  getRegistrationById,
  updateRegistration,
  deleteRegistration,
  updateAttendance,
  updateConsent,
  exportExcel,
  exportCsv,
};
