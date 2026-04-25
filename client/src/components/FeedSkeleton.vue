<template>
  <div class="feed-skeleton">
    <el-skeleton animated :rows="4">
      <template #default>
        <div class="skeleton-feed-card">
          <div class="skeleton-feed-header">
            <el-skeleton-item variant="circle" style="width: 40px; height: 40px" />
            <div class="skeleton-author-info">
              <el-skeleton-item variant="text" style="width: 100px; margin-bottom: 4px" />
              <el-skeleton-item variant="text" style="width: 60px" />
            </div>
          </div>
          <div class="skeleton-feed-content">
            <el-skeleton-item variant="text" style="margin-bottom: 8px" />
            <el-skeleton-item variant="text" style="width: 70%; margin-bottom: 16px" />
          </div>
          <div class="skeleton-feed-images" v-if="showImages">
            <el-skeleton-item variant="image" class="skeleton-feed-image" />
            <el-skeleton-item variant="image" class="skeleton-feed-image" />
            <el-skeleton-item variant="image" class="skeleton-feed-image" />
          </div>
          <div class="skeleton-feed-actions">
            <el-skeleton-item variant="text" style="width: 60px" />
            <el-skeleton-item variant="text" style="width: 60px" />
          </div>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>

<script setup lang="ts">
import { withDefaults } from 'vue';

interface Props {
  showImages?: boolean;
}

withDefaults(defineProps<Props>(), {
  showImages: true
});
</script>

<style scoped>
.feed-skeleton {
  height: 100%;
}

.skeleton-feed-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  padding: 20px;
}

.skeleton-feed-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.skeleton-author-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.skeleton-feed-content {
  margin-bottom: 16px;
}

.skeleton-feed-images {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
}

.skeleton-feed-image {
  width: 100%;
  height: 100px;
}

.skeleton-feed-actions {
  display: flex;
  gap: 24px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}
</style>
