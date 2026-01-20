import React, { useMemo, useState } from 'react';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

function parseIds(raw) {
  const str = String(raw || '').trim();
  if (!str) return [];
  return str
    .split(/[^a-fA-F0-9]+/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function NotificationsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [userIds, setUserIds] = useState('');
  const [sendPush, setSendPush] = useState(true);

  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const targets = useMemo(() => parseIds(userIds), [userIds]);

  const loadRecent = async () => {
    setLoadingRecent(true);
    try {
      const res = await http.get('/notifications', { params: { limit: 50 } });
      setRecent(Array.isArray(res.data) ? res.data : []);
    } catch {
      setRecent([]);
    } finally {
      setLoadingRecent(false);
    }
  };

  useAutoRefresh(loadRecent, [], { intervalMs: 30_000 });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSending(true);
    try {
      const body = {
        title,
        message,
        sendPush,
        ...(targets.length ? { userIds: targets } : {}),
      };
      const res = await http.post('/notifications', body);
      setResult(res.data);
      setTitle('');
      setMessage('');
      setUserIds('');
      await loadRecent();
    } catch (err) {
      setError(err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Failed to send');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>Notifications</PageTitle>
        <Button type="button" variant="ghost" onClick={loadRecent} disabled={loadingRecent}>
          {loadingRecent ? 'Loading…' : 'Refresh'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Send admin notification</div>
        </CardHeader>
        <CardBody>
          <form className="space-y-3" onSubmit={submit}>
            <ErrorBox message={error} />

            <div>
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Title</div>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Maintenance notice" />
            </div>

            <div>
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Message</div>
              <textarea
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-slate-700"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write the notification message…"
              />
            </div>

            <div>
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">User IDs (optional)</div>
              <Input
                value={userIds}
                onChange={(e) => setUserIds(e.target.value)}
                placeholder="Comma/space separated Mongo IDs. Leave blank to broadcast to active users."
              />
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {targets.length ? `Targets: ${targets.length}` : 'Broadcast mode'}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={sendPush}
                onChange={(e) => setSendPush(e.target.checked)}
              />
              Send push notification (best-effort)
            </label>

            <div className="flex items-center gap-2">
              <Button type="submit" disabled={sending || !title.trim() || !message.trim()}>
                {sending ? 'Sending…' : 'Send'}
              </Button>
              {result ? <div className="text-sm text-slate-700 dark:text-slate-300">Sent: {result.sent ?? '—'}</div> : null}
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent admin notifications</div>
        </CardHeader>
        <CardBody>
          <div className="overflow-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-2 py-2">Time</th>
                  <th className="px-2 py-2">User</th>
                  <th className="px-2 py-2">Title</th>
                  <th className="px-2 py-2">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recent.map((n) => (
                  <tr key={n._id} className="align-top">
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{n.user?.name || '—'}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{n.user?.email || ''}</div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{typeof n.user === 'string' ? n.user : ''}</div>
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {n.metadata?.title || '—'}
                    </td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                      {n.metadata?.message || '—'}
                    </td>
                  </tr>
                ))}

                {!recent.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={4}>
                      {loadingRecent ? 'Loading…' : 'No admin notifications yet.'}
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
