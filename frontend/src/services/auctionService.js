import api from './api';

export const auctionService = {
  getAll: (params) => api.get('/auctions', { params }),
  getById: (id) => api.get(`/auctions/${id}`),
  getResults: (id) => api.get(`/auctions/${id}/results`),
  create: (payload) => api.post('/auctions', payload),
  start: (id) => api.put(`/auctions/${id}/start`),
  pause: (id) => api.put(`/auctions/${id}/pause`),
  resume: (id) => api.put(`/auctions/${id}/resume`),
  sell: (id) => api.put(`/auctions/${id}/sell`),
  end: (id) => api.put(`/auctions/${id}/end`),
  getBidHistory: (id, params) => api.get(`/auctions/${id}/bids`, { params }),
  placeBid: (id, payload) => api.post(`/auctions/${id}/bids`, payload),
};

export default auctionService;
