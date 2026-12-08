import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Loader2,
  MailCheck,
  MapPin,
  Map,
  RefreshCw,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminLayout } from '../layouts/AdminLayout';
import { fetchDashboardStats, type DashboardResponse } from '../services/api';
import { formatIstDateTime } from '../utils/formatters';

const STATUS_COLORS = ['#062657', '#DC2626'];

export function AdminDashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchDashboardStats();
      setData(res);
    } catch {
      setError('Failed to load dashboard statistics from MongoDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statCards = data
    ? [
        { label: 'Total Registrations', value: data.stats.totalRegistrations, icon: Users },
        { label: "Today's Registrations", value: data.stats.todaysRegistrations, icon: CalendarCheck },
        { label: 'Confirmed Registrations', value: data.stats.confirmedRegistrations, icon: CheckCircle2 },
        { label: 'Cancelled Registrations', value: data.stats.cancelledRegistrations, icon: XCircle },
        { label: 'Business Categories', value: data.stats.totalBusinessCategories, icon: Briefcase },
        { label: 'Total Cities', value: data.stats.totalCities, icon: MapPin },
        { label: 'Total States', value: data.stats.totalStates, icon: Map },
        { label: 'Attended Participants', value: data.stats.attendedParticipants, icon: UserCheck },
        {
          label: 'Opted In (Future Comm.)',
          value: data.stats.optedInFutureCommunication,
          icon: MailCheck,
        },
      ]
    : [];

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle="Live MongoDB overview of Business Meetup 2027 registrations"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Real-time statistics aggregated directly from MongoDB Atlas.
        </p>
        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md border border-navy-primary/30 bg-white px-3.5 py-2 text-xs font-semibold text-navy-primary shadow-xs transition-colors hover:bg-ivory disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center rounded-xl border border-gold-royal/30 bg-white p-12 text-sm text-navy-primary">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-royal" />
          Loading dashboard data...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            className="rounded bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && data && (
        <>
          {/* 9 Live KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="flex items-center justify-between rounded-lg border border-gold-royal/40 bg-white p-5 shadow-xs"
                >
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                      {card.label}
                    </p>
                    <p className="mt-1.5 font-display text-3xl font-bold text-navy-primary">
                      {card.value}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-royal bg-navy-primary text-gold-light">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Charts */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-gold-royal/35 bg-white p-5 shadow-xs">
              <h2 className="font-display text-base font-bold text-navy-primary">
                Top Business Categories
              </h2>
              {data.charts.topCategories.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  No category data recorded yet.
                </p>
              ) : (
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.charts.topCategories}
                      layout="vertical"
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 11 }} />
                      <Tooltip cursor={{ fill: 'rgba(212, 165, 47, 0.12)' }} />
                      <Bar
                        dataKey="count"
                        fill="#062657"
                        radius={[0, 4, 4, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-gold-royal/35 bg-white p-5 shadow-xs">
              <h2 className="font-display text-base font-bold text-navy-primary">
                Registration Status Distribution
              </h2>
              {data.charts.statusBreakdown.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  No registrations recorded yet.
                </p>
              ) : (
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.statusBreakdown}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={95}
                        isAnimationActive={false}
                        label
                      >
                        {data.charts.statusBreakdown.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={
                              entry.name === 'Cancelled'
                                ? '#DC2626'
                                : STATUS_COLORS[idx % STATUS_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Recent Registrations */}
          <div className="mt-8 rounded-xl border border-gold-royal/35 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-base font-bold text-navy-primary">
                Recent Registrations
              </h2>
              <Link
                to="/admin/registrations"
                className="text-xs font-semibold text-navy-royal underline decoration-gold-royal underline-offset-4 hover:text-navy-primary"
              >
                Manage All Registrations &rarr;
              </Link>
            </div>

            {data.recentRegistrations.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No participant registrations yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-ivory text-xs font-semibold text-navy-primary uppercase">
                      <th className="px-3 py-2.5">Reg. ID</th>
                      <th className="px-3 py-2.5">Participant</th>
                      <th className="px-3 py-2.5">Business</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5">Location</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5">Registered (IST)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentRegistrations.map((reg) => (
                      <tr key={reg._id} className="hover:bg-ivory/50">
                        <td className="px-3 py-2.5 font-semibold text-navy-primary">
                          {reg.registrationId}
                        </td>
                        <td className="px-3 py-2.5 font-medium">{reg.fullName}</td>
                        <td className="px-3 py-2.5">{reg.businessName}</td>
                        <td className="px-3 py-2.5 text-xs">{reg.businessCategory}</td>
                        <td className="px-3 py-2.5 text-xs">
                          {reg.city}, {reg.state}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              reg.registrationStatus === 'Confirmed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {reg.registrationStatus}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-slate-600">
                          {formatIstDateTime(reg.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}
