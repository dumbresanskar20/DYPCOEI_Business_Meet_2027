import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Printer,
  FileDown,
  Home,
  Calendar,
  Clock,
  MapPin,
  Building2,
  User,
  Hash,
  MailCheck,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';
import type { RegistrationConfirmationData } from '../../services/api';

interface RegistrationConfirmationProps {
  confirmation: RegistrationConfirmationData;
  emailSent: boolean;
}

function WhatsAppInvitation({ url }: { url: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <div className="no-print mt-4 text-center">
      <dialog
        ref={dialogRef}
        aria-labelledby="invitation-title"
        aria-describedby="invitation-message"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-t-4 border-gold-royal bg-white p-6 text-navy-primary shadow-2xl backdrop:bg-navy-dark/70 sm:p-8"
      >
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" aria-hidden="true" />
        <h3 id="invitation-title" className="mt-4 font-display text-xl font-bold">
          Registration successful
        </h3>
        <p id="invitation-message" className="mt-2 text-sm leading-relaxed text-slate-700">
          Please join the WhatsApp group for further details about Business Meetup 2027.
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Join WhatsApp Group
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <p className="mt-3 select-all break-all text-xs leading-relaxed text-slate-600">{url}</p>
        <form method="dialog" className="mt-4">
          <button className="rounded-md px-4 py-3 text-sm font-semibold hover:bg-slate-100">
            View Confirmation
          </button>
        </form>
      </dialog>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 underline underline-offset-4"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        Join WhatsApp Group
      </a>
    </div>
  );
}

export function RegistrationConfirmation({
  confirmation,
  emailSent,
}: RegistrationConfirmationProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="print-confirmation-card overflow-hidden rounded-xl border-2 border-gold-royal bg-white shadow-xl">
        {/* Top Banner */}
        <div className="border-b-2 border-gold-royal bg-gradient-to-r from-navy-dark via-navy-primary to-navy-royal px-6 py-8 text-center text-white">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold-light bg-emerald-600/90 text-white shadow-md">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-wide text-gold-light sm:text-3xl">
            Registration Successful
          </h2>
          <p className="mt-2 text-xs font-semibold tracking-[0.18em] text-white/85 uppercase">
            DYPCOEI Incubation Centre &bull; Tays4Business
          </p>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8">
          <div className="rounded-lg border border-gold-royal/50 bg-ivory px-5 py-4 text-center">
            <p className="text-xs font-semibold tracking-wider text-navy-royal uppercase">
              Unique Registration ID
            </p>
            <p
              data-testid="confirmed-registration-id"
              className="mt-1 font-display text-2xl font-extrabold tracking-widest text-navy-primary sm:text-3xl"
            >
              {confirmation.registrationId}
            </p>
          </div>

          <p className="mt-6 text-center text-sm leading-relaxed text-slate-700 sm:text-base">
            Thank you for registering for Business Meetup 2027. We look forward to welcoming you to
            an exciting day of networking, collaboration and business opportunities.
          </p>

          {confirmation.whatsappGroupUrl && <WhatsAppInvitation url={confirmation.whatsappGroupUrl} />}

          {emailSent && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800">
              <MailCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              A registration confirmation email has been sent to your registered email address.
            </div>
          )}

          {/* Confirmation Details Grid */}
          <dl className="mt-7 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50/60 p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Participant Name</dt>
                <dd className="mt-0.5 text-sm font-bold text-navy-primary">
                  {confirmation.fullName}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Designation</dt>
                <dd className="mt-0.5 text-sm font-bold text-navy-primary">
                  {confirmation.designation}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Business Name</dt>
                <dd className="mt-0.5 text-sm font-bold text-navy-primary">
                  {confirmation.businessName}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Hash className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Event Name</dt>
                <dd className="mt-0.5 text-sm font-semibold text-navy-dark">
                  {confirmation.eventName}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Event Date</dt>
                <dd className="mt-0.5 text-sm font-semibold text-navy-dark">
                  {confirmation.displayDate}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Event Timing</dt>
                <dd className="mt-0.5 text-sm font-semibold text-navy-dark">
                  {confirmation.displayTime}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3 sm:col-span-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-royal" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Venue</dt>
                <dd className="mt-0.5 text-sm font-semibold text-navy-dark">
                  {confirmation.venue}
                </dd>
              </div>
            </div>
          </dl>

          {/* Actions */}
          <div className="no-print mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-navy-primary bg-navy-primary px-5 py-2.5 text-sm font-semibold text-gold-light shadow-sm transition-colors hover:bg-navy-royal"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Confirmation
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-gold-royal bg-ivory px-5 py-2.5 text-sm font-semibold text-navy-primary shadow-sm transition-colors hover:bg-gold-light/40"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Save Confirmation as PDF
            </button>

            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
