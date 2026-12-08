const AuditLog = require('../models/AuditLog');

async function recordAuditLog({
  action,
  actorType,
  actorId = null,
  actorEmail = null,
  targetType = null,
  targetId = null,
  details = {},
  ipAddress = null,
}) {
  try {
    await AuditLog.create({
      action,
      actorType,
      actorId,
      actorEmail,
      targetType,
      targetId,
      details,
      ipAddress,
    });
  } catch (err) {
    // Do not crash primary flow if audit write encounters a transient issue
    console.error('[AuditLog] Failed to record audit event:', action, err?.message);
  }
}

module.exports = {
  recordAuditLog,
};
