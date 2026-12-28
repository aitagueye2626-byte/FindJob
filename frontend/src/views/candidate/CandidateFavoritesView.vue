<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import JobCard from '@/components/jobs/JobCard.vue';
import { useFavoriteStore } from '@/stores/favoriteStore';

const favoriteStore = useFavoriteStore();

onMounted(async () => {
  await favoriteStore.loadFavorites();
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Offres sauvegardées
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Mes favoris</h1>
      <p class="text-sm text-slate-500 mt-1">
        Retrouvez ici toutes les offres que vous avez mises de côté pour postuler plus tard.
      </p>
    </div>

    <div v-if="favoriteStore.loading" class="text-center py-12 text-sm text-slate-500">
      Chargement de vos favoris...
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
      <p class="text-base font-bold text-brand-navy mb-1">Aucune offre en favori</p>
      <p class="text-sm text-slate-500 mb-4">
        Cliquez sur l'icône cœur d'une offre pour l'enregistrer ici.
      </p>
      <RouterLink
        to="/offres"
        class="inline-block rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light"
      >
        Parcourir les offres →
      </RouterLink>
    </div>
  </div>
</template>
