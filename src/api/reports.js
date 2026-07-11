import { api, tokenStore } from './client';

const BASE = '/audit-logs';

export const reportsApi = {
  /**
   * Paginated audit log list.
   * @param {object} params - { email, action, from, to, page, size }
   */
  list: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.append(k, v);
    });
    return api.get(`${BASE}?${q.toString()}`);
  },

  /**
   * Download PDF export — returns a Blob.
   * Uses raw fetch so we can handle the binary response.
   */
  exportPdf: async (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.append(k, v);
    });

    const res = await fetch(
      `http://localhost:8081/api${BASE}/export/pdf?${q.toString()}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${tokenStore.access}`,
        },
      }
    );

    if (!res.ok) {
      const text = await res.text();
      let message = `HTTP ${res.status}`;
      try { message = JSON.parse(text).message || message; } catch { /* ignore */ }
      throw new Error(message);
    }

    return res.blob();
  },
};
