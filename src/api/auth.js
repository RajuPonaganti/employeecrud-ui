import { api, tokenStore } from './client';

export const authApi = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, refreshToken, name, employeeId } = res.data;
    tokenStore.set(accessToken, refreshToken);
    const user = { id: employeeId, name, email, role: 'Employee' };
    localStorage.setItem('user', JSON.stringify(user));
    return user;
  },

  logout: async () => {
    try { await api.post('/auth/logout', {}); } catch { /* ignore */ }
    tokenStore.clear();
  },

  getStoredUser: () => {
    const raw = localStorage.getItem('user');
    if (!raw || !tokenStore.access) return null;
    try { return JSON.parse(raw); } catch { return null; }
  },
};
