import apiClient from "./apiClient.js";

export const authService = {
  register: (payload) => apiClient.post("/auth/register", payload, payload instanceof FormData ? {
    headers: { "Content-Type": "multipart/form-data" },
  } : undefined),
  login: (email, password) => apiClient.post("/auth/login", { email, password }),
  verifyEmail: (email, code) => apiClient.post("/auth/verify-email", { email, code }),
  resendVerification: (email) => apiClient.post("/auth/resend-verification", { email }),
  logout: () => apiClient.post("/auth/logout"),
  me: () => apiClient.get("/auth/me"),
  getMyProfile: () => apiClient.get("/user/me/profile"),
  updateMyProfile: (payload) => apiClient.put("/user/me/profile", payload),
  uploadProfilePhoto: (file) => {
    const formData = new FormData();
    formData.append("profilePhoto", file);
    return apiClient.post("/user/upload-profile-photo", formData, { headers: { "Content-Type": "multipart/form-data" } });
  },
  getMyApplications: () => apiClient.get("/user/applications"),
  getMyInterviews: () => apiClient.get("/user/interviews"),
  declineInterview: (id, declineReason) => apiClient.patch(`/user/interviews/${id}/decline`, { declineReason }),
  getNotifications: () => apiClient.get("/user/notifications"),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    return apiClient.post("/user/upload-resume", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
  applyToJob: (jobId) => apiClient.post(`/apply/${jobId}`),
};
