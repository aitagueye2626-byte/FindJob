<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { CheckCircle2, XCircle, X, Loader2 } from 'lucide-vue-next';
import { useAdminStore } from '@/stores/adminStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';
import { formatDateFr } from '@/utils/formatters';
import type { AdminReportItem } from '@/types/admin';

const adminStore = useAdminStore();
const notificationStore = useNotificationStore();

const statusFilter = ref('');
const initialLoading = ref(true);
const activeReport = ref<AdminReportItem | null>(null);
const decisionStatus = ref<'RESOLVED' | 'DISMISSED'>('RESOLVED');
const decisionNote = ref('');
const enforceAction = ref(false);

async function loadList(): Promise<void> {
  await adminStore.loadReports(statusFilter.value || undefined);
}

function openDecisionModal(report: AdminReportItem, status: 'RESOLVED' | 'DISMISSED'): void {
  activeReport.value = report;
  decisionStatus.value = status;
  decisionNote.value = '';
  enforceAction.value = status === 'RESOLVED';
}

async function handleSubmitDecision(): Promise<void> {
  if (!activeReport.value) return;
  try {
    await adminStore.resolveReport(activeReport.value.id, {
      status: decisionStatus.value,
      adminDecisionNote: decisionNote.value,
      enforceTargetAction: enforceAction.value,
    });
    notificationStore.success('Signalement traité et historisé.');
    activeReport.value = null;
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await loadList();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Sécurité &amp; Confiance
        </span>
        <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
          Gestion des signalements
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Examinez les annonces et comptes signalés et consultez l'historique des décisions.
        </p>
      </div>

      <select
        v-model="statusFilter"
        class="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
        @change="loadList"
      >
        <option value="">Tous les signalements</option>
        <option value="OPEN">Ouverts (à traiter)</option>
        <option value="RESOLVED">Résolus</option>
        <option value="DISMISSED">Classés sans suite</option>
      </select>
    </div>

    <div
      v-if="initialLoading || adminStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement des signalements en cours...</span>
    </div>

    <div
      v-else-if="adminStore.reports.length > 0"
      class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Cible &amp; Motif</th>
              <th class="px-5 py-3.5">Signalé par</th>
              <th class="px-5 py-3.5">Statut</th>
              <th class="px-5 py-3.5">Historique décision</th>
              <th class="px-5 py-3.5 text-right">Traitement</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="rep in adminStore.reports" :key="rep.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-4">
                <span class="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-brand-navy">
                  {{ rep.targetType }}
                </span>
                <p class="font-bold text-brand-navy mt-1">{{ rep.reason }}</p>
                <p v-if="rep.details" class="text-xs text-slate-500 mt-0.5">{{ rep.details }}</p>
              </td>

              <td class="px-5 py-4 text-xs text-slate-600">
                <p>{{ rep.reporter.email }}</p>
                <p class="text-slate-400">{{ formatDateFr(rep.createdAt) }}</p>
              </td>

              <td class="px-5 py-4">
                <span
                  class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border"
                  :class="{
                    'bg-red-50 text-status-rejected border-red-200': rep.status === 'OPEN',
                    'bg-emerald-50 text-status-accepted border-emerald-200':
                      rep.status === 'RESOLVED',
                    'bg-slate-100 text-slate-600 border-slate-200': rep.status === 'DISMISSED',
                  }"
                >
                  {{
                    rep.status === 'OPEN'
                      ? 'Ouvert'
                      : rep.status === 'RESOLVED'
                        ? 'Résolu'
                        : 'Classé sans suite'
                  }}
                </span>
              </td>

              <td class="px-5 py-4 text-xs text-slate-600">
                <template v-if="rep.adminDecisionNote">
                  <p class="font-medium text-slate-800">{{ rep.adminDecisionNote }}</p>
                  <p class="text-slate-400">
                    par {{ rep.handledBy?.email }} · {{ formatDateFr(rep.handledAt) }}
                  </p>
                </template>
                <span v-else class="text-slate-400">En attente de décision</span>
              </td>

              <td class="px-5 py-4">
                <div v-if="rep.status === 'OPEN'" class="flex justify-end gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-status-accepted cursor-pointer"
                    @click="openDecisionModal(rep, 'RESOLVED')"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                    <span>Traiter</span>
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    @click="openDecisionModal(rep, 'DISMISSED')"
                  >
                    <XCircle class="w-3.5 h-3.5" />
                    <span>Classer</span>
                  </button>
                </div>
                <span v-else class="block text-right text-xs text-slate-400">Clôturé</span>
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
      Aucun signalement enregistré.
    </div>

    <!-- Modale de décision sur un signalement -->
    <div
      v-if="activeReport"
      class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      @click.self="activeReport = null"
    >
      <form
        class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
        @submit.prevent="handleSubmitDecision"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-brand-navy">
            {{
              decisionStatus === 'RESOLVED'
                ? 'Valider et traiter le signalement'
                : 'Classer sans suite'
            }}
          </h3>
          <button type="button" class="text-slate-400" @click="activeReport = null">
            <X class="w-5 h-5" />
          </button>
        </div>

        <p class="text-xs text-slate-500">
          Motif signalé : <strong>{{ activeReport.reason }}</strong> ({{ activeReport.targetType }})
        </p>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Décision administrative (conservée dans l'historique) *
          </label>
          <textarea
            v-model="decisionNote"
            rows="3"
            required
            minlength="3"
            placeholder="Décrivez votre vérification et la décision prise..."
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <label
          v-if="decisionStatus === 'RESOLVED'"
          class="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-900 cursor-pointer"
        >
          <input v-model="enforceAction" type="checkbox" class="mt-0.5 rounded" />
          <span>
            Appliquer automatiquement la mesure corrective (retirer l'offre ou suspendre
            l'entreprise / le compte signalé).
          </span>
        </label>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            @click="activeReport = null"
          >
            Annuler
          </button>
          <button
            type="submit"
            class="rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Enregistrer la décision
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
