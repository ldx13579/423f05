<template>
  <div class="home-page">
    <div class="category-section">
      <div class="section-header">
        <h2>菜谱分类</h2>
      </div>
      <div class="category-tabs">
        <el-tag
          v-for="cuisine in cuisines"
          :key="cuisine"
          :type="selectedCuisine === cuisine ? 'danger' : ''"
          class="category-tag"
          effect="plain"
          :disabled="recipeLoading"
          @click="selectCuisine(cuisine)"
        >
          {{ cuisine }}
          <el-icon v-if="selectedCuisine === cuisine && recipeLoading" class="ml-1">
            <Loading />
          </el-icon>
        </el-tag>
      </div>
      <div class="filter-tabs" v-if="selectedCuisine">
        <el-tag
          v-for="taste in tastes"
          :key="taste"
          :type="selectedTaste === taste ? 'warning' : ''"
          class="filter-tag"
          effect="plain"
          :disabled="recipeLoading"
          @click="selectTaste(taste)"
        >
          {{ taste }}
        </el-tag>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="content-tabs" @tab-change="handleTabChange">
      <el-tab-pane label="菜谱推荐" name="recipes">
        <template v-if="recipeLoading && recipes.length === 0">
          <RecipeSkeletonGrid :count="6" />
        </template>

        <template v-else>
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
                <div class="recipe-badge">
                  <el-tag :type="getDifficultyType(recipe.difficulty)" size="small">
                    {{ getDifficultyText(recipe.difficulty) }}
                  </el-tag>
                </div>
              </div>
              <div class="recipe-info">
                <h3 class="recipe-title">{{ recipe.title }}</h3>
                <p class="recipe-desc">{{ recipe.description }}</p>
                <div class="recipe-meta">
                  <span class="meta-item">
                    <el-icon><Clock /></el-icon>
                    {{ recipe.cookingTime }}分钟
                  </span>
                  <span class="meta-item">
                    <el-icon><User /></el-icon>
                    {{ recipe.servings }}人份
                  </span>
                  <span class="meta-item rating">
                    <el-icon color="#f7ba2a"><Star /></el-icon>
                    {{ recipe.averageRating.toFixed(1) }}
                  </span>
                </div>
                <div class="recipe-author" @click.stop="goToUser(recipe.author._id)">
                  <el-avatar :size="28" :src="recipe.author.avatar">
                    {{ recipe.author.username?.charAt(0) }}
                  </el-avatar>
                  <span class="author-name">{{ recipe.author.username }}</span>
                </div>
              </div>
            </el-card>
          </div>

          <div class="load-more" v-if="recipes.length > 0 && recipeHasMore">
            <el-button type="primary" :loading="recipeLoading" @click="loadMoreRecipes">
              加载更多
            </el-button>
          </div>

          <el-empty v-if="!recipeLoading && recipes.length === 0" description="暂无菜谱" />
        </template>
      </el-tab-pane>

      <el-tab-pane label="美食动态" name="feeds">
        <template v-if="feedLoading && feeds.length === 0">
          <FeedSkeletonList :count="3" />
        </template>

        <template v-else>
          <div class="feed-list">
            <div v-for="feed in feeds" :key="feed._id" class="feed-item">
              <el-card shadow="hover">
                <div class="feed-header" @click="goToUser(feed.author._id)">
                  <el-avatar :size="40" :src="feed.author.avatar">
                    {{ feed.author.username?.charAt(0) }}
                  </el-avatar>
                  <div class="feed-author-info">
                    <span class="author-name">{{ feed.author.username }}</span>
                    <span class="feed-time">{{ formatTime(feed.createdAt) }}</span>
                  </div>
                </div>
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
                  <div
                    class="action-item"
                    :class="{ active: feed.isLiked }"
                    @click="toggleLikeFeed(feed)"
                  >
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
          </div>

          <div class="load-more" v-if="feeds.length > 0 && feedHasMore">
            <el-button type="primary" :loading="feedLoading" @click="loadMoreFeeds">
              加载更多
            </el-button>
          </div>

          <el-empty v-if="!feedLoading && feeds.length === 0" description="暂无动态" />
        </template>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRouter, onActivated, onDeactivated } from 'vue-router';
import { ElMessage } from 'element-plus';
import { recipeApi, feedApi } from '@/api';
import type { Recipe, Feed, Pagination } from '@/types';
import { useUserStore } from '@/stores/user.store';
import RecipeSkeletonGrid from '@/components/RecipeSkeletonGrid.vue';
import FeedSkeletonList from '@/components/FeedSkeletonList.vue';

const router = useRouter();
const userStore = useUserStore();

const activeTab = ref('recipes');
const cuisines = ['全部', '川菜', '粤菜', '湘菜', '鲁菜', '苏菜', '浙菜', '闽菜', '徽菜', '西餐', '日料', '韩餐'];
const tastes = ['全部', '咸鲜', '麻辣', '酸辣', '甜', '咸', '清淡', '浓香'];
const selectedCuisine = ref('全部');
const selectedTaste = ref('全部');

const recipes = ref<Recipe[]>([]);
const recipeLoading = ref(false);
const recipePagination = reactive<Pagination>({
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0
});
const recipeHasMore = computed(() => recipePagination.page < recipePagination.totalPages);

const feeds = ref<Feed[]>([]);
const feedLoading = ref(false);
const feedPagination = reactive<Pagination>({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
});
const feedHasMore = computed(() => feedPagination.page < feedPagination.totalPages);

