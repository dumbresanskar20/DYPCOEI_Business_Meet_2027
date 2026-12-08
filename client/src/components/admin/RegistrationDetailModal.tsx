import { useState, type FormEvent } from 'react';
import axios from 'axios';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import {
  deleteAdminRegistration,
  updateAdminRegistration,
  updateRegistrationAttendance,
  updateRegistrationConsent,
  type RegistrationRecord,
} from '../../services/api';
import { BUSINESS_CATEGORIES, INDIAN_STATES_AND_UTS } from '../../utils/constants';
import {
  formatIstDateTime,
  getSafeWebsiteHref,
  getTelHref,
  getWhatsAppHref,
} from '../../utils/formatters';

interface RegistrationDetailModalProps {
  registration: RegistrationRecord;
  onClose: () => void;
  onUpdated: (updated: RegistrationRecord) => void;
  onDeleted: (deletedId: string) => void;
}

export function RegistrationDetailModal({
  registration,
  onClose,
  onUpdated,
  onDeleted,
}: RegistrationDetailModalProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const isPresetCategory = BUSINESS_CATEGORIES.includes(registration.businessCategory);
  const [formState, setFormState] = useState({
    fullName: registration.fullName,
    mobileNumber: registration.mobileNumber,
    whatsappNumber: registration.whatsappNumber,
    email: registration.email,
    city: registration.city,
    state: registration.state,
    businessName: registration.businessName,
    designation: registration.designation,
    businessCategory: isPresetCategory ? registration.businessCategory : 'Other',
    customBusinessCategory: isPresetCategory ? '' : registration.businessCategory,
    companyWebsite: registration.companyWebsite || '',
    businessAddress: registration.businessAddress,
    registrationStatus: registration.registrationStatus,
    attendanceStatus: registration.attendanceStatus,
    adminNotes: registration.adminNotes || '',
  });

  const safeWebsite = getSafeWebsiteHref(registration.companyWebsite);
  const telHref = getTelHref(registration.mobileNumber);
  const waHref = getWhatsAppHref(registration.whatsappNumber);

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionError('');
    setActionMessage('');
    try {
      const updated = await updateAdminRegistration(registration._id, formState);
      onUpdated(updated);
      setEditing(false);
      setActionMessage('Registration details saved to MongoDB.');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const msg = (error.response?.data as { message?: string } | undefined)?.message;
        setActionError(msg || 'Failed to update registration.');
      } else {
        setActionError('Failed to update registration.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAttendanceChange = async (
    status: 'Not Checked In' | 'Attended' | 'Absent'
  ) => {
    setSaving(true);
    setActionError('');
    setActionMessage('');
    try {
      const updated = await updateRegistrationAttendance(registration._id, status);
      onUpdated(updated);
      setActionMessage(`Attendance marked as "${status}".`);
    } catch {
      setActionError('Failed to update attendance status.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleConsent = async () => {
    setSaving(true);
    setActionError('');
    setActionMessage('');
    try {
      const updated = await updateRegistrationConsent(
        registration._id,
        !registration.futureCommunicationConsent
      );
      onUpdated(updated);
      setActionMessage(
        updated.futureCommunicationConsent
          ? 'Future communication consent set to Opted In.'
          : 'Future communication consent withdrawal recorded.'
      );
    } catch {
      setActionError('Failed to update consent record.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRegistrationStatus = async () => {
    setSaving(true);
    setActionError('');
    setActionMessage('');
    const nextStatus =
      registration.registrationStatus === 'Confirmed' ? 'Cancelled' : 'Confirmed';
    try {
      const updated = await updateAdminRegistration(registration._id, {
        ...formState,
        registrationStatus: nextStatus,
      });
      setFormState((prev) => ({ ...prev, registrationStatus: updated.registrationStatus }));
      onUpdated(updated);
      setActionMessage(`Registration status changed to "${nextStatus}".`);
    } catch {
      setActionError('Failed to update registration status.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setActionError('');
    try {
      await deleteAdminRegistration(registration._id);
      onDeleted(registration._id);
    } catch {
      setActionError('Failed to delete registration.');
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/75 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border-2 border-gold-royal bg-white p-5 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gold-royal/30 pb-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-navy-royal uppercase">
              Registration ID: {registration.registrationId}
            </p>
            <h2 id="detail-modal-title" className="mt-1 font-display text-xl font-bold text-navy-primary">
              {registration.fullName}
            </h2>
            <p className="text-sm text-slate-600">
              {registration.designation} &bull; {registration.businessName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-navy-primary/30 bg-ivory px-3 py-1.5 text-xs font-semibold text-navy-primary hover:bg-gold-light/30"
            >
              <Pencil className="h-3.5 w-3.5" />
              {editing ? 'Cancel Edit' : 'Edit Details'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy-primary"
              aria-label="Close registration details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {actionError && (
          <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
            {actionError}
          </div>
        )}

        {actionMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {editing ? (
          <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">Full Name</label>
                <input
                  type="text"
                  value={formState.fullName}
                  onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">Email</label>
                <input
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={formState.mobileNumber}
                  onChange={(e) => setFormState({ ...formState, mobileNumber: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={formState.whatsappNumber}
                  onChange={(e) => setFormState({ ...formState, whatsappNumber: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">City</label>
                <input
                  type="text"
                  value={formState.city}
                  onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">State</label>
                <select
                  value={formState.state}
                  onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                >
                  {INDIAN_STATES_AND_UTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Business Name
                </label>
                <input
                  type="text"
                  value={formState.businessName}
                  onChange={(e) => setFormState({ ...formState, businessName: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Designation
                </label>
                <input
                  type="text"
                  value={formState.designation}
                  onChange={(e) => setFormState({ ...formState, designation: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Business Category
                </label>
                <select
                  value={formState.businessCategory}
                  onChange={(e) =>
                    setFormState({ ...formState, businessCategory: e.target.value })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              {formState.businessCategory === 'Other' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-dark">
                    Specify Business Category
                  </label>
                  <input
                    type="text"
                    value={formState.customBusinessCategory}
                    onChange={(e) =>
                      setFormState({ ...formState, customBusinessCategory: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Company Website
                </label>
                <input
                  type="url"
                  value={formState.companyWebsite}
                  onChange={(e) => setFormState({ ...formState, companyWebsite: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Business Address
                </label>
                <textarea
                  rows={2}
                  value={formState.businessAddress}
                  onChange={(e) => setFormState({ ...formState, businessAddress: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Registration Status
                </label>
                <select
                  value={formState.registrationStatus}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      registrationStatus: e.target.value as 'Confirmed' | 'Cancelled',
                    })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Attendance Status
                </label>
                <select
                  value={formState.attendanceStatus}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      attendanceStatus: e.target.value as
                        | 'Not Checked In'
                        | 'Attended'
                        | 'Absent',
                    })
                  }
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Not Checked In">Not Checked In</option>
                  <option value="Attended">Attended</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-navy-dark">
                  Internal Administrator Notes
                </label>
                <textarea
                  rows={2}
                  value={formState.adminNotes}
                  onChange={(e) => setFormState({ ...formState, adminNotes: e.target.value })}
                  placeholder="Optional internal notes (not visible publicly)"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-md bg-navy-primary px-5 py-2 text-xs font-semibold text-gold-light hover:bg-navy-royal disabled:opacity-60"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-6">
            {/* Complete Information Grid */}
            <dl className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-ivory/40 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">Mobile Number</dt>
                <dd className="mt-0.5 font-medium text-navy-dark">{registration.mobileNumber}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">WhatsApp Number</dt>
                <dd className="mt-0.5 font-medium text-navy-dark">{registration.whatsappNumber}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">Email Address</dt>
                <dd className="mt-0.5 font-medium text-navy-dark">{registration.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">Location</dt>
                <dd className="mt-0.5 font-medium text-navy-dark">
                  {registration.city}, {registration.state}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">Business Category</dt>
                <dd className="mt-0.5 font-medium text-navy-dark">
                  {registration.businessCategory}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">Company Website</dt>
                <dd className="mt-0.5 font-medium text-navy-dark">
                  {safeWebsite ? (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-navy-royal underline"
                    >
                      {registration.companyWebsite}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold text-slate-500 uppercase">Business Address</dt>
                <dd className="mt-0.5 whitespace-pre-line text-navy-dark">
                  {registration.businessAddress}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Registration Status
                </dt>
                <dd className="mt-1">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      registration.registrationStatus === 'Confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {registration.registrationStatus}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Attendance Status
                </dt>
                <dd className="mt-1">
                  <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-navy-primary">
                    {registration.attendanceStatus}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Registered On (IST)
                </dt>
                <dd className="mt-0.5 text-xs text-slate-700">
                  {formatIstDateTime(registration.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-slate-500 uppercase">
                  Consent Policy &amp; Timestamp
                </dt>
                <dd className="mt-0.5 text-xs text-slate-700">
                  v{registration.consentPolicyVersion} ({formatIstDateTime(registration.consentTimestamp)})
                </dd>
              </div>
              {registration.adminNotes && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500 uppercase">Admin Notes</dt>
                  <dd className="mt-0.5 rounded bg-white p-2 text-xs text-slate-700">
                    {registration.adminNotes}
                  </dd>
                </div>
              )}
            </dl>

            {/* Contact Actions: Event-Related vs Promotional */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-4">
                <h3 className="text-xs font-bold tracking-wider text-navy-primary uppercase">
                  Event-Related Contact
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  For registration verification, venue updates, and event coordination.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {telHref && (
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 rounded bg-navy-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-royal"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                  )}
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  )}
                  <a
                    href={`mailto:${registration.email}`}
                    className="inline-flex items-center gap-1.5 rounded border border-navy-primary px-3 py-1.5 text-xs font-semibold text-navy-primary hover:bg-ivory"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </a>
                  {safeWebsite && (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Website
                    </a>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-gold-royal/40 bg-ivory/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold tracking-wider text-navy-primary uppercase">
                    Future Networking / Promotional Contact
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      registration.futureCommunicationConsent
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {registration.futureCommunicationConsent ? 'Opted In' : 'Not Opted In'}
                  </span>
                </div>

                {registration.futureCommunicationConsent ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Promotional WhatsApp
                      </a>
                    )}
                    <a
                      href={`mailto:${registration.email}`}
                      className="inline-flex items-center gap-1.5 rounded bg-navy-primary px-3 py-1.5 text-xs font-semibold text-gold-light hover:bg-navy-royal"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Networking Email
                    </a>
                  </div>
                ) : (
                  <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-900">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    Promotional / future networking outreach is disabled because this participant
                    has not opted in (or has withdrawn consent).
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleToggleConsent}
                  disabled={saving}
                  className="mt-3 text-xs font-semibold text-navy-royal underline hover:text-navy-primary disabled:opacity-60"
                >
                  {registration.futureCommunicationConsent
                    ? 'Record Consent Withdrawal'
                    : 'Restore Future Communication Consent'}
                </button>
              </div>
            </div>

            {/* Event-Day Attendance & Admin Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 uppercase">Attendance:</span>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleAttendanceChange('Attended')}
                  className="inline-flex items-center gap-1 rounded bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Mark Attended
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleAttendanceChange('Absent')}
                  className="inline-flex items-center gap-1 rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                >
                  <UserX className="h-3.5 w-3.5" />
                  Mark Absent
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleAttendanceChange('Not Checked In')}
                  className="rounded border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  Reset
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleToggleRegistrationStatus}
                  className="rounded border border-amber-500 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-60"
                >
                  {registration.registrationStatus === 'Confirmed'
                    ? 'Cancel Registration'
                    : 'Restore Confirmed'}
                </button>

                {!confirmDelete ? (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1 rounded border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                ) : (
                  <div className="flex items-center gap-2 rounded border border-red-400 bg-red-50 px-2.5 py-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                    <span className="text-xs font-semibold text-red-800">Confirm?</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDelete}
                      className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white hover:bg-red-700"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-xs text-slate-600 underline"
                    >
                      No
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
