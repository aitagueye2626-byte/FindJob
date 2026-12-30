<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search, MapPin, RotateCcw, SlidersHorizontal } from 'lucide-vue-next';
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

async function selectContract(code: string): Promise<void> {
  jobStore.filters.contractType = jobStore.filters.contractType === code ? '' : code;
  await applyFilters();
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
  <div>
    <!-- Bandeau de recherche supérieur Job Board -->
    <section class="fj-grid-bg border-b-2 border-brand-navy/10 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="mb-5">
          <p class="font-mono text-xs font-bold uppercase tracking-wider text-brand-sky">
            Catalogue d'emplois
          </p>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-0.5">
            Explorer les postes ouverts
          </h1>
        </div>

        <form
          class="bg-white rounded-lg border-2 border-brand-navy p-2 shadow-[5px_5px_0px_#0b192c] flex flex-col sm:flex-row gap-2"
          @submit.prevent="applyFilters"
        >
          <div class="flex-1 flex items-center gap-2.5 px-3 py-2">
            <Search class="w-4.5 h-4.5 text-brand-sky shrink-0" />
            <input
              v-model="jobStore.filters.q"
              type="text"
              placeholder="Intitulé du poste, technologie ou entreprise..."
              class="w-full text-sm font-medium text-brand-navy placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div
            class="sm:w-56 flex items-center gap-2 px-3 py-2 border-t sm:border-t-0 sm:border-l border-slate-200"
          >
            <MapPin class="w-4.5 h-4.5 text-brand-sky shrink-0" />
            <input
              v-model="jobStore.filters.city"
              type="text"
              placeholder="Ville (Dakar, Thiès...)"
              class="w-full text-sm font-medium text-brand-navy placeholder-slate-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            class="rounded-md bg-brand-navy px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-sky transition cursor-pointer"
          >
            Rechercher
          </button>
        </form>
      </div>
    </section>

    <!-- Disposition Job Board : Sidebar de filtres à gauche + Billets d'offres à droite -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Sidebar latérale de filtres -->
        <aside
          class="lg:col-span-3 bg-white rounded-lg border border-slate-300 p-5 space-y-5 lg:sticky lg:top-24"
        >
          <div class="flex items-center justify-between pb-3 border-b border-slate-200">
            <h2 class="font-display text-sm font-bold text-brand-navy inline-flex items-center gap-2">
              <SlidersHorizontal class="w-4 h-4 text-brand-sky" />
              <span>Affiner la recherche</span>
            </h2>
            <button
              type="button"
              class="text-xs font-semibold text-slate-500 hover:text-brand-sky inline-flex items-center gap-1 cursor-pointer"
              @click="handleReset"
            >
              <RotateCcw class="w-3 h-3" />
              <span>Effacer</span>
            </button>
          </div>

          <!-- Type de contrat en capsules interactives -->
          <div>
            <label class="block font-mono text-[11px] font-bold uppercase text-slate-500 mb-2">
              Type de contrat
            </label>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="(label, code) in CONTRACT_LABELS"
                :key="code"
                type="button"
                class="font-mono text-xs px-2.5 py-1 rounded border transition cursor-pointer"
                :class="
                  jobStore.filters.contractType === code
                    ? 'bg-brand-navy text-white border-brand-navy font-bold'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-brand-navy'
                "
                @click="selectContract(code)"
              >
                {{ label }}
              </button>
            </div>
          </div>

          <!-- Domaine / Catégorie -->
          <div>
            <label class="block font-mono text-[11px] font-bold uppercase text-slate-500 mb-1.5">
              Domaine métier
            </label>
            <select
              v-model="jobStore.filters.categoryId"
              class="w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:border-brand-navy focus:outline-none"
              @change="applyFilters"
            >
              <option value="">Tous les domaines</option>
              <option v-for="cat in jobStore.categories" :key="cat.id" :value="cat.id">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <!-- Niveau d'expérience -->
          <div>
            <label class="block font-mono text-[11px] font-bold uppercase text-slate-500 mb-1.5">
              Expérience
            </label>
            <select
              v-model="jobStore.filters.experienceLevel"
              class="w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:border-brand-navy focus:outline-none"
              @change="applyFilters"
            >
              <option value="">Tous niveaux</option>
              <option v-for="(label, code) in EXPERIENCE_LABELS" :key="code" :value="code">
                {{ label }}
              </option>
            </select>
          </div>

          <!-- Salaire min FCFA -->
          <div>
            <label class="block font-mono text-[11px] font-bold uppercase text-slate-500 mb-1.5">
              Salaire min. (FCFA)
            </label>
            <input
              v-model="jobStore.filters.minSalary"
              type="number"
              min="0"
              step="25000"
              placeholder="Ex: 350000"
              class="w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-mono focus:border-brand-navy focus:outline-none"
              @change="applyFilters"
            />
          </div>

          <button
            type="button"
            class="w-full rounded-md bg-brand-navy py-2 text-xs font-bold text-white hover:bg-brand-sky transition cursor-pointer"
            @click="applyFilters"
          >
            Mettre à jour
          </button>
        </aside>

        <!-- Colonne principale : En-tête de tri + Liste de billets d'offres -->
        <div class="lg:col-span-9 space-y-4">
          <div
            class="bg-white rounded-lg border border-slate-300 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
          >
            <p class="text-sm font-bold text-brand-navy">
              <span class="font-mono text-brand-sky">{{ jobStore.jobs.length }}</span>
              offre{{ jobStore.jobs.length > 1 ? 's' : '' }} disponible{{
                jobStore.jobs.length > 1 ? 's' : ''
              }}
            </p>

            <div class="flex items-center gap-2 text-xs">
              <span class="text-slate-500 font-medium">Trier par :</span>
              <select
                v-model="jobStore.filters.sort"
                class="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold bg-white focus:border-brand-navy focus:outline-none"
                @change="applyFilters"
              >
                <option value="recent">Plus récentes</option>
                <option value="salary_desc">Salaire décroissant</option>
                <option value="oldest">Plus anciennes</option>
              </select>
            </div>
          </div>

          <div v-if="jobStore.loading" class="text-center py-14 text-sm text-slate-500">
            Chargement des offres d'emploi...
          </div>

          <div v-else-if="jobStore.jobs.length > 0" class="space-y-3.5">
            <JobCard v-for="job in jobStore.jobs" :key="job.id" :job="job" />
          </div>

          <div
            v-else
            class="bg-white rounded-lg border border-dashed border-slate-300 p-12 text-center"
          >
            <h3 class="font-display text-lg font-bold text-brand-navy mb-1">
              Aucune offre ne correspond à ces filtres
            </h3>
            <p class="text-sm text-slate-500 mb-4">
              Élargissez vos critères ou réinitialisez la recherche.
            </p>
            <button
              type="button"
              class="rounded-md bg-brand-navy px-4 py-2 text-xs font-bold text-white hover:bg-brand-sky cursor-pointer"
              @click="handleReset"
            >
              Afficher toutes les offres
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
