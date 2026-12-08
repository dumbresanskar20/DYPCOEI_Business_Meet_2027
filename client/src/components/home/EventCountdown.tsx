import { useEffect, useState } from 'react';
import { calculateIstCountdown } from '../../utils/countdown';

interface EventCountdownProps {
  eventStartIso?: string;
  eventEndIso?: string;
}

export function EventCountdown({
  eventStartIso = '2027-01-09T09:00:00+05:30',
  eventEndIso = '2027-01-09T16:00:00+05:30',
}: EventCountdownProps) {
  const [countdown, setCountdown] = useState(() =>
    calculateIstCountdown(eventStartIso, eventEndIso)
  );

  useEffect(() => {
    setCountdown(calculateIstCountdown(eventStartIso, eventEndIso));
    const timer = window.setInterval(() => {
      setCountdown(calculateIstCountdown(eventStartIso, eventEndIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [eventStartIso, eventEndIso]);

  if (countdown.status !== 'upcoming') {
    return (
      <div
        className="mx-auto mt-6 max-w-xl rounded-lg border border-gold-royal/60 bg-navy-dark/80 px-6 py-4 text-center text-sm font-medium text-gold-light shadow-lg"
        role="status"
      >
        {countdown.message}
      </div>
    );
  }

  const units = [
    { label: 'Days', value: countdown.days },
    { label: 'Hours', value: countdown.hours },
    { label: 'Minutes', value: countdown.minutes },
    { label: 'Seconds', value: countdown.seconds },
  ];

  return (
    <div className="mt-5" aria-label="Event Countdown Timer (IST)">
      <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-light uppercase">
        Event Starts In (IST)
      </p>
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-2.5 sm:gap-4">
        {units.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-gold-royal/55 bg-navy-dark/85 px-2 py-3 text-center shadow-md sm:px-4 sm:py-4"
          >
            <div className="font-display text-2xl font-bold text-gold-light tabular-nums sm:text-3xl md:text-4xl">
              {String(item.value).padStart(2, '0')}
            </div>
            <div className="mt-1 text-[10px] font-medium tracking-wider text-white/80 uppercase sm:text-xs">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
