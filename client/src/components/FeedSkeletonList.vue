<template>
  <div class="feed-skeleton-list">
    <FeedSkeleton v-for="index in count" :key="index" />
  </div>
</template>

<script setup lang="ts">
import { withDefaults } from 'vue';
import FeedSkeleton from './FeedSkeleton.vue';

interface Props {
  count?: number;
}

withDefaults(defineProps<Props>(), {
  count: 3
});
</script>

<style scoped>
.feed-skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
