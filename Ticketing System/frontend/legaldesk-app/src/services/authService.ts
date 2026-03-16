import api from './api';
import { ApiResponse, LoginResponse, UserInfo } from '../types';

export const authService = {
  tokenLogin: async (token: string): Promise<ApiResponse<LoginResponse>> => {
    const response = await api.post<ApiResponse<LoginResponse>>('/auth/token-login', { token });
    return response.data;
  },

  getCurrentUser: async (): Promise<ApiResponse<UserInfo>> => {
    const response = await api.get<ApiResponse<UserInfo>>('/auth/me');
    return response.data;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
};
