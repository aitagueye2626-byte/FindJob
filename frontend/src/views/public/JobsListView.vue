<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search, RotateCcw, SlidersHorizontal } from 'lucide-vue-next';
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
  syncFiltersFromRoute();
  await Promise.all([
    jobStore.loadPublicOverview(),
    jobStore.loadJobs(),
    authStore.isCandidate ? favoriteStore.loadFavorites() : Promise.resolve(),
  ]);
});
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
    <!-- En-tête -->
    <div class="mb-6">
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Catalogue d'offres
      </span>
      <h1 class="text-3xl font-bold text-brand-navy mt-1">Offres d'emploi disponibles</h1>
      <p class="text-sm text-slate-500 mt-1">
        Filtrez par poste, ville, catégorie, type de contrat, expérience ou salaire en FCFA.
      </p>
    </div>

    <!-- Formulaire de recherche & filtres multicritères -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-8 space-y-4"
      @submit.prevent="applyFilters"
    >
      <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div class="md:col-span-2 relative">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            v-model="jobStore.filters.q"
            type="text"
            placeholder="Rechercher par intitulé, mot-clé ou entreprise..."
            class="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <div>
          <input
            v-model="jobStore.filters.city"
            type="text"
            placeholder="Ville (ex: Dakar, Thiès, Saint-Louis...)"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 items-end">
        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">Catégorie</label>
          <select
            v-model="jobStore.filters.categoryId"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-500 mb-1">Tri</label>
          <select
            v-model="jobStore.filters.sort"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-brand-sky focus:outline-none"
          >
            <option value="recent">Plus récentes d'abord</option>
            <option value="oldest">Plus anciennes d'abord</option>
            <option value="salary_desc">Salaire décroissant</option>
          </select>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <p class="text-xs text-slate-500 inline-flex items-center gap-1.5">
          <SlidersHorizontal class="w-3.5 h-3.5" />
          <span>{{ jobStore.jobs.length }} offre(s) trouvée(s)</span>
        </p>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            @click="handleReset"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
          <button
            type="submit"
            class="rounded-xl bg-brand-navy px-5 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light transition cursor-pointer"
          >
            Appliquer les filtres
          </button>
        </div>
      </div>
    </form>

    <!-- Résultats -->
    <div v-if="jobStore.loading" class="text-center py-14 text-sm text-slate-500">
      Chargement des offres d'emploi...
    </div>

    <div
      v-else-if="jobStore.jobs.length > 0"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
    >
      <JobCard v-for="job in jobStore.jobs" :key="job.id" :job="job" />
    </div>

    <div
      v-else
      class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"
    >
      <h2 class="text-lg font-bold text-brand-navy mb-1">Aucune offre ne correspond à vos critères</h2>
      <p class="text-sm text-slate-500 mb-4">
        Essayez d'élargir vos filtres de recherche ou réinitialisez le catalogue.
      </p>
      <button
        type="button"
        class="rounded-xl bg-brand-sky px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 cursor-pointer"
        @click="handleReset"
      >
        Afficher toutes les offres
      </button>
    </div>
  </div>
</template>
