import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminLayout } from '../layouts/AdminLayout';
import { fetchAnalytics, type AnalyticsResponse } from '../services/api';

const PALETTE = ['#062657', '#D4A52F', '#003478', '#15803D', '#B45309', '#64748B'];

function ChartCard({
  title,
  empty,
  children,
}: {
  title: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gold-royal/40 bg-white p-5 shadow-xs">
      <h2 className="font-display text-base font-bold text-navy-primary">{title}</h2>
      {empty ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          No data available yet for this visualization.
        </div>
      ) : (
        <div className="mt-4 h-72 w-full">{children}</div>
      )}
    </div>
  );
}

export function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse['analytics'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAnalytics();
      setAnalytics(res);
    } catch {
      setError('Failed to load analytics data from MongoDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <AdminLayout
      title="Business Analytics"
      subtitle="Aggregated distributions, daily trends, and attendance metrics"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Insights computed dynamically from live MongoDB registrations.
        </p>
        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md border border-navy-primary/30 bg-white px-3.5 py-2 text-xs font-semibold text-navy-primary hover:bg-ivory"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Analytics
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center rounded-xl border border-gold-royal/30 bg-white p-12 text-sm text-navy-primary">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-royal" />
          Loading analytics charts...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            {error}
          </span>
          <button
            type="button"
            onClick={loadAnalytics}
            className="rounded bg-red-700 px-3 py-1 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && analytics && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* 1. Registrations by Business Category */}
          <ChartCard
            title="Registrations by Business Category"
            empty={analytics.byCategory.length === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.byCategory.slice(0, 10)}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: 'rgba(212, 165, 47, 0.12)' }} />
                <Bar
                  dataKey="count"
                  fill="#062657"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 2. Registrations by City */}
          <ChartCard title="Registrations by City" empty={analytics.byCity.length === 0}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.byCity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(212, 165, 47, 0.12)' }} />
                <Bar
                  dataKey="count"
                  fill="#D4A52F"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 3. Registrations by State */}
          <ChartCard title="Registrations by State" empty={analytics.byState.length === 0}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.byState}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(212, 165, 47, 0.12)' }} />
                <Bar
                  dataKey="count"
                  fill="#003478"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 4. Daily Registration Trends (IST) */}
          <ChartCard
            title="Daily Registration Trends (IST)"
            empty={analytics.dailyTrends.length === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.dailyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#062657"
                  fill="#F5D477"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 5. Registration Status Distribution */}
          <ChartCard
            title="Registration Status Distribution"
            empty={analytics.byRegistrationStatus.length === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.byRegistrationStatus}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  isAnimationActive={false}
                  label
                >
                  {analytics.byRegistrationStatus.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === 'Cancelled' ? '#DC2626' : PALETTE[idx % PALETTE.length]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* 6. Attendance Statistics */}
          <ChartCard
            title="Attendance Statistics"
            empty={analytics.byAttendanceStatus.length === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.byAttendanceStatus}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  isAnimationActive={false}
                  label
                >
                  {analytics.byAttendanceStatus.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === 'Attended'
                          ? '#15803D'
                          : entry.name === 'Absent'
                            ? '#D97706'
                            : PALETTE[idx % PALETTE.length]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
    </AdminLayout>
  );
}
