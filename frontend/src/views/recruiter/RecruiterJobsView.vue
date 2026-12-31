<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  PlusCircle,
  Pencil,
  PauseCircle,
  PlayCircle,
  Trash2,
  Users,
  Eye,
  Download,
  Check,
  X,
  Save,
  Loader2,
} from 'lucide-vue-next';
import ApplicationStatusBadge from '@/components/common/ApplicationStatusBadge.vue';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { openProtectedCvPdf } from '@/services/candidateService';
import type { RecruiterApplicationItem } from '@/services/recruiterService';
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types/application';
import { extractApiError } from '@/services/api';
import { CONTRACT_LABELS, formatDateFr, formatSalary } from '@/utils/formatters';
import type { JobStatus } from '@/types/job';

const route = useRoute();
const router = useRouter();
const recruiterStore = useRecruiterStore();
const notificationStore = useNotificationStore();

const initialLoading = ref(true);
const activeTab = ref<'offres' | 'candidatures'>(
  route.query.tab === 'candidatures' || typeof route.query.jobId === 'string'
    ? 'candidatures'
    : 'offres'
);

const filterJobId = ref(typeof route.query.jobId === 'string' ? route.query.jobId : '');
const filterStatus = ref('');

const activeItem = ref<RecruiterApplicationItem | null>(null);
const modalStatus = ref<ApplicationStatus>('PENDING');
const modalNotes = ref('');

const STATUS_LABELS: Record<JobStatus, string> = {
  PUBLISHED: 'Publiée',
  PENDING: 'En attente Admin',
  PAUSED: 'En pause',
  CLOSED: 'Clôturée',
  REJECTED: 'Refusée',
};

async function applyApplicationFilters(): Promise<void> {
  await recruiterStore.loadApplications({
    jobId: filterJobId.value || undefined,
    status: filterStatus.value || undefined,
  });
}

async function switchTab(tab: 'offres' | 'candidatures', jobId = ''): Promise<void> {
  activeTab.value = tab;
  if (tab === 'candidatures') {
    filterJobId.value = jobId;
    await router.replace({
      path: '/recruteur/offres',
      query: {
        tab: 'candidatures',
        ...(jobId ? { jobId } : {}),
      },
    });
    await applyApplicationFilters();
  } else {
    await router.replace({ path: '/recruteur/offres', query: {} });
  }
}

