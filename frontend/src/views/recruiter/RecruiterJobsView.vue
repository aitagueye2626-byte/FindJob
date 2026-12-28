<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { PlusCircle, Pencil, PauseCircle, PlayCircle, Trash2, Users } from 'lucide-vue-next';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';
import { CONTRACT_LABELS, formatDateFr, formatSalary } from '@/utils/formatters';
import type { JobStatus } from '@/types/job';

const recruiterStore = useRecruiterStore();
const notificationStore = useNotificationStore();

const STATUS_LABELS: Record<JobStatus, string> = {
  PUBLISHED: 'Publiée',
  PENDING: 'En attente Admin',
  PAUSED: 'En pause',
  CLOSED: 'Clôturée',
  REJECTED: 'Refusée',
};

async function handleTogglePause(jobId: string): Promise<void> {
  try {
    const updated = await recruiterStore.togglePauseJob(jobId);
    notificationStore.success(
      updated.status === 'PAUSED'
        ? "Offre mise en pause (masquée du catalogue public)."
        : "Offre réactivée et visible publiquement."
    );
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleDelete(jobId: string, title: string): Promise<void> {
  if (!window.confirm(`Supprimer définitivement l'offre « ${title} » ?`)) return;
  try {
    await recruiterStore.removeJob(jobId);
    notificationStore.success('Offre supprimée.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  await recruiterStore.loadJobs();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Annonces employeur
        </span>
        <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Gestion de mes offres</h1>
        <p class="text-sm text-slate-500 mt-1">
          Publiez, modifiez, mettez en pause ou supprimez vos offres et consultez les candidatures.
        </p>
      </div>

      <RouterLink
        to="/recruteur/offres/nouvelle"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition"
      >
        <PlusCircle class="w-4 h-4" />
        <span>Publier une offre</span>
      </RouterLink>
    </div>

    <div
      v-if="recruiterStore.jobs.length > 0"
      class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Intitulé &amp; Lieu</th>
              <th class="px-5 py-3.5">Contrat &amp; Salaire</th>
              <th class="px-5 py-3.5">Statut</th>
              <th class="px-5 py-3.5">Candidatures</th>
              <th class="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="job in recruiterStore.jobs" :key="job.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-4">
                <p class="font-bold text-brand-navy">{{ job.title }}</p>
                <p class="text-xs text-slate-500">
                  {{ job.city }} · Créée le {{ formatDateFr(job.createdAt) }}
                </p>
                <p v-if="job.rejectionReason" class="text-xs text-status-rejected mt-1">
                  Motif refus : {{ job.rejectionReason }}
                </p>
              </td>

              <td class="px-5 py-4">
                <p class="font-semibold text-slate-700">{{ CONTRACT_LABELS[job.contractType] }}</p>
                <p class="text-xs text-slate-500">
                  {{ formatSalary(job.salaryMin, job.salaryMax, job.currency) }}
                </p>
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
                  {{ STATUS_LABELS[job.status] }}
                </span>
              </td>

              <td class="px-5 py-4">
                <RouterLink
                  :to="{ path: '/recruteur/candidatures', query: { jobId: job.id } }"
                  class="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-sky hover:underline"
                >
                  <Users class="w-4 h-4" />
                  <span>{{ job._count?.applications ?? 0 }} candidature(s)</span>
                </RouterLink>
              </td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    v-if="job.status === 'PUBLISHED' || job.status === 'PAUSED'"
                    type="button"
                    class="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                    :title="job.status === 'PAUSED' ? 'Réactiver' : 'Mettre en pause'"
                    @click="handleTogglePause(job.id)"
                  >
                    <PlayCircle v-if="job.status === 'PAUSED'" class="w-4 h-4 text-status-accepted" />
                    <PauseCircle v-else class="w-4 h-4 text-status-pending" />
                  </button>

                  <RouterLink
                    :to="`/recruteur/offres/${job.id}/modifier`"
                    class="p-2 rounded-lg border border-slate-200 text-brand-navy hover:bg-slate-50"
                    title="Modifier l'offre"
                  >
                    <Pencil class="w-4 h-4" />
                  </RouterLink>

                  <button
                    type="button"
                    class="p-2 rounded-lg border border-red-200 text-status-rejected hover:bg-red-50 cursor-pointer"
                    title="Supprimer l'offre"
                    @click="handleDelete(job.id, job.title)"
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
      class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"
    >
      <p class="text-base font-bold text-brand-navy mb-1">Aucune offre enregistrée</p>
      <p class="text-sm text-slate-500 mb-4">
        Publiez votre première offre d'emploi pour recevoir des candidatures qualifiées.
      </p>
      <RouterLink
        to="/recruteur/offres/nouvelle"
        class="inline-block rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light"
      >
        + Publier ma première offre
      </RouterLink>
    </div>
  </div>
</template>
