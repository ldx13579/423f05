<template>
  <div class="search-page">
    <div class="search-header">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索菜谱、食材..."
        size="large"
        clearable
        @clear="clearSearch"
        @keyup.enter="doSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
        <template #append>
          <el-button :icon="Search" type="primary" @click="doSearch">搜索</el-button>
        </template>
      </el-input>
    </div>

    <div class="search-filters" v-if="recipes.length > 0 || loading">
      <div class="filter-section">
        <span class="filter-label">菜系：</span>
        <el-tag
          v-for="cuisine in cuisines"
          :key="cuisine"
          :type="selectedCuisine === cuisine ? 'danger' : ''"
          class="filter-tag"
          effect="plain"
          @click="selectCuisine(cuisine)"
        >
          {{ cuisine }}
        </el-tag>
      </div>
      <div class="filter-section">
        <span class="filter-label">排序：</span>
        <el-radio-group v-model="sortBy" size="small" @change="doSearch">
          <el-radio-button value="">最新</el-radio-button>
          <el-radio-button value="rating">评分</el-radio-button>
          <el-radio-button value="likes">点赞</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="search-results">
      <h3 v-if="searchKeyword && recipes.length > 0" class="result-title">
        找到 {{ pagination.total }} 个相关菜谱
      </h3>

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
            <p class="recipe-desc">{{ recipe.description }}</p>
            <div class="recipe-meta">
              <span>{{ recipe.cookingTime }}分钟</span>
              <span><el-icon color="#f7ba2a"><Star /></el-icon> {{ recipe.averageRating.toFixed(1) }}</span>
              <span><el-icon color="#ff6b6b"><Heart /></el-icon> {{ recipe.likeCount }}</span>
            </div>
            <div class="recipe-author" @click.stop="goToUser(recipe.author._id)">
              <el-avatar :size="24" :src="recipe.author.avatar" />
              <span>{{ recipe.author.username }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <el-empty
        v-if="!loading && !hasSearched && !searchKeyword"
        description="输入关键词搜索菜谱"
      />
      <el-empty
        v-if="!loading && hasSearched && recipes.length === 0"
        description="未找到相关菜谱"
      />

      <div class="load-more" v-if="recipes.length > 0 && pagination.page < pagination.totalPages">
        <el-button type="primary" :loading="loading" @click="loadMore">
          加载更多
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { recipeApi } from '@/api'
import type { Recipe, Pagination } from '@/types'

const route = useRoute()
const router = useRouter()

const searchKeyword = ref('')
const selectedCuisine = ref('全部')
const sortBy = ref('')
const loading = ref(false)
const hasSearched = ref(false)

const recipes = ref<Recipe[]>([])

const pagination = reactive<Pagination>({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0
})

const cuisines = ['全部', '川菜', '粤菜', '湘菜', '鲁菜', '苏菜', '浙菜', '闽菜', '徽菜', '西餐', '日料', '韩餐']

const initialKeyword = computed(() => route.query.keyword as string || '')

const selectCuisine = (cuisine: string) => {
  selectedCuisine.value = cuisine
  pagination.page = 1
  recipes.value = []
  doSearch()
}

const clearSearch = () => {
  searchKeyword.value = ''
  selectedCuisine.value = '全部'
  sortBy.value = ''
  pagination.page = 1
  recipes.value = []
  hasSearched.value = false
}

const doSearch = async () => {
  if (!searchKeyword.value.trim()) return
  
  if (loading.value) return
  loading.value = true
  hasSearched.value = true
  
  try {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit,
      keyword: searchKeyword.value.trim()
    }
    
    if (selectedCuisine.value !== '全部') {
      params.cuisine = selectedCuisine.value
    }
    
    if (sortBy.value) {
      params.sort = sortBy.value
    }
    
    const response = await recipeApi.getRecipes(params)
    
    if (pagination.page === 1) {
      recipes.value = response.data.recipes
    } else {
      recipes.value = [...recipes.value, ...response.data.recipes]
    }
    
    Object.assign(pagination, response.data.pagination)
  } catch (error) {
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  pagination.page++
  doSearch()
}

const goToRecipe = (id: string) => {
  router.push(`/recipe/${id}`)
}

const goToUser = (id: string) => {
  router.push(`/user/${id}`)
}

watch(initialKeyword, (val) => {
  if (val && val.trim()) {
    searchKeyword.value = val
    pagination.page = 1
    recipes.value = []
    doSearch()
  }
}, { immediate: true })

onMounted(() => {
  if (initialKeyword.value) {
    searchKeyword.value = initialKeyword.value
    doSearch()
  }
})
</script>

<style scoped>
.search-page {
  max-width: 1000px;
  margin: 0 auto;
}

.search-header {
  margin-bottom: 24px;
}

.search-header :deep(.el-input-group__append) {
  padding: 0;
}

.search-header :deep(.el-input-group__append .el-button) {
  border: none;
  height: 100%;
}

.search-filters {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.filter-section:last-child {
  margin-bottom: 0;
}

.filter-label {
  font-weight: 500;
  color: #333;
  flex-shrink: 0;
}

.filter-tag {
  cursor: pointer;
}

.result-title {
  font-size: 16px;
  color: #666;
  margin-bottom: 16px;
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

.recipe-desc {
  font-size: 13px;
  color: #999;
  margin-bottom: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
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
