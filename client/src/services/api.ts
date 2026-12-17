import axios from 'axios';
import type { PublicEventInfo } from '../utils/constants';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

// Held strictly in memory (never localStorage/sessionStorage)
let inMemoryCsrfToken = '';

export function setCsrfToken(token: string) {
  inMemoryCsrfToken = token || '';
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && inMemoryCsrfToken) {
    config.headers['X-CSRF-Token'] = inMemoryCsrfToken;
  }
  return config;
});

export interface RegistrationPayload {
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email: string;
  city: string;
  state: string;
  businessName: string;
  designation: string;
  businessCategory: string;
  customBusinessCategory?: string;
  companyWebsite?: string;
  businessAddress: string;
  privacyConsent: boolean;
  futureCommunicationConsent: boolean;
}

export interface RegistrationConfirmationData {
  registrationId: string;
  fullName: string;
  designation: string;
  businessName: string;
  eventName: string;
  displayDate: string;
  displayTime: string;
  venue: string;
  whatsappGroupUrl: string;
  createdAt: string;
}

export interface SubmitRegistrationResponse {
  success: boolean;
  message: string;
  confirmation: RegistrationConfirmationData;
  emailNotification: {
    sent: boolean;
    configured: boolean;
  };
}

export interface RegistrationRecord {
  _id: string;
  registrationId: string;
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email: string;
  city: string;
  state: string;
  businessName: string;
  designation: string;
  businessCategory: string;
  companyWebsite: string;
  businessAddress: string;
  privacyConsent: boolean;
  futureCommunicationConsent: boolean;
  consentTimestamp: string;
  consentWithdrawnAt: string | null;
  consentPolicyVersion: string;
  registrationStatus: 'Confirmed' | 'Cancelled';
  attendanceStatus: 'Not Checked In' | 'Attended' | 'Absent';
  attendanceMarkedAt: string | null;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: string;
  lastLogin: string | null;
}

export interface DashboardResponse {
  success: boolean;
  stats: {
    totalRegistrations: number;
    todaysRegistrations: number;
    confirmedRegistrations: number;
    cancelledRegistrations: number;
    totalBusinessCategories: number;
    totalCities: number;
    totalStates: number;
    attendedParticipants: number;
    optedInFutureCommunication: number;
  };
  recentRegistrations: RegistrationRecord[];
  charts: {
    topCategories: Array<{ name: string; count: number }>;
    statusBreakdown: Array<{ name: string; count: number }>;
  };
}

export interface AnalyticsResponse {
  success: boolean;
  analytics: {
    byCategory: Array<{ name: string; count: number }>;
    byCity: Array<{ name: string; count: number }>;
    byState: Array<{ name: string; count: number }>;
    dailyTrends: Array<{ date: string; count: number }>;
    byRegistrationStatus: Array<{ name: string; count: number }>;
    byAttendanceStatus: Array<{ name: string; count: number }>;
    consentBreakdown: {
      optedIn: number;
      notOptedIn: number;
    };
  };
}

export interface RegistrationsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  businessCategory?: string;
  city?: string;
  state?: string;
  registrationDate?: string;
  registrationStatus?: string;
  attendanceStatus?: string;
  futureCommunicationConsent?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  ids?: string;
}

export interface RegistrationsListResponse {
  success: boolean;
  registrations: RegistrationRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filterOptions: {
    categories: string[];
    cities: string[];
    states: string[];
  };
}

export interface EventSettingsRecord {
  _id?: string;
  eventName: string;
  eventDate: string;
  eventStartTime: string;
  eventEndTime: string;
  venue: string;
  registrationStatus: 'Open' | 'Closed';
  registrationDeadline: string | null;
  maxCapacity: number | null;
  organizerEmail: string;
  organizerPhone: string;
  announcementMessage: string;
  dataRetentionDays: number;
}

export async function fetchPublicEvent(): Promise<PublicEventInfo> {
  const { data } = await apiClient.get<{ success: boolean; event: PublicEventInfo }>('/event');
  return data.event;
}

