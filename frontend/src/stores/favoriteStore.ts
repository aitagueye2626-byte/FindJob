import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import {
  addFavoriteRequest,
  fetchFavoritesRequest,
  removeFavoriteRequest,
  type FavoriteRecord,
} from '@/services/jobService';
import { useAuthStore } from './authStore';

/**
 * Store Pinia gérant les offres mises en favoris par un candidat connecté.
 */
export const useFavoriteStore = defineStore('favorites', () => {
  const favorites = ref<FavoriteRecord[]>([]);
  const loading = ref(false);
  const loaded = ref(false);

  const favoriteJobIds = computed(() => new Set(favorites.value.map((fav) => fav.jobId)));

  function isFavorite(jobId: string): boolean {
    return favoriteJobIds.value.has(jobId);
  }

  async function loadFavorites(): Promise<void> {
    const authStore = useAuthStore();
    if (!authStore.isCandidate) {
      favorites.value = [];
      loaded.value = false;
      return;
    }

    loading.value = true;
    try {
      favorites.value = await fetchFavoritesRequest();
      loaded.value = true;
    } finally {
      loading.value = false;
    }
  }

  async function toggleFavorite(jobId: string): Promise<boolean> {
    if (isFavorite(jobId)) {
      await removeFavoriteRequest(jobId);
      favorites.value = favorites.value.filter((item) => item.jobId !== jobId);
      return false;
    } else {
      await addFavoriteRequest(jobId);
      await loadFavorites();
      return true;
    }
  }

  return {
    favorites,
    loading,
    loaded,
    isFavorite,
    loadFavorites,
    toggleFavorite,
  };
});
