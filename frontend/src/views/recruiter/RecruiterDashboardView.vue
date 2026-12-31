<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Briefcase, Users, Clock, CheckCircle2, ArrowRight, Loader2 } from 'lucide-vue-next';
import StatusDistributionChart, {
  type ChartBarItem,
} from '@/components/dashboard/StatusDistributionChart.vue';
import ApplicationStatusBadge from '@/components/common/ApplicationStatusBadge.vue';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { formatDateFr } from '@/utils/formatters';

const recruiterStore = useRecruiterStore();
const initialLoading = ref(true);

const chartItems = computed<ChartBarItem[]>(() => {
  const b = recruiterStore.dashboard?.statusBreakdown;
  if (!b) return [];
  return [
    { label: 'En attente', value: b.PENDING, colorClass: 'bg-slate-400' },
    { label: "En cours d'examen", value: b.REVIEWING, colorClass: 'bg-slate-500' },
    { label: 'Présélectionnés', value: b.SHORTLISTED, colorClass: 'bg-slate-700' },
    { label: 'Entretien', value: b.INTERVIEW, colorClass: 'bg-slate-800' },
    { label: 'Retenus (Acceptés)', value: b.ACCEPTED, colorClass: 'bg-status-accepted' },
    { label: 'Refusés', value: b.REJECTED, colorClass: 'bg-status-rejected' },
  ];
});

onMounted(async () => {
  initialLoading.value = true;
  try {
    await recruiterStore.loadDashboard();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Pilotage Recrutement
        </span>
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          Tableau de bord - {{ recruiterStore.dashboard?.company.name || 'Entreprise' }}
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Suivez vos offres publiées et la progression de vos recrutements.
        </p>
      </div>

      <RouterLink
        to="/recruteur/offres/nouvelle"
        class="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition text-center"
      >
        + Publier une offre
      </RouterLink>
    </div>

    <div
      v-if="initialLoading || (recruiterStore.loading && !recruiterStore.dashboard)"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement du tableau de bord en cours...</span>
    </div>

    <template v-else>
    <!-- 4 Cartes KPI sobres -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Briefcase class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ recruiterStore.dashboard?.stats.publishedJobs ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Offres publiées</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Users class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ recruiterStore.dashboard?.stats.receivedApplications ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures reçues</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Clock class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ recruiterStore.dashboard?.stats.pendingApplications ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">En attente de traitement</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <CheckCircle2 class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ recruiterStore.dashboard?.stats.retainedCandidates ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidats retenus</p>
        </div>
      </div>
    </div>

    <!-- Graphique statistique + Dernières candidatures -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <StatusDistributionChart
        title="Statistiques des candidatures par étape"
        :items="chartItems"
      />

      <div class="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-base font-bold text-slate-900">Dernières candidatures reçues</h2>
            <RouterLink
              :to="{ path: '/recruteur/offres', query: { tab: 'candidatures' } }"
              class="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:underline"
            >
              <span>Tout gérer</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </RouterLink>
          </div>

          <div
            v-if="recruiterStore.dashboard?.recentApplications.length"
            class="divide-y divide-slate-100"
          >
            <div
              v-for="app in recruiterStore.dashboard.recentApplications"
              :key="app.id"
              class="py-3 flex items-center justify-between gap-3"
            >
              <div class="min-w-0">
                <p class="text-sm font-semibold text-slate-900 truncate">
                  {{ app.candidate.firstName }} {{ app.candidate.lastName }}
                </p>
                <p class="text-xs text-slate-500 truncate">
                  {{ app.job.title }} · {{ formatDateFr(app.createdAt) }}
                </p>
              </div>
              <ApplicationStatusBadge :status="app.status" />
            </div>
          </div>

          <p v-else class="text-sm text-slate-500 py-8 text-center">
            Aucune candidature reçue pour le moment.
          </p>
        </div>
      </div>
    </div>
    </template>
  </div>
</template>
