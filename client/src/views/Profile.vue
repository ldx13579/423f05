<template>
  <div class="profile-page">
    <div class="profile-header" v-if="user">
      <div class="user-info">
        <el-avatar :size="100" :src="user.avatar" class="user-avatar">
          {{ user.username?.charAt(0) }}
        </el-avatar>
        <div class="user-detail">
          <div class="user-name-row">
            <h1>{{ user.username }}</h1>
            <template v-if="!isOwnProfile">
              <el-button
                v-if="!user.isFollowing"
                type="primary"
                :loading="followLoading"
                @click="handleFollow"
              >
                <el-icon><Plus /></el-icon>
                关注
              </el-button>
              <el-button
                v-else
                :loading="followLoading"
                @click="handleUnfollow"
              >
                <el-icon><Check /></el-icon>
                已关注
              </el-button>
            </template>
            <el-button
              v-if="isOwnProfile"
              @click="showEdit = true"
            >
              <el-icon><Edit /></el-icon>
              编辑资料
            </el-button>
          </div>
          <p class="user-bio" v-if="user.bio">{{ user.bio }}</p>
          <div class="user-stats">
            <div class="stat-item">
              <span class="stat-value">{{ user.recipeCount || 0 }}</span>
              <span class="stat-label">菜谱</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ user.feedCount || 0 }}</span>
              <span class="stat-label">动态</span>
            </div>
            <div class="stat-item" @click="showFollowers = true" class="clickable">
              <span class="stat-value">{{ user.followerCount || 0 }}</span>
              <span class="stat-label">粉丝</span>
            </div>
            <div class="stat-item" @click="showFollowing = true" class="clickable">
              <span class="stat-value">{{ user.followingCount || 0 }}</span>
              <span class="stat-label">关注</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="profile-tabs">
      <el-tab-pane label="菜谱" name="recipes">
        <div class="recipe-grid">
          <el-card
            v-for="recipe in recipes"
            :key="recipe._id"
            class="recipe-card"
            :body-style="{ padding: '0' }"
            shadow="hover"
            @click.native="goToRecipe(recipe._id)"
          >
            <div class="recipe-image">
              <img
                :src="recipe.coverImage || '/placeholder-recipe.png'"
                :alt="recipe.title"
              />
            </div>
            <div class="recipe-info">
              <h3 class="recipe-title">{{ recipe.title }}</h3>
              <div class="recipe-meta">
                <span>{{ recipe.cookingTime }}分钟</span>
                <span><el-icon color="#f7ba2a"><Star /></el-icon> {{ recipe.averageRating.toFixed(1) }}</span>
              </div>
            </div>
          </el-card>
        </div>
        <el-empty v-if="!loading && recipes.length === 0" description="暂无菜谱" />
        <div class="load-more" v-if="recipes.length > 0 && pagination.page < pagination.totalPages">
          <el-button type="primary" :loading="loading" @click="loadMoreRecipes">
            加载更多
          </el-button>
        </div>
      </el-tab-pane>

      <el-tab-pane label="动态" name="feeds">
        <div class="feed-list">
          <div v-for="feed in feeds" :key="feed._id" class="feed-item">
            <el-card shadow="hover">
              <div class="feed-content">{{ feed.content }}</div>
              <div class="feed-images" v-if="feed.images?.length">
                <el-image
                  v-for="(img, index) in feed.images.slice(0, 9)"
                  :key="index"
                  :src="img"
                  :preview-src-list="feed.images"
                  fit="cover"
                  class="feed-image"
                />
              </div>
              <div class="feed-actions">
                <div class="action-item" :class="{ active: feed.isLiked }">
                  <el-icon v-if="feed.isLiked"><HeartFilled /></el-icon>
                  <el-icon v-else><Heart /></el-icon>
                  <span>{{ feed.likeCount }}</span>
                </div>
                <div class="action-item">
                  <el-icon><ChatDotRound /></el-icon>
                  <span>{{ feed.commentCount }}</span>
                </div>
              </div>
            </el-card>
          </div>
          <el-empty v-if="!feedLoading && feeds.length === 0" description="暂无动态" />
          <div class="load-more" v-if="feeds.length > 0 && feedPagination.page < feedPagination.totalPages">
            <el-button type="primary" :loading="feedLoading" @click="loadMoreFeeds">
              加载更多
            </el-button>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="收藏" name="favorites" v-if="isOwnProfile">
        <div class="recipe-grid">
          <el-card
            v-for="recipe in favorites"
            :key="recipe._id"
            class="recipe-card"
            :body-style="{ padding: '0' }"
            shadow="hover"
            @click.native="goToRecipe(recipe._id)"
          >
            <div class="recipe-image">
              <img
                :src="recipe.coverImage || '/placeholder-recipe.png'"
                :alt="recipe.title"
              />
            </div>
            <div class="recipe-info">
              <h3 class="recipe-title">{{ recipe.title }}</h3>
              <div class="recipe-author" @click.stop="goToUser(recipe.author._id)">
                <el-avatar :size="24" :src="recipe.author.avatar" />
                <span>{{ recipe.author.username }}</span>
              </div>
            </div>
          </el-card>
        </div>
        <el-empty v-if="!favLoading && favorites.length === 0" description="暂无收藏" />
        <div class="load-more" v-if="favorites.length > 0 && favPagination.page < favPagination.totalPages">
          <el-button type="primary" :loading="favLoading" @click="loadMoreFavorites">
            加载更多
          </el-button>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="showEdit" title="编辑个人资料" width="500px">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="头像">
          <el-avatar :size="80" :src="editForm.avatar">
            {{ editForm.username?.charAt(0) }}
          </el-avatar>
          <el-upload
            class="avatar-uploader"
            action="/api/users/profile"
            :show-file-list="false"
            :headers="uploadHeaders"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
          >
            <el-button type="primary" size="small">更换头像</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="用户名">
          <el-input v-model="editForm.username" />
        </el-form-item>
        <el-form-item label="个人简介">
          <el-input
            v-model="editForm.bio"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEdit = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSaveProfile">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showFollowing" title="关注列表" width="500px">
      <div class="user-list">
        <div
          v-for="u in followingList"
          :key="u._id"
          class="user-item"
          @click="goToUser(u._id); showFollowing = false"
        >
          <el-avatar :size="48" :src="u.avatar">
            {{ u.username?.charAt(0) }}
          </el-avatar>
          <div class="user-info">
            <span class="username">{{ u.username }}</span>
          </div>
        </div>
      </div>
      <el-empty v-if="followingList.length === 0" description="暂无关注" />
    </el-dialog>

    <el-dialog v-model="showFollowers" title="粉丝列表" width="500px">
      <div class="user-list">
        <div
          v-for="u in followersList"
          :key="u._id"
          class="user-item"
          @click="goToUser(u._id); showFollowers = false"
        >
          <el-avatar :size="48" :src="u.avatar">
            {{ u.username?.charAt(0) }}
          </el-avatar>
          <div class="user-info">
            <span class="username">{{ u.username }}</span>
          </div>
        </div>
      </div>
      <el-empty v-if="followersList.length === 0" description="暂无粉丝" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user.store'
