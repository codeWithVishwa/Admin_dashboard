import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { http } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

export default function PostsPage() {
  const { role } = useAuth();
  const [q, setQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const query = appliedQ.trim();
      const res = await http.get('/posts', {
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
      setError(e?.response?.data?.error || e?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useAutoRefresh(load, [appliedQ, page, limit], { intervalMs: 30_000 });

  const softDelete = async (id) => {
    const notes = window.prompt('Notes (optional):') || '';
    try {
      await http.post(`/posts/${id}/soft-delete`, { notes });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Soft delete failed');
    }
  };

  const hardDelete = async (id) => {
    if (role !== 'admin') return;
    if (!window.confirm('Delete permanently? This cannot be undone.')) return;
    const notes = window.prompt('Notes (optional):') || '';
    try {
      await http.delete(`/posts/${id}`, { data: { notes } });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>Posts</PageTitle>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[220px]">
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search caption…" />
            </div>
            <Button type="button" onClick={() => { setAppliedQ(q); setPage(1); }} disabled={loading}>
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
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">Author</th>
                  <th className="px-2 py-2">Caption</th>
                  <th className="px-2 py-2">Created</th>
                  <th className="px-2 py-2">Deleted</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((p) => (
                  <tr key={p._id} className="align-top">
                    <td className="px-2 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                      <Link className="underline" to={`/posts/${p._id}`}>{p._id}</Link>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {p.author?.name || '—'}
                      {p.author?.email ? <div className="text-xs text-slate-500 dark:text-slate-400">{p.author.email}</div> : null}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="max-w-[420px] truncate">{p.caption || p.content || '—'}</div>
                      {Array.isArray(p.media) && p.media.length ? (
                        <div className="text-xs text-slate-500 dark:text-slate-400">Media: {p.media.length}</div>
                      ) : null}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{p.createdAt ? new Date(p.createdAt).toLocaleString() : '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{String(!!(p.isDelete || p.isDeleted))}</td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap gap-2">
                        <Link className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold bg-transparent hover:bg-slate-100 text-slate-900 dark:text-slate-100 dark:hover:bg-slate-800" to={`/posts/${p._id}`}>View</Link>
                        <Button type="button" onClick={() => softDelete(p._id)}>Remove (hide)</Button>
                        {role === 'admin' ? (
                          <Button type="button" variant="danger" onClick={() => hardDelete(p._id)}>Delete</Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
                {!rows.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={6}>
                      {loading ? 'Loading…' : 'No posts found.'}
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
