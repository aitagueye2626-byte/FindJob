<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Download, Loader2 } from 'lucide-vue-next';
import StatusDistributionChart, {
  type ChartBarItem,
} from '@/components/dashboard/StatusDistributionChart.vue';
import { useAdminStore } from '@/stores/adminStore';

const adminStore = useAdminStore();
const initialLoading = ref(true);

const sectorChartItems = computed<ChartBarItem[]>(() => {
  return (adminStore.analytics?.jobsBySector ?? []).map((item) => ({
    label: item.sector,
    value: item.jobsCount,
    colorClass: 'bg-brand-sky',
  }));
});

function exportCsvReport(): void {
  if (!adminStore.analytics) return;

  const lines: string[] = [
    'Section;Libelle;Valeur_1;Valeur_2',
    ...adminStore.analytics.registrationsEvolution.map(
      (m) => `Inscriptions_Mois;${m.month};Candidats=${m.candidates};Recruteurs=${m.recruiters}`
    ),
    ...adminStore.analytics.jobsBySector.map(
      (s) => `Offres_Par_Secteur;${s.sector};Entreprises=${s.companiesCount};Offres=${s.jobsCount}`
    ),
    ...adminStore.analytics.recruiterActivity.map(
      (r) =>
        `Activite_Recruteur;${r.companyName};Offres=${r.jobsCount};Candidatures=${r.applicationsReceived}`
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rapport-findjob-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await adminStore.loadAnalytics();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Analyse &amp; Pilotage
        </span>
        <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
          Statistiques et rapports
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Évolution des inscriptions, offres par secteur, candidatures ({{
            adminStore.analytics?.totalApplications ?? 0
          }}
          au total) et activité des recruteurs.
        </p>
      </div>

      <button
        type="button"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition cursor-pointer"
        @click="exportCsvReport"
      >
        <Download class="w-4 h-4" />
        <span>Exporter le rapport CSV</span>
      </button>
    </div>

    <div
      v-if="initialLoading || (adminStore.loading && !adminStore.analytics)"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement des statistiques et rapports en cours...</span>
    </div>

    <template v-else>
    <!-- 1. Évolution mensuelle des inscriptions -->
    <section class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <h2 class="text-base font-bold text-brand-navy mb-4">
        Évolution des inscriptions (6 derniers mois)
      </h2>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div
          v-for="m in adminStore.analytics?.registrationsEvolution ?? []"
          :key="m.month"
          class="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center"
        >
          <p class="text-xs font-bold uppercase text-slate-500 mb-2">{{ m.month }}</p>
          <p class="text-lg font-extrabold text-brand-sky">{{ m.candidates }}</p>
          <p class="text-[11px] text-slate-500 mb-1">Candidat(s)</p>
          <p class="text-sm font-bold text-brand-navy">{{ m.recruiters }}</p>
          <p class="text-[11px] text-slate-500">Recruteur(s)</p>
        </div>
      </div>
    </section>

    <!-- 2. Offres par secteur -->
    <StatusDistributionChart title="Nombre d'offres par secteur d'activité" :items="sectorChartItems" />

    <!-- 3. Activité des recruteurs / entreprises -->
    <section class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="p-6 border-b border-slate-100">
        <h2 class="text-base font-bold text-brand-navy">Activité des entreprises &amp; recruteurs</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3">Entreprise</th>
              <th class="px-5 py-3">Secteur</th>
              <th class="px-5 py-3">Statut</th>
              <th class="px-5 py-3">Offres créées</th>
              <th class="px-5 py-3">Candidatures reçues</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="row in adminStore.analytics?.recruiterActivity ?? []"
              :key="row.companyId"
            >
              <td class="px-5 py-3.5 font-bold text-brand-navy">{{ row.companyName }}</td>
              <td class="px-5 py-3.5 text-slate-600">{{ row.sector }}</td>
              <td class="px-5 py-3.5 text-xs font-semibold">{{ row.verificationStatus }}</td>
              <td class="px-5 py-3.5 font-semibold text-brand-sky">{{ row.jobsCount }}</td>
              <td class="px-5 py-3.5 font-semibold text-brand-navy">
                {{ row.applicationsReceived }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    </template>
  </div>
</template>
