import { useState, type ReactNode } from 'react';
import { NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../hooks/useAdminAuth';

const SIDEBAR_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/registrations', label: 'Registrations', icon: ClipboardList },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Event Settings', icon: Settings },
];

export function AdminLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { admin, loading, logout } = useAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-navy-primary">
        <div className="flex items-center gap-3 text-sm font-medium">
          <Loader2 className="h-5 w-5 animate-spin text-gold-royal" aria-hidden="true" />
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/admin', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-ivory text-navy-dark">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-dark/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Navy Sidebar (fixed across scroll on all viewports) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto border-r-2 border-gold-royal/50 bg-navy-dark text-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Admin Navigation Sidebar"
      >
        <div className="flex items-center justify-between border-b border-gold-royal/30 px-5 py-5">
          <div>
            <p className="font-display text-sm font-bold tracking-wider text-gold-light uppercase">
              Business Meetup 2027
            </p>
            <p className="mt-0.5 text-[11px] text-white/75">DYPCOEI Incubation Centre</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-white/80 hover:bg-navy-royal lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {SIDEBAR_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-l-4 border-gold-royal bg-navy-royal text-gold-light shadow-sm'
                      : 'text-white/85 hover:bg-navy-primary hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-gold-royal/30 p-4">
          <div className="mb-3 flex items-center gap-2 rounded-md bg-navy-primary/70 px-3 py-2 text-xs">
            <ShieldCheck className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
            <span className="truncate text-white/90" title={admin.email}>
              {admin.email}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-gold-royal/60 bg-navy-primary px-3 py-2 text-xs font-semibold text-gold-light transition-colors hover:bg-navy-royal disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-gold-royal/30 bg-white/95 px-4 py-3.5 shadow-xs backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-slate-300 p-2 text-navy-primary hover:bg-ivory lg:hidden"
              aria-label="Open sidebar navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-navy-primary sm:text-xl">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-slate-600">{subtitle}</p>}
            </div>
          </div>

          <span className="hidden rounded-full border border-gold-royal/40 bg-ivory px-3 py-1 text-xs font-medium text-navy-primary sm:inline-block">
            Admin Portal
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
