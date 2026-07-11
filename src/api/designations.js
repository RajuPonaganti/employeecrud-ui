import { api } from './client';

const BASE = '/designations';

export const designationsApi = {
  list:     (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.append(k, v);
    });
    return api.get(`${BASE}?${q.toString()}`);
  },
  listActive: ()           => api.get(`${BASE}/active`),
  getById:  (id)           => api.get(`${BASE}/${id}`),
  create:   (data)         => api.post(BASE, data),
  update:   (id, data)     => api.put(`${BASE}/${id}`, data),
  delete:   (id)           => api.delete(`${BASE}/${id}`),
};
