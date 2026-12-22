import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (res) => (res.data ? res.data : res),
  (err) => {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "Request failed.";
    console.error("API Error:", msg, err?.response?.status);
    if (err?.response?.status === 401) {
      const publicPaths = ["/", "/jobs", "/login", "/register", "/check-email", "/verify-email"];
      if (!publicPaths.includes(window.location.pathname)) {
        window.location.href = "/login";
      }
    }
    const normalizedError = new Error(msg);
    normalizedError.status = err?.response?.status;
    normalizedError.emailVerified = err?.response?.data?.emailVerified;
    return Promise.reject(normalizedError);
  }
);

export default apiClient;
