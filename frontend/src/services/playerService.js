import api from './api';

export const playerService = {
  getMyProfile: () => api.get('/players/me'),
  upsertMyProfile: (formData) =>
    api.put('/players/me', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMyResults: () => api.get('/players/me/results'),
  getAll: (params) => api.get('/players', { params }),
  getById: (id) => api.get(`/players/${id}`),
};

export default playerService;
