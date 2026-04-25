<template>
  <div class="recipe-skeleton">
    <el-skeleton animated :rows="4">
      <template #default>
        <div class="skeleton-recipe-card">
          <el-skeleton-item variant="image" class="skeleton-image" />
          <div class="skeleton-info">
            <el-skeleton-item variant="text" class="skeleton-title" />
            <el-skeleton-item variant="text" style="width: 60%; margin-bottom: 8px" />
            <div class="skeleton-meta">
              <el-skeleton-item variant="text" style="width: 80px" />
              <el-skeleton-item variant="text" style="width: 80px" />
              <el-skeleton-item variant="text" style="width: 60px" />
            </div>
          </div>
        </div>
      </template>
    </el-skeleton>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.recipe-skeleton {
  height: 100%;
}

.skeleton-recipe-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  height: 100%;
}

.skeleton-image {
  height: 160px;
}

.skeleton-info {
  padding: 16px;
}

.skeleton-title {
  width: 100%;
  margin-bottom: 12px;
}

.skeleton-meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
</style>
