import { request } from './http';
import { ApiResponse, User, Recipe, Feed, Pagination } from '@/types';

export const userApi = {
  getProfile(userId: string): Promise<ApiResponse<{ user: User }>> {
    return request.get(`/users/profile/${userId}`);
  },

  updateProfile(data: FormData): Promise<ApiResponse<{ user: User }>> {
    return request.put('/users/profile', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  getUserRecipes(userId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<{ recipes: Recipe[]; pagination: Pagination }>> {
    return request.get(`/users/${userId}/recipes`, { params });
  },

  getUserFeeds(userId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<{ feeds: Feed[]; pagination: Pagination }>> {
    return request.get(`/users/${userId}/feeds`, { params });
  },

  getUserFavorites(userId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<{ recipes: Recipe[]; pagination: Pagination }>> {
    return request.get(`/users/${userId}/favorites`, { params });
  },

  followUser(userId: string): Promise<ApiResponse<any>> {
    return request.post(`/users/follow/${userId}`);
  },

  unfollowUser(userId: string): Promise<ApiResponse<any>> {
    return request.delete(`/users/follow/${userId}`);
  },

  getFollowing(userId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<{ users: User[]; pagination: Pagination }>> {
    return request.get(`/users/${userId}/following`, { params });
  },

  getFollowers(userId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<{ users: User[]; pagination: Pagination }>> {
    return request.get(`/users/${userId}/followers`, { params });
  }
};
