<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { Eye, Download, Check, X, Save } from 'lucide-vue-next';
import ApplicationStatusBadge from '@/components/common/ApplicationStatusBadge.vue';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { openProtectedCvPdf } from '@/services/candidateService';
import type { RecruiterApplicationItem } from '@/services/recruiterService';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types/application';
import { extractApiError } from '@/services/api';
import { formatDateFr } from '@/utils/formatters';

const route = useRoute();
const recruiterStore = useRecruiterStore();
const notificationStore = useNotificationStore();

const filterJobId = ref(typeof route.query.jobId === 'string' ? route.query.jobId : '');
const filterStatus = ref('');

const activeItem = ref<RecruiterApplicationItem | null>(null);
const modalStatus = ref<ApplicationStatus>('PENDING');
const modalNotes = ref('');

async function applyFilters(): Promise<void> {
  await recruiterStore.loadApplications({
    jobId: filterJobId.value || undefined,
    status: filterStatus.value || undefined,
  });
}

function openCandidateModal(item: RecruiterApplicationItem): void {
  activeItem.value = item;
  modalStatus.value = item.status;
  modalNotes.value = item.internalNotes || '';
}

async function handleQuickStatus(
  item: RecruiterApplicationItem,
  status: ApplicationStatus
): Promise<void> {
  try {
    const updated = await recruiterStore.updateApplication(item.id, { status });
    if (activeItem.value?.id === item.id) {
      activeItem.value = updated;
      modalStatus.value = updated.status;
    }
    notificationStore.success(
      `Statut mis à jour (${APPLICATION_STATUS_LABELS[status]}) — notification envoyée au candidat.`
    );
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleSaveModal(): Promise<void> {
  if (!activeItem.value) return;
  try {
    const updated = await recruiterStore.updateApplication(activeItem.value.id, {
      status: modalStatus.value,
      internalNotes: modalNotes.value,
    });
    activeItem.value = updated;
    notificationStore.success(
      'Dossier enregistré — le candidat est notifié en cas de changement de statut.'
    );
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleDownloadCv(item: RecruiterApplicationItem, download: boolean): Promise<void> {
  try {
    const filename =
      item.candidate.cvFileName ||
      `CV_${item.candidate.firstName}_${item.candidate.lastName}.pdf`;
    await openProtectedCvPdf(item.candidate.id, filename, download);
  } catch (error) {
    notificationStore.error(extractApiError(error, 'Aucun CV PDF disponible pour ce candidat.'));
  }
}

onMounted(async () => {
  await Promise.all([recruiterStore.loadJobs(), applyFilters()]);
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Sélection des talents
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Candidatures reçues</h1>
      <p class="text-sm text-slate-500 mt-1">
        En tant qu'entreprise recruteuse, vous êtes seule décisionnaire pour examiner les profils,
        consulter les CV PDF et valider ou refuser les candidatures déposées sur vos offres.
      </p>
    </div>

    <!-- Filtres par offre et par statut -->
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
      <select
        v-model="filterJobId"
        class="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-brand-sky focus:outline-none"
        @change="applyFilters"
      >
        <option value="">Toutes mes offres</option>
        <option v-for="job in recruiterStore.jobs" :key="job.id" :value="job.id">
          {{ job.title }}
        </option>
      </select>

      <select
        v-model="filterStatus"
        class="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-brand-sky focus:outline-none"
        @change="applyFilters"
      >
        <option value="">Tous les statuts</option>
        <option v-for="(label, code) in APPLICATION_STATUS_LABELS" :key="code" :value="code">
          {{ label }}
        </option>
      </select>

      <div class="flex items-center text-xs text-slate-500 px-2">
        {{ recruiterStore.applications.length }} candidature(s) affichée(s)
      </div>
    </div>

    <!-- Tableau des candidatures -->
    <div
      v-if="recruiterStore.applications.length > 0"
      class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Candidat</th>
              <th class="px-5 py-3.5">Offre</th>
              <th class="px-5 py-3.5">CV PDF</th>
              <th class="px-5 py-3.5">Statut</th>
              <th class="px-5 py-3.5 text-right">Actions rapides</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr
              v-for="item in recruiterStore.applications"
              :key="item.id"
              class="hover:bg-slate-50/70"
            >
              <td class="px-5 py-4">
                <p class="font-bold text-brand-navy">
                  {{ item.candidate.firstName }} {{ item.candidate.lastName }}
                </p>
                <p class="text-xs text-slate-500">
                  {{ item.candidate.user.email }}
                  <span v-if="item.candidate.city">· {{ item.candidate.city }}</span>
                </p>
              </td>

              <td class="px-5 py-4">
                <p class="font-medium text-slate-800">{{ item.job.title }}</p>
                <p class="text-xs text-slate-500">Reçue le {{ formatDateFr(item.createdAt) }}</p>
              </td>

              <td class="px-5 py-4">
                <button
                  v-if="item.candidate.cvUrl"
                  type="button"
                  class="inline-flex items-center gap-1 text-xs font-semibold text-brand-sky hover:underline cursor-pointer"
                  @click="handleDownloadCv(item, true)"
                >
                  <Download class="w-3.5 h-3.5" />
                  <span>Télécharger CV</span>
                </button>
                <span v-else class="text-xs text-slate-400">Non fourni</span>
              </td>

              <td class="px-5 py-4">
                <ApplicationStatusBadge :status="item.status" />
              </td>

              <td class="px-5 py-4">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-brand-navy hover:bg-slate-50 cursor-pointer"
                    @click="openCandidateModal(item)"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Dossier &amp; Notes</span>
                  </button>
                  <button
                    v-if="item.status !== 'ACCEPTED'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-status-accepted hover:bg-emerald-100 cursor-pointer"
                    title="Valider la candidature"
                    @click="handleQuickStatus(item, 'ACCEPTED')"
                  >
                    <Check class="w-3.5 h-3.5" />
                    <span>Valider</span>
                  </button>
                  <button
                    v-if="item.status !== 'REJECTED'"
                    type="button"
                    class="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-status-rejected hover:bg-red-100 cursor-pointer"
                    title="Refuser la candidature"
                    @click="handleQuickStatus(item, 'REJECTED')"
                  >
                    <X class="w-3.5 h-3.5" />
                    <span>Refuser</span>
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
      Aucune candidature trouvée pour ces critères.
    </div>

    <!-- Modale complète : Profil candidat + CV + Changement statut + Notes internes -->
    <div
      v-if="activeItem"
      class="fixed inset-0 z-40 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
      @click.self="activeItem = null"
    >
      <div class="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
              Offre : {{ activeItem.job.title }}
            </span>
            <h2 class="text-xl font-bold text-brand-navy mt-0.5">
              {{ activeItem.candidate.firstName }} {{ activeItem.candidate.lastName }}
            </h2>
            <p class="text-xs text-slate-500">
              {{ activeItem.candidate.user.email }}
              <span v-if="activeItem.candidate.phone">· {{ activeItem.candidate.phone }}</span>
              <span v-if="activeItem.candidate.city">· {{ activeItem.candidate.city }}</span>
            </p>
          </div>

          <button
            type="button"
            class="text-slate-400 hover:text-slate-600 cursor-pointer"
            @click="activeItem = null"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Actions CV PDF -->
        <div
          v-if="activeItem.candidate.cvUrl"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs"
        >
          <span class="font-semibold text-brand-navy">
            CV joint : {{ activeItem.candidate.cvFileName || 'CV.pdf' }}
          </span>
          <div class="flex gap-2">
            <button
              type="button"
              class="rounded-lg bg-white border border-sky-200 px-3 py-1.5 font-semibold text-brand-sky cursor-pointer"
              @click="handleDownloadCv(activeItem, false)"
            >
              Lire dans un onglet
            </button>
            <button
              type="button"
              class="rounded-lg bg-brand-sky px-3 py-1.5 font-semibold text-white cursor-pointer"
              @click="handleDownloadCv(activeItem, true)"
            >
              Télécharger le PDF
            </button>
          </div>
        </div>

        <!-- Biographie, compétences & parcours -->
        <div v-if="activeItem.candidate.bio" class="text-sm text-slate-700 leading-relaxed">
          <p class="text-xs font-bold uppercase text-slate-400 mb-1">Présentation du candidat</p>
          <p>{{ activeItem.candidate.bio }}</p>
        </div>

        <div v-if="activeItem.coverLetter" class="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p class="text-xs font-bold uppercase text-slate-400 mb-1">Message de motivation</p>
          <p class="whitespace-pre-line">{{ activeItem.coverLetter }}</p>
        </div>

        <div v-if="activeItem.candidate.skills.length">
          <p class="text-xs font-bold uppercase text-slate-400 mb-2">Compétences</p>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="sk in activeItem.candidate.skills"
              :key="sk.id"
              class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
            >
              {{ sk.name }}
            </span>
          </div>
        </div>

        <div v-if="activeItem.candidate.experiences.length" class="space-y-2">
          <p class="text-xs font-bold uppercase text-slate-400">Expériences</p>
          <div
            v-for="exp in activeItem.candidate.experiences"
            :key="exp.id"
            class="rounded-xl border border-slate-200 p-3 text-xs"
          >
            <p class="font-bold text-brand-navy">{{ exp.title }} — {{ exp.companyName }}</p>
            <p class="text-slate-500">
              {{ formatDateFr(exp.startDate) }} —
              {{ exp.isCurrent ? 'En poste' : formatDateFr(exp.endDate) }}
            </p>
          </div>
        </div>

        <div v-if="activeItem.candidate.educations.length" class="space-y-2">
          <p class="text-xs font-bold uppercase text-slate-400">Formations</p>
          <div
            v-for="edu in activeItem.candidate.educations"
            :key="edu.id"
            class="rounded-xl border border-slate-200 p-3 text-xs"
          >
            <p class="font-bold text-brand-navy">{{ edu.degree }} — {{ edu.school }}</p>
          </div>
        </div>

        <!-- Édition Statut & Notes internes recruteur -->
        <form class="pt-4 border-t border-slate-200 space-y-4" @submit.prevent="handleSaveModal">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              Statut de la candidature
            </label>
            <select
              v-model="modalStatus"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
            >
              <option v-for="(label, code) in APPLICATION_STATUS_LABELS" :key="code" :value="code">
                {{ label }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              Notes internes recruteur (confidentielles, jamais visibles par le candidat)
            </label>
            <textarea
              v-model="modalNotes"
              rows="3"
              placeholder="Compte rendu d'entretien, points forts, prétentions salariales..."
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
            />
          </div>

          <div class="flex justify-end gap-2">
            <button
              type="button"
              class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
              @click="activeItem = null"
            >
              Fermer
            </button>
            <button
              type="submit"
              class="inline-flex items-center gap-1.5 rounded-xl bg-brand-navy px-5 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light cursor-pointer"
            >
              <Save class="w-3.5 h-3.5" />
              <span>Enregistrer la décision</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
