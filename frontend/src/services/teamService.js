import api from './api';

export const teamService = {
  getAll: (params) => api.get('/teams', { params }),
  getById: (id) => api.get(`/teams/${id}`),
  create: (formData) => api.post('/teams', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) =>
    api.put(`/teams/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/teams/${id}`),
  getBids: (teamId) => api.get(`/teams/${teamId}/bids`),
};

export default teamService;
