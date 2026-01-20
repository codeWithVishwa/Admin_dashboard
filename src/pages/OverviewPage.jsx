import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { useTheme } from '../context/ThemeContext';
import { Card, CardBody, CardHeader, PageTitle } from '../components/ui';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';

function Stat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-slate-100">{value}</div>
    </div>
  );
}

export default function OverviewPage() {
  const { theme } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await http.get('/stats');
      setStats(res.data);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  useAutoRefresh(load, [], { intervalMs: 30_000 });

  const safe = useMemo(
    () => ({
      users: stats?.users ?? '—',
      posts: stats?.posts ?? '—',
      postsDeleted: stats?.postsDeleted ?? '—',
      reportsOpen: stats?.reportsOpen ?? '—',
      reportsTotal: stats?.reportsTotal ?? '—',
    }),
    [stats]
  );

  const chartText = theme === 'dark' ? '#94a3b8' : '#475569';
  const gridStroke = theme === 'dark' ? 'rgba(148,163,184,0.15)' : 'rgba(71,85,105,0.15)';

  const postsBar = useMemo(() => {
    const total = Number(stats?.posts ?? 0) || 0;
    const deleted = Number(stats?.postsDeleted ?? 0) || 0;
    const active = Math.max(total - deleted, 0);
    return [
      { name: 'Active', value: active },
      { name: 'Deleted', value: deleted },
    ];
  }, [stats]);

  const reportsPie = useMemo(() => {
    const total = Number(stats?.reportsTotal ?? 0) || 0;
    const open = Number(stats?.reportsOpen ?? 0) || 0;
    const resolved = Math.max(total - open, 0);
    return [
      { name: 'Open', value: open },
      { name: 'Resolved', value: resolved },
    ];
  }, [stats]);

  const pieColors = theme === 'dark' ? ['#60a5fa', '#34d399'] : ['#2563eb', '#059669'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>Overview</PageTitle>
        <div className="text-sm text-slate-600 dark:text-slate-300">{loading ? 'Loading…' : 'Up to date'}</div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Stat label="Users" value={safe.users} />
        <Stat label="Posts" value={safe.posts} />
        <Stat label="Open Reports" value={safe.reportsOpen} />
        <Stat label="Total Reports" value={safe.reportsTotal} />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Posts</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Active vs deleted</div>
          </CardHeader>
          <CardBody>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={postsBar} margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
                  <CartesianGrid stroke={gridStroke} />
                  <XAxis dataKey="name" tick={{ fill: chartText }} axisLine={{ stroke: chartText }} />
                  <YAxis tick={{ fill: chartText }} axisLine={{ stroke: chartText }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: theme === 'dark' ? '#020617' : '#ffffff',
                      borderColor: theme === 'dark' ? '#1f2937' : '#e2e8f0',
                      color: theme === 'dark' ? '#e2e8f0' : '#0f172a',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="value" name="Count" fill={theme === 'dark' ? '#60a5fa' : '#2563eb'} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Reports</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Open vs resolved</div>
          </CardHeader>
          <CardBody>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      background: theme === 'dark' ? '#020617' : '#ffffff',
                      borderColor: theme === 'dark' ? '#1f2937' : '#e2e8f0',
                      color: theme === 'dark' ? '#e2e8f0' : '#0f172a',
                    }}
                  />
                  <Legend />
                  <Pie data={reportsPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {reportsPie.map((_, idx) => (
                      <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Quick links</div>
        </CardHeader>
        <CardBody>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link className="text-slate-900 underline dark:text-slate-100" to="/users">Manage users</Link>
            <Link className="text-slate-900 underline dark:text-slate-100" to="/posts">Moderate posts</Link>
            <Link className="text-slate-900 underline dark:text-slate-100" to="/reports">Handle reports</Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
