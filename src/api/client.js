import axios from 'axios';

const baseURL = import.meta.env.VITE_ADMIN_API_URL;

export const http = axios.create({
  baseURL,
  withCredentials: true, // needed for admin cookie + moderator refresh cookie
  headers: {
    // Force fresh data in dev/proxies and avoid any unexpected caching.
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    Expires: '0',
  },
});

const LS_MOD_TOKEN = 'adminDashboard:moderatorAccessToken:v1';
const LS_MOD_USER = 'adminDashboard:moderatorUser:v1';

export function getModeratorSession() {
  try {
    const token = localStorage.getItem(LS_MOD_TOKEN);
    const userRaw = localStorage.getItem(LS_MOD_USER);
    return {
      token: token || null,
      user: userRaw ? JSON.parse(userRaw) : null,
    };
  } catch {
    return { token: null, user: null };
  }
}

export function setModeratorSession({ token, user }) {
  if (!token || !user) return;
  localStorage.setItem(LS_MOD_TOKEN, token);
  localStorage.setItem(LS_MOD_USER, JSON.stringify(user));
}

export function clearModeratorSession() {
  localStorage.removeItem(LS_MOD_TOKEN);
  localStorage.removeItem(LS_MOD_USER);
}

http.interceptors.request.use((config) => {
  const { token } = getModeratorSession();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error?.config;
    const status = error?.response?.status;

    // Only attempt refresh if:
    // - we are a moderator session (token exists)
    // - request has not been retried already
    // - server says unauthorized
    const { token } = getModeratorSession();
    if (!token || !original || original.__retried || status !== 401) {
      throw error;
    }

    original.__retried = true;

    try {
      if (!refreshPromise) {
        refreshPromise = http.post('/moderator/refresh');
      }
      const refreshRes = await refreshPromise;
      refreshPromise = null;

      const newToken = refreshRes?.data?.accessToken;
      if (!newToken) throw error;

      const { user } = getModeratorSession();
      setModeratorSession({ token: newToken, user });

      return http.request(original);
    } catch (e) {
      refreshPromise = null;
      clearModeratorSession();
      throw error;
    }
  }
);
