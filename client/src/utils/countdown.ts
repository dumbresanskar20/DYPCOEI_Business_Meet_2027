export interface CountdownResult {
  status: 'upcoming' | 'live' | 'ended';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  message: string;
}

export function calculateIstCountdown(
  eventStartIso = '2027-01-09T09:00:00+05:30',
  eventEndIso = '2027-01-09T16:00:00+05:30',
  nowMs: number = Date.now()
): CountdownResult {
  const startMs = Date.parse(eventStartIso);
  const endMs = Date.parse(eventEndIso);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return {
      status: 'upcoming',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      message: 'Event schedule will be announced soon.',
    };
  }

  if (nowMs >= endMs) {
    return {
      status: 'ended',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      message: 'Business Meetup 2027 has concluded. Thank you to all participants.',
    };
  }

  if (nowMs >= startMs) {
    return {
      status: 'live',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      message: 'Business Meetup 2027 is currently underway at DYPCOEI!',
    };
  }

  const diffSeconds = Math.floor((startMs - nowMs) / 1000);
  const days = Math.floor(diffSeconds / 86400);
  const hours = Math.floor((diffSeconds % 86400) / 3600);
  const minutes = Math.floor((diffSeconds % 3600) / 60);
  const seconds = diffSeconds % 60;

  return {
    status: 'upcoming',
    days,
    hours,
    minutes,
    seconds,
    message: 'Countdown to 9 January 2027, 9:00 AM IST',
  };
}
