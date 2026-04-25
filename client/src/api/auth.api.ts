import { request } from './http';
import { ApiResponse, AuthResponse, LoginData, RegisterData, User } from '@/types';

export const authApi = {
  login(data: LoginData): Promise<ApiResponse<AuthResponse>> {
    return request.post('/auth/login', data);
  },

  register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    return request.post('/auth/register', data);
  },

  getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return request.get('/auth/me');
  }
};
