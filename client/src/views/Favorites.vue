<template>
  <div class="favorites-page">
    <h1 class="page-title">我的收藏</h1>

    <div class="recipe-grid">
      <el-card
        v-for="recipe in recipes"
        :key="recipe._id"
        class="recipe-card"
        :body-style="{ padding: '0' }"
        shadow="hover"
      >
        <div class="recipe-image" @click="goToRecipe(recipe._id)">
          <img
            :src="recipe.coverImage || '/placeholder-recipe.png'"
            :alt="recipe.title"
          />
          <div class="recipe-overlay">
            <el-button
              type="danger"
              circle
              :icon="Delete"
              @click.stop="removeFavorite(recipe._id)"
            />
          </div>
        </div>
        <div class="recipe-info">
          <h3 class="recipe-title" @click="goToRecipe(recipe._id)">{{ recipe.title }}</h3>
          <div class="recipe-meta">
            <span>{{ recipe.cookingTime }}分钟</span>
            <span><el-icon color="#f7ba2a"><Star /></el-icon> {{ recipe.averageRating.toFixed(1) }}</span>
          </div>
          <div class="recipe-author" @click="goToUser(recipe.author._id)">
            <el-avatar :size="24" :src="recipe.author.avatar" />
            <span>{{ recipe.author.username }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <el-empty
      v-if="!loading && recipes.length === 0"
      description="暂无收藏的菜谱"
      :image-size="120"
    >
      <template #description>
        <p>你还没有收藏任何菜谱</p>
        <p>快去发现美食，收藏喜欢的菜谱吧！</p>
      </template>
      <el-button type="primary" @click="goToHome">去看看</el-button>
    </el-empty>

    <div class="load-more" v-if="recipes.length > 0 && pagination.page < pagination.totalPages">
      <el-button type="primary" :loading="loading" @click="loadMore">
        加载更多
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user.store'
import { userApi, recipeApi } from '@/api'
import type { Recipe, Pagination } from '@/types'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const recipes = ref<Recipe[]>([])

const pagination = reactive<Pagination>({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0
})

const fetchFavorites = async () => {
  if (!userStore.currentUser) return
  if (loading.value) return
  
  loading.value = true
  try {
    const response = await userApi.getUserFavorites(userStore.currentUser._id, {
      page: pagination.page,
      limit: pagination.limit
    })
    
    if (pagination.page === 1) {
      recipes.value = response.data.recipes
    } else {
      recipes.value = [...recipes.value, ...response.data.recipes]
    }
    
    Object.assign(pagination, response.data.pagination)
  } catch (error) {
    console.error('获取收藏失败:', error)
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  pagination.page++
  fetchFavorites()
}

const removeFavorite = async (recipeId: string) => {
  try {
    await ElMessageBox.confirm(
      '确定要取消收藏这个菜谱吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await recipeApi.unfavoriteRecipe(recipeId)
    
    const index = recipes.value.findIndex(r => r._id === recipeId)
    if (index !== -1) {
      recipes.value.splice(index, 1)
    }
    
    ElMessage.success('已取消收藏')
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('取消收藏失败:', error)
    }
  }
}

const goToRecipe = (id: string) => {
  router.push(`/recipe/${id}`)
}

const goToUser = (id: string) => {
  router.push(`/user/${id}`)
}

const goToHome = () => {
  router.push('/')
}

onMounted(() => {
  fetchFavorites()
})
</script>

<style scoped>
.favorites-page {
  max-width: 1000px;
  margin: 0 auto;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 24px;
}

.recipe-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.recipe-card {
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
}

.recipe-image {
  position: relative;
  height: 160px;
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

.recipe-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.recipe-image:hover .recipe-overlay {
  opacity: 1;
}

.recipe-info {
  padding: 16px;
}

.recipe-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recipe-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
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
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  font-size: 12px;
  color: #666;
  cursor: pointer;
}

.load-more {
  text-align: center;
  margin-top: 30px;
}
</style>
