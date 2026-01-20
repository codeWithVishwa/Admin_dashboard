import React, { useMemo, useState } from 'react';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

export default function AuditLogsPage() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await http.get('/audit-logs');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e?.response?.data?.error || e?.response?.data?.message || e?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useAutoRefresh(load, [], { intervalMs: 30_000 });

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) => {
      const hay = [
        r.action,
        r.role,
        r.targetType,
        r.targetName,
        r.targetEmail,
        r.actorName,
        r.actorEmail,
        r.reason,
        r.notes,
        r.targetId,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(term);
    });
  }, [rows, q]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>Audit Logs</PageTitle>
        <Button type="button" variant="ghost" onClick={load} disabled={loading}>
          {loading ? 'Loading…' : 'Refresh'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[220px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter logs (action, email, target, reason…)" />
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
                  <th className="px-2 py-2">Time</th>
                  <th className="px-2 py-2">Actor</th>
                  <th className="px-2 py-2">Role</th>
                  <th className="px-2 py-2">Action</th>
                  <th className="px-2 py-2">Target</th>
                  <th className="px-2 py-2">Reason / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((r) => (
                  <tr key={r._id} className="align-top">
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {r.timestamp ? new Date(r.timestamp).toLocaleString() : '—'}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{r.actorName || '—'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{r.actorEmail || ''}</div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{r.role || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{r.action || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{r.targetType || '—'}</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{r.targetName || '—'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{r.targetEmail || ''}</div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{r.targetId || ''}</div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {r.reason ? <div><span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Reason:</span> {r.reason}</div> : null}
                      {r.notes ? <div className="mt-1"><span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Notes:</span> {r.notes}</div> : null}
                      {!r.reason && !r.notes ? <span className="text-slate-500 dark:text-slate-400">—</span> : null}
                    </td>
                  </tr>
                ))}

                {!filtered.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={6}>
                      {loading ? 'Loading…' : 'No audit logs.'}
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
