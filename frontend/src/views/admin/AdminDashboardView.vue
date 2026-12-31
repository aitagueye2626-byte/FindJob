<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  Users,
  UserCheck,
  Building2,
  Briefcase,
  Send,
  Flag,
  History,
  Loader2,
} from 'lucide-vue-next';
import StatusDistributionChart, {
  type ChartBarItem,
} from '@/components/dashboard/StatusDistributionChart.vue';
import { useAdminStore } from '@/stores/adminStore';
import { formatDateFr } from '@/utils/formatters';

const adminStore = useAdminStore();
const initialLoading = ref(true);

const jobChartItems = computed<ChartBarItem[]>(() => {
  const c = adminStore.dashboard?.jobCounts;
  if (!c) return [];
  return [
    { label: 'Publiées', value: c.PUBLISHED, colorClass: 'bg-slate-900' },
    { label: 'En attente de validation', value: c.PENDING, colorClass: 'bg-slate-500' },
    { label: 'En pause', value: c.PAUSED, colorClass: 'bg-slate-300' },
    { label: 'Refusées', value: c.REJECTED, colorClass: 'bg-status-rejected' },
  ];
});

const appChartItems = computed<ChartBarItem[]>(() => {
  const c = adminStore.dashboard?.applicationCounts;
  if (!c) return [];
  return [
    { label: 'En attente', value: c.PENDING + c.REVIEWING, colorClass: 'bg-slate-400' },
    {
      label: 'Présélection / Entretien',
      value: c.SHORTLISTED + c.INTERVIEW,
      colorClass: 'bg-slate-700',
    },
    { label: 'Acceptées', value: c.ACCEPTED, colorClass: 'bg-status-accepted' },
    { label: 'Refusées', value: c.REJECTED, colorClass: 'bg-status-rejected' },
  ];
});

onMounted(async () => {
  initialLoading.value = true;
  try {
    await adminStore.loadDashboard();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Supervision Globale
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
        Dashboard Superviseur Administrateur
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Supervision générale des comptes, conformité des entreprises, signalements et journal d'audit.
      </p>
    </div>

    <div class="rounded-2xl bg-white border border-slate-200 px-5 py-3.5 text-xs text-slate-700 leading-relaxed">
      <strong class="text-slate-900">Périmètre Superviseur :</strong> l'administrateur supervise le bon fonctionnement de la plateforme, vérifie les entreprises et traite les signalements. Les demandes de candidature et les CV restent strictement confidentiels entre chaque candidat et la société auprès de laquelle il postule, qui est seule décisionnaire pour valider ou refuser une candidature.
    </div>

    <div
      v-if="initialLoading || (adminStore.loading && !adminStore.dashboard)"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement du tableau de bord en cours...</span>
    </div>

    <template v-else>
    <!-- KPIs Globaux sobres -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <RouterLink
        to="/admin/utilisateurs"
        class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 transition flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Users class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ adminStore.dashboard?.kpis.totalCandidates ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidats inscrits</p>
        </div>
      </RouterLink>

      <RouterLink
        to="/admin/utilisateurs"
        class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 transition flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <UserCheck class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ adminStore.dashboard?.kpis.totalRecruiters ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Recruteurs inscrits</p>
        </div>
      </RouterLink>

      <RouterLink
        to="/admin/entreprises"
        class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 transition flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Building2 class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ adminStore.dashboard?.kpis.totalCompanies ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">
            Entreprises ({{ adminStore.dashboard?.kpis.pendingCompanies ?? 0 }} à vérifier)
          </p>
        </div>
      </RouterLink>

      <RouterLink
        to="/admin/offres"
        class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 transition flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Briefcase class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ adminStore.dashboard?.kpis.publishedJobs ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">
            Offres publiées ({{ adminStore.dashboard?.kpis.pendingJobs ?? 0 }} en attente)
          </p>
        </div>
      </RouterLink>

      <RouterLink
        to="/admin/rapports"
        class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 transition flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Send class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ adminStore.dashboard?.kpis.totalApplications ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">
            Candidatures déposées (traitées par les sociétés)
          </p>
        </div>
      </RouterLink>

      <RouterLink
        to="/admin/signalements"
        class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-400 transition flex items-center gap-4"
      >
        <div class="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
          <Flag class="w-4.5 h-4.5" />
        </div>
        <div>
          <p class="text-2xl font-bold text-slate-900">
            {{ adminStore.dashboard?.kpis.openReports ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Signalements ouverts</p>
        </div>
      </RouterLink>
    </div>

    <!-- Graphiques statistiques -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <StatusDistributionChart title="État global des offres d'emploi" :items="jobChartItems" />
      <StatusDistributionChart
        title="Volume global des candidatures (supervision statistique)"
        :items="appChartItems"
      />
    </div>

    <!-- Activités récentes (AuditLog) -->
    <section class="bg-white rounded-2xl border border-slate-200 p-6">
      <div class="flex items-center gap-2 mb-4">
        <History class="w-5 h-5 text-slate-600" />
        <h2 class="text-base font-bold text-slate-900">
          Activités administratives récentes (Journal d'audit)
        </h2>
      </div>

      <div v-if="adminStore.dashboard?.recentLogs.length" class="divide-y divide-slate-100">
        <div
          v-for="log in adminStore.dashboard.recentLogs"
          :key="log.id"
          class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
        >
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-800">
              {{ log.action }}
            </span>
            <span class="text-slate-600">
              sur <strong>{{ log.targetType }}</strong>
            </span>
            <span v-if="log.admin" class="text-slate-400">par {{ log.admin.email }}</span>
          </div>
          <span class="text-slate-400">{{ formatDateFr(log.createdAt) }}</span>
        </div>
      </div>

      <p v-else class="text-sm text-slate-500 py-6 text-center">
        Aucune action administrative enregistrée pour le moment.
      </p>
    </section>
    </template>
  </div>
</template>
