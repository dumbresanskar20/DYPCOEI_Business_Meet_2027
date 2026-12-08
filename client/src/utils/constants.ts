export const INDIAN_STATES_AND_UTS: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const BUSINESS_CATEGORIES: string[] = [
  'Manufacturing',
  'Information Technology & Software',
  'Artificial Intelligence & Machine Learning',
  'Engineering & Automation',
  'Automobile & Automotive',
  'Construction & Infrastructure',
  'Real Estate',
  'Retail & Wholesale',
  'E-Commerce',
  'Food & Beverages',
  'Agriculture & Agritech',
  'Healthcare & Pharmaceuticals',
  'Education & Training',
  'Banking & Finance',
  'Insurance',
  'Consultancy & Professional Services',
  'Digital Marketing & Advertising',
  'Media & Entertainment',
  'Textile & Fashion',
  'Logistics & Transportation',
  'Travel & Hospitality',
  'Renewable Energy',
  'Electrical & Electronics',
  'Import & Export',
  'Chemical Industry',
  'Packaging & Printing',
  'Event Management',
  'Legal Services',
  'Architecture & Interior Design',
  'Startup & Entrepreneurship',
  'Other',
];

export interface PublicEventInfo {
  eventName: string;
  eventDate: string;
  eventStartTime: string;
  eventEndTime: string;
  eventStartIso: string;
  eventEndIso: string;
  displayDate: string;
  displayTime: string;
  venue: string;
  registrationStatus: 'Open' | 'Closed';
  registrationDeadline: string | null;
  maxCapacity: number | null;
  isRegistrationOpen: boolean;
  closedReason: string;
  organizerEmail: string;
  organizerPhone: string;
  announcementMessage: string;
}

export const DEFAULT_EVENT_INFO: PublicEventInfo = {
  eventName: 'Business Meetup 2027',
  eventDate: '2027-01-09',
  eventStartTime: '09:00',
  eventEndTime: '16:00',
  eventStartIso: '2027-01-09T09:00:00+05:30',
  eventEndIso: '2027-01-09T16:00:00+05:30',
  displayDate: 'Saturday, 9th January 2027',
  displayTime: '9:00 AM – 4:00 PM IST',
  venue: 'Seminar Hall (106), DYPCOEI, Varale, Talegaon, Pune',
  registrationStatus: 'Open',
  registrationDeadline: null,
  maxCapacity: null,
  isRegistrationOpen: true,
  closedReason: '',
  organizerEmail: '',
  organizerPhone: '',
  announcementMessage: '',
};

export interface EventHighlightItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'users' | 'handshake' | 'network' | 'gift';
}

export const EVENT_HIGHLIGHTS: EventHighlightItem[] = [
  {
    id: 'ic-presentation',
    title: 'IC Members Presentation',
    description:
      'Insights from DYPCOEI Incubation Centre members on incubation initiatives and industry synergy.',
    iconKey: 'users',
  },
  {
    id: 'business-presentations',
    title: 'Business Owner Presentations',
    description:
      'Focused showcase where business owners share capabilities, solutions, and growth vision.',
    iconKey: 'handshake',
  },
  {
    id: 'networking',
    title: 'Networking Opportunities',
    description:
      'Direct one-on-one interaction with 50+ entrepreneurs, leaders, and innovators.',
    iconKey: 'network',
  },
  {
    id: 'gift-distribution',
    title: 'Gift Distribution',
    description:
      'Thoughtful token of appreciation presented to participating dignitaries and business owners.',
    iconKey: 'gift',
  },
];

export const WHY_ATTEND_ITEMS: string[] = [
  'Business Networking',
  'Knowledge Sharing',
  'Industry Collaboration',
  'Business Growth Opportunities',
  'Professional Connections',
  'Entrepreneurship Development',
  'Exploring New Opportunities',
];
