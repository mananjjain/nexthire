import apiClient from "./apiClient.js";

const BASE = "/jobs";

export const jobService = {
  getAll: () => apiClient.get(BASE),
  getById: (id) => apiClient.get(`${BASE}/${id}`),
  create: (payload) => apiClient.post(BASE, payload),
  update: (id, payload) => apiClient.put(`${BASE}/${id}`, payload),
  remove: (id) => apiClient.delete(`${BASE}/${id}`),
  getPublic: () => apiClient.get("/jobs/public"),
  getPublicById: (id) => apiClient.get(`/jobs/public/${id}`),
};