import { userApi } from '@/api'
import type { User, Recipe, Feed, Pagination } from '@/types'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const userId = computed(() => route.params.userId as string)
const isOwnProfile = computed(() => userStore.currentUser?._id === userId.value)

const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.token}`
}))

const activeTab = ref('recipes')
const showEdit = ref(false)
const showFollowing = ref(false)
const showFollowers = ref(false)
const loading = ref(false)
const feedLoading = ref(false)
const favLoading = ref(false)
const followLoading = ref(false)
const saving = ref(false)

const user = ref<User | null>(null)
const recipes = ref<Recipe[]>([])
const feeds = ref<Feed[]>([])
const favorites = ref<Recipe[]>([])
const followingList = ref<User[]>([])
const followersList = ref<User[]>([])

const editForm = reactive({
  username: '',
  bio: '',
  avatar: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0
})

const feedPagination = reactive<Pagination>({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const favPagination = reactive<Pagination>({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0
})

const fetchUser = async () => {
  try {
    const response = await userApi.getProfile(userId.value)
    user.value = response.data.user
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

const fetchRecipes = async () => {
  if (loading.value) return
  loading.value = true
  try {
    const response = await userApi.getUserRecipes(userId.value, {
      page: pagination.page,
      limit: pagination.limit
    })
    recipes.value = pagination.page === 1
      ? response.data.recipes
      : [...recipes.value, ...response.data.recipes]
    Object.assign(pagination, response.data.pagination)
  } catch (error) {
    console.error('获取用户菜谱失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchFeeds = async () => {
  if (feedLoading.value) return
  feedLoading.value = true
  try {
    const response = await userApi.getUserFeeds(userId.value, {
      page: feedPagination.page,
      limit: feedPagination.limit
    })
    feeds.value = feedPagination.page === 1
      ? response.data.feeds
      : [...feeds.value, ...response.data.feeds]
    Object.assign(feedPagination, response.data.pagination)
  } catch (error) {
    console.error('获取用户动态失败:', error)
  } finally {
    feedLoading.value = false
  }
}

const fetchFavorites = async () => {
  if (favLoading.value) return
  favLoading.value = true
  try {
    const response = await userApi.getUserFavorites(userId.value, {
      page: favPagination.page,
      limit: favPagination.limit
    })
    favorites.value = favPagination.page === 1
      ? response.data.recipes
      : [...favorites.value, ...response.data.recipes]
    Object.assign(favPagination, response.data.pagination)
  } catch (error) {
    console.error('获取收藏失败:', error)
  } finally {
    favLoading.value = false
  }
}

const loadMoreRecipes = () => {
  pagination.page++
  fetchRecipes()
}

const loadMoreFeeds = () => {
  feedPagination.page++
  fetchFeeds()
}

const loadMoreFavorites = () => {
  favPagination.page++
  fetchFavorites()
}

const goToRecipe = (id: string) => {
  router.push(`/recipe/${id}`)
}

const goToUser = (id: string) => {
  router.push(`/user/${id}`)
}

const handleFollow = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  followLoading.value = true
  try {
    await userApi.followUser(userId.value)
    if (user.value) {
      user.value.isFollowing = true
      user.value.followerCount = (user.value.followerCount || 0) + 1
    }
    ElMessage.success('关注成功')
  } catch (error) {
    console.error('关注失败:', error)
  } finally {
    followLoading.value = false
  }
}

const handleUnfollow = async () => {
  followLoading.value = true
  try {
    await userApi.unfollowUser(userId.value)
    if (user.value) {
      user.value.isFollowing = false
      user.value.followerCount = Math.max(0, (user.value.followerCount || 0) - 1)
    }
    ElMessage.success('已取消关注')
  } catch (error) {
    console.error('取消关注失败:', error)
  } finally {
    followLoading.value = false
  }
}

const handleAvatarSuccess = (response: any) => {
  if (response.success) {
    editForm.avatar = response.data.user.avatar
    ElMessage.success('头像上传成功')
  }
}

const beforeAvatarUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 5

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过5MB!')
    return false
  }
  return true
}

const handleSaveProfile = async () => {
  saving.value = true
  try {
    const formData = new FormData()
    formData.append('username', editForm.username)
    formData.append('bio', editForm.bio || '')
    
    await userStore.updateProfile(formData)
    ElMessage.success('保存成功')
    showEdit.value = false
    fetchUser()
  } catch (error) {
    console.error('保存失败:', error)
  } finally {
    saving.value = false
  }
}

watch(showEdit, (val) => {
  if (val && user.value) {
    editForm.username = user.value.username
    editForm.bio = user.value.bio || ''
    editForm.avatar = user.value.avatar || ''
  }
})

watch(showFollowing, async (val) => {
  if (val) {
    try {
      const response = await userApi.getFollowing(userId.value)
      followingList.value = response.data.users
    } catch (error) {
      console.error('获取关注列表失败:', error)
    }
  }
})

watch(showFollowers, async (val) => {
  if (val) {
    try {
      const response = await userApi.getFollowers(userId.value)
      followersList.value = response.data.users
    } catch (error) {
      console.error('获取粉丝列表失败:', error)
    }
  }
})

watch(activeTab, (tab) => {
  if (tab === 'feeds' && feeds.value.length === 0) {
    fetchFeeds()
  }
  if (tab === 'favorites' && favorites.value.length === 0 && isOwnProfile.value) {
    fetchFavorites()
  }
})

onMounted(() => {
  fetchUser()
  fetchRecipes()
})
</script>

<style scoped>
.profile-page {
  max-width: 900px;
  margin: 0 auto;
}

.profile-header {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.user-info {
  display: flex;
  gap: 24px;
}

.user-avatar {
  border: 4px solid #f5f5f5;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-detail {
  flex: 1;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
}

.user-name-row h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.user-bio {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  line-height: 1.6;
}

.user-stats {
  display: flex;
  gap: 32px;
}

.stat-item {
  text-align: center;
  cursor: default;
}

.stat-item.clickable {
  cursor: pointer;
}

.stat-item.clickable:hover {
  color: #ff6b6b;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 13px;
  color: #999;
}

.profile-tabs {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.recipe-card {
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
}

.recipe-image {
  height: 140px;
  overflow: hidden;
}

.recipe-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.recipe-card:hover .recipe-image img {
  transform: scale(1.05);
}

.recipe-info {
  padding: 12px;
}

.recipe-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recipe-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

.recipe-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.recipe-author {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
  cursor: pointer;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.feed-item :deep(.el-card__body) {
  padding: 16px;
}

.feed-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.feed-images {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.feed-image {
  width: 100%;
  height: 80px;
  border-radius: 8px;
}

.feed-actions {
  display: flex;
  gap: 24px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #999;
  cursor: pointer;
}

.action-item.active {
  color: #ff6b6b;
}

.avatar-uploader {
  margin-left: 16px;
}

.load-more {
  text-align: center;
  margin-top: 24px;
}

.user-list {
  max-height: 400px;
  overflow-y: auto;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.user-item:hover {
  background: #f5f5f5;
}

.user-item .username {
  font-weight: 500;
  color: #333;
}
</style>
