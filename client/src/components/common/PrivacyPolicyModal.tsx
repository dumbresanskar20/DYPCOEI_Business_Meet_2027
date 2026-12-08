import { useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  organizerEmail?: string;
}

export function PrivacyPolicyModal({ isOpen, onClose, organizerEmail }: PrivacyPolicyModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-lg border-2 border-gold-royal bg-white p-6 text-navy-dark shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gold-royal/30 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-primary text-gold-light">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="privacy-policy-title" className="font-display text-xl font-bold text-navy-primary">
                Privacy Policy &amp; Data Protection Notice
              </h2>
              <p className="text-xs text-slate-600">
                Policy Version 1.0-2027 &bull; Subject to Organizer Approval Before Production
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-600 transition-colors hover:bg-ivory hover:text-navy-primary"
            aria-label="Close privacy policy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-700">
          <p className="rounded-md border border-gold-royal/40 bg-ivory px-3.5 py-2.5 text-xs text-navy-primary">
            <strong>Notice:</strong> This privacy notice serves as the registration data governance
            framework for Business Meetup 2027 and remains subject to formal review and approval by
            DYPCOEI Incubation Centre organizers prior to production deployment.
          </p>

          <section>
            <h3 className="font-semibold text-navy-primary">1. Data Collected &amp; Purpose</h3>
            <p className="mt-1">
              We collect only the 11 participant and business details submitted on the Business
              Meetup 2027 registration form (name, contact numbers, email, city, state, business
              name, designation, category, optional website, and business address) strictly for
              registration management, badge/check-in verification, event coordination, and
              aggregate reporting.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-navy-primary">2. Communication Consent</h3>
            <p className="mt-1">
              Essential event-related communication (such as registration confirmation and schedule
              updates) is based on your event registration. Future promotional, networking, or
              incubation centre updates via email, phone, or WhatsApp are sent{' '}
              <strong>only if you explicitly select the optional future communication consent</strong>.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-navy-primary">
              3. Withdrawing Consent &amp; Data Deletion
            </h3>
            <p className="mt-1">
              Participants may withdraw consent for future networking/event communications or request
              correction or deletion of their registration data at any time by contacting the
              DYPCOEI Incubation Centre organizers
              {organizerEmail ? ` at ${organizerEmail}` : ''}. Administrators can immediately record
              consent withdrawal or remove records in the secure portal.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-navy-primary">4. Security &amp; Retention</h3>
            <p className="mt-1">
              Registration records are stored securely in MongoDB Atlas with restricted
              administrative access, encrypted transport, audit logging, and configurable retention
              controls. Participant lists are never exposed publicly or sold to third parties.
            </p>
          </section>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-navy-primary px-5 py-2 text-sm font-semibold text-gold-light transition-colors hover:bg-navy-royal"
          >
            Close Notice
          </button>
        </div>
      </div>
    </div>
  );
}
