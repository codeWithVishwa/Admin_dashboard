import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

function StatusPill({ status }) {
  const s = status || 'active';
  const cls =
    s === 'banned'
      ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900/60'
      : s === 'suspended'
        ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900/60'
        : 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-900/60';
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${cls}`}>{s}</span>;
}

export default function UsersPage() {
  const [q, setQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const query = appliedQ.trim();
      const res = await http.get('/users', {
        params: {
          ...(query ? { q: query } : {}),
          page,
          limit,
        },
      });
      const data = res.data;
      if (Array.isArray(data)) {
        setRows(data);
        setTotal(data.length);
        setPages(1);
      } else {
        setRows(Array.isArray(data?.items) ? data.items : []);
        setTotal(Number(data?.total || 0));
        const nextPages = Number(data?.pages || 1);
        setPages(nextPages);
        if (page > nextPages) setPage(nextPages);
      }
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useAutoRefresh(load, [appliedQ, page, limit], { intervalMs: 30_000 });

  const counts = useMemo(() => {
    const by = { active: 0, suspended: 0, banned: 0 };
    for (const u of rows) by[u.status || 'active'] = (by[u.status || 'active'] || 0) + 1;
    return by;
  }, [rows]);

  const act = async (id, action) => {
    const reason = window.prompt('Reason (optional):') || '';
    try {
      await http.post(`/users/${id}/${action}`, { reason });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>Users</PageTitle>
        <div className="text-sm text-slate-600 dark:text-slate-300">
          Active: {counts.active} • Suspended: {counts.suspended} • Banned: {counts.banned}
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[220px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email…" />
            </div>
            <Button
              type="button"
              onClick={() => {
                setAppliedQ(q);
                setPage(1);
              }}
              disabled={loading}
            >
              {loading ? 'Loading…' : 'Search'}
            </Button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div>Showing {rows.length} of {total}</div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2">
                <span>Per page</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    const next = Number(e.target.value) || 50;
                    setLimit(next);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  disabled={loading}
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={200}>200</option>
                </select>
              </label>
              <Button type="button" variant="ghost" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={loading || page <= 1}>
                Prev
              </Button>
              <div>Page {page} / {pages}</div>
              <Button type="button" variant="ghost" onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={loading || page >= pages}>
                Next
              </Button>
            </div>
          </div>
          <div className="mt-2">
            <ErrorBox message={error} />
          </div>
        </CardHeader>
        <CardBody>
          <div className="overflow-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-2 py-2">Name</th>
                  <th className="px-2 py-2">Email</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Verified</th>
                  <th className="px-2 py-2">Last IP</th>
                  <th className="px-2 py-2">Last Active</th>
                  <th className="px-2 py-2">Created</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((u) => (
                  <tr key={u._id} className="align-top">
                    <td className="px-2 py-2 font-semibold text-slate-900 dark:text-slate-100">
                      <Link className="underline" to={`/users/${u._id}`}>{u.name || '—'}</Link>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{u.email || '—'}</td>
                    <td className="px-2 py-2"><StatusPill status={u.status} /></td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {u.isVerified ? `Yes${u.verificationType ? ` (${u.verificationType})` : ''}` : 'No'}
                    </td>
                    <td className="px-2 py-2 font-mono text-xs text-slate-700 dark:text-slate-300">{u.lastIp || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {u.lastOnline || u.lastActiveAt ? new Date(u.lastOnline || u.lastActiveAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}</td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="danger" onClick={() => act(u._id, 'ban')}>Ban</Button>
                        <Button type="button" onClick={() => act(u._id, 'suspend')}>Suspend</Button>
                        <Button type="button" variant="ghost" onClick={() => act(u._id, 'unban')}>Unban</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!rows.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={8}>
                      {loading ? 'Loading…' : 'No users found.'}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