let isInitialized = false;

const fetchRecipes = async (reset = false) => {
  if (recipeLoading.value) return;

  if (reset) {
    recipes.value = [];
    recipePagination.page = 1;
  }

  recipeLoading.value = true;

  try {
    const params: any = {
      page: recipePagination.page,
      limit: recipePagination.limit
    };
    if (selectedCuisine.value !== '全部') {
      params.cuisine = selectedCuisine.value;
    }
    if (selectedTaste.value !== '全部') {
      params.taste = selectedTaste.value;
    }

    const response = await recipeApi.getRecipes(params);

    if (recipePagination.page === 1) {
      recipes.value = response.data.recipes;
    } else {
      recipes.value = [...recipes.value, ...response.data.recipes];
    }

    Object.assign(recipePagination, response.data.pagination);
  } catch (error) {
    console.error('获取菜谱失败:', error);
  } finally {
    recipeLoading.value = false;
  }
};

const fetchFeeds = async (reset = false) => {
  if (feedLoading.value) return;

  if (reset) {
    feeds.value = [];
    feedPagination.page = 1;
  }

  feedLoading.value = true;

  try {
    const response = await feedApi.getFeeds({
      page: feedPagination.page,
      limit: feedPagination.limit
    });

    if (feedPagination.page === 1) {
      feeds.value = response.data.feeds;
    } else {
      feeds.value = [...feeds.value, ...response.data.feeds];
    }

    Object.assign(feedPagination, response.data.pagination);
  } catch (error) {
    console.error('获取动态失败:', error);
  } finally {
    feedLoading.value = false;
  }
};

const selectCuisine = (cuisine: string) => {
  if (selectedCuisine.value === cuisine) return;
  selectedCuisine.value = cuisine;
  selectedTaste.value = '全部';
  fetchRecipes(true);
};

const selectTaste = (taste: string) => {
  if (selectedTaste.value === taste) return;
  selectedTaste.value = taste;
  fetchRecipes(true);
};

const loadMoreRecipes = () => {
  if (!recipeHasMore.value) return;
  recipePagination.page++;
  fetchRecipes();
};

const loadMoreFeeds = () => {
  if (!feedHasMore.value) return;
  feedPagination.page++;
  fetchFeeds();
};

const handleTabChange = (tabName: string) => {
  if (tabName === 'feeds' && feeds.value.length === 0) {
    fetchFeeds();
  }
};

const goToRecipe = (id: string) => {
  router.push(`/recipe/${id}`);
};

const goToUser = (id: string) => {
  router.push(`/user/${id}`);
};

const getDifficultyType = (difficulty: string) => {
  const types: Record<string, string> = {
    easy: 'success',
    medium: 'warning',
    hard: 'danger'
  };
  return types[difficulty] || '';
};

const getDifficultyText = (difficulty: string) => {
  const texts: Record<string, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  };
  return texts[difficulty] || difficulty;
};

const formatTime = (time: string) => {
  const date = new Date(time);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString();
};

const toggleLikeFeed = async (feed: Feed) => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录');
    return;
  }

  try {
    if (feed.isLiked) {
      await feedApi.unlikeFeed(feed._id);
      feed.likeCount--;
      feed.isLiked = false;
    } else {
      await feedApi.likeFeed(feed._id);
      feed.likeCount++;
      feed.isLiked = true;
    }
  } catch (error) {
    console.error('点赞失败:', error);
  }
};

onActivated(() => {
  if (!isInitialized) {
    fetchRecipes();
    isInitialized = true;
  }
});

onDeactivated(() => {
});

watch(activeTab, (newTab) => {
  if (newTab === 'feeds' && feeds.value.length === 0) {
    fetchFeeds();
  }
});
</script>

<style scoped>
.home-page {
  max-width: 800px;
  margin: 0 auto;
}

.category-section {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.section-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #333;
}

.category-tabs,
.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.category-tag,
.filter-tag {
  cursor: pointer;
  font-size: 13px;
  padding: 6px 12px;
  transition: all 0.3s;
}

.category-tag:disabled,
.filter-tag:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.ml-1 {
  margin-left: 6px;
}

.content-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.content-tabs :deep(.el-tabs__nav-wrap::after) {
  background-color: #f0f0f0;
}

.content-tabs :deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 500;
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
  transition: transform 0.3s;
}

.recipe-card:hover {
  transform: translateY(-4px);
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

.recipe-badge {
  position: absolute;
  top: 10px;
  right: 10px;
}

.recipe-info {
  padding: 16px;
}

.recipe-title {
  font-size: 16px;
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

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-item.rating {
  color: #f7ba2a;
}

.recipe-author {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  cursor: pointer;
}

.author-name {
  font-size: 13px;
  color: #666;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.feed-item :deep(.el-card__body) {
  padding: 20px;
}

.feed-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  cursor: pointer;
}

.feed-author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.feed-author-info .author-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.feed-time {
  font-size: 12px;
  color: #999;
}

.feed-content {
  font-size: 15px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 16px;
}

.feed-images {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}

.feed-image {
  width: 100%;
  height: 100px;
  border-radius: 8px;
  cursor: pointer;
}

.feed-actions {
  display: flex;
  gap: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #999;
  cursor: pointer;
  transition: color 0.3s;
}

.action-item:hover {
  color: #ff6b6b;
}

.action-item.active {
  color: #ff6b6b;
}

.load-more {
  text-align: center;
  margin-top: 30px;
}
</style>
