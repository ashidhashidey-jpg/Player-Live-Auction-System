import axios from 'axios';
import { API_BASE_URL } from '../config/constants';

// Central axios instance. `withCredentials` is required so the httpOnly
// refreshToken cookie set by the backend is sent/received correctly.
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let accessToken = null;
let isRefreshing = false;
let refreshSubscribers = [];

/** Called by AuthContext whenever the access token changes (login/refresh/logout). */
export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

/**
 * Reads the (non-httpOnly, JS-readable) csrfToken cookie set by the backend
 * alongside the refresh cookie. Needed as an X-CSRF-Token header on the
 * cookie-authenticated auth routes (/auth/refresh, /auth/logout,
 * /auth/logout-all) — every other route uses the Bearer token instead, so
 * this only matters for those three. Harmless no-op against a backend that
 * doesn't enforce CSRF yet.
 */
const getCsrfToken = () => {
  const match = document.cookie.match(/(?:^|; )csrfToken=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
};

const CSRF_PROTECTED_PATHS = ['/auth/refresh', '/auth/logout', '/auth/logout-all'];

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

api.interceptors.request.use((config) => {
  // Let callers send multipart/form-data without us overriding the content-type
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  if (CSRF_PROTECTED_PATHS.some((p) => config.url?.includes(p))) {
    const csrfToken = getCsrfToken();
    if (csrfToken) config.headers['X-CSRF-Token'] = csrfToken;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // Don't attempt to refresh on the refresh/login endpoints themselves
    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') || originalRequest?.url?.includes('/auth/refresh');

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          refreshSubscribers.push((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      isRefreshing = true;
      try {
        const { data } = await api.post('/auth/refresh');
        const newToken = data?.data?.accessToken;
        setAccessToken(newToken);
        isRefreshing = false;
        onRefreshed(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        refreshSubscribers = [];
        setAccessToken(null);
        // Let the app know the session is fully gone (AuthContext listens for this)
        window.dispatchEvent(new CustomEvent('auction11:session-expired'));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
