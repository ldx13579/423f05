<template>
  <header class="app-header">
    <div class="header-content">
      <router-link to="/" class="logo">
        <el-icon size="28" color="#ff6b6b"><Food /></el-icon>
        <span class="logo-text">美食分享平台</span>
      </router-link>

      <el-form :inline="true" class="search-form" @submit.prevent="handleSearch">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索菜谱、食材..."
          clearable
          class="search-input"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form>

      <nav class="nav-menu">
        <router-link to="/" class="nav-item">
          <el-icon><House /></el-icon>
          <span>首页</span>
        </router-link>

        <template v-if="userStore.isAuthenticated">
          <router-link to="/recipe/create" class="nav-item">
            <el-icon><Plus /></el-icon>
            <span>发布菜谱</span>
          </router-link>

          <router-link to="/feed/create" class="nav-item">
            <el-icon><Picture /></el-icon>
            <span>发布动态</span>
          </router-link>

          <router-link to="/favorites" class="nav-item">
            <el-icon><Star /></el-icon>
            <span>我的收藏</span>
          </router-link>

          <div class="user-menu">
            <router-link :to="`/user/${userStore.currentUser?._id}`">
              <el-avatar
                :size="36"
                :src="userStore.currentUser?.avatar"
                class="user-avatar"
              >
                {{ userStore.currentUser?.username?.charAt(0) }}
              </el-avatar>
            </router-link>
            <el-dropdown trigger="click" placement="bottom-end">
              <span class="username">{{ userStore.currentUser?.username }}</span>
              <template #dropdown>
                <el-dropdown-menu>
                  <router-link :to="`/user/${userStore.currentUser?._id}`">
                    <el-dropdown-item>
                      <el-icon><User /></el-icon>
                      个人主页
                    </el-dropdown-item>
                  </router-link>
                  <el-dropdown-item divided @click="handleLogout">
                    <el-icon><SwitchButton /></el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>

        <template v-else>
          <router-link to="/login" class="nav-item">
            <el-icon><User /></el-icon>
            <span>登录</span>
          </router-link>
          <router-link to="/register" class="nav-item register-btn">
            <span>注册</span>
          </router-link>
        </template>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user.store'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const searchKeyword = ref('')

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({
      name: 'Search',
      query: { keyword: searchKeyword.value.trim() }
    })
  }
}

const handleLogout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/')
}
</script>

<style scoped>
.app-header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: bold;
  color: #ff6b6b;
}

.logo-text {
  background: linear-gradient(135deg, #ff6b6b, #ffa500);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.search-form {
  flex: 0 0 400px;
  margin: 0 20px;
}

.search-input {
  width: 100%;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 8px;
  color: #666;
  font-size: 14px;
  transition: all 0.3s;
}

.nav-item:hover {
  background: #f5f5f5;
  color: #ff6b6b;
}

.nav-item.register-btn {
  background: linear-gradient(135deg, #ff6b6b, #ffa500);
  color: #fff;
  padding: 8px 20px;
}

.nav-item.register-btn:hover {
  opacity: 0.9;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px;
  border-radius: 20px;
  background: #f5f5f5;
  cursor: pointer;
  transition: all 0.3s;
}

.user-menu:hover {
  background: #e8e8e8;
}

.user-avatar {
  border: 2px solid #ff6b6b;
}

.username {
  font-size: 14px;
  color: #333;
  cursor: pointer;
}
</style>
