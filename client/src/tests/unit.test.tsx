import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { calculateIstCountdown } from '../utils/countdown';
import { BUSINESS_CATEGORIES, INDIAN_STATES_AND_UTS } from '../utils/constants';
import { registrationFormSchema } from '../schemas/registrationSchema';
import { InstitutionalHeader } from '../components/layout/InstitutionalHeader';

describe('Business Meetup 2027 Frontend Unit Tests', () => {
  it('provides all 28 Indian states and 8 union territories (36 total) and all 31 business categories', () => {
    expect(INDIAN_STATES_AND_UTS).toHaveLength(36);
    expect(INDIAN_STATES_AND_UTS).toContain('Maharashtra');
    expect(INDIAN_STATES_AND_UTS).toContain('Ladakh');
    expect(INDIAN_STATES_AND_UTS).toContain('Delhi');

    expect(BUSINESS_CATEGORIES).toHaveLength(31);
    expect(BUSINESS_CATEGORIES).toContain('Other');
    expect(BUSINESS_CATEGORIES).toContain('Artificial Intelligence & Machine Learning');
  });

  it('computes IST countdown accurately for upcoming, live, and ended event windows', () => {
    const startIso = '2027-01-09T09:00:00+05:30';
    const endIso = '2027-01-09T16:00:00+05:30';

    const startMs = Date.parse(startIso);
    const deltaMs = (1 * 86400 + 2 * 3600 + 3 * 60 + 4) * 1000;
    const upcoming = calculateIstCountdown(startIso, endIso, startMs - deltaMs);
    expect(upcoming.status).toBe('upcoming');
    expect(upcoming.days).toBe(1);
    expect(upcoming.hours).toBe(2);
    expect(upcoming.minutes).toBe(3);
    expect(upcoming.seconds).toBe(4);

    const live = calculateIstCountdown(startIso, endIso, startMs + 3600 * 1000);
    expect(live.status).toBe('live');

    const ended = calculateIstCountdown(startIso, endIso, Date.parse(endIso) + 1000);
    expect(ended.status).toBe('ended');
  });

  it('validates registration schema rules including Other category, safe URLs, and optional consent', () => {
    const valid = registrationFormSchema.safeParse({
      fullName: 'Aarav Sharma',
      mobileNumber: '+91 9823012345',
      whatsappSameAsMobile: true,
      whatsappNumber: '+91 9823012345',
      email: 'aarav@example.com',
      city: 'Pune',
      state: 'Maharashtra',
      businessName: 'Sharma Precision Works',
      designation: 'Managing Director',
      businessCategory: 'Manufacturing',
      customBusinessCategory: '',
      companyWebsite: 'sharmaprecision.in',
      businessAddress: 'Plot 14, Chakan MIDC, Pune 410501',
      privacyConsent: true,
      futureCommunicationConsent: false,
    });
    expect(valid.success).toBe(true);

    const missingOther = registrationFormSchema.safeParse({
      fullName: 'Aarav Sharma',
      mobileNumber: '+91 9823012345',
      whatsappSameAsMobile: false,
      whatsappNumber: '+91 9823012345',
      email: 'aarav@example.com',
      city: 'Pune',
      state: 'Maharashtra',
      businessName: 'Sharma Precision Works',
      designation: 'Founder',
      businessCategory: 'Other',
      customBusinessCategory: '',
      companyWebsite: 'javascript:alert(1)',
      businessAddress: 'Plot 14, Chakan MIDC, Pune',
      privacyConsent: true,
      futureCommunicationConsent: false,
    });
    expect(missingOther.success).toBe(false);
    if (!missingOther.success) {
      const paths = missingOther.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('customBusinessCategory');
      expect(paths).toContain('companyWebsite');
    }
  });

  it('renders coded InstitutionalHeader with real HTML text and the 3 official logos (no header reference image)', () => {
    const { container } = render(<InstitutionalHeader />);

    expect(
      screen.getByText(/Dr\. D\. Y\. Patil College of Engineering & Innovation/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/DYPCOEI INCUBATION CENTRE/i)).toBeInTheDocument();
    expect(screen.getByText(/Varale, Talegaon, Pune/i)).toBeInTheDocument();

    const images = container.querySelectorAll('img');
    expect(images).toHaveLength(3);
    for (const img of images) {
      expect(img.getAttribute('src')).not.toContain('website-header-reference');
    }
  });
});
