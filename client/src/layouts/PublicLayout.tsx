import { useState, type ReactNode } from 'react';
import { InstitutionalHeader } from '../components/layout/InstitutionalHeader';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PrivacyPolicyModal } from '../components/common/PrivacyPolicyModal';
import type { PublicEventInfo } from '../utils/constants';

interface PublicLayoutProps {
  eventInfo: PublicEventInfo;
  children: ReactNode;
}

export function PublicLayout({ eventInfo, children }: PublicLayoutProps) {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-navy-dark">
      <InstitutionalHeader />
      <Navbar />

      {eventInfo.announcementMessage && (
        <div
          role="status"
          className="no-print border-b border-gold-royal/40 bg-gold-light/30 px-4 py-2 text-center text-xs font-medium text-navy-dark sm:text-sm"
        >
          {eventInfo.announcementMessage}
        </div>
      )}

      <main className="flex-1">{children}</main>

      <Footer
        eventInfo={eventInfo}
        onOpenPrivacyPolicy={() => setPrivacyOpen(true)}
      />

      <PrivacyPolicyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        organizerEmail={eventInfo.organizerEmail}
      />
    </div>
  );
}
