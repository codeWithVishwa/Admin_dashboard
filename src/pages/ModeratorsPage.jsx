import React, { useState } from 'react';
import { http } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

export default function ModeratorsPage() {
  const { role } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await http.get('/moderators');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load moderators');
    } finally {
      setLoading(false);
    }
  };

  useAutoRefresh(
    () => {
      if (role === 'admin') load();
    },
    [role],
    { intervalMs: 30_000 }
  );

  const create = async () => {
    setCreating(true);
    try {
      await http.post('/moderators', { name, email, password });
      setName('');
      setEmail('');
      setPassword('');
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Create failed');
    } finally {
      setCreating(false);
    }
  };

  const ban = async (id) => {
    try {
      await http.post(`/moderators/${id}/ban`);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Ban failed');
    }
  };

  const unban = async (id) => {
    try {
      await http.post(`/moderators/${id}/unban`);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Unban failed');
    }
  };

  const revoke = async (id) => {
    if (!window.confirm('Revoke all moderator sessions?')) return;
    try {
      await http.post(`/moderators/${id}/revoke-sessions`);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Revoke failed');
    }
  };

  if (role !== 'admin') {
    return <div className="text-slate-700 dark:text-slate-300">Admin access required.</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>Moderators</PageTitle>
      </div>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Create moderator</div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Name</div>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Email</div>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <div className="mb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Password</div>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>
          <div className="mt-3">
            <Button type="button" onClick={create} disabled={creating || !name || !email || !password}>
              {creating ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">All moderators</div>
            <Button type="button" variant="ghost" onClick={load} disabled={loading}>Refresh</Button>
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
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((m) => (
                  <tr key={m._id}>
                    <td className="px-2 py-2 font-semibold text-slate-900 dark:text-slate-100">{m.name || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{m.email || '—'}</td>
                    <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{m.status || 'active'}</td>
                    <td className="px-2 py-2">
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" onClick={() => ban(m._id)} variant="danger">Ban</Button>
                        <Button type="button" onClick={() => unban(m._id)} variant="ghost">Unban</Button>
                        <Button type="button" onClick={() => revoke(m._id)}>Revoke sessions</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!rows.length ? (
                  <tr>
                    <td className="px-2 py-6 text-slate-600 dark:text-slate-400" colSpan={4}>
                      {loading ? 'Loading…' : 'No moderators.'}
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
