/**
 * API Service — NaqabEdu AI Mobile
 * Connects to FastAPI backend
 */

import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

export const schoolsApi = {
  getAll: (params?: { sector?: string; level?: string }) =>
    api.get('/schools', { params }),

  getById: (id: string) =>
    api.get(`/schools/${id}`),

  getAnalysis: (id: string) =>
    api.get(`/schools/${id}/analysis`)
};

export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
  getGapAnalysis: () => api.get('/analytics/gap-analysis'),
  getRanking: (sector?: string) => api.get('/analytics/ranking', { params: { sector } })
};

export const predictApi = {
  predictDropout: (features: object) =>
    api.post('/predict/dropout', features),

  predictPerformance: (features: object) =>
    api.post('/predict/performance', features),

  predictFull: (features: object) =>
    api.post('/predict/full', features),

  recommendSchools: (req: object) =>
    api.post('/recommend-schools', req)
};

export default api;
