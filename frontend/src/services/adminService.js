import api from './api';

export const adminService = {
  getManagers: () => api.get('/admin/managers'),
  getManagerById: (id) => api.get(`/admin/managers/${id}`),
  updateManager: (id, payload) => api.put(`/admin/managers/${id}`, payload),
  deleteManager: (id) => api.delete(`/admin/managers/${id}`),
  getUsers: (params) => api.get('/admin/users', { params }),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
};

export default adminService;
