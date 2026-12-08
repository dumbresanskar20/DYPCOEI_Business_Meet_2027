import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckSquare,
  Download,
  Eye,
  FileSpreadsheet,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  Square,
  Trash2,
  UserCheck,
  UserX,
  RotateCcw,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { RegistrationDetailModal } from '../components/admin/RegistrationDetailModal';
import {
  deleteAdminRegistration,
  downloadExportFile,
  fetchAdminRegistrations,
  updateRegistrationAttendance,
  type RegistrationRecord,
  type RegistrationsQueryParams,
} from '../services/api';
import { formatIstDateTime, getSafeWebsiteHref } from '../utils/formatters';

export function AdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [filterOptions, setFilterOptions] = useState<{
    categories: string[];
    cities: string[];
    states: string[];
  }>({ categories: [], cities: [], states: [] });

  const [query, setQuery] = useState<RegistrationsQueryParams>({
    page: 1,
    limit: 15,
    search: '',
    businessCategory: '',
    city: '',
    state: '',
    registrationDate: '',
    registrationStatus: '',
    attendanceStatus: '',
    futureCommunicationConsent: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeDetail, setActiveDetail] = useState<RegistrationRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RegistrationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminRegistrations(query);
      setRegistrations(res.registrations);
      setPagination(res.pagination);
      setFilterOptions(res.filterOptions);
    } catch {
      setError('Failed to fetch registrations from MongoDB.');
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allOnPageSelected =
    registrations.length > 0 && registrations.every((r) => selectedIds.includes(r._id));

  const toggleSelectPage = () => {
    if (allOnPageSelected) {
      const pageIds = new Set(registrations.map((r) => r._id));
      setSelectedIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...registrations.map((r) => r._id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleQuickAttendance = async (
    id: string,
    status: 'Attended' | 'Absent' | 'Not Checked In'
  ) => {
    try {
      const updated = await updateRegistrationAttendance(id, status);
      setRegistrations((prev) => prev.map((r) => (r._id === id ? updated : r)));
    } catch {
      setError('Failed to update attendance status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAdminRegistration(deleteTarget._id);
      setRegistrations((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget._id));
      setDeleteTarget(null);
      loadRegistrations();
    } catch {
      setError('Failed to delete registration.');
    }
  };

  const handleExport = async (
    format: 'excel' | 'csv',
    scope: 'all' | 'filtered' | 'selected'
  ) => {
    setExporting(true);
    setError('');
    try {
      if (scope === 'all') {
        await downloadExportFile(format, { sortBy: query.sortBy, sortOrder: query.sortOrder });
      } else if (scope === 'selected') {
        if (selectedIds.length === 0) return;
        await downloadExportFile(format, {
          ids: selectedIds.join(','),
          sortBy: query.sortBy,
          sortOrder: query.sortOrder,
        });
      } else {
        await downloadExportFile(format, query);
      }
    } catch {
      setError(`Failed to generate ${format.toUpperCase()} export.`);
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setQuery({
      page: 1,
      limit: 15,
      search: '',
      businessCategory: '',
      city: '',
      state: '',
      registrationDate: '',
      registrationStatus: '',
      attendanceStatus: '',
      futureCommunicationConsent: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  };

  return (
    <AdminLayout
      title="Registration & Attendance Management"
      subtitle="Search, filter, update, export, and manage event-day check-in"
    >
      {/* Top Toolbar: Search + Refresh + Exports */}
      <div className="rounded-xl border border-gold-royal/40 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query.search || ''}
              onChange={(e) => setQuery((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
              placeholder="Search by Reg ID, name, mobile, email, or business name..."
              aria-label="Search registrations"
              className="w-full rounded-md border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-navy-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadRegistrations}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-primary hover:bg-ivory"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('excel', 'all')}
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-primary px-3 py-2 text-xs font-semibold text-gold-light hover:bg-navy-royal disabled:opacity-60"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Export All Excel
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('csv', 'all')}
              className="inline-flex items-center gap-1.5 rounded-md border border-navy-primary px-3 py-2 text-xs font-semibold text-navy-primary hover:bg-ivory disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              Export All CSV
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('excel', 'filtered')}
              className="inline-flex items-center gap-1.5 rounded-md border border-gold-royal bg-ivory px-3 py-2 text-xs font-semibold text-navy-primary hover:bg-gold-light/30 disabled:opacity-60"
            >
              Export Filtered Excel
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={() => handleExport('csv', 'filtered')}
              className="inline-flex items-center gap-1.5 rounded-md border border-gold-royal bg-ivory px-3 py-2 text-xs font-semibold text-navy-primary hover:bg-gold-light/30 disabled:opacity-60"
            >
              Export Filtered CSV
            </button>
          </div>
        </div>

        {/* Filters Row */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter by Business Category"
            value={query.businessCategory || ''}
            onChange={(e) =>
              setQuery((prev) => ({ ...prev, businessCategory: e.target.value, page: 1 }))
            }
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="">All Categories</option>
            {filterOptions.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by City"
            value={query.city || ''}
            onChange={(e) => setQuery((prev) => ({ ...prev, city: e.target.value, page: 1 }))}
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="">All Cities</option>
            {filterOptions.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by State"
            value={query.state || ''}
            onChange={(e) => setQuery((prev) => ({ ...prev, state: e.target.value, page: 1 }))}
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="">All States</option>
            {filterOptions.states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Filter by Registration Date"
            value={query.registrationDate || ''}
            onChange={(e) =>
              setQuery((prev) => ({ ...prev, registrationDate: e.target.value, page: 1 }))
            }
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          />

          <select
            aria-label="Filter by Registration Status"
            value={query.registrationStatus || ''}
            onChange={(e) =>
              setQuery((prev) => ({ ...prev, registrationStatus: e.target.value, page: 1 }))
            }
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="">All Reg. Status</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by Attendance Status"
            value={query.attendanceStatus || ''}
            onChange={(e) =>
              setQuery((prev) => ({ ...prev, attendanceStatus: e.target.value, page: 1 }))
            }
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="">All Attendance</option>
            <option value="Not Checked In">Not Checked In</option>
            <option value="Attended">Attended</option>
            <option value="Absent">Absent</option>
          </select>

          <select
            aria-label="Filter by Future Communication Consent"
            value={query.futureCommunicationConsent || ''}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                futureCommunicationConsent: e.target.value,
                page: 1,
              }))
            }
            className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
          >
            <option value="">All Comm. Consent</option>
            <option value="true">Opted In</option>
            <option value="false">Not Opted In</option>
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sort registrations"
              value={`${query.sortBy}:${query.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split(':');
                setQuery((prev) => ({
                  ...prev,
                  sortBy,
                  sortOrder: sortOrder as 'asc' | 'desc',
                }));
              }}
              className="w-full flex-1 rounded border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="registrationId:asc">ID Ascending</option>
              <option value="registrationId:desc">ID Descending</option>
              <option value="fullName:asc">Name (A-Z)</option>
              <option value="businessName:asc">Business (A-Z)</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              title="Reset Filters"
              className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-300 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Filter className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Selected Batch Bar */}
        {selectedIds.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md border border-gold-royal bg-ivory px-3.5 py-2 text-xs">
            <span className="font-semibold text-navy-primary">
              {selectedIds.length} registration(s) selected
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExport('excel', 'selected')}
                className="rounded bg-navy-primary px-3 py-1 font-semibold text-gold-light hover:bg-navy-royal"
              >
                Export Selected (Excel)
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => handleExport('csv', 'selected')}
                className="rounded border border-navy-primary bg-white px-3 py-1 font-semibold text-navy-primary hover:bg-slate-50"
              >
                Export Selected (CSV)
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-slate-600 underline"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Registrations Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-gold-royal/40 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-sm text-navy-primary">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-royal" />
            Loading registrations...
          </div>
        ) : registrations.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No registrations match the current search or filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-xs">
              <thead>
                <tr className="border-b border-gold-royal/40 bg-navy-primary text-white">
                  <th className="px-2.5 py-3">
                    <button
                      type="button"
                      onClick={toggleSelectPage}
                      aria-label={allOnPageSelected ? 'Deselect all on page' : 'Select all on page'}
                      className="text-gold-light"
                    >
                      {allOnPageSelected ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-2.5 py-3 font-semibold">Reg. ID</th>
                  <th className="px-2.5 py-3 font-semibold">Participant &amp; Contact</th>
                  <th className="hidden px-2.5 py-3 font-semibold 2xl:table-cell">WhatsApp</th>
                  <th className="px-2.5 py-3 font-semibold">City &amp; State</th>
                  <th className="px-2.5 py-3 font-semibold">Business &amp; Designation</th>
                  <th className="px-2.5 py-3 font-semibold">Category</th>
                  <th className="hidden px-2.5 py-3 font-semibold 2xl:table-cell">Website</th>
                  <th className="hidden px-2.5 py-3 font-semibold 2xl:table-cell">Address</th>
                  <th className="px-2.5 py-3 font-semibold">Registered</th>
                  <th className="px-2.5 py-3 font-semibold">Status</th>
                  <th className="px-2.5 py-3 font-semibold">Attendance</th>
                  <th className="px-2.5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {registrations.map((reg) => {
                  const isSelected = selectedIds.includes(reg._id);
                  const websiteHref = getSafeWebsiteHref(reg.companyWebsite);
                  return (
                    <tr
                      key={reg._id}
                      className={isSelected ? 'bg-ivory' : 'hover:bg-ivory/50'}
                    >
                      <td className="px-2.5 py-2.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(reg._id)}
                          aria-label={`Select ${reg.registrationId}`}
                          className="h-4 w-4 rounded border-slate-300 text-navy-primary"
                        />
                      </td>
                      <td className="px-2.5 py-2.5 font-bold whitespace-nowrap text-navy-primary">
                        {reg.registrationId}
                      </td>
                      <td className="px-2.5 py-2.5">
                        <div className="font-semibold text-navy-dark">{reg.fullName}</div>
                        <div className="text-[11px] text-slate-600">{reg.mobileNumber}</div>
                        <div className="text-[11px] text-slate-500">{reg.email}</div>
                      </td>
                      <td className="hidden px-2.5 py-2.5 2xl:table-cell">{reg.whatsappNumber}</td>
                      <td className="px-2.5 py-2.5">
                        <div>{reg.city}</div>
                        <div className="text-[11px] text-slate-500">{reg.state}</div>
                      </td>
                      <td className="px-2.5 py-2.5">
                        <div className="font-semibold text-navy-dark">{reg.businessName}</div>
                        <div className="text-[11px] text-slate-500">{reg.designation}</div>
                      </td>
                      <td className="px-2.5 py-2.5">{reg.businessCategory}</td>
                      <td className="hidden px-2.5 py-2.5 2xl:table-cell">
                        {websiteHref ? (
                          <a
                            href={websiteHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-navy-royal underline"
                          >
                            Link
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td
                        className="hidden max-w-[180px] truncate px-2.5 py-2.5 2xl:table-cell"
                        title={reg.businessAddress}
                      >
                        {reg.businessAddress}
                      </td>
                      <td className="px-2.5 py-2.5 whitespace-nowrap text-slate-600">
                        {formatIstDateTime(reg.createdAt)}
                      </td>
                      <td className="px-2.5 py-2.5">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            reg.registrationStatus === 'Confirmed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {reg.registrationStatus}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-block w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              reg.attendanceStatus === 'Attended'
                                ? 'bg-emerald-100 text-emerald-800'
                                : reg.attendanceStatus === 'Absent'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {reg.attendanceStatus}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title="Mark Attended"
                              onClick={() => handleQuickAttendance(reg._id, 'Attended')}
                              className="rounded border border-emerald-300 p-1 text-emerald-700 hover:bg-emerald-50"
                            >
                              <UserCheck className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              title="Mark Absent"
                              onClick={() => handleQuickAttendance(reg._id, 'Absent')}
                              className="rounded border border-amber-300 p-1 text-amber-700 hover:bg-amber-50"
                            >
                              <UserX className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              title="Reset to Not Checked In"
                              onClick={() => handleQuickAttendance(reg._id, 'Not Checked In')}
                              className="rounded border border-slate-300 p-1 text-slate-600 hover:bg-slate-100"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setActiveDetail(reg)}
                            className="inline-flex items-center gap-1 rounded bg-navy-primary px-2.5 py-1 text-[11px] font-semibold text-gold-light hover:bg-navy-royal"
                          >
                            <Eye className="h-3 w-3" />
                            View / Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${reg.registrationId}`}
                            onClick={() => setDeleteTarget(reg)}
                            className="rounded border border-red-200 p-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Server-side Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-ivory/40 px-4 py-3 text-xs text-slate-700">
          <span>
            Showing page <strong>{pagination.page}</strong> of{' '}
            <strong>{pagination.totalPages}</strong> ({pagination.total} total registrations)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setQuery((prev) => ({ ...prev, page: (prev.page || 1) - 1 }))}
              className="rounded border border-slate-300 bg-white px-3 py-1 font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setQuery((prev) => ({ ...prev, page: (prev.page || 1) + 1 }))}
              className="rounded border border-slate-300 bg-white px-3 py-1 font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Registration Details / Edit Modal */}
      {activeDetail && (
        <RegistrationDetailModal
          registration={activeDetail}
          onClose={() => setActiveDetail(null)}
          onUpdated={(updated) => {
            setActiveDetail(updated);
            setRegistrations((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
          }}
          onDeleted={(deletedId) => {
            setActiveDetail(null);
            setRegistrations((prev) => prev.filter((r) => r._id !== deletedId));
            loadRegistrations();
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border-2 border-red-400 bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-bold text-red-700">
              Delete Registration Record?
            </h3>
            <p className="mt-2 text-sm text-slate-700">
              Are you sure you want to permanently delete{' '}
              <strong>{deleteTarget.fullName}</strong> ({deleteTarget.registrationId})? This
              action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded border border-slate-300 px-4 py-1.5 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
