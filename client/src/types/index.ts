export interface User {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
  following: string[];
  followers: string[];
  followingCount: number;
  followerCount: number;
  recipeCount?: number;
  feedCount?: number;
  isFollowing?: boolean;
  createdAt: string;
}

export interface Ingredient {
  name: string;
  quantity: string;
}

export interface Step {
  description: string;
  image?: string;
  order: number;
}

export interface Recipe {
  _id: string;
  title: string;
  description: string;
  coverImage: string;
  cuisine: string;
  taste: string;
  difficulty: 'easy' | 'medium' | 'hard';
  cookingTime: number;
  servings: number;
  ingredients: Ingredient[];
  steps: Step[];
  author: User;
  averageRating: number;
  ratingCount: number;
  likeCount: number;
  favoriteCount: number;
  commentCount: number;
  isPublished: boolean;
  isLiked?: boolean;
  isFavorited?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  content: string;
  rating: number;
  author: User;
  recipe: string;
  images: string[];
  likes: string[];
  likeCount: number;
  isLiked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Feed {
  _id: string;
  content: string;
  images: string[];
  author: User;
  likes: string[];
  likeCount: number;
  commentCount: number;
  isLiked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateRecipeData {
  title: string;
  description: string;
  coverImage?: string;
  cuisine?: string;
  taste?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  cookingTime: number;
  servings: number;
  ingredients: Ingredient[];
  steps: Step[];
  isPublished?: boolean;
}

export interface CreateFeedData {
  content: string;
  images?: string[];
}

export interface CreateCommentData {
  content: string;
  rating: number;
  images?: string[];
}
