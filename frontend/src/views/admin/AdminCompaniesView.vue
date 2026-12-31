<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { BadgeCheck, Ban, X, Search, Loader2 } from 'lucide-vue-next';
import ConfirmModal from '@/components/admin/ConfirmModal.vue';
import { useAdminStore } from '@/stores/adminStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';
import type { AdminCompanyItem } from '@/types/admin';
import type { VerificationStatus } from '@/types/user';

const adminStore = useAdminStore();
const notificationStore = useNotificationStore();

const q = ref('');
const statusFilter = ref('');
const initialLoading = ref(true);

const confirmBox = reactive<{
  open: boolean;
  company: AdminCompanyItem | null;
  targetStatus: VerificationStatus;
}>({
  open: false,
  company: null,
  targetStatus: 'VERIFIED',
});

async function applyFilters(): Promise<void> {
  await adminStore.loadCompanies({
    q: q.value.trim() || undefined,
    status: statusFilter.value || undefined,
  });
}

function askCompanyAction(company: AdminCompanyItem, targetStatus: VerificationStatus): void {
  confirmBox.company = company;
  confirmBox.targetStatus = targetStatus;
  confirmBox.open = true;
}

async function executeAction(): Promise<void> {
  if (!confirmBox.company) return;
  try {
    await adminStore.moderateCompany(confirmBox.company.id, confirmBox.targetStatus);
    notificationStore.success(`Statut de « ${confirmBox.company.name} » mis à jour.`);
  } catch (error) {
    notificationStore.error(extractApiError(error));
  } finally {
    confirmBox.open = false;
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await applyFilters();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Conformité Employeurs
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
        Gestion &amp; Vérification des entreprises
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Vérifiez les informations des entreprises inscrites, validez leur badge ou suspendez les
        comptes frauduleux.
      </p>
    </div>

    <!-- Filtres -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3"
      @submit.prevent="applyFilters"
    >
      <div class="relative sm:col-span-2">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          v-model="q"
          type="text"
          placeholder="Nom de l'entreprise ou ville..."
          class="w-full rounded-xl border border-slate-300 pl-10 pr-3 py-2 text-sm"
        />
      </div>

      <select
        v-model="statusFilter"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        @change="applyFilters"
      >
        <option value="">Tous les statuts</option>
        <option value="PENDING">En attente de vérification</option>
        <option value="VERIFIED">Vérifiées</option>
        <option value="REJECTED">Refusées</option>
        <option value="SUSPENDED">Suspendues</option>
      </select>
    </form>

    <!-- État de chargement -->
    <div
      v-if="initialLoading || adminStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement des entreprises en cours...</span>
    </div>

    <!-- Tableau -->
    <div
      v-else-if="adminStore.companies.length > 0"
      class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Entreprise</th>
              <th class="px-5 py-3.5">Coordonnées</th>
              <th class="px-5 py-3.5">Activité</th>
              <th class="px-5 py-3.5">Vérification</th>
              <th class="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="comp in adminStore.companies" :key="comp.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-4">
                <p class="font-bold text-brand-navy">{{ comp.name }}</p>
                <p class="text-xs text-slate-500">
                  {{ comp.city }} · {{ comp.sector?.name || 'Secteur non renseigné' }}
                </p>
              </td>

              <td class="px-5 py-4 text-xs text-slate-600">
                <p>{{ comp.contactEmail || '—' }}</p>
                <p v-if="comp.website" class="text-brand-sky truncate max-w-44">
                  {{ comp.website }}
                </p>
              </td>

              <td class="px-5 py-4 text-xs text-slate-600">
                {{ comp._count.jobs }} offre(s) · {{ comp._count.recruiters }} recruteur(s)
              </td>

              <td class="px-5 py-4">
                <span
                  class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border"
                  :class="{
                    'bg-emerald-50 text-status-accepted border-emerald-200':
                      comp.verificationStatus === 'VERIFIED',
                    'bg-amber-50 text-status-pending border-amber-200':
                      comp.verificationStatus === 'PENDING',
                    'bg-red-50 text-status-rejected border-red-200':
                      comp.verificationStatus === 'REJECTED' ||
                      comp.verificationStatus === 'SUSPENDED',
                  }"
                >
                  {{ comp.verificationStatus }}
                </span>
              </td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    v-if="comp.verificationStatus !== 'VERIFIED'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-status-accepted hover:bg-emerald-100 cursor-pointer"
                    @click="askCompanyAction(comp, 'VERIFIED')"
                  >
                    <BadgeCheck class="w-3.5 h-3.5" />
                    <span>Vérifier</span>
                  </button>

                  <button
                    v-if="comp.verificationStatus === 'PENDING'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-status-pending hover:bg-amber-100 cursor-pointer"
                    @click="askCompanyAction(comp, 'REJECTED')"
                  >
                    <X class="w-3.5 h-3.5" />
                    <span>Refuser</span>
                  </button>

                  <button
                    v-if="comp.verificationStatus !== 'SUSPENDED'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-status-rejected hover:bg-red-100 cursor-pointer"
                    @click="askCompanyAction(comp, 'SUSPENDED')"
                  >
                    <Ban class="w-3.5 h-3.5" />
                    <span>Suspendre</span>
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
      Aucune entreprise trouvée.
    </div>

    <ConfirmModal
      :open="confirmBox.open"
      :title="`Passer « ${confirmBox.company?.name} » au statut ${confirmBox.targetStatus} ?`"
      description="Cette décision sera immédiatement appliquée et archivée dans le journal d'audit administratif."
      :danger="confirmBox.targetStatus === 'SUSPENDED' || confirmBox.targetStatus === 'REJECTED'"
      confirm-label="Confirmer la décision"
      @close="confirmBox.open = false"
      @confirm="executeAction"
    />
  </div>
</template>
