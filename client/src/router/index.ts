import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useUserStore } from '@/stores/user.store';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', guest: true }
  },
  {
    path: '/user/:userId',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { title: '个人主页' }
  },
  {
    path: '/recipe/:recipeId',
    name: 'RecipeDetail',
    component: () => import('@/views/RecipeDetail.vue'),
    meta: { title: '菜谱详情' }
  },
  {
    path: '/recipe/create',
    name: 'RecipeCreate',
    component: () => import('@/views/RecipeEdit.vue'),
    meta: { title: '发布菜谱', requiresAuth: true }
  },
  {
    path: '/recipe/edit/:recipeId',
    name: 'RecipeEdit',
    component: () => import('@/views/RecipeEdit.vue'),
    meta: { title: '编辑菜谱', requiresAuth: true }
  },
  {
    path: '/feed/create',
    name: 'FeedCreate',
    component: () => import('@/views/FeedEdit.vue'),
    meta: { title: '发布动态', requiresAuth: true }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/Search.vue'),
    meta: { title: '搜索' }
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: () => import('@/views/Favorites.vue'),
    meta: { title: '我的收藏', requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to, _from, next) => {
  document.title = `${to.meta.title || '美食分享平台'} - 美食分享平台`;

  const userStore = useUserStore();
  
  if (!userStore.isAuthenticated && userStore.token) {
    await userStore.init();
  }

  if (to.meta.requiresAuth && !userStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } });
  } else if (to.meta.guest && userStore.isAuthenticated) {
    next({ name: 'Home' });
  } else {
    next();
  }
});

export default router;
