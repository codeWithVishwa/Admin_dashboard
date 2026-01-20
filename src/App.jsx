import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import UsersPage from './pages/UsersPage';
import UserDetailPage from './pages/UserDetailPage';
import PostsPage from './pages/PostsPage';
import PostDetailPage from './pages/PostDetailPage';
import ReportsPage from './pages/ReportsPage';
import PostReportsPage from './pages/PostReportsPage';
import UserReportsPage from './pages/UserReportsPage';
import ModeratorsPage from './pages/ModeratorsPage';
import ModeratorActionsPage from './pages/ModeratorActionsPage';
import AuditLogsPage from './pages/AuditLogsPage';
import NotificationsPage from './pages/NotificationsPage';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-dvh bg-slate-50 p-6 text-slate-700">Loading…</div>;
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { role, loading } = useAuth();
  if (loading) {
    return <div className="min-h-dvh bg-slate-50 p-6 text-slate-700">Loading…</div>;
  }
  if (role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        <Route index element={<OverviewPage />} />

        <Route path="users" element={<UsersPage />} />
        <Route path="users/:id" element={<UserDetailPage />} />

        <Route path="posts" element={<PostsPage />} />
        <Route path="posts/:id" element={<PostDetailPage />} />

        <Route path="reports" element={<ReportsPage />} />
        <Route path="reports/posts" element={<PostReportsPage />} />
        <Route path="reports/users" element={<UserReportsPage />} />

        <Route
          path="moderators"
          element={
            <RequireAdmin>
              <ModeratorsPage />
            </RequireAdmin>
          }
        />
        <Route
          path="moderator-actions"
          element={
            <RequireAdmin>
              <ModeratorActionsPage />
            </RequireAdmin>
          }
        />
        <Route
          path="audit-logs"
          element={
            <RequireAdmin>
              <AuditLogsPage />
            </RequireAdmin>
          }
        />
        <Route
          path="notifications"
          element={
            <RequireAdmin>
              <NotificationsPage />
            </RequireAdmin>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
