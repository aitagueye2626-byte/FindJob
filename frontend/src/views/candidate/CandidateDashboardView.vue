<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Search,
  MapPin,
  RotateCcw,
  Loader2,
} from 'lucide-vue-next';
import JobCard from '@/components/jobs/JobCard.vue';
import { useCandidateStore } from '@/stores/candidateStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';
import { CONTRACT_LABELS, EXPERIENCE_LABELS } from '@/utils/formatters';

const candidateStore = useCandidateStore();
const favoriteStore = useFavoriteStore();
const jobStore = useJobStore();
const authStore = useAuthStore();

const initialLoading = ref(true);

const filters = reactive({
  q: '',
  city: '',
  categoryId: '',
  contractType: '',
  experienceLevel: '',
  minSalary: '',
});

async function applyJobFilters(): Promise<void> {
  await jobStore.loadJobs({
    q: filters.q.trim(),
    city: filters.city.trim(),
    categoryId: filters.categoryId,
    contractType: filters.contractType,
    experienceLevel: filters.experienceLevel,
    minSalary: filters.minSalary ? String(filters.minSalary) : '',
    sort: 'recent',
  });
}

async function resetJobFilters(): Promise<void> {
  filters.q = '';
  filters.city = '';
  filters.categoryId = '';
  filters.contractType = '';
  filters.experienceLevel = '';
  filters.minSalary = '';
  await applyJobFilters();
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await Promise.all([
      candidateStore.loadDashboard(),
      favoriteStore.loadFavorites(),
      jobStore.loadPublicOverview(),
      jobStore.loadJobs({ sort: 'recent' }),
    ]);
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Espace Candidat
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
        Bonjour, {{ authStore.displayName }}
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Suivez vos candidatures et parcourez directement toutes les offres d'emploi ci-dessous.
      </p>
    </div>

    <!-- Rappel discret si aucun CV PDF n'a encore été importé -->
    <div
      v-if="candidateStore.dashboard && !candidateStore.dashboard.hasCv"
      class="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div class="flex items-start gap-3">
        <FileText class="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
        <div>
          <p class="text-sm font-bold text-slate-900">Ajoutez votre CV au format PDF</p>
          <p class="text-xs text-slate-600 mt-0.5">
            Rendez-vous dans votre Profil professionnel pour importer votre CV PDF avant de postuler.
          </p>
        </div>
      </div>
      <RouterLink
        to="/candidat/profil"
        class="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 shrink-0 text-center"
      >
        Ajouter mon CV
      </RouterLink>
    </div>

    <!-- 4 Cartes KPI sobres -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Send class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ initialLoading && !candidateStore.dashboard ? '...' : (candidateStore.dashboard?.stats.totalSent ?? 0) }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures envoyées</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Clock class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ initialLoading && !candidateStore.dashboard ? '...' : (candidateStore.dashboard?.stats.pending ?? 0) }}
          </p>
          <p class="text-xs font-medium text-slate-500">En attente / examen</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <CheckCircle2 class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ initialLoading && !candidateStore.dashboard ? '...' : (candidateStore.dashboard?.stats.accepted ?? 0) }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures acceptées</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <XCircle class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ initialLoading && !candidateStore.dashboard ? '...' : (candidateStore.dashboard?.stats.rejected ?? 0) }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures refusées</p>
        </div>
      </div>
    </div>

    <!-- Toutes les offres d'emploi + barre de recherche et filtres intégrés -->
    <section class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 class="text-lg font-bold text-slate-900">Toutes les offres d'emploi</h2>
          <p class="text-xs text-slate-500">
            Filtrez par poste, ville, catégorie ou type de contrat pour postuler immédiatement.
          </p>
        </div>
        <span class="text-xs font-semibold text-slate-600">
          {{ jobStore.jobs.length }} offre(s) affichée(s)
        </span>
      </div>

      <!-- Barre de filtre intégrée au tableau de bord -->
      <form
        class="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
        @submit.prevent="applyJobFilters"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="relative">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="filters.q"
              type="text"
              placeholder="Poste, compétence, entreprise..."
              class="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
              @input="applyJobFilters"
            />
          </div>

          <div class="relative">
            <MapPin class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="filters.city"
              type="text"
              placeholder="Ville (ex : Dakar)"
              class="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
              @input="applyJobFilters"
            />
          </div>

          <select
            v-model="filters.categoryId"
            class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-slate-500 focus:outline-none"
            @change="applyJobFilters"
          >
            <option value="">Toutes les catégories</option>
            <option v-for="cat in jobStore.categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>

          <select
            v-model="filters.contractType"
            class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-slate-500 focus:outline-none"
            @change="applyJobFilters"
          >
            <option value="">Tous les contrats</option>
            <option v-for="(label, code) in CONTRACT_LABELS" :key="code" :value="code">
              {{ label }}
            </option>
          </select>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div class="flex flex-wrap items-center gap-3">
            <select
              v-model="filters.experienceLevel"
              class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs bg-white focus:border-slate-500 focus:outline-none"
              @change="applyJobFilters"
            >
              <option value="">Tous niveaux d'expérience</option>
              <option v-for="(label, code) in EXPERIENCE_LABELS" :key="code" :value="code">
                {{ label }}
              </option>
            </select>

            <input
              v-model="filters.minSalary"
              type="number"
              min="0"
              step="25000"
              placeholder="Salaire min. (FCFA)"
              class="w-44 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-slate-500 focus:outline-none"
              @change="applyJobFilters"
            />
          </div>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            @click="resetJobFilters"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>Réinitialiser</span>
          </button>
        </div>
      </form>

      <!-- Liste des offres -->
      <div
        v-if="initialLoading || jobStore.loading"
        class="bg-white rounded-2xl border border-slate-200 py-12 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
      >
        <Loader2 class="w-5 h-5 animate-spin" />
        <span>Chargement des offres d'emploi en cours...</span>
      </div>

      <div v-else-if="jobStore.jobs.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <JobCard v-for="job in jobStore.jobs" :key="job.id" :job="job" />
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500"
      >
        Aucune offre ne correspond aux filtres sélectionnés.
      </div>
    </section>
  </div>
</template>
