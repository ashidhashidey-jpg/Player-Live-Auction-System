import api from './api';

export const registrationService = {
  join: (tournamentId) => api.post('/registrations', { tournament: tournamentId }),
  getMine: () => api.get('/registrations/me'),
  getAll: (params) => api.get('/registrations', { params }),
  approve: (id) => api.put(`/registrations/${id}/approve`),
  reject: (id, reason) => api.put(`/registrations/${id}/reject`, { reason }),
};

export default registrationService;
