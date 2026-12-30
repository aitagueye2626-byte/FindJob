<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search, MapPin, RotateCcw, SlidersHorizontal, Loader2 } from 'lucide-vue-next';
import JobCard from '@/components/jobs/JobCard.vue';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { CONTRACT_LABELS, EXPERIENCE_LABELS } from '@/utils/formatters';

const jobStore = useJobStore();
const authStore = useAuthStore();
const favoriteStore = useFavoriteStore();
const route = useRoute();
const router = useRouter();
const initialLoading = ref(true);

function syncFiltersFromRoute(): void {
  jobStore.filters.q = typeof route.query.q === 'string' ? route.query.q : '';
  jobStore.filters.city = typeof route.query.city === 'string' ? route.query.city : '';
  jobStore.filters.categoryId =
    typeof route.query.categoryId === 'string' ? route.query.categoryId : '';
  jobStore.filters.contractType =
    typeof route.query.contractType === 'string' ? route.query.contractType : '';
  jobStore.filters.experienceLevel =
    typeof route.query.experienceLevel === 'string' ? route.query.experienceLevel : '';
  jobStore.filters.minSalary =
    typeof route.query.minSalary === 'string' ? route.query.minSalary : '';
  jobStore.filters.sort =
    route.query.sort === 'oldest' || route.query.sort === 'salary_desc'
      ? route.query.sort
      : 'recent';
}

async function applyFilters(): Promise<void> {
  const query: Record<string, string> = {};
  if (jobStore.filters.q.trim()) query.q = jobStore.filters.q.trim();
  if (jobStore.filters.city.trim()) query.city = jobStore.filters.city.trim();
  if (jobStore.filters.categoryId) query.categoryId = jobStore.filters.categoryId;
  if (jobStore.filters.contractType) query.contractType = jobStore.filters.contractType;
  if (jobStore.filters.experienceLevel) query.experienceLevel = jobStore.filters.experienceLevel;
  if (jobStore.filters.minSalary) query.minSalary = String(jobStore.filters.minSalary);
  if (jobStore.filters.sort !== 'recent') query.sort = jobStore.filters.sort;

  await router.replace({ path: '/offres', query });
  await jobStore.loadJobs();
}

async function handleReset(): Promise<void> {
  jobStore.resetFilters();
  await router.replace({ path: '/offres', query: {} });
  await jobStore.loadJobs();
}

watch(
  () => route.query,
  async () => {
    syncFiltersFromRoute();
    await jobStore.loadJobs();
  }
);

onMounted(async () => {
  initialLoading.value = true;
  syncFiltersFromRoute();
  try {
    await Promise.all([
      jobStore.loadPublicOverview(),
      jobStore.loadJobs(),
      authStore.isCandidate ? favoriteStore.loadFavorites() : Promise.resolve(),
    ]);
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div>
    <!-- En-tête avec image en background doux -->
    <section
      class="relative bg-brand-navy text-white bg-cover bg-center py-12"
      style="background-image: url('/images/hero-recruitment.jpg')"
    >
      <div class="absolute inset-0 bg-brand-navy/80" />
      <div class="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <h1 class="font-display text-2xl sm:text-4xl font-bold mb-2">Offres d'emploi disponibles</h1>
        <p class="text-sm text-slate-200 mb-6">
          Filtrez par métier, ville, type de contrat, expérience ou salaire en FCFA.
        </p>

        <form
          class="bg-white rounded-3xl sm:rounded-full p-2 shadow-xl flex flex-col sm:flex-row gap-2"
          @submit.prevent="applyFilters"
        >
          <div class="flex-1 flex items-center gap-2.5 pl-4 pr-2 py-2">
            <Search class="w-4.5 h-4.5 text-brand-sky shrink-0" />
            <input
              v-model="jobStore.filters.q"
              type="text"
              placeholder="Intitulé, mot-clé ou entreprise..."
              class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div
            class="sm:w-52 flex items-center gap-2 px-4 py-2 border-t sm:border-t-0 sm:border-l border-slate-200"
          >
            <MapPin class="w-4.5 h-4.5 text-brand-sky shrink-0" />
            <input
              v-model="jobStore.filters.city"
              type="text"
              placeholder="Ville (Dakar, Thiès...)"
              class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            class="rounded-2xl sm:rounded-full bg-brand-sky px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition cursor-pointer"
          >
            Rechercher
          </button>
        </form>
      </div>
    </section>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-9">
      <!-- Barre de filtres douce et claire -->
      <div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs mb-8 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Catégorie</label>
            <select
              v-model="jobStore.filters.categoryId"
              class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-slate-50/70 focus:border-brand-sky focus:outline-none"
              @change="applyFilters"
            >
              <option value="">Toutes les catégories</option>
              <option v-for="cat in jobStore.categories" :key="cat.id" :value="cat.id">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Type de contrat</label>
            <select
              v-model="jobStore.filters.contractType"
              class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-slate-50/70 focus:border-brand-sky focus:outline-none"
              @change="applyFilters"
            >
              <option value="">Tous les contrats</option>
              <option v-for="(label, code) in CONTRACT_LABELS" :key="code" :value="code">
                {{ label }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Expérience</label>
            <select
              v-model="jobStore.filters.experienceLevel"
              class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-slate-50/70 focus:border-brand-sky focus:outline-none"
              @change="applyFilters"
            >
              <option value="">Tous niveaux</option>
              <option v-for="(label, code) in EXPERIENCE_LABELS" :key="code" :value="code">
                {{ label }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">
              Salaire min. (FCFA)
            </label>
            <input
              v-model="jobStore.filters.minSalary"
              type="number"
              min="0"
              step="25000"
              placeholder="Ex: 300000"
              class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-slate-50/70 focus:border-brand-sky focus:outline-none"
              @change="applyFilters"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-500 mb-1">Trier par</label>
            <select
              v-model="jobStore.filters.sort"
              class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-slate-50/70 focus:border-brand-sky focus:outline-none"
              @change="applyFilters"
            >
              <option value="recent">Plus récentes d'abord</option>
              <option value="salary_desc">Salaire décroissant</option>
              <option value="oldest">Plus anciennes d'abord</option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <p class="text-xs text-slate-500 inline-flex items-center gap-1.5 font-medium">
            <SlidersHorizontal class="w-3.5 h-3.5 text-brand-sky" />
            <span>{{ jobStore.jobs.length }} offre(s) trouvée(s)</span>
          </p>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            @click="handleReset"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Réinitialiser les filtres</span>
          </button>
        </div>
      </div>

      <!-- Résultats en grille 2 colonnes équilibrée -->
      <div
        v-if="initialLoading || jobStore.loading"
        class="bg-white rounded-2xl border border-slate-200/80 py-14 flex flex-col items-center justify-center gap-3 text-sm font-semibold text-brand-sky"
      >
        <Loader2 class="w-6 h-6 animate-spin" />
        <span>Chargement des offres d'emploi en cours...</span>
      </div>

      <div v-else-if="jobStore.jobs.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <JobCard v-for="job in jobStore.jobs" :key="job.id" :job="job" />
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"
      >
        <h2 class="font-display text-lg font-bold text-brand-navy mb-1">
          Aucune offre ne correspond à vos critères
        </h2>
        <p class="text-sm text-slate-500 mb-4">
          Essayez d'élargir vos filtres de recherche ou réinitialisez le catalogue.
        </p>
        <button
          type="button"
          class="rounded-full bg-brand-sky px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500 cursor-pointer"
          @click="handleReset"
        >
          Afficher toutes les offres
        </button>
      </div>
    </div>
  </div>
</template>
