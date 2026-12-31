<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { Send, Eye, X, FileCheck2, Loader2 } from 'lucide-vue-next';
import ApplicationStatusBadge from '@/components/common/ApplicationStatusBadge.vue';
import { useApplicationStore } from '@/stores/applicationStore';
import { useCandidateStore } from '@/stores/candidateStore';
import { useJobStore } from '@/stores/jobStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';
import { formatDateFr, formatSalary } from '@/utils/formatters';
import type { CandidateApplication } from '@/types/application';
import type { Job } from '@/types/job';

const route = useRoute();
const router = useRouter();
const applicationStore = useApplicationStore();
const candidateStore = useCandidateStore();
const jobStore = useJobStore();
const notificationStore = useNotificationStore();

const targetJob = ref<Job | null>(null);
const coverLetter = ref('');
const selectedApplication = ref<CandidateApplication | null>(null);
const initialLoading = ref(true);

async function handleSendApplication(): Promise<void> {
  if (!targetJob.value) return;
  try {
    await applicationStore.submitApplication(targetJob.value.id, coverLetter.value);
    notificationStore.success('Votre candidature a été transmise et le recruteur a reçu une notification.');
    targetJob.value = null;
    coverLetter.value = '';
    await router.replace({ path: '/candidat/candidatures', query: {} });
  } catch (error) {
    notificationStore.error(extractApiError(error, "Impossible d'envoyer la candidature."));
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await Promise.all([applicationStore.loadMyApplications(), candidateStore.loadProfile()]);

    const applyJobId = typeof route.query.applyJobId === 'string' ? route.query.applyJobId : '';
    if (applyJobId) {
      try {
        targetJob.value = await jobStore.loadJobDetail(applyJobId);
      } catch (error) {
        notificationStore.error(extractApiError(error));
      }
    }
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Suivi en temps réel
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Mes candidatures</h1>
      <p class="text-sm text-slate-500 mt-1">
        Vos candidatures sont transmises directement aux entreprises concernées : seule la société
        auprès de laquelle vous avez postulé examine et valide votre demande.
      </p>
    </div>

    <!-- Formulaire de candidature si le candidat vient de cliquer sur "Postuler" -->
    <form
      v-if="targetJob"
      class="bg-white rounded-2xl border-2 border-brand-sky p-6 shadow-sm space-y-4"
      @submit.prevent="handleSendApplication"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
            Confirmation de candidature
          </span>
          <h2 class="text-xl font-bold text-brand-navy mt-0.5">
            {{ targetJob.title }} — {{ targetJob.company.name }}
          </h2>
          <p class="text-xs text-slate-500 mt-0.5">
            {{ targetJob.city }} ·
            {{ formatSalary(targetJob.salaryMin, targetJob.salaryMax, targetJob.currency) }}
          </p>
        </div>
        <button
          type="button"
          class="text-slate-400 hover:text-slate-600 cursor-pointer"
          @click="targetJob = null"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="rounded-xl bg-slate-50 p-3.5 text-xs flex items-center justify-between gap-3">
        <span class="inline-flex items-center gap-2 font-medium text-slate-700">
          <FileCheck2 class="w-4 h-4 text-brand-sky" />
          CV joint automatiquement :
          <strong>{{ candidateStore.profile?.cvFileName || 'Aucun CV PDF importé' }}</strong>
        </span>
        <RouterLink
          v-if="!candidateStore.profile?.cvUrl"
          to="/candidat/profil"
          class="font-semibold text-slate-800 underline"
        >
          Importer un CV dans mon profil
        </RouterLink>
      </div>

      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">
          Message / Lettre de motivation (optionnel)
        </label>
        <textarea
          v-model="coverLetter"
          rows="4"
          placeholder="Expliquez brièvement pourquoi votre profil correspond à ce poste..."
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <div class="flex justify-end gap-2">
        <button
          type="button"
          class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          @click="targetJob = null"
        >
          Annuler
        </button>
        <button
          type="submit"
          :disabled="applicationStore.submitting"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-navy-light disabled:opacity-60 cursor-pointer"
        >
          <Send class="w-3.5 h-3.5" />
          <span>{{ applicationStore.submitting ? 'Envoi...' : 'Confirmer ma candidature' }}</span>
        </button>
      </div>
    </form>

    <!-- État de chargement -->
    <div
      v-if="initialLoading || applicationStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement de vos candidatures en cours...</span>
    </div>

    <!-- Tableau des candidatures -->
    <div
      v-else-if="applicationStore.applications.length > 0"
      class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Poste</th>
              <th class="px-5 py-3.5">Entreprise</th>
              <th class="px-5 py-3.5">Date</th>
              <th class="px-5 py-3.5">Statut</th>
              <th class="px-5 py-3.5 text-right">Détails</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="app in applicationStore.applications"
              :key="app.id"
              class="hover:bg-slate-50/70 transition"
            >
              <td class="px-5 py-4 font-semibold text-brand-navy">
                <RouterLink :to="`/offres/${app.jobId}`" class="hover:text-brand-sky">
                  {{ app.job.title }}
                </RouterLink>
              </td>
              <td class="px-5 py-4 text-slate-600">
                {{ app.job.company.name }} · {{ app.job.city }}
              </td>
              <td class="px-5 py-4 text-slate-500">{{ formatDateFr(app.createdAt) }}</td>
              <td class="px-5 py-4">
                <ApplicationStatusBadge :status="app.status" />
              </td>
              <td class="px-5 py-4 text-right">
                <button
                  type="button"
                  class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-navy hover:bg-slate-50 cursor-pointer"
                  @click="selectedApplication = app"
                >
                  <Eye class="w-3.5 h-3.5" />
                  <span>Consulter</span>
                </button>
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
      <p class="text-base font-bold text-brand-navy mb-1">Vous n'avez pas encore postulé</p>
      <p class="text-sm text-slate-500 mb-4">
        Parcourez les offres disponibles et envoyez votre première candidature.
      </p>
      <RouterLink
        to="/candidat/dashboard"
        class="inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Découvrir les offres →
      </RouterLink>
    </div>

    <!-- Modale de détail d'une candidature -->
    <div
      v-if="selectedApplication"
      class="fixed inset-0 z-40 bg-slate-900/50 flex items-center justify-center p-4"
      @click.self="selectedApplication = null"
    >
      <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-lg font-bold text-brand-navy">{{ selectedApplication.job.title }}</h3>
            <p class="text-xs text-slate-500">
              {{ selectedApplication.job.company.name }} · Candidature envoyée le
              {{ formatDateFr(selectedApplication.createdAt) }}
            </p>
          </div>
          <button
            type="button"
            class="text-slate-400 hover:text-slate-600 cursor-pointer"
            @click="selectedApplication = null"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex items-center gap-2 text-sm">
          <span class="text-slate-500">Statut actuel :</span>
          <ApplicationStatusBadge :status="selectedApplication.status" />
        </div>

        <div class="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            Votre message de candidature
          </p>
          <p class="whitespace-pre-line">
            {{ selectedApplication.coverLetter || 'Aucun message complémentaire renseigné.' }}
          </p>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <RouterLink
            :to="`/offres/${selectedApplication.jobId}`"
            class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-brand-navy hover:bg-slate-50"
          >
            Revoir l'offre
          </RouterLink>
          <button
            type="button"
            class="rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            @click="selectedApplication = null"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
