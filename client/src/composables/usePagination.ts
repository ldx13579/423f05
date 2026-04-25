import { ref, reactive, computed } from 'vue';
import type { Pagination } from '@/types';

interface UsePaginationOptions<T> {
  defaultPage?: number;
  defaultLimit?: number;
  fetchFn: (params: { page: number; limit: number }) => Promise<{
    data: {
      items: T[];
      pagination: Pagination;
    };
  }>;
  onSuccess?: (items: T[]) => void;
  onError?: (error: any) => void;
}

interface UsePaginationReturn<T> {
  items: T[];
  loading: boolean;
  pagination: Pagination;
  hasMore: boolean;
  isFirstPage: boolean;
  fetch: (reset?: boolean) => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
}

export function usePagination<T>(options: UsePaginationOptions<T>): UsePaginationReturn<T> {
  const {
    defaultPage = 1,
    defaultLimit = 10,
    fetchFn,
    onSuccess,
    onError
  } = options;

  const items = ref<T[]>([]);
  const loading = ref(false);

  const pagination = reactive<Pagination>({
    page: defaultPage,
    limit: defaultLimit,
    total: 0,
    totalPages: 0
  });

  const hasMore = computed(() => pagination.page < pagination.totalPages);
  const isFirstPage = computed(() => pagination.page <= 1);

  const fetch = async (reset = false) => {
    if (loading.value) return;

    if (reset) {
      items.value = [];
      pagination.page = defaultPage;
    }

    loading.value = true;

    try {
      const response = await fetchFn({
        page: pagination.page,
        limit: pagination.limit
      });

      const newItems = response.data.items;
      const newPagination = response.data.pagination;

      if (pagination.page === 1) {
        items.value = newItems;
      } else {
        items.value = [...items.value, ...newItems];
      }

      Object.assign(pagination, newPagination);

      onSuccess?.(items.value);
    } catch (error) {
      onError?.(error);
    } finally {
      loading.value = false;
    }
  };

  const loadMore = async () => {
    if (!hasMore.value) return;
    pagination.page++;
    await fetch();
  };

  const reset = () => {
    items.value = [];
    pagination.page = defaultPage;
    pagination.limit = defaultLimit;
    pagination.total = 0;
    pagination.totalPages = 0;
  };

  const setPage = (page: number) => {
    pagination.page = page;
  };

  const setLimit = (limit: number) => {
    pagination.limit = limit;
  };

  return {
    items,
    loading,
    pagination,
    hasMore,
    isFirstPage,
    fetch,
    loadMore,
    reset,
    setPage,
    setLimit
  };
}
