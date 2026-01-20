import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { http } from '../api/client';
import { Button, Card, CardBody, CardHeader, ErrorBox, PageTitle } from '../components/ui';

export default function PostDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await http.get(`/posts/${id}`);
      setPost(res.data);
      const c = await http.get(`/posts/${id}/comments`);
      setComments(Array.isArray(c.data) ? c.data : []);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const deleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await http.delete(`/comments/${commentId}`);
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Failed to delete comment');
    }
  };

  const softDeletePost = async () => {
    if (!post?._id) return;
    if (!window.confirm('Remove this post? This will hide it in the app.')) return;
    const reason = window.prompt('Reason (optional):') || '';
    try {
      await http.post(`/posts/${post._id}/soft-delete`, { reason });
      await load();
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Failed to delete post');
    }
  };

  const hardDeletePost = async () => {
    if (!post?._id) return;
    if (!window.confirm('Delete permanently? This cannot be undone.')) return;
    const notes = window.prompt('Notes (optional):') || '';
    try {
      await http.delete(`/posts/${post._id}`, { data: { notes } });
      alert('Deleted', 'Post removed permanently.');
    } catch (e) {
      alert(e?.response?.data?.error || e?.message || 'Failed to delete post');
    }
  };

  const renderMedia = (m, idx) => {
    const url = m?.url;
    if (!url) return null;

    const type = m?.type || (String(url).match(/\.(mp4|mov|webm)(\?|#|$)/i) ? 'video' : 'image');
    if (type === 'video') {
      return (
        <div key={`${url}-${idx}`} className="w-full">
          <video
            src={url}
            controls
            playsInline
            className="w-full rounded-xl bg-black"
            style={{ maxHeight: 520, objectFit: 'contain' }}
          />
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 break-all">{url}</div>
        </div>
      );
    }

    return (
      <div key={`${url}-${idx}`} className="w-full">
        <a href={url} target="_blank" rel="noreferrer" title={url}>
          <img
            src={url}
            alt="post media"
            className="w-full rounded-xl bg-black"
            style={{ maxHeight: 520, objectFit: 'contain' }}
          />
        </a>
        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 break-all">{url}</div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageTitle>Post</PageTitle>
        <Link className="text-sm text-slate-900 underline" to="/posts">Back</Link>
      </div>

      <ErrorBox message={error} />

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Post (moderation view)</div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-slate-600">Loading…</div>
          ) : !post ? (
            <div className="text-slate-600">Not found</div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
              {/* Instagram-style preview */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Preview</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {post.author?.name || '—'} {post.author?.email ? `(${post.author.email})` : ''}
                  </div>
                </div>
                <div className="px-4 py-3" style={{ maxHeight: 720, overflowY: 'auto' }}>
                  <div className="space-y-3">
                    <div className="text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                      {post.caption || post.content || '—'}
                    </div>
                    {Array.isArray(post.media) && post.media.length ? (
                      <div className="space-y-4">
                        {post.media.map(renderMedia)}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                        No media
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Details + actions */}
              <div className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div><span className="font-semibold text-slate-700 dark:text-slate-200">ID:</span> <span className="font-mono text-slate-800 dark:text-slate-200">{post._id}</span></div>
                  <div><span className="font-semibold text-slate-700 dark:text-slate-200">Deleted:</span> <span className="text-slate-700 dark:text-slate-300">{String(!!(post.isDelete || post.isDeleted))}</span></div>
                  <div><span className="font-semibold text-slate-700 dark:text-slate-200">Visibility:</span> <span className="text-slate-700 dark:text-slate-300">{post.visibility || '—'}</span></div>
                  <div><span className="font-semibold text-slate-700 dark:text-slate-200">Created:</span> <span className="text-slate-700 dark:text-slate-300">{post.createdAt ? new Date(post.createdAt).toLocaleString() : '—'}</span></div>
                  <div><span className="font-semibold text-slate-700 dark:text-slate-200">Media:</span> <span className="text-slate-700 dark:text-slate-300">{Array.isArray(post.media) ? post.media.length : 0}</span></div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="ghost" onClick={load} disabled={loading}>Refresh</Button>
                  <Button type="button" variant="danger" onClick={softDeletePost} disabled={loading || !post}>Remove (hide)</Button>
                  {/* Permanent delete remains admin-only on the API; moderators will see an error if they try */}
                  <Button type="button" variant="danger" onClick={hardDeletePost} disabled={loading || !post}>Delete permanently</Button>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Tip: Use “Remove (hide)” for policy violations (moderator-safe).
                </div>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <div className="text-sm font-semibold text-slate-900">Comments</div>
        </CardHeader>
        <CardBody>
          {loading ? (
            <div className="text-slate-600">Loading…</div>
          ) : comments.length ? (
            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c._id} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{c.author?.name || 'User'} <span className="text-xs text-slate-500">{c.author?.email || ''}</span></div>
                      <div className="text-sm text-slate-700">{c.text || c.content || '—'}</div>
                      <div className="mt-1 text-xs text-slate-500">{c.createdAt ? new Date(c.createdAt).toLocaleString() : ''}</div>
                    </div>
                    <Button type="button" variant="danger" onClick={() => deleteComment(c._id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-600">No comments</div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
