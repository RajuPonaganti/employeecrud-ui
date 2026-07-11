/**
 * Axios-like fetch wrapper that:
 * - Injects the Bearer token automatically
 * - Handles 401 → triggers token refresh → retries once
 * - Handles refresh failure → logs out
 */

const BASE_URL = 'http://localhost:8081/api';

// ── Token storage helpers ─────────────────────────────────────────────────
export const tokenStore = {
  get access()  { return localStorage.getItem('accessToken'); },
  get refresh() { return localStorage.getItem('refreshToken'); },
  set(access, refresh) {
    localStorage.setItem('accessToken', access);
    if (refresh) localStorage.setItem('refreshToken', refresh);
  },
  clear() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
};

let onLogoutCallback = null;
export const setLogoutCallback = (fn) => { onLogoutCallback = fn; };

// ── Core request function ─────────────────────────────────────────────────
let isRefreshing = false;
let refreshQueue = [];

const processQueue = (error, token = null) => {
  refreshQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token)
  );
  refreshQueue = [];
};

async function tryRefresh() {
  const refreshToken = tokenStore.refresh;
  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'X-Refresh-Token': refreshToken },
  });
  if (!res.ok) throw new Error('Refresh failed');
  const data = await res.json();
  const newAccess = data.data?.accessToken;
  tokenStore.set(newAccess, data.data?.refreshToken ?? refreshToken);
  return newAccess;
}

export async function request(method, path, body = null, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(tokenStore.access ? { Authorization: `Bearer ${tokenStore.access}` } : {}),
    ...options.headers,
  };

  const config = {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  };

  let res = await fetch(url, config);

  // ── 401 → try refresh → retry once ───────────────────────────────────
  if (res.status === 401) {
    if (isRefreshing) {
      // Queue this request until refresh is done
      return new Promise((resolve, reject) => {
        refreshQueue.push({ resolve, reject });
      }).then(token => {
        config.headers.Authorization = `Bearer ${token}`;
        return fetch(url, config).then(r => parseResponse(r));
      });
    }

    isRefreshing = true;
    try {
      const newToken = await tryRefresh();
      processQueue(null, newToken);
      config.headers.Authorization = `Bearer ${newToken}`;
      res = await fetch(url, config);
    } catch (err) {
      processQueue(err);
      tokenStore.clear();
      onLogoutCallback?.();
      throw new Error('Session expired. Please log in again.');
    } finally {
      isRefreshing = false;
    }
  }

  return parseResponse(res);
}

async function parseResponse(res) {
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};

  if (!res.ok) {
    const message = json.message || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return json;
}

// ── Convenience methods ───────────────────────────────────────────────────
export const api = {
  get:    (path)         => request('GET',    path),
  post:   (path, body)   => request('POST',   path, body),
  put:    (path, body)   => request('PUT',    path, body),
  patch:  (path, body)   => request('PATCH',  path, body),
  delete: (path)         => request('DELETE', path),
};
