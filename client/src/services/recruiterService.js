import apiClient from "./apiClient.js";

const BASE = "/recruiter";

export const recruiterService = {
  dashboard: () => apiClient.get(`${BASE}/dashboard`),
  profile: () => apiClient.get(`${BASE}/profile`),
  updateProfile: (payload) => apiClient.put(`${BASE}/profile`, payload),
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append("logo", file);
    return apiClient.post(`${BASE}/upload-logo`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  jobs: (params = {}) => apiClient.get(`${BASE}/jobs`, { params }),
  getJob: (id) => apiClient.get(`${BASE}/jobs/${id}`),
  createJob: (payload) => apiClient.post(`${BASE}/jobs`, payload),
  updateJob: (id, payload) => apiClient.put(`${BASE}/jobs/${id}`, payload),
  deleteJob: (id) => apiClient.delete(`${BASE}/jobs/${id}`),
  applications: (params = {}) => apiClient.get(`${BASE}/applications`, { params }),
  updateApplicationStatus: (id, status) => apiClient.patch(`${BASE}/applications/${id}/status`, { status }),
  interviews: () => apiClient.get(`${BASE}/interviews`),
  createInterview: (payload) => apiClient.post(`${BASE}/interviews`, payload),
  generateGoogleMeet: (payload) => apiClient.post(`${BASE}/generate-google-meet`, payload),
  updateInterview: (id, payload) => apiClient.patch(`${BASE}/interviews/${id}`, payload),
  getAll: () => apiClient.get("/recruiters"),
  getById: (id) => apiClient.get(`/recruiters/${id}`),
  create: (payload) => apiClient.post("/recruiters", payload),
  update: (id, payload) => apiClient.put(`/recruiters/${id}`, payload),
  remove: (id) => apiClient.delete(`/recruiters/${id}`),
};
