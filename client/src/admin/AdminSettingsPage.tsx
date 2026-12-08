import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { AlertCircle, CheckCircle2, Loader2, Save } from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import {
  fetchAdminSettings,
  updateAdminSettings,
  type EventSettingsRecord,
} from '../services/api';

function toDatetimeLocalValue(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<EventSettingsRecord | null>(null);
  const [deadlineLocal, setDeadlineLocal] = useState('');
  const [maxCapText, setMaxCapText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchAdminSettings()
      .then((res) => {
        setSettings(res);
        setDeadlineLocal(toDatetimeLocalValue(res.registrationDeadline));
        setMaxCapText(res.maxCapacity ? String(res.maxCapacity) : '');
      })
      .catch(() => setError('Failed to load event settings.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError('');
    setSuccessMsg('');

    try {
      const updated = await updateAdminSettings({
        eventName: settings.eventName,
        eventDate: settings.eventDate,
        eventStartTime: settings.eventStartTime,
        eventEndTime: settings.eventEndTime,
        venue: settings.venue,
        registrationStatus: settings.registrationStatus,
        registrationDeadline: deadlineLocal ? new Date(deadlineLocal).toISOString() : null,
        maxCapacity: maxCapText.trim() ? Number(maxCapText.trim()) : null,
        organizerEmail: settings.organizerEmail,
        organizerPhone: settings.organizerPhone,
        announcementMessage: settings.announcementMessage,
        dataRetentionDays: Number(settings.dataRetentionDays || 365),
      });
      setSettings(updated);
      setSuccessMsg('Event settings saved and reflected on the public website.');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg = (err.response?.data as { message?: string } | undefined)?.message;
        setError(msg || 'Failed to save event settings.');
      } else {
        setError('Failed to save event settings.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Event Settings"
      subtitle="Manage public event details, registration status, capacity, and organizer info"
    >
      {loading && (
        <div className="flex items-center justify-center rounded-xl border border-gold-royal/30 bg-white p-12 text-sm text-navy-primary">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-royal" />
          Loading event settings...
        </div>
      )}

      {!loading && settings && (
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-w-4xl rounded-xl border border-gold-royal/45 bg-white p-6 shadow-xs sm:p-8"
        >
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="eventName" className="mb-1.5 block text-sm font-medium text-navy-dark">
                Event Name
              </label>
              <input
                id="eventName"
                type="text"
                value={settings.eventName}
                onChange={(e) => setSettings({ ...settings, eventName: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="eventDate" className="mb-1.5 block text-sm font-medium text-navy-dark">
                Event Date
              </label>
              <input
                id="eventDate"
                type="date"
                value={settings.eventDate}
                onChange={(e) => setSettings({ ...settings, eventDate: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label
                htmlFor="registrationStatus"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Registration Status
              </label>
              <select
                id="registrationStatus"
                value={settings.registrationStatus}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    registrationStatus: e.target.value as 'Open' | 'Closed',
                  })
                }
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="eventStartTime"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Event Start Time (IST)
              </label>
              <input
                id="eventStartTime"
                type="time"
                value={settings.eventStartTime}
                onChange={(e) => setSettings({ ...settings, eventStartTime: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label
                htmlFor="eventEndTime"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Event End Time (IST)
              </label>
              <input
                id="eventEndTime"
                type="time"
                value={settings.eventEndTime}
                onChange={(e) => setSettings({ ...settings, eventEndTime: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="venue" className="mb-1.5 block text-sm font-medium text-navy-dark">
                Event Venue
              </label>
              <input
                id="venue"
                type="text"
                value={settings.venue}
                onChange={(e) => setSettings({ ...settings, venue: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label
                htmlFor="registrationDeadline"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Registration Deadline (Optional)
              </label>
              <input
                id="registrationDeadline"
                type="datetime-local"
                value={deadlineLocal}
                onChange={(e) => setDeadlineLocal(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="maxCapacity"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Maximum Registration Capacity (Optional)
              </label>
              <input
                id="maxCapacity"
                type="number"
                min={1}
                placeholder="Leave blank for unlimited"
                value={maxCapText}
                onChange={(e) => setMaxCapText(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-slate-500">
                Expected attendance (50+) is informational only; leave blank unless capping seats.
              </p>
            </div>

            <div>
              <label
                htmlFor="organizerEmail"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Organizer Email
              </label>
              <input
                id="organizerEmail"
                type="email"
                placeholder="Official organizer email"
                value={settings.organizerEmail}
                onChange={(e) => setSettings({ ...settings, organizerEmail: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="organizerPhone"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Organizer Phone Number
              </label>
              <input
                id="organizerPhone"
                type="tel"
                placeholder="+91 ..."
                value={settings.organizerPhone}
                onChange={(e) => setSettings({ ...settings, organizerPhone: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="announcementMessage"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Public Announcement Banner (Optional)
              </label>
              <textarea
                id="announcementMessage"
                rows={2}
                placeholder="Displayed as a top announcement banner across public pages when set..."
                value={settings.announcementMessage}
                onChange={(e) =>
                  setSettings({ ...settings, announcementMessage: e.target.value })
                }
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="dataRetentionDays"
                className="mb-1.5 block text-sm font-medium text-navy-dark"
              >
                Data Retention Policy (Days)
              </label>
              <input
                id="dataRetentionDays"
                type="number"
                min={30}
                max={3650}
                value={settings.dataRetentionDays || 365}
                onChange={(e) =>
                  setSettings({ ...settings, dataRetentionDays: Number(e.target.value) })
                }
                className="w-full rounded-md border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-7 flex justify-end border-t border-slate-200 pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md border border-gold-royal bg-navy-primary px-6 py-2.5 text-sm font-bold text-gold-light shadow-sm transition-colors hover:bg-navy-royal disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Settings...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Event Settings
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
