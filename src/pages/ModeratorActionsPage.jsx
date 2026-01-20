import React, { useMemo, useState } from 'react';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

function formatJson(value) {
  if (!value) return '';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export default function ModeratorActionsPage() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await http.get('/moderator/actions');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e?.response?.data?.error || e?.response?.data?.message || e?.message || 'Failed to load moderator actions');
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
        r.targetType,
        r.targetId,
        r.moderator?.name,
        r.moderator?.email,
        formatJson(r.details),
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
        <PageTitle>Moderator Actions</PageTitle>
        <Button type="button" variant="ghost" onClick={load} disabled={loading}>
          {loading ? 'Loading…' : 'Refresh'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[220px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by moderator, action, target…" />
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
                  <th className="px-2 py-2">Moderator</th>
                  <th className="px-2 py-2">Action</th>
                  <th className="px-2 py-2">Target</th>
                  <th className="px-2 py-2">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((r) => (
                  <tr key={r._id} className="align-top">
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{r.moderator?.name || '—'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{r.moderator?.email || ''}</div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{r.action || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{r.targetType || '—'}</div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{r.targetId || '—'}</div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {r.details ? (
                        <pre className="max-w-[520px] whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                          {formatJson(r.details)}
                        </pre>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}

                {!filtered.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={5}>
                      {loading ? 'Loading…' : 'No moderator actions.'}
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
