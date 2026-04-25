<template>
  <div class="recipe-detail-page">
    <div class="recipe-content" v-if="recipe">
      <div class="recipe-header">
        <div class="recipe-cover">
          <el-image
            :src="recipe.coverImage || '/placeholder-recipe.png'"
            fit="cover"
            class="cover-image"
          />
        </div>
        <div class="recipe-info">
          <h1 class="recipe-title">{{ recipe.title }}</h1>
          <p class="recipe-desc">{{ recipe.description }}</p>
          
          <div class="recipe-author" @click="goToUser(recipe.author._id)">
            <el-avatar :size="48" :src="recipe.author.avatar">
              {{ recipe.author.username?.charAt(0) }}
            </el-avatar>
            <div class="author-info">
              <span class="author-name">{{ recipe.author.username }}</span>
              <span class="recipe-time">{{ formatTime(recipe.createdAt) }}</span>
            </div>
          </div>

          <div class="recipe-tags">
            <el-tag type="success">{{ getDifficultyText(recipe.difficulty) }}</el-tag>
            <el-tag type="primary">{{ recipe.cuisine }}</el-tag>
            <el-tag type="warning">{{ recipe.taste }}</el-tag>
          </div>

          <div class="recipe-meta">
            <div class="meta-item">
              <el-icon size="20"><Clock /></el-icon>
              <span class="meta-label">烹饪时间</span>
              <span class="meta-value">{{ recipe.cookingTime }}分钟</span>
            </div>
            <div class="meta-item">
              <el-icon size="20"><User /></el-icon>
              <span class="meta-label">份量</span>
              <span class="meta-value">{{ recipe.servings }}人份</span>
            </div>
          </div>

          <div class="recipe-actions">
            <el-button
              :type="recipe.isLiked ? 'danger' : 'default'"
              :icon="recipe.isLiked ? HeartFilled : Heart"
              @click="toggleLike"
            >
              {{ recipe.likeCount }}
            </el-button>
            <el-button
              :type="recipe.isFavorited ? 'warning' : 'default'"
              :icon="recipe.isFavorited ? StarFilled : Star"
              @click="toggleFavorite"
            >
              {{ recipe.favoriteCount }}
            </el-button>
            <el-button :icon="Share">分享</el-button>
          </div>
        </div>
      </div>

      <div class="recipe-section">
        <h2 class="section-title">
          <el-icon><List /></el-icon>
          所需食材
        </h2>
        <div class="ingredients-grid">
          <div
            v-for="(ingredient, index) in recipe.ingredients"
            :key="index"
            class="ingredient-item"
          >
            <span class="ingredient-name">{{ ingredient.name }}</span>
            <span class="ingredient-quantity">{{ ingredient.quantity }}</span>
          </div>
        </div>
      </div>

      <div class="recipe-section">
        <h2 class="section-title">
          <el-icon><VideoCamera /></el-icon>
          烹饪步骤
        </h2>
        <div class="steps-list">
          <div
            v-for="step in sortedSteps"
            :key="step.order"
            class="step-item"
          >
            <div class="step-number">{{ step.order }}</div>
            <div class="step-content">
              <div class="step-image" v-if="step.image">
                <el-image
                  :src="step.image"
                  fit="cover"
                  class="step-img"
                  :preview-src-list="[step.image]"
                />
              </div>
              <p class="step-desc">{{ step.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="recipe-section">
        <h2 class="section-title">
          <el-icon><ChatDotRound /></el-icon>
          评分与评论 ({{ recipe.commentCount }})
        </h2>

        <div class="rating-summary" v-if="recipe.ratingCount > 0">
          <div class="average-rating">
            <span class="rating-score">{{ recipe.averageRating.toFixed(1) }}</span>
            <div class="rating-stars">
              <el-rate
                v-model="displayRating"
                disabled
                show-text
                text-color="#ff9800"
              />
            </div>
            <span class="rating-count">{{ recipe.ratingCount }}人评分</span>
          </div>
        </div>

        <div class="comment-form" v-if="userStore.isAuthenticated">
          <h3>发表评论</h3>
          <el-form :model="commentForm">
            <el-form-item label="评分">
              <el-rate v-model="commentForm.rating" show-text />
            </el-form-item>
            <el-form-item>
              <el-input
                v-model="commentForm.content"
                type="textarea"
                :rows="3"
                placeholder="分享您的试做心得..."
                maxlength="1000"
                show-word-limit
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitting" @click="submitComment">
                发表评论
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <div class="comments-list">
          <div v-for="comment in comments" :key="comment._id" class="comment-item">
            <div class="comment-header">
              <el-avatar :size="36" :src="comment.author.avatar">
                {{ comment.author.username?.charAt(0) }}
              </el-avatar>
              <div class="comment-author-info">
                <span class="comment-author">{{ comment.author.username }}</span>
                <div class="comment-rating-time">
                  <el-rate :model-value="comment.rating" disabled size="small" />
                  <span class="comment-time">{{ formatTime(comment.createdAt) }}</span>
                </div>
              </div>
            </div>
            <p class="comment-content">{{ comment.content }}</p>
            <div class="comment-images" v-if="comment.images?.length">
              <el-image
                v-for="(img, index) in comment.images"
                :key="index"
                :src="img"
                :preview-src-list="comment.images"
                fit="cover"
                class="comment-image"
              />
            </div>
            <div class="comment-actions">
              <span
                class="action-item"
                :class="{ active: comment.isLiked }"
                @click="toggleCommentLike(comment)"
              >
                <el-icon v-if="comment.isLiked"><HeartFilled /></el-icon>
                <el-icon v-else><Heart /></el-icon>
                {{ comment.likeCount }}
              </span>
            </div>
          </div>
          <el-empty v-if="!commentLoading && comments.length === 0" description="暂无评论" />
        </div>

        <div class="load-more" v-if="comments.length > 0 && commentPagination.page < commentPagination.totalPages">
          <el-button type="primary" :loading="commentLoading" @click="loadMoreComments">
            加载更多
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user.store'
import { recipeApi } from '@/api'
import type { Recipe, Comment, Pagination, CreateCommentData } from '@/types'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const recipeId = computed(() => route.params.recipeId as string)

const recipe = ref<Recipe | null>(null)
const comments = ref<Comment[]>([])
const loading = ref(true)
const commentLoading = ref(false)
const submitting = ref(false)

const commentForm = reactive<CreateCommentData>({
  content: '',
  rating: 5
})

const commentPagination = reactive<Pagination>({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
})

const displayRating = computed(() => recipe.value?.averageRating || 0)
const sortedSteps = computed(() => {
  if (!recipe.value) return []
  return [...recipe.value.steps].sort((a, b) => a.order - b.order)
})

const fetchRecipe = async () => {
  loading.value = true
  try {
    const response = await recipeApi.getRecipe(recipeId.value)
    recipe.value = response.data.recipe
  } catch (error) {
    console.error('获取菜谱失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchComments = async () => {
  if (commentLoading.value) return
  commentLoading.value = true
  try {
    const response = await recipeApi.getComments(recipeId.value, {
      page: commentPagination.page,
      limit: commentPagination.limit
    })
    comments.value = commentPagination.page === 1
      ? response.data.comments
      : [...comments.value, ...response.data.comments]
    Object.assign(commentPagination, response.data.pagination)
  } catch (error) {
    console.error('获取评论失败:', error)
  } finally {
    commentLoading.value = false
  }
}

const loadMoreComments = () => {
  commentPagination.page++
  fetchComments()
}

const goToUser = (id: string) => {
  router.push(`/user/${id}`)
}

const getDifficultyText = (difficulty: string) => {
  const texts: Record<string, string> = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  }
  return texts[difficulty] || difficulty
}

const formatTime = (time: string) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString()
}

const toggleLike = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  if (!recipe.value) return
  
  try {
    if (recipe.value.isLiked) {
      await recipeApi.unlikeRecipe(recipeId.value)
      recipe.value.likeCount--
      recipe.value.isLiked = false
    } else {
      await recipeApi.likeRecipe(recipeId.value)
      recipe.value.likeCount++
      recipe.value.isLiked = true
    }
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

const toggleFavorite = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  if (!recipe.value) return
  
  try {
    if (recipe.value.isFavorited) {
      await recipeApi.unfavoriteRecipe(recipeId.value)
      recipe.value.favoriteCount--
      recipe.value.isFavorited = false
      ElMessage.success('已取消收藏')
    } else {
      await recipeApi.favoriteRecipe(recipeId.value)
      recipe.value.favoriteCount++
      recipe.value.isFavorited = true
      ElMessage.success('收藏成功')
    }
  } catch (error) {
    console.error('收藏失败:', error)
  }
}

const submitComment = async () => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  if (!commentForm.content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  
  submitting.value = true
  try {
    await recipeApi.createComment(recipeId.value, commentForm)
    ElMessage.success('评论发表成功')
    commentForm.content = ''
    commentForm.rating = 5
    commentPagination.page = 1
    comments.value = []
    fetchComments()
    fetchRecipe()
  } catch (error) {
    console.error('发表评论失败:', error)
  } finally {
    submitting.value = false
  }
}

const toggleCommentLike = async (comment: Comment) => {
  if (!userStore.isAuthenticated) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  try {
    if (comment.isLiked) {
      await recipeApi.unlikeComment(comment._id)
      comment.likeCount--
      comment.isLiked = false
    } else {
      await recipeApi.likeComment(comment._id)
      comment.likeCount++
      comment.isLiked = true
    }
  } catch (error) {
    console.error('点赞失败:', error)
  }
}

onMounted(() => {
  fetchRecipe()
  fetchComments()
})
</script>

<style scoped>
.recipe-detail-page {
  max-width: 900px;
  margin: 0 auto;
}

.recipe-content {
  background: #fff;
  border-radius: 16px;
  padding: 24px;
}

.recipe-header {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 24px;
  margin-bottom: 32px;
}

.cover-image {
  width: 100%;
  height: 300px;
  border-radius: 12px;
}

.recipe-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.recipe-desc {
  font-size: 15px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.recipe-author {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 16px;
  cursor: pointer;
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.author-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.recipe-time {
  font-size: 12px;
  color: #999;
}

.recipe-tags {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.recipe-meta {
  display: flex;
  gap: 32px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.meta-label {
  font-size: 13px;
  color: #999;
}

.meta-value {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.recipe-actions {
  display: flex;
  gap: 12px;
}

.recipe-section {
  margin-bottom: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

.ingredients-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.ingredient-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.ingredient-name {
  font-weight: 500;
  color: #333;
}

.ingredient-quantity {
  color: #666;
  font-size: 14px;
}

.steps-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.step-item {
  display: flex;
  gap: 16px;
}

.step-number {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #ff6b6b, #ffa500);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
}

.step-img {
  width: 200px;
  height: 150px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.step-desc {
  font-size: 15px;
  color: #333;
  line-height: 1.6;
}

.rating-summary {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #fff8e1;
  border-radius: 12px;
  margin-bottom: 24px;
}

.average-rating {
  display: flex;
  align-items: center;
  gap: 16px;
}

.rating-score {
  font-size: 48px;
  font-weight: 700;
  color: #ff9800;
}

.rating-stars {
  margin-right: 16px;
}

.rating-count {
  font-size: 14px;
  color: #999;
}

.comment-form {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  margin-bottom: 24px;
}

.comment-form h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  padding: 20px;
  background: #fafafa;
  border-radius: 12px;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.comment-author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.comment-author {
  font-weight: 600;
  color: #333;
}

.comment-rating-time {
  display: flex;
  align-items: center;
  gap: 12px;
}

.comment-time {
  font-size: 12px;
  color: #999;
}

.comment-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.comment-images {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.comment-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
}

.comment-actions {
  padding-top: 12px;
  border-top: 1px solid #e8e8e8;
}

.action-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #999;
  cursor: pointer;
  transition: color 0.3s;
}

.action-item:hover,
.action-item.active {
  color: #ff6b6b;
}

.load-more {
  text-align: center;
  margin-top: 20px;
}

@media (max-width: 768px) {
  .recipe-header {
    grid-template-columns: 1fr;
  }
  
  .ingredients-grid {
    grid-template-columns: 1fr;
  }
}
</style>