export async function submitPublicRegistration(
  payload: RegistrationPayload
): Promise<SubmitRegistrationResponse> {
  const { data } = await apiClient.post<SubmitRegistrationResponse>('/registrations', payload);
  return data;
}

export async function adminLogin(email: string, password: string): Promise<AdminUser> {
  const { data } = await apiClient.post<{
    success: boolean;
    admin: AdminUser;
    csrfToken: string;
  }>('/admin/login', { email, password });
  setCsrfToken(data.csrfToken);
  return data.admin;
}

export async function adminLogout(): Promise<void> {
  try {
    await apiClient.post('/admin/logout');
  } finally {
    setCsrfToken('');
  }
}

export async function fetchAdminMe(): Promise<AdminUser> {
  const { data } = await apiClient.get<{
    success: boolean;
    admin: AdminUser;
    csrfToken: string;
  }>('/admin/me');
  setCsrfToken(data.csrfToken);
  return data.admin;
}

export async function fetchDashboardStats(): Promise<DashboardResponse> {
  const { data } = await apiClient.get<DashboardResponse>('/admin/dashboard');
  return data;
}

export async function fetchAnalytics(): Promise<AnalyticsResponse['analytics']> {
  const { data } = await apiClient.get<AnalyticsResponse>('/admin/analytics');
  return data.analytics;
}

export async function fetchAdminRegistrations(
  params: RegistrationsQueryParams
): Promise<RegistrationsListResponse> {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  );
  const { data } = await apiClient.get<RegistrationsListResponse>('/admin/registrations', {
    params: cleanParams,
  });
  return data;
}

export async function updateAdminRegistration(
  id: string,
  payload: Partial<RegistrationPayload> & {
    registrationStatus?: 'Confirmed' | 'Cancelled';
    attendanceStatus?: 'Not Checked In' | 'Attended' | 'Absent';
    adminNotes?: string;
    futureCommunicationConsent?: boolean;
  }
): Promise<RegistrationRecord> {
  const { data } = await apiClient.patch<{ success: boolean; registration: RegistrationRecord }>(
    `/admin/registrations/${id}`,
    payload
  );
  return data.registration;
}

export async function deleteAdminRegistration(id: string): Promise<void> {
  await apiClient.delete(`/admin/registrations/${id}`);
}

export async function updateRegistrationAttendance(
  id: string,
  attendanceStatus: 'Not Checked In' | 'Attended' | 'Absent'
): Promise<RegistrationRecord> {
  const { data } = await apiClient.patch<{ success: boolean; registration: RegistrationRecord }>(
    `/admin/registrations/${id}/attendance`,
    { attendanceStatus }
  );
  return data.registration;
}

export async function updateRegistrationConsent(
  id: string,
  futureCommunicationConsent: boolean
): Promise<RegistrationRecord> {
  const { data } = await apiClient.patch<{ success: boolean; registration: RegistrationRecord }>(
    `/admin/registrations/${id}/consent`,
    { futureCommunicationConsent }
  );
  return data.registration;
}

export async function downloadExportFile(
  format: 'excel' | 'csv',
  params: RegistrationsQueryParams
): Promise<void> {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  );
  const response = await apiClient.get<Blob>(`/admin/export/${format}`, {
    params: cleanParams,
    responseType: 'blob',
  });

  const ext = format === 'excel' ? 'xlsx' : 'csv';
  const filename = `business-meetup-2027-registrations-${new Date().toISOString().slice(0, 10)}.${ext}`;
  const blobUrl = URL.createObjectURL(response.data);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(blobUrl);
}

export async function fetchAdminSettings(): Promise<EventSettingsRecord> {
  const { data } = await apiClient.get<{ success: boolean; settings: EventSettingsRecord }>(
    '/admin/event-settings'
  );
  return data.settings;
}

export async function updateAdminSettings(
  payload: Partial<EventSettingsRecord>
): Promise<EventSettingsRecord> {
  const { data } = await apiClient.patch<{ success: boolean; settings: EventSettingsRecord }>(
    '/admin/event-settings',
    payload
  );
  return data.settings;
}
