import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, PageTitle } from '../components/ui';

export default function ReportsPage({ forcedTargetType, title = 'Reports' }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [latest, setLatest] = useState(null);

  const targetType = forcedTargetType || undefined;

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await http.get('/reports', { params: { page, limit, targetType } });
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
      setError(e?.response?.data?.error || e?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useAutoRefresh(load, [page, limit], { intervalMs: 30_000 });

  const resolve = async (id) => {
    const notes = window.prompt('Notes (optional):') || '';
    try {
      await http.post(`/reports/${id}/resolve`, { notes });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Resolve failed');
    }
  };

  const fetchLatest = async () => {
    try {
      const res = await http.get('/reports/latest', { params: { targetType } });
      setLatest(res?.data?.report || null);
      setPage(1);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Failed to fetch latest report');
    }
  };

  const toggleFlag = async (report) => {
    if (!report?._id) return;
    const next = !report.flagged;
    try {
      await http.post(`/reports/${report._id}/flag`, { flagged: next });
      await load();
      if (latest?._id === report._id) {
        setLatest({ ...latest, flagged: next });
      }
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Failed to update flag');
    }
  };

  const addNote = async (report) => {
    if (!report?._id) return;
    const note = window.prompt('Add note (visible to admins/moderators):') || '';
    if (!note.trim()) return;
    try {
      await http.post(`/reports/${report._id}/notes`, { note: note.trim() });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Failed to add note');
    }
  };

  const deleteReportedPost = async (report) => {
    const postId = report?.postId;
    if (!postId) return;
    if (!window.confirm('Remove this post? This will hide it in the app.')) return;
    const reason = window.prompt('Reason (optional):') || '';
    try {
      await http.post(`/posts/${postId}/soft-delete`, { reason });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>{title}</PageTitle>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">All reports</div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={fetchLatest} disabled={loading}>
                Fetch latest
              </Button>
              <Button type="button" variant="ghost" onClick={load} disabled={loading}>
                Refresh
              </Button>
            </div>
          </div>
          {latest ? (
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-[240px]">
                  <div className="font-semibold">Latest open report</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {latest.reporterName || '—'} {latest.reporterEmail ? `(${latest.reporterEmail})` : ''} • {latest.reason || '—'}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {latest.postId ? (
                    <Link className="text-slate-900 underline dark:text-slate-100" to={`/posts/${latest.postId}`} target="_blank" rel="noreferrer">View post</Link>
                  ) : null}
                  {latest.reportedUserId ? (
                    <Link className="text-slate-900 underline dark:text-slate-100" to={`/users/${latest.reportedUserId}`} target="_blank" rel="noreferrer">View user</Link>
                  ) : null}
                  <Button type="button" onClick={() => toggleFlag(latest)}>
                    {latest.flagged ? 'Unflag' : 'Flag'}
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => addNote(latest)}>Add note</Button>
                </div>
              </div>
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div>Showing {rows.length} of {total}</div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2">
                <span>Per page</span>
                <select
                  value={limit}
                  onChange={(e) => {
                    const next = Number(e.target.value) || 25;
                    setLimit(next);
                    setPage(1);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  disabled={loading}
                >
                  <option value={10}>10</option>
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
                  <th className="px-2 py-2">Reporter</th>
                  <th className="px-2 py-2">Target</th>
                  <th className="px-2 py-2">Post</th>
                  <th className="px-2 py-2">Flag/Notes</th>
                  <th className="px-2 py-2">Reason</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Created</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r._id}>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="font-semibold">{r.reporterName || '—'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{r.reporterEmail || ''}</div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {r.targetType || 'post'}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {r.targetType === 'user' ? (
                        <div className="space-y-1">
                          <div className="font-semibold">{r.reportedUserName || '—'}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">{r.reportedUserEmail || ''}</div>
                          {r.reportedUserId ? (
                            <div>
                              <Link className="text-slate-900 underline dark:text-slate-100" to={`/users/${r.reportedUserId}`}>View user</Link>
                            </div>
                          ) : null}
                        </div>
                      ) : r.postId ? (
                        <div className="space-y-1">
                          <div className="text-xs text-slate-500 dark:text-slate-400">{r.postAuthorName || '—'} {r.postAuthorEmail ? `(${r.postAuthorEmail})` : ''}</div>
                          <div className="max-w-[420px] truncate">{r.postCaption || '—'}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Media: {Number(r.postMediaCount || 0)} • Deleted: {String(!!r.postDeleted)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Link className="text-slate-900 underline dark:text-slate-100" to={`/posts/${r.postId}`} target="_blank" rel="noreferrer">View post</Link>
                          </div>
                        </div>
                      ) : (
                        <span>—</span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="space-y-1">
                        <div className="text-xs">
                          Flagged: <span className={r.flagged ? 'font-semibold text-amber-700 dark:text-amber-300' : ''}>{String(!!r.flagged)}</span>
                        </div>
                        {r.lastNotePreview ? (
                          <div className="text-xs text-slate-500 dark:text-slate-400">Note: {r.lastNotePreview}</div>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                          <Button type="button" variant="ghost" onClick={() => toggleFlag(r)}>{r.flagged ? 'Unflag' : 'Flag'}</Button>
                          <Button type="button" variant="ghost" onClick={() => addNote(r)}>Add note</Button>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{r.reason || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{r.status || 'open'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}</td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" onClick={() => resolve(r._id)} disabled={r.status === 'resolved'}>
                          Resolve
                        </Button>
                        {r.postId ? (
                          <Button type="button" variant="danger" onClick={() => deleteReportedPost(r)}>
                            Delete post
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {!rows.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={8}>
                      {loading ? 'Loading…' : 'No reports.'}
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
