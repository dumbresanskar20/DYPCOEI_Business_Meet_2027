import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Gift,
  Handshake,
  Lightbulb,
  MapPin,
  Maximize2,
  Network,
  Rocket,
  Share2,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { EventCountdown } from '../components/home/EventCountdown';
import { useEventInfo } from '../hooks/useEventInfo';
import {
  EVENT_HIGHLIGHTS,
  WHY_ATTEND_ITEMS,
  type EventHighlightItem,
} from '../utils/constants';
import invitationImage from '../assets/images/DYPCOEI_BUSINESSMEET_INVITATION.jpeg';

// Editable institutional pillars (no invented statistics, funding figures, or unverified claims)
const INCUBATION_CENTRE_PILLARS = [
  {
    title: 'Entrepreneurship Development',
    description:
      'Nurturing entrepreneurial thinking and structured venture-building skills among aspiring founders and emerging enterprises.',
    icon: Rocket,
  },
  {
    title: 'Startup Support & Innovation',
    description:
      'Encouraging innovative business ideas and providing a constructive ecosystem for early-stage initiatives to grow responsibly.',
    icon: Lightbulb,
  },
  {
    title: 'Business Development & Industry Collaboration',
    description:
      'Strengthening meaningful partnerships between academia, established enterprises, and industry leaders for mutual growth.',
    icon: Building2,
  },
  {
    title: 'Professional Networking & Student-Entrepreneur Connect',
    description:
      'Bridging students, innovators, and seasoned entrepreneurs through purposeful forums, knowledge exchange, and mentorship.',
    icon: Network,
  },
];

function renderHighlightIcon(iconKey: EventHighlightItem['iconKey']) {
  switch (iconKey) {
    case 'users':
      return <Users className="h-7 w-7 text-gold-light" aria-hidden="true" />;
    case 'handshake':
      return <Handshake className="h-7 w-7 text-gold-light" aria-hidden="true" />;
    case 'network':
      return <Share2 className="h-7 w-7 text-gold-light" aria-hidden="true" />;
    case 'gift':
      return <Gift className="h-7 w-7 text-gold-light" aria-hidden="true" />;
  }
}

