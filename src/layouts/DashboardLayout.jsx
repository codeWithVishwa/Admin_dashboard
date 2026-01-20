import React, { useMemo } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button } from '../components/ui';

function NavItem({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `block rounded-lg px-3 py-2 text-sm font-medium ${
          isActive
            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export default function DashboardLayout() {
  const { user, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const nav = useMemo(() => {
    const base = [
      { to: '/', label: 'Overview', end: true },
      { to: '/users', label: 'Users' },
      { to: '/posts', label: 'Posts' },
      { to: '/reports/posts', label: 'Post Reports' },
      { to: '/reports/users', label: 'User Reports' },
    ];

    if (role === 'admin') {
      base.push(
        { to: '/moderators', label: 'Moderators' },
        { to: '/moderator-actions', label: 'Moderator Actions' },
        { to: '/audit-logs', label: 'Audit Logs' },
        { to: '/notifications', label: 'Notifications' }
      );
    }

    return base;
  }, [role]);

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex min-h-dvh max-w-7xl">
        <aside className="w-64 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <Link to="/" className="block rounded-lg px-3 py-2 text-lg font-extrabold text-slate-900 dark:text-slate-100">
            Admin Dashboard
          </Link>
          <div className="mt-2 px-3">
            <Button type="button" variant="ghost" className="w-full" onClick={toggleTheme}>
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            </Button>
          </div>
          <div className="mt-4 space-y-1">
            {nav.map((n) => (
              <NavItem key={n.to} to={n.to} end={n.end}>
                {n.label}
              </NavItem>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Signed in</div>
            <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100" title={user?.email || ''}>
              {user?.name || user?.email || '—'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Role: {role || '—'}</div>
            <Button
              className="mt-3 w-full"
              variant="ghost"
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
            >
              Logout
            </Button>
          </div>
        </aside>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
