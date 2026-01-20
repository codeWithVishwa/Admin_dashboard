import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Card, CardBody, CardHeader, ErrorBox, Input, PageTitle } from '../components/ui';

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginAdmin, loginModerator } = useAuth();

  const [mode, setMode] = useState('admin'); // 'admin' | 'moderator'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const title = useMemo(() => (mode === 'admin' ? 'Admin Login' : 'Moderator Login'), [mode]);

  return (
    <div className="min-h-dvh bg-black">
      <div className="mx-auto flex min-h-dvh max-w-md items-center p-6">
        <Card className="w-full">
          <CardHeader>
            <PageTitle>{title}</PageTitle>
            <div className="mt-2 flex gap-2">
              <Button
                type="button"
                variant={mode === 'admin' ? 'primary' : 'ghost'}
                onClick={() => setMode('admin')}
              >
                Admin
              </Button>
              <Button
                type="button"
                variant={mode === 'moderator' ? 'primary' : 'ghost'}
                onClick={() => setMode('moderator')}
              >
                Moderator
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <form
              className="space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setError('');
                setSubmitting(true);
                try {
                  if (mode === 'admin') {
                    await loginAdmin({ email, password });
                  } else {
                    await loginModerator({ email, password });
                  }
                  navigate('/', { replace: true });
                } catch (err) {
                  setError(err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Login failed');
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <ErrorBox message={error} />
              <div>
                <div className="mb-1 text-xs font-semibold text-slate-600">Email</div>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
              </div>
              <div>
                <div className="mb-1 text-xs font-semibold text-slate-600">Password</div>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
              </div>
              <Button type="submit" className="w-full" disabled={submitting || !email || !password}>
                {submitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
