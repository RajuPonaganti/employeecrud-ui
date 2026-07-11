import { api } from './client';

const BASE = '/employees';

export const employeesApi = {
  /**
   * Dashboard summary stats — single call instead of 3 separate ones.
   * Returns: { totalEmployees, activeEmployees, inactiveEmployees,
   *            totalDepartments, activeDepartments,
   *            totalDesignations, activeDesignations, activeEmployeePercentage }
   */
  stats: () => api.get(`${BASE}/stats`),

  /**
   * Search / list employees with pagination.
   * @param {object} params - { search, status, departmentId, designationId, page, size, sortBy, sortDir }
   */
  list: (params = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.append(k, v);
    });
    return api.get(`${BASE}?${q.toString()}`);
  },

  getById:  (id)           => api.get(`${BASE}/${id}`),
  create:   (data)         => api.post(BASE, data),
  update:   (id, data)     => api.put(`${BASE}/${id}`, data),
  delete:   (id)           => api.delete(`${BASE}/${id}`),
  changePwd:(id, data)     => api.patch(`${BASE}/${id}/change-password`, data),
};
