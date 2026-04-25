import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { User, LoginData, RegisterData } from '@/types';
import { authApi, userApi } from '@/api';

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const isAuthenticated = computed(() => !!token.value && !!currentUser.value);

  const init = async () => {
    if (token.value) {
      try {
        const response = await authApi.getCurrentUser();
        currentUser.value = response.data.user;
      } catch (error) {
        logout();
      }
    }
  };

  const login = async (data: LoginData) => {
    const response = await authApi.login(data);
    token.value = response.data.token;
    currentUser.value = response.data.user;
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response;
  };

  const register = async (data: RegisterData) => {
    const response = await authApi.register(data);
    token.value = response.data.token;
    currentUser.value = response.data.user;
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response;
  };

  const logout = () => {
    token.value = null;
    currentUser.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateProfile = async (formData: FormData) => {
    const response = await userApi.updateProfile(formData);
    currentUser.value = response.data.user;
    localStorage.setItem('user', JSON.stringify(response.data.user));
    return response;
  };

  const refreshUser = async () => {
    if (currentUser.value) {
      const response = await userApi.getProfile(currentUser.value._id);
      currentUser.value = response.data.user;
    }
  };

  return {
    currentUser,
    token,
    isAuthenticated,
    init,
    login,
    register,
    logout,
    updateProfile,
    refreshUser
  };
});
