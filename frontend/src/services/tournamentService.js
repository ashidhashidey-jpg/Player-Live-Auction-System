import api from './api';

export const tournamentService = {
  getAll: (params) => api.get('/tournaments', { params }),
  getById: (id) => api.get(`/tournaments/${id}`),
  getSummary: (id) => api.get(`/tournaments/${id}/summary`),
  create: (formData) =>
    api.post('/tournaments', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) =>
    api.put(`/tournaments/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/tournaments/${id}`),
};

export default tournamentService;
