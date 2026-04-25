<template>
  <div class="recipe-skeleton-grid">
    <RecipeSkeleton v-for="index in count" :key="index" />
  </div>
</template>

<script setup lang="ts">
import { withDefaults } from 'vue';
import RecipeSkeleton from './RecipeSkeleton.vue';

interface Props {
  count?: number;
}

withDefaults(defineProps<Props>(), {
  count: 12
});
</script>

<style scoped>
.recipe-skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}
</style>
