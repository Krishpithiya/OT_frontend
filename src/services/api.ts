import axios from "axios";
import { useAuthStore } from "../store/authStore";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach bearer token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().user?.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Check if error is unauthorized and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = useAuthStore.getState().user?.refreshToken;
        if (!refreshToken) {
          throw new Error("No refresh token available");
        }
        
        // Try to fetch new tokens
        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken,
        });
        
        if (response.status === 200) {
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          // Update store
          const currentUser = useAuthStore.getState().user;
          if (currentUser) {
            useAuthStore.getState().loginWithSession(currentUser.role, {
              ...currentUser,
              accessToken,
              refreshToken: newRefreshToken,
              userId: currentUser.userId || "",
              displayName: currentUser.displayName || "",
              userType: currentUser.userType || "",
            });
          }
          
          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // If refresh fails, log user out
        useAuthStore.getState().logout();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
