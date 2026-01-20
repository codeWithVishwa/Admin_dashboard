import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { http } from '../api/client';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { Button, Card, CardBody, CardHeader, ErrorBox, PageTitle } from '../components/ui';

export default function UserDetailPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState('');
  const [verificationType, setVerificationType] = useState('official');
  const [verificationReason, setVerificationReason] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [revoking, setRevoking] = useState(false);

  const loadUser = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await http.get(`/users/${id}`);
      setUser(res.data);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load user');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.verificationType) setVerificationType(user.verificationType);
  }, [user?.verificationType]);

  const loadPosts = async () => {
    setPostsLoading(true);
    setPostsError('');
    try {
      const res = await http.get('/posts', { params: { authorId: id, limit: 50 } });
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setPostsError(e?.response?.data?.error || e?.message || 'Failed to load posts');
    } finally {
      setPostsLoading(false);
    }
  };

  useAutoRefresh(loadUser, [id], { intervalMs: 30_000 });
  useAutoRefresh(loadPosts, [id], { intervalMs: 30_000 });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>User</PageTitle>
        <Link className="text-sm text-slate-900 underline dark:text-slate-100" to="/users">Back</Link>
      </div>

      <ErrorBox message={error} />

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Details</div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-slate-600 dark:text-slate-400">Loading…</div>
          ) : !user ? (
            <div className="text-slate-600 dark:text-slate-400">Not found</div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-slate-500">Name</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">{user.name || '—'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Email</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">{user.email || '—'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Status</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">{user.status || 'active'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Verified</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">
                  {user.isVerified ? `Yes${user.verificationType ? ` (${user.verificationType})` : ''}` : 'No'}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Verified by</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">{user.verifiedBy?.email || user.verifiedBy?.name || '—'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Verified at</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">{user.verifiedAt ? new Date(user.verifiedAt).toLocaleString() : '—'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Last IP</div>
                <div className="text-sm font-mono text-slate-900 dark:text-slate-100">{user.lastIp || '—'}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Last Online</div>
                  <div className="text-sm text-slate-900 dark:text-slate-100">
                    {user.lastOnline || user.lastActiveAt ? new Date(user.lastOnline || user.lastActiveAt).toLocaleString() : '—'}
                  </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Created</div>
                <div className="text-sm text-slate-900 dark:text-slate-100">{user.createdAt ? new Date(user.createdAt).toLocaleString() : '—'}</div>
              </div>
            </div>
          )}

          <div className="mt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                loadUser();
                loadPosts();
              }}
              disabled={loading || postsLoading}
            >
              Refresh
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Verification</div>
        </CardHeader>
        <CardBody>
          {!user ? (
            <div className="text-slate-600 dark:text-slate-400">Loading…</div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <label className="text-xs text-slate-500">
                Type
                <select
                  value={verificationType}
                  onChange={(e) => setVerificationType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="official">official</option>
                  <option value="creator">creator</option>
                  <option value="developer">developer</option>
                </select>
              </label>
              <label className="text-xs text-slate-500 md:col-span-2">
                Reason (required)
                <input
                  value={verificationReason}
                  onChange={(e) => setVerificationReason(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  placeholder="Reason for verification action"
                />
              </label>
              <div className="flex items-center gap-2 md:col-span-3">
                <Button
                  type="button"
                  onClick={async () => {
                    if (!verificationReason.trim()) {
                      alert('Reason is required.');
                      return;
                    }
                    try {
                      setVerifying(true);
                      await http.post('/verify-user', { userId: id, verificationType, reason: verificationReason.trim() });
                      await loadUser();
                    } catch (e) {
                      alert(e?.response?.data?.error || e?.message || 'Verification failed');
                    } finally {
                      setVerifying(false);
                    }
                  }}
                  disabled={verifying || !user}
                >
                  {verifying ? 'Verifying…' : 'Verify user'}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={async () => {
                    if (!verificationReason.trim()) {
                      alert('Reason is required.');
                      return;
                    }
                    try {
                      setRevoking(true);
                      await http.post('/revoke-verification', { userId: id, reason: verificationReason.trim() });
                      await loadUser();
                    } catch (e) {
                      alert(e?.response?.data?.error || e?.message || 'Revoke failed');
                    } finally {
                      setRevoking(false);
                    }
                  }}
                  disabled={revoking || !user}
                >
                  {revoking ? 'Revoking…' : 'Revoke verification'}
                </Button>
              </div>
              <div className="text-xs text-slate-500 md:col-span-3">Verification is manual, reversible, and logged.</div>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Posts</div>
          <div className="mt-2">
            <ErrorBox message={postsError} />
          </div>
        </CardHeader>
        <CardBody>
          {postsLoading ? (
            <div className="text-slate-600 dark:text-slate-400">Loading…</div>
          ) : !posts.length ? (
            <div className="text-slate-600 dark:text-slate-400">No posts.</div>
          ) : (
            <div className="overflow-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-2 py-2">Post</th>
                    <th className="px-2 py-2">Caption</th>
                    <th className="px-2 py-2">Deleted</th>
                    <th className="px-2 py-2">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {posts.map((p) => (
                    <tr key={p._id} className="align-top">
                      <td className="px-2 py-2 font-semibold text-slate-900 dark:text-slate-100">
                        <Link className="underline" to={`/posts/${p._id}`}>{p._id}</Link>
                      </td>
                      <td className="px-2 py-2 text-slate-700 dark:text-slate-300">
                        {(p.caption || '—').slice(0, 140)}
                        {(p.caption || '').length > 140 ? '…' : ''}
                      </td>
                      <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{String(!!p.isDeleted)}</td>
                      <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{p.createdAt ? new Date(p.createdAt).toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
