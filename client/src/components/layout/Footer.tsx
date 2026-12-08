import { Calendar, Clock, MapPin, Mail, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PublicEventInfo } from '../../utils/constants';

interface FooterProps {
  eventInfo: PublicEventInfo;
  onOpenPrivacyPolicy: () => void;
}

export function Footer({ eventInfo, onOpenPrivacyPolicy }: FooterProps) {
  return (
    <footer className="no-print border-t-4 border-gold-royal bg-navy-dark text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Institutional Identity */}
          <div>
            <p className="font-display text-lg font-bold tracking-wide text-gold-light">
              DYPCOEI Incubation Centre
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/85">
              Dr. D. Y. Patil College of Engineering &amp; Innovation, Varale, Talegaon, Pune
            </p>
            <p className="mt-2 text-sm font-medium text-gold-light/95">
              In association with Tays4Business
            </p>
          </div>

          {/* Event Schedule & Venue */}
          <div>
            <p className="font-display text-sm font-bold tracking-widest text-gold-light uppercase">
              Event Details
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
                <span>{eventInfo.displayDate}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
                <span>{eventInfo.displayTime}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
                <span>{eventInfo.venue}</span>
              </li>
            </ul>
          </div>

          {/* Organizer Contact & Privacy */}
          <div>
            <p className="font-display text-sm font-bold tracking-widest text-gold-light uppercase">
              Organizer Contact &amp; Governance
            </p>
            <div className="mt-3 space-y-2.5 text-sm text-white/85">
              {eventInfo.organizerEmail ? (
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
                  <a
                    href={`mailto:${eventInfo.organizerEmail}`}
                    className="underline decoration-gold-royal/50 underline-offset-4 hover:text-gold-light"
                  >
                    {eventInfo.organizerEmail}
                  </a>
                </p>
              ) : null}

              {eventInfo.organizerPhone ? (
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
                  <a
                    href={`tel:${eventInfo.organizerPhone.replace(/[^\d+]/g, '')}`}
                    className="underline decoration-gold-royal/50 underline-offset-4 hover:text-gold-light"
                  >
                    {eventInfo.organizerPhone}
                  </a>
                </p>
              ) : null}

              {!eventInfo.organizerEmail && !eventInfo.organizerPhone && (
                <p className="text-xs leading-relaxed text-white/70">
                  Official organizer contact details can be configured by event administrators in
                  Event Settings prior to public launch.
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onOpenPrivacyPolicy}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-light underline decoration-gold-royal/60 underline-offset-4 transition-colors hover:text-white"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Privacy Policy
                </button>
                <Link
                  to="/registration"
                  className="text-sm font-medium text-white/90 underline decoration-white/30 underline-offset-4 hover:text-gold-light"
                >
                  Registration Portal
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row">
          <p>&copy; 2027 DYPCOEI Incubation Centre. All rights reserved.</p>
          <p>Business Meetup 2027 &bull; Connect &bull; Collaborate &bull; Grow</p>
        </div>
      </div>
    </footer>
  );
}
