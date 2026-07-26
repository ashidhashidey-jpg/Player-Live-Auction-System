import api from './api';

export const dashboardService = {
  getAdmin: () => api.get('/dashboard/admin'),
  getManager: () => api.get('/dashboard/manager'),
  getPlayer: () => api.get('/dashboard/player'),
};

export default dashboardService;
