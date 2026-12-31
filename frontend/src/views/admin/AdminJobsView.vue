<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Check, X, Trash2, Search, Loader2 } from 'lucide-vue-next';
import ConfirmModal from '@/components/admin/ConfirmModal.vue';
import { useAdminStore } from '@/stores/adminStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';
import { formatDateFr, formatSalary } from '@/utils/formatters';
import type { Sector } from '@/types/user';
import type { AdminJobItem } from '@/types/admin';

const adminStore = useAdminStore();
const notificationStore = useNotificationStore();

const sectors = ref<Sector[]>([]);
const q = ref('');
const statusFilter = ref('');
const sectorFilter = ref('');
const companyFilter = ref('');
const initialLoading = ref(true);

const modal = reactive<{
  open: boolean;
  mode: 'reject' | 'delete';
  job: AdminJobItem | null;
}>({
  open: false,
  mode: 'reject',
  job: null,
});

async function applyFilters(): Promise<void> {
  await adminStore.loadJobs({
    q: q.value.trim() || undefined,
    status: statusFilter.value || undefined,
    sectorId: sectorFilter.value || undefined,
    companyId: companyFilter.value || undefined,
  });
}

async function handleApprove(job: AdminJobItem): Promise<void> {
  try {
    await adminStore.moderateJob(job.id, { status: 'PUBLISHED' });
    notificationStore.success(`L'offre « ${job.title} » est maintenant publiée.`);
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

function askRejectOrDelete(mode: 'reject' | 'delete', job: AdminJobItem): void {
  modal.mode = mode;
  modal.job = job;
  modal.open = true;
}

async function handleModalConfirm(note: string): Promise<void> {
  if (!modal.job) return;
  try {
    if (modal.mode === 'reject') {
      await adminStore.moderateJob(modal.job.id, {
        status: 'REJECTED',
        rejectionReason: note,
      });
      notificationStore.success('Offre refusée et motif transmis au recruteur.');
    } else {
      await adminStore.removeJob(modal.job.id);
      notificationStore.success('Offre supprimée.');
    }
  } catch (error) {
    notificationStore.error(extractApiError(error));
  } finally {
    modal.open = false;
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    const [refs] = await Promise.all([
      fetchReferentialsRequest(),
      adminStore.loadCompanies(),
      applyFilters(),
    ]);
    sectors.value = refs.sectors;
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Modération Annonces
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
        Gestion des offres d'emploi
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Validez ou refusez les offres en attente et filtrez par statut, secteur ou entreprise.
      </p>
    </div>

    <!-- Filtres par statut, secteur, entreprise et mot-clé -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3"
      @submit.prevent="applyFilters"
    >
      <div class="relative">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          v-model="q"
          type="text"
          placeholder="Intitulé ou entreprise..."
          class="w-full rounded-xl border border-slate-300 pl-10 pr-3 py-2 text-sm"
        />
      </div>

      <select
        v-model="statusFilter"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        @change="applyFilters"
      >
        <option value="">Tous les statuts</option>
        <option value="PENDING">En attente</option>
        <option value="PUBLISHED">Publiées</option>
        <option value="PAUSED">En pause</option>
        <option value="REJECTED">Refusées</option>
      </select>

      <select
        v-model="sectorFilter"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        @change="applyFilters"
      >
        <option value="">Tous les secteurs</option>
        <option v-for="sec in sectors" :key="sec.id" :value="sec.id">{{ sec.name }}</option>
      </select>

      <select
        v-model="companyFilter"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        @change="applyFilters"
      >
        <option value="">Toutes les entreprises</option>
        <option v-for="comp in adminStore.companies" :key="comp.id" :value="comp.id">
          {{ comp.name }}
        </option>
      </select>
    </form>

    <!-- État de chargement -->
    <div
      v-if="initialLoading || adminStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement des offres d'emploi en cours...</span>
    </div>

    <!-- Tableau -->
    <div
      v-else-if="adminStore.jobs.length > 0"
      class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Offre</th>
              <th class="px-5 py-3.5">Entreprise &amp; Secteur</th>
              <th class="px-5 py-3.5">Rémunération</th>
              <th class="px-5 py-3.5">Statut</th>
              <th class="px-5 py-3.5 text-right">Modération</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="job in adminStore.jobs" :key="job.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-4">
                <p class="font-bold text-brand-navy">{{ job.title }}</p>
                <p class="text-xs text-slate-500">
                  {{ job.city }} · {{ formatDateFr(job.createdAt) }}
                </p>
              </td>

              <td class="px-5 py-4">
                <p class="font-medium text-slate-800">{{ job.company.name }}</p>
                <p class="text-xs text-slate-500">{{ job.company.sector?.name || '—' }}</p>
              </td>

              <td class="px-5 py-4 text-xs font-semibold text-slate-700">
                {{ formatSalary(job.salaryMin, job.salaryMax, job.currency) }}
              </td>

              <td class="px-5 py-4">
                <span
                  class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border"
                  :class="{
                    'bg-emerald-50 text-status-accepted border-emerald-200':
                      job.status === 'PUBLISHED',
                    'bg-amber-50 text-status-pending border-amber-200': job.status === 'PENDING',
                    'bg-slate-100 text-slate-600 border-slate-200':
                      job.status === 'PAUSED' || job.status === 'CLOSED',
                    'bg-red-50 text-status-rejected border-red-200': job.status === 'REJECTED',
                  }"
                >
                  {{ job.status }}
                </span>
              </td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    v-if="job.status !== 'PUBLISHED'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-status-accepted hover:bg-emerald-100 cursor-pointer"
                    @click="handleApprove(job)"
                  >
                    <Check class="w-3.5 h-3.5" />
                    <span>Valider</span>
                  </button>

                  <button
                    v-if="job.status !== 'REJECTED'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-status-pending hover:bg-amber-100 cursor-pointer"
                    @click="askRejectOrDelete('reject', job)"
                  >
                    <X class="w-3.5 h-3.5" />
                    <span>Refuser</span>
                  </button>

                  <button
                    type="button"
                    class="p-1.5 rounded-lg border border-red-200 text-status-rejected hover:bg-red-50 cursor-pointer"
                    title="Supprimer l'offre"
                    @click="askRejectOrDelete('delete', job)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div
      v-else
      class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500"
    >
      Aucune offre trouvée.
    </div>

    <ConfirmModal
      :open="modal.open"
      :title="
        modal.mode === 'reject'
          ? 'Refuser cette offre d’emploi ?'
          : 'Supprimer définitivement cette offre ?'
      "
      :description="
        modal.mode === 'reject'
          ? `Le recruteur sera informé du motif de refus pour l'offre « ${modal.job?.title} ».`
          : `L'offre « ${modal.job?.title} » et ses candidatures seront supprimées.`
      "
      :require-note="modal.mode === 'reject'"
      note-placeholder="Ex: Rémunération ou missions insuffisamment détaillées..."
      danger
      :confirm-label="modal.mode === 'reject' ? 'Refuser l’offre' : 'Supprimer'"
      @close="modal.open = false"
      @confirm="handleModalConfirm"
    />
  </div>
</template>
