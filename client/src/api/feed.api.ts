import { request } from './http';
import { ApiResponse, Feed, CreateFeedData, Pagination } from '@/types';

export const feedApi = {
  getFeeds(params?: {
    page?: number;
    limit?: number;
    following?: boolean;
  }): Promise<ApiResponse<{ feeds: Feed[]; pagination: Pagination }>> {
    return request.get('/feeds', { params });
  },

  getFeed(feedId: string): Promise<ApiResponse<{ feed: Feed }>> {
    return request.get(`/feeds/${feedId}`);
  },

  createFeed(data: CreateFeedData): Promise<ApiResponse<{ feed: Feed }>> {
    return request.post('/feeds', data);
  },

  updateFeed(feedId: string, data: Partial<CreateFeedData>): Promise<ApiResponse<{ feed: Feed }>> {
    return request.put(`/feeds/${feedId}`, data);
  },

  deleteFeed(feedId: string): Promise<ApiResponse<any>> {
    return request.delete(`/feeds/${feedId}`);
  },

  likeFeed(feedId: string): Promise<ApiResponse<any>> {
    return request.post(`/feeds/${feedId}/like`);
  },

  unlikeFeed(feedId: string): Promise<ApiResponse<any>> {
    return request.delete(`/feeds/${feedId}/like`);
  }
};
