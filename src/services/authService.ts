import api from "./api";
import { AuthResponse, User } from "../types/auth";

interface ApiResponseEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
}

export const authService = {
  login: async (credentials: any): Promise<ApiResponseEnvelope<AuthResponse>> => {
    const response = await api.post<ApiResponseEnvelope<AuthResponse>>("/auth/login", credentials);
    return response.data;
  },

  register: async (userData: any): Promise<ApiResponseEnvelope<User>> => {
    const response = await api.post<ApiResponseEnvelope<User>>("/auth/register", userData);
    return response.data;
  },

  logout: async (): Promise<ApiResponseEnvelope<any>> => {
    const response = await api.post<ApiResponseEnvelope<any>>("/auth/logout");
    return response.data;
  },

  getMe: async (): Promise<ApiResponseEnvelope<User>> => {
    const response = await api.get<ApiResponseEnvelope<User>>("/auth/me");
    return response.data;
  },
};