export function HomePage() {
  const { eventInfo } = useEventInfo();
  const [invitationModalOpen, setInvitationModalOpen] = useState(false);

  useEffect(() => {
    if (!invitationModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInvitationModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [invitationModalOpen]);

  return (
    <PublicLayout eventInfo={eventInfo}>
      {/* SECTION 3 & 4: HERO SECTION WITH LIVE COUNTDOWN */}
      <section
        id="home"
        className="relative overflow-hidden border-b-4 border-gold-royal bg-gradient-to-b from-navy-dark via-navy-primary to-navy-royal px-4 py-7 text-white sm:px-6 sm:py-10"
      >
        {/* Subtle decorative corner framing */}
        <div
          className="pointer-events-none absolute inset-3 rounded-xl border border-gold-royal/25 sm:inset-5"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 mx-auto max-w-4xl text-center"
        >
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold-royal bg-navy-dark/80 shadow-lg">
            <Handshake className="h-6 w-6 text-gold-light" aria-hidden="true" />
          </div>

          <p className="text-xs font-semibold tracking-[0.22em] text-gold-light uppercase sm:text-sm">
            Organized by <span className="text-white">DYPCOEI Incubation Centre</span>{' '}
            <span className="text-gold-light">in association with Tays4Business</span>
          </p>

          <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-wider text-white uppercase sm:text-5xl">
            {eventInfo.eventName.toUpperCase()}
          </h2>

          {/* Golden decorative divider */}
          <div className="mx-auto my-3 flex max-w-xs items-center justify-center gap-3">
            <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-gold-royal" />
            <Sparkles className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-gold-royal" />
          </div>

          <p className="font-display text-base font-semibold tracking-[0.16em] text-gold-light uppercase sm:text-xl">
            Connect &bull; Collaborate &bull; Grow
          </p>

          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            We are delighted to invite you to an exclusive Business Meetup, bringing together 50+
            esteemed business owners, industry leaders and innovators for a day of networking,
            knowledge sharing and collaboration.
          </p>

          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/registration"
              className="inline-flex items-center gap-2.5 rounded-md border-2 border-gold-light bg-gradient-to-r from-gold-royal to-gold-light px-7 py-3.5 text-sm font-bold tracking-wide text-navy-dark uppercase shadow-lg transition-transform hover:-translate-y-0.5 sm:text-base"
            >
              Register Now
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>

            <a
              href="#event-details"
              className="inline-flex items-center gap-2 rounded-md border border-gold-royal/60 bg-navy-dark/50 px-6 py-3.5 text-sm font-semibold text-gold-light transition-colors hover:bg-navy-dark"
            >
              View Event Details
            </a>
          </div>

          {!eventInfo.isRegistrationOpen && (
            <p className="mx-auto mt-4 max-w-lg rounded-md border border-gold-light/50 bg-navy-dark/90 px-4 py-2 text-xs font-medium text-gold-light">
              {eventInfo.closedReason}
            </p>
          )}

          {/* Live Countdown Timer (IST) */}
          <EventCountdown
            eventStartIso={eventInfo.eventStartIso}
            eventEndIso={eventInfo.eventEndIso}
          />
        </motion.div>
      </section>

      {/* SECTION 5: EVENT DETAILS */}
      <section id="event-details" className="bg-white px-4 py-14 sm:px-6 lg:py-18">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-navy-royal uppercase">
              Schedule &amp; Venue
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy-primary sm:text-3xl">
              Event Information
            </h2>
            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gold-royal" />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg border border-gold-royal/40 bg-ivory/60 p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    Event Name
                  </p>
                  <p className="mt-0.5 text-base font-bold text-navy-primary">
                    {eventInfo.eventName}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gold-royal/40 bg-ivory/60 p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                  <Calendar className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    Date
                  </p>
                  <p className="mt-0.5 text-base font-bold text-navy-primary">
                    {eventInfo.displayDate}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gold-royal/40 bg-ivory/60 p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    Time
                  </p>
                  <p className="mt-0.5 text-base font-bold text-navy-primary">
                    {eventInfo.displayTime}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gold-royal/40 bg-ivory/60 p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    Venue
                  </p>
                  <p className="mt-0.5 text-base font-bold text-navy-primary">{eventInfo.venue}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gold-royal/40 bg-ivory/60 p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    Expected Participants
                  </p>
                  <p className="mt-0.5 text-base font-bold text-navy-primary">
                    50+ Business Owners, Industry Leaders and Innovators
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gold-royal/40 bg-ivory/60 p-6 shadow-xs transition-shadow hover:shadow-md">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    Organized By
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-navy-primary">
                    DYPCOEI Incubation Centre
                  </p>
                  <p className="text-xs font-medium text-navy-royal">
                    In association with Tays4Business
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: ABOUT DYPCOEI INCUBATION CENTRE */}
      <section
        id="about-incubation-centre"
        className="border-y border-gold-royal/25 bg-ivory px-4 py-14 sm:px-6 lg:py-18"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-navy-royal uppercase">
              Institutional Initiative
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy-primary sm:text-3xl">
              About DYPCOEI Incubation Centre
            </h2>
            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gold-royal" />
            <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
              DYPCOEI Incubation Centre is dedicated to fostering entrepreneurship development,
              supporting innovation, and building a vibrant bridge between students, emerging
              founders, and the broader business community. Through startup support, business
              development initiatives, industry collaboration, and professional networking, the
              centre encourages innovative business ideas and practical enterprise growth.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {INCUBATION_CENTRE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex gap-4 rounded-lg border border-gold-royal/35 bg-white p-6 shadow-xs"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-gold-royal bg-navy-primary text-gold-light">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-navy-primary">{pillar.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: ABOUT BUSINESS MEETUP */}
      <section id="about-event" className="bg-white px-4 py-14 sm:px-6 lg:py-18">
        <div className="mx-auto max-w-4xl rounded-xl border-2 border-gold-royal/45 bg-gradient-to-br from-ivory to-white p-8 text-center shadow-sm sm:p-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-navy-royal uppercase">
            Purpose &amp; Vision
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-navy-primary sm:text-3xl">
            About Business Meetup 2027
          </h2>
          <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gold-royal" />

          <p className="mt-5 text-sm leading-relaxed text-slate-700 sm:text-base">
            Business Meetup 2027 brings together business owners, entrepreneurs, industry leaders,
            and innovators under one roof to build meaningful professional connections, exchange
            practical business knowledge, explore collaboration opportunities, and encourage
            sustainable business development.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
            Organized by DYPCOEI Incubation Centre in association with Tays4Business, this curated
            gathering is designed to spark constructive dialogue and long-term enterprise value.
          </p>
        </div>
      </section>

      {/* SECTION 8: EVENT HIGHLIGHTS */}
      <section
        id="event-highlights"
        className="border-y border-gold-royal/25 bg-ivory px-4 py-14 sm:px-6 lg:py-18"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-navy-royal uppercase">
              Program Keystones
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy-primary sm:text-3xl">
              Event Highlights
            </h2>
            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gold-royal" />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EVENT_HIGHLIGHTS.map((item) => (
              <div
                key={item.id}
                className="flex flex-col items-center rounded-lg border border-gold-royal/45 bg-white p-6 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-royal bg-navy-primary shadow-sm">
                  {renderHighlightIcon(item.iconKey)}
                </div>
                <h3 className="mt-4 text-base font-bold text-navy-primary">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: WHY ATTEND */}
      <section id="why-attend" className="bg-white px-4 py-14 sm:px-6 lg:py-18">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-navy-royal uppercase">
              Participant Value
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-navy-primary sm:text-3xl">
              Why Attend?
            </h2>
            <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gold-royal" />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_ATTEND_ITEMS.map((reason) => (
              <div
                key={reason}
                className="flex items-center gap-3.5 rounded-lg border border-navy-primary/15 bg-ivory/50 px-5 py-4 transition-colors hover:border-gold-royal"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-royal" aria-hidden="true" />
                <span className="text-sm font-semibold text-navy-primary sm:text-base">
                  {reason}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: OFFICIAL INVITATION */}
      <section
        id="official-invitation"
        className="border-t border-gold-royal/25 bg-ivory px-4 py-14 sm:px-6 lg:py-18"
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-navy-royal uppercase">
            Event Invitation
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-navy-primary sm:text-3xl">
            Official Invitation
          </h2>
          <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-gold-royal" />

          <div className="mx-auto mt-8 max-w-lg overflow-hidden rounded-xl border-2 border-gold-royal bg-white p-3 shadow-lg">
            <button
              type="button"
              onClick={() => setInvitationModalOpen(true)}
              className="block w-full cursor-zoom-in overflow-hidden rounded-lg focus:outline-none"
              aria-label="Open full-screen preview of Business Meetup 2027 Official Invitation"
            >
              <img
                src={invitationImage}
                alt="Business Meetup 2027 Official Invitation Card"
                className="mx-auto h-auto w-full rounded-lg object-contain transition-transform duration-200 hover:scale-[1.01]"
              />
            </button>
            <div className="mt-3 flex flex-col items-center justify-between gap-2 border-t border-slate-200 px-2 pt-3 sm:flex-row">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <Compass className="h-4 w-4 text-gold-royal" aria-hidden="true" />
                Official Invitation Card
              </span>
              <button
                type="button"
                onClick={() => setInvitationModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-navy-primary px-3.5 py-1.5 text-xs font-semibold text-gold-light transition-colors hover:bg-navy-royal"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Full-Screen Preview
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: REGISTRATION CALL TO ACTION */}
      <section className="border-t-2 border-gold-royal bg-gradient-to-r from-navy-dark via-navy-primary to-navy-royal px-4 py-14 text-center text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <TrendingUp className="mx-auto h-9 w-9 text-gold-light" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-bold text-gold-light sm:text-3xl">
            Join Business Meetup 2027
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/95 sm:text-lg">
            Let&rsquo;s come together to build strong business connections, explore new opportunities
            and be a part of a progressive community.
          </p>
          <p className="mt-2 text-sm font-medium text-gold-light sm:text-base">
            Your presence will add great value to the event.
          </p>
          <div className="mt-8">
            <Link
              to="/registration"
              className="inline-flex items-center gap-2.5 rounded-md border-2 border-gold-light bg-gradient-to-r from-gold-royal to-gold-light px-8 py-3.5 text-sm font-bold tracking-wide text-navy-dark uppercase shadow-lg transition-transform hover:-translate-y-0.5 sm:text-base"
            >
              Register Now
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Accessible Full-Screen Invitation Preview Modal */}
      {invitationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Official Invitation Full-Screen Preview"
          onClick={() => setInvitationModalOpen(false)}
        >
          <div
            className="relative max-h-[92vh] max-w-3xl overflow-auto rounded-xl border-2 border-gold-royal bg-navy-dark p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setInvitationModalOpen(false)}
              className="absolute top-4 right-4 z-10 inline-flex items-center gap-1 rounded-md bg-navy-primary/90 px-3 py-1.5 text-xs font-semibold text-gold-light shadow hover:bg-navy-royal"
              aria-label="Close full-screen invitation preview"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Close
            </button>
            <img
              src={invitationImage}
              alt="Business Meetup 2027 Official Invitation Full-Screen View"
              className="max-h-[84vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
