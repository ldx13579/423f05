import { request } from './http';
import { ApiResponse, Recipe, Comment, CreateRecipeData, Pagination } from '@/types';

export const recipeApi = {
  getRecipes(params?: {
    page?: number;
    limit?: number;
    cuisine?: string;
    taste?: string;
    difficulty?: string;
    keyword?: string;
    sort?: 'rating' | 'likes';
  }): Promise<ApiResponse<{ recipes: Recipe[]; pagination: Pagination }>> {
    return request.get('/recipes', { params });
  },

  getRecipe(recipeId: string): Promise<ApiResponse<{ recipe: Recipe }>> {
    return request.get(`/recipes/${recipeId}`);
  },

  createRecipe(data: CreateRecipeData): Promise<ApiResponse<{ recipe: Recipe }>> {
    return request.post('/recipes', data);
  },

  updateRecipe(recipeId: string, data: Partial<CreateRecipeData>): Promise<ApiResponse<{ recipe: Recipe }>> {
    return request.put(`/recipes/${recipeId}`, data);
  },

  deleteRecipe(recipeId: string): Promise<ApiResponse<any>> {
    return request.delete(`/recipes/${recipeId}`);
  },

  likeRecipe(recipeId: string): Promise<ApiResponse<any>> {
    return request.post(`/recipes/${recipeId}/like`);
  },

  unlikeRecipe(recipeId: string): Promise<ApiResponse<any>> {
    return request.delete(`/recipes/${recipeId}/like`);
  },

  favoriteRecipe(recipeId: string): Promise<ApiResponse<any>> {
    return request.post(`/recipes/${recipeId}/favorite`);
  },

  unfavoriteRecipe(recipeId: string): Promise<ApiResponse<any>> {
    return request.delete(`/recipes/${recipeId}/favorite`);
  },

  getComments(recipeId: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<{ comments: Comment[]; pagination: Pagination }>> {
    return request.get(`/comments/recipe/${recipeId}`, { params });
  },

  createComment(recipeId: string, data: { content: string; rating: number; images?: string[] }): Promise<ApiResponse<{ comment: Comment }>> {
    return request.post(`/comments/recipe/${recipeId}`, data);
  },

  deleteComment(commentId: string): Promise<ApiResponse<any>> {
    return request.delete(`/comments/${commentId}`);
  },

  likeComment(commentId: string): Promise<ApiResponse<any>> {
    return request.post(`/comments/${commentId}/like`);
  },

  unlikeComment(commentId: string): Promise<ApiResponse<any>> {
    return request.delete(`/comments/${commentId}/like`);
  }
};