async function handleTogglePause(jobId: string): Promise<void> {
  try {
    const updated = await recruiterStore.togglePauseJob(jobId);
    notificationStore.success(
      updated.status === 'PAUSED'
        ? 'Offre mise en pause (masquée du catalogue public).'
        : 'Offre réactivée et visible publiquement.'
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
      `Statut mis à jour (${APPLICATION_STATUS_LABELS[status]}) - notification envoyée au candidat.`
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
      'Décision enregistrée - le candidat est notifié en cas de changement de statut.'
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

watch(
  () => route.query,
  (q) => {
    if (q.tab === 'candidatures' || typeof q.jobId === 'string') {
      activeTab.value = 'candidatures';
      if (typeof q.jobId === 'string' && q.jobId !== filterJobId.value) {
        filterJobId.value = q.jobId;
        applyApplicationFilters();
      }
    }
  }
);

onMounted(async () => {
  initialLoading.value = true;
  try {
    await Promise.all([recruiterStore.loadJobs(), applyApplicationFilters()]);
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6">
    <!-- En-tête + Bouton Publier une offre -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Espace Entreprise
        </span>
        <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          Gestion des offres &amp; candidatures
        </h1>
        <p class="text-sm text-slate-500 mt-1">
          Gérez vos annonces publiées et traitez directement les candidatures reçues au même endroit.
        </p>
      </div>

      <RouterLink
        to="/recruteur/offres/nouvelle"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition shrink-0"
      >
        <PlusCircle class="w-4 h-4" />
        <span>Publier une offre</span>
      </RouterLink>
    </div>

    <!-- Onglets : Mes offres / Candidatures reçues -->
    <div class="inline-flex rounded-xl bg-slate-200/70 p-1 gap-1">
      <button
        type="button"
        class="rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer"
        :class="
          activeTab === 'offres'
            ? 'bg-white text-slate-900 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        "
        @click="switchTab('offres')"
      >
        Mes offres ({{ recruiterStore.jobs.length }})
      </button>
      <button
        type="button"
        class="rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer"
        :class="
          activeTab === 'candidatures'
            ? 'bg-white text-slate-900 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
        "
        @click="switchTab('candidatures', filterJobId)"
      >
        Candidatures reçues ({{ recruiterStore.applications.length }})
      </button>
    </div>

    <!-- État de chargement -->
    <div
      v-if="initialLoading || recruiterStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>
        {{
          activeTab === 'offres'
            ? 'Chargement de vos offres en cours...'
            : 'Chargement des candidatures reçues en cours...'
        }}
      </span>
    </div>

    <!-- ONGLET 1 : MES OFFRES -->
    <template v-else-if="activeTab === 'offres'">
      <div
        v-if="recruiterStore.jobs.length > 0"
        class="bg-white rounded-2xl border border-slate-200 overflow-hidden"
      >
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th class="px-5 py-3.5">Intitulé &amp; Lieu</th>
                <th class="px-5 py-3.5">Contrat &amp; Salaire</th>
                <th class="px-5 py-3.5">Statut</th>
                <th class="px-5 py-3.5">Candidatures reçues</th>
                <th class="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="job in recruiterStore.jobs" :key="job.id" class="hover:bg-slate-50/70">
                <td class="px-5 py-4">
                  <p class="font-bold text-slate-900">{{ job.title }}</p>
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
                      'bg-amber-50 text-status-pending border-amber-200':
                        job.status === 'PENDING',
                      'bg-slate-100 text-slate-600 border-slate-200':
                        job.status === 'PAUSED' || job.status === 'CLOSED',
                      'bg-red-50 text-status-rejected border-red-200': job.status === 'REJECTED',
                    }"
                  >
                    {{ STATUS_LABELS[job.status] }}
                  </span>
                </td>

                <td class="px-5 py-4">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                    @click="switchTab('candidatures', job.id)"
                  >
                    <Users class="w-3.5 h-3.5" />
                    <span>Voir ({{ job._count?.applications ?? 0 }})</span>
                  </button>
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
                      class="p-2 rounded-lg border border-slate-200 text-slate-800 hover:bg-slate-50"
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
        <p class="text-base font-bold text-slate-900 mb-1">Aucune offre enregistrée</p>
        <p class="text-sm text-slate-500 mb-4">
          Publiez votre première offre d'emploi pour recevoir des candidatures qualifiées.
        </p>
        <RouterLink
          to="/recruteur/offres/nouvelle"
          class="inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          + Publier ma première offre
        </RouterLink>
      </div>
    </template>

    <!-- ONGLET 2 : CANDIDATURES REÇUES (INTÉGRÉES DANS GESTION DES OFFRES) -->
    <template v-else>
      <div class="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          v-model="filterJobId"
          class="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-slate-600 focus:outline-none"
          @change="applyApplicationFilters"
        >
          <option value="">Toutes mes offres</option>
          <option v-for="job in recruiterStore.jobs" :key="job.id" :value="job.id">
            {{ job.title }}
          </option>
        </select>

        <select
          v-model="filterStatus"
          class="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-slate-600 focus:outline-none"
          @change="applyApplicationFilters"
        >
          <option value="">Tous les statuts</option>
          <option v-for="(label, code) in APPLICATION_STATUS_LABELS" :key="code" :value="code">
            {{ label }}
          </option>
        </select>

        <div class="flex items-center justify-between text-xs text-slate-500 px-2">
          <span>{{ recruiterStore.applications.length }} candidature(s) affichée(s)</span>
          <button
            v-if="filterJobId || filterStatus"
            type="button"
            class="font-semibold text-slate-800 hover:underline cursor-pointer"
            @click="
              filterJobId = '';
              filterStatus = '';
              applyApplicationFilters();
            "
          >
            Tout afficher
          </button>
        </div>
      </div>

      <div
        v-if="recruiterStore.applications.length > 0"
        class="bg-white rounded-2xl border border-slate-200 overflow-hidden"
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
                  <p class="font-bold text-slate-900">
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
                    class="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 hover:underline cursor-pointer"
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
                      class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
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
        Aucune candidature reçue pour ces critères.
      </div>
    </template>

    <!-- Modale complète : Profil candidat + CV + Changement statut + Notes internes -->
    <div
      v-if="activeItem"
      class="fixed inset-0 z-40 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
      @click.self="activeItem = null"
    >
      <div class="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Offre : {{ activeItem.job.title }}
            </span>
            <h2 class="text-xl font-bold text-slate-900 mt-0.5">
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

        <div
          v-if="activeItem.candidate.cvUrl"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs"
        >
          <span class="font-semibold text-slate-900">
            CV joint : {{ activeItem.candidate.cvFileName || 'CV.pdf' }}
          </span>
          <div class="flex gap-2">
            <button
              type="button"
              class="rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
              @click="handleDownloadCv(activeItem, false)"
            >
              Lire dans un onglet
            </button>
            <button
              type="button"
              class="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 cursor-pointer"
              @click="handleDownloadCv(activeItem, true)"
            >
              Télécharger le PDF
            </button>
          </div>
        </div>

        <div v-if="activeItem.candidate.bio" class="text-sm text-slate-700 leading-relaxed">
          <p class="text-xs font-bold uppercase text-slate-400 mb-1">Présentation du candidat</p>
          <p>{{ activeItem.candidate.bio }}</p>
        </div>

        <div v-if="activeItem.coverLetter" class="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
          <p class="text-xs font-bold uppercase text-slate-400 mb-1">Message de motivation</p>
          <p class="whitespace-pre-line">{{ activeItem.coverLetter }}</p>
        </div>

        <div v-if="activeItem.candidate.skills.length">
          <p class="text-xs font-bold uppercase text-slate-400 mb-2">Compétences du candidat</p>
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
            <p class="font-bold text-slate-900">{{ exp.title }} - {{ exp.companyName }}</p>
            <p class="text-slate-500">
              {{ formatDateFr(exp.startDate) }} -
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
            <p class="font-bold text-slate-900">{{ edu.degree }} - {{ edu.school }}</p>
          </div>
        </div>

        <form class="pt-4 border-t border-slate-200 space-y-4" @submit.prevent="handleSaveModal">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              Statut de la candidature
            </label>
            <select
              v-model="modalStatus"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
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
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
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
              class="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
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
