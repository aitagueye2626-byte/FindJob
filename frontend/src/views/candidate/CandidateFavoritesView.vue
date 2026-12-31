<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Loader2 } from 'lucide-vue-next';
import JobCard from '@/components/jobs/JobCard.vue';
import { useFavoriteStore } from '@/stores/favoriteStore';

const favoriteStore = useFavoriteStore();
const initialLoading = ref(true);

onMounted(async () => {
  initialLoading.value = true;
  try {
    await favoriteStore.loadFavorites();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Offres sauvegardées
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Mes favoris</h1>
      <p class="text-sm text-slate-500 mt-1">
        Retrouvez ici toutes les offres que vous avez mises de côté pour postuler plus tard.
      </p>
    </div>

    <div
      v-if="initialLoading || favoriteStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement de vos offres favorites en cours...</span>
    </div>

    <div
      v-else-if="favoriteStore.favorites.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 gap-5"
    >
      <JobCard v-for="fav in favoriteStore.favorites" :key="fav.id" :job="fav.job" />
    </div>

    <div
      v-else
      class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"
    >
      <p class="text-base font-bold text-slate-900 mb-1">Aucune offre en favori</p>
      <p class="text-sm text-slate-500 mb-4">
        Cliquez sur l'icône cœur d'une offre pour l'enregistrer ici.
      </p>
      <RouterLink
        to="/candidat/dashboard"
        class="inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Parcourir les offres
      </RouterLink>
    </div>
  </div>
</template>
