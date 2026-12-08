import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AdminAuthProvider } from './hooks/useAdminAuth';
import { HomePage } from './pages/HomePage';
import { RegistrationPage } from './pages/RegistrationPage';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminDashboardPage } from './admin/AdminDashboardPage';
import { AdminRegistrationsPage } from './admin/AdminRegistrationsPage';
import { AdminAnalyticsPage } from './admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './admin/AdminSettingsPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AdminAuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes (2 main public pages) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/registration" element={<RegistrationPage />} />

            {/* Administrative Routes (no link exposed on public pages) */}
            <Route path="/admin" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/registrations" element={<AdminRegistrationsPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AdminAuthProvider>
    </MotionConfig>
  );
}

export default App;
