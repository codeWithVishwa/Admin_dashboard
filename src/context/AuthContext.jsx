import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearModeratorSession, getModeratorSession, http, setModeratorSession } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // 'admin' | 'moderator'
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async () => {
    setLoading(true);
    try {
      // Prefer admin cookie session
      const me = await http.get('/me');
      setUser(me.data);
      setRole('admin');
      setLoading(false);
      return;
    } catch {
      // fall through
    }

    const mod = getModeratorSession();
    if (mod?.token && mod?.user) {
      setUser(mod.user);
      setRole('moderator');
      setLoading(false);
      return;
    }

    setUser(null);
    setRole(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const loginAdmin = useCallback(async ({ email, password }) => {
    const res = await http.post('/login', { email, password });
    setUser(res.data?.user || null);
    setRole('admin');
    return res.data;
  }, []);

  const loginModerator = useCallback(async ({ email, password }) => {
    const res = await http.post('/moderator/login', { email, password });
    const accessToken = res.data?.accessToken;
    const moderator = res.data?.moderator;

    if (!accessToken || !moderator) {
      throw new Error('Invalid moderator login response');
    }

    setModeratorSession({ token: accessToken, user: moderator });
    setUser(moderator);
    setRole('moderator');

    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await http.post('/logout');
    } catch {
      // ignore
    }

    try {
      await http.post('/moderator/logout');
    } catch {
      // ignore
    }

    clearModeratorSession();
    setUser(null);
    setRole(null);
  }, []);

  const value = useMemo(
    () => ({ user, role, loading, hydrate, loginAdmin, loginModerator, logout }),
    [user, role, loading, hydrate, loginAdmin, loginModerator, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
