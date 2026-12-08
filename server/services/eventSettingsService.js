const EventSettings = require('../models/EventSettings');
const Registration = require('../models/Registration');
const { DEFAULT_EVENT_SETTINGS } = require('../config/constants');

function formatTime12Hour(hhmm) {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return hhmm || '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

function getOrdinalSuffix(day) {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

function formatDisplayDate(yyyyMmDd) {
  if (!yyyyMmDd || !/^\d{4}-\d{2}-\d{2}$/.test(yyyyMmDd)) return yyyyMmDd || '';
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const weekday = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(utcDate);
  const monthName = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    timeZone: 'UTC',
  }).format(utcDate);
  return `${weekday}, ${d}${getOrdinalSuffix(d)} ${monthName} ${y}`;
}

async function getOrCreateEventSettings(envConfig = {}) {
  let settings = await EventSettings.findOne({ singletonKey: 'default' });
  if (!settings) {
    settings = await EventSettings.create({
      ...DEFAULT_EVENT_SETTINGS,
      organizerEmail: envConfig.organizerEmail || '',
      organizerPhone: envConfig.organizerPhone || '',
      dataRetentionDays: envConfig.dataRetentionDays || 365,
    });
  }
  return settings;
}

async function getPublicEventInfo(envConfig = {}) {
  const settings = await getOrCreateEventSettings(envConfig);
  const confirmedCount = await Registration.countDocuments({ registrationStatus: 'Confirmed' });

  const now = new Date();
  const deadlinePassed = Boolean(
    settings.registrationDeadline && now > new Date(settings.registrationDeadline)
  );
  const capacityReached = Boolean(
    settings.maxCapacity && confirmedCount >= settings.maxCapacity
  );
  const isRegistrationOpen =
    settings.registrationStatus === 'Open' && !deadlinePassed && !capacityReached;

  let closedReason = '';
  if (settings.registrationStatus === 'Closed') {
    closedReason = 'Registrations are currently closed by the event organizers.';
  } else if (deadlinePassed) {
    closedReason = 'The registration deadline for Business Meetup 2027 has passed.';
  } else if (capacityReached) {
    closedReason = 'Maximum registration capacity for the event has been reached.';
  }

  return {
    eventName: settings.eventName,
    eventDate: settings.eventDate,
    eventStartTime: settings.eventStartTime,
    eventEndTime: settings.eventEndTime,
    eventStartIso: `${settings.eventDate}T${settings.eventStartTime}:00+05:30`,
    eventEndIso: `${settings.eventDate}T${settings.eventEndTime}:00+05:30`,
    displayDate: formatDisplayDate(settings.eventDate),
    displayTime: `${formatTime12Hour(settings.eventStartTime)} – ${formatTime12Hour(settings.eventEndTime)} IST`,
    venue: settings.venue,
    registrationStatus: settings.registrationStatus,
    registrationDeadline: settings.registrationDeadline,
    maxCapacity: settings.maxCapacity,
    isRegistrationOpen,
    closedReason,
    organizerEmail: settings.organizerEmail || envConfig.organizerEmail || '',
    organizerPhone: settings.organizerPhone || envConfig.organizerPhone || '',
    announcementMessage: settings.announcementMessage || '',
  };
}

module.exports = {
  formatTime12Hour,
  formatDisplayDate,
  getOrCreateEventSettings,
  getPublicEventInfo,
};
