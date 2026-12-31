<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Banknote,
  Calendar,
  Clock,
  Heart,
  Send,
  BadgeCheck,
  Building2,
  Flag,
  Loader2,
} from 'lucide-vue-next';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { useNotificationStore } from '@/stores/notificationStore';
import api, { extractApiError } from '@/services/api';
import {
  CONTRACT_LABELS,
  EXPERIENCE_LABELS,
  formatDateFr,
  formatSalary,
  getInitials,
} from '@/utils/formatters';

const route = useRoute();
const router = useRouter();
const jobStore = useJobStore();
const authStore = useAuthStore();
const favoriteStore = useFavoriteStore();
const notificationStore = useNotificationStore();

const errorMessage = ref('');
const reportOpen = ref(false);
const reportReason = ref('');
const initialLoading = ref(true);

async function handleReportJob(): Promise<void> {
  const job = jobStore.currentJob;
  if (!job || !reportReason.value.trim()) return;
  try {
    await api.post('/reports', {
      targetType: 'JOB',
      targetId: job.id,
      reason: reportReason.value.trim(),
    });
    notificationStore.success('Merci, votre signalement a été transmis aux administrateurs.');
    reportOpen.value = false;
    reportReason.value = '';
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleToggleFavorite(): Promise<void> {
  const job = jobStore.currentJob;
  if (!job) return;

  if (!authStore.isAuthenticated) {
    notificationStore.warning('Connectez-vous en tant que candidat pour sauvegarder cette offre.');
    await router.push({ path: '/connexion', query: { redirect: route.fullPath } });
    return;
  }
  if (!authStore.isCandidate) {
    notificationStore.warning('Seuls les comptes candidats peuvent enregistrer des favoris.');
    return;
  }

  try {
    const added = await favoriteStore.toggleFavorite(job.id);
    notificationStore.success(
      added ? 'Offre ajoutée à vos favoris.' : 'Offre retirée de vos favoris.'
    );
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleApplyClick(): Promise<void> {
  const job = jobStore.currentJob;
  if (!job) return;

  if (!authStore.isAuthenticated) {
    notificationStore.warning('Connectez-vous à votre compte candidat pour postuler à cette offre.');
    await router.push({ path: '/connexion', query: { redirect: route.fullPath } });
    return;
  }

  if (!authStore.isCandidate) {
    notificationStore.warning('Seuls les candidats peuvent postuler à une offre.');
    return;
  }

  await router.push({ path: '/candidat/candidatures', query: { applyJobId: job.id } });
}

onMounted(async () => {
  errorMessage.value = '';
  initialLoading.value = true;
  try {
    await jobStore.loadJobDetail(String(route.params.id));
    if (authStore.isCandidate) {
      await favoriteStore.loadFavorites();
    }
  } catch (error) {
    errorMessage.value = extractApiError(error, 'Offre introuvable.');
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 py-10">
    <RouterLink
      to="/offres"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-navy mb-6"
    >
      <ArrowLeft class="w-4 h-4" />
      <span>Retour aux offres</span>
    </RouterLink>

    <div
      v-if="initialLoading || jobStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement des détails de l'offre en cours...</span>
    </div>

    <div
      v-else-if="errorMessage"
      class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-status-rejected"
    >
      {{ errorMessage }}
    </div>

    <div v-else-if="jobStore.currentJob" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Colonne principale -->
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div class="flex items-start gap-4">
            <div
              class="w-16 h-16 rounded-2xl bg-brand-navy text-white font-bold text-lg flex items-center justify-center shrink-0 overflow-hidden"
            >
              <img
                v-if="jobStore.currentJob.company.logoUrl"
                :src="jobStore.currentJob.company.logoUrl"
                :alt="jobStore.currentJob.company.name"
                class="w-full h-full object-cover"
              />
              <span v-else>{{ getInitials(jobStore.currentJob.company.name) }}</span>
            </div>

            <div class="min-w-0 flex-1">
              <span
                v-if="jobStore.currentJob.category"
                class="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-brand-sky mb-2"
              >
                {{ jobStore.currentJob.category.name }}
              </span>
              <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy">
                {{ jobStore.currentJob.title }}
              </h1>
              <div class="flex flex-wrap items-center gap-2 text-sm text-slate-600 mt-1">
                <RouterLink
                  :to="`/entreprises/${jobStore.currentJob.company.id}`"
                  class="font-semibold text-brand-navy hover:text-brand-sky inline-flex items-center gap-1"
                >
                  <span>{{ jobStore.currentJob.company.name }}</span>
                  <BadgeCheck
                    v-if="jobStore.currentJob.company.verificationStatus === 'VERIFIED'"
                    class="w-4 h-4 text-brand-sky"
                  />
                </RouterLink>
                <span>·</span>
                <span class="inline-flex items-center gap-1">
                  <MapPin class="w-4 h-4 text-brand-sky" />
                  {{ jobStore.currentJob.city }}, {{ jobStore.currentJob.country }}
                </span>
              </div>
            </div>
          </div>

          <!-- Badges récapitulatifs -->
          <div class="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div class="rounded-xl bg-slate-50 p-3.5 flex items-center gap-3">
              <Briefcase class="w-5 h-5 text-brand-sky shrink-0" />
              <div>
                <p class="text-xs text-slate-500">Type de contrat</p>
                <p class="font-semibold text-brand-navy">
                  {{ CONTRACT_LABELS[jobStore.currentJob.contractType] }}
                </p>
              </div>
            </div>

            <div class="rounded-xl bg-slate-50 p-3.5 flex items-center gap-3">
              <Banknote class="w-5 h-5 text-status-accepted shrink-0" />
              <div>
                <p class="text-xs text-slate-500">Rémunération</p>
                <p class="font-semibold text-brand-navy">
                  {{
                    formatSalary(
                      jobStore.currentJob.salaryMin,
                      jobStore.currentJob.salaryMax,
                      jobStore.currentJob.currency
                    )
                  }}
                </p>
              </div>
            </div>

            <div class="rounded-xl bg-slate-50 p-3.5 flex items-center gap-3">
              <Clock class="w-5 h-5 text-brand-sky shrink-0" />
              <div>
                <p class="text-xs text-slate-500">Niveau d'expérience</p>
                <p class="font-semibold text-brand-navy">
                  {{ EXPERIENCE_LABELS[jobStore.currentJob.experienceLevel] }}
                </p>
              </div>
            </div>

            <div class="rounded-xl bg-slate-50 p-3.5 flex items-center gap-3">
              <Calendar class="w-5 h-5 text-status-pending shrink-0" />
              <div>
                <p class="text-xs text-slate-500">Date limite de candidature</p>
                <p class="font-semibold text-brand-navy">
                  {{ formatDateFr(jobStore.currentJob.deadline) }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Description & Missions -->
        <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <section>
            <h2 class="text-lg font-bold text-brand-navy mb-2.5">Description du poste</h2>
            <p class="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {{ jobStore.currentJob.description }}
            </p>
          </section>

          <section class="pt-5 border-t border-slate-100">
            <h2 class="text-lg font-bold text-brand-navy mb-2.5">Missions principales</h2>
            <p class="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {{ jobStore.currentJob.missions }}
            </p>
          </section>

          <section v-if="jobStore.currentJob.skills?.length" class="pt-5 border-t border-slate-100">
            <h2 class="text-lg font-bold text-brand-navy mb-3">Compétences recherchées</h2>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="skill in jobStore.currentJob.skills"
                :key="skill.id"
                class="rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-semibold text-brand-sky"
              >
                {{ skill.name }}
              </span>
            </div>
          </section>
        </div>
      </div>

      <!-- Colonne latérale : Actions & Entreprise -->
      <aside class="space-y-5">
        <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <template v-if="!authStore.isAuthenticated || authStore.isCandidate">
            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-navy py-3 text-sm font-semibold text-white hover:bg-brand-navy-light transition cursor-pointer"
              @click="handleApplyClick"
            >
              <Send class="w-4 h-4" />
              <span>Postuler à cette offre</span>
            </button>

            <button
              type="button"
              class="w-full inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition cursor-pointer"
              :class="
                favoriteStore.isFavorite(jobStore.currentJob.id)
                  ? 'border-red-200 bg-red-50 text-red-600'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              "
              @click="handleToggleFavorite"
            >
              <Heart
                class="w-4 h-4"
                :fill="favoriteStore.isFavorite(jobStore.currentJob.id) ? 'currentColor' : 'none'"
              />
              <span>
                {{
                  favoriteStore.isFavorite(jobStore.currentJob.id)
                    ? 'Retirer des favoris'
                    : 'Ajouter aux favoris'
                }}
              </span>
            </button>
          </template>

          <div
            v-else-if="authStore.isAdmin"
            class="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-slate-700 leading-relaxed space-y-2"
          >
            <p class="font-bold text-brand-navy">Mode Superviseur Administrateur</p>
            <p>
              Les candidatures déposées sur cette offre sont reçues, examinées et validées
              exclusivement par l'entreprise <strong>{{ jobStore.currentJob.company.name }}</strong>.
            </p>
            <RouterLink
              to="/admin/dashboard"
              class="inline-block font-semibold text-brand-sky hover:underline"
            >
              Retour à la supervision →
            </RouterLink>
          </div>

          <div
            v-else-if="authStore.isRecruiter"
            class="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 leading-relaxed space-y-2"
          >
            <p class="font-bold text-brand-navy">Compte Entreprise / Recruteur</p>
            <p>
              Consultez et validez les candidatures reçues sur vos offres directement depuis votre
              espace recruteur.
            </p>
            <RouterLink
              :to="{ path: '/recruteur/offres', query: { tab: 'candidatures' } }"
              class="inline-block font-semibold text-slate-800 hover:underline"
            >
              Gérer mes offres et candidatures →
            </RouterLink>
          </div>

          <p class="text-xs text-center text-slate-400 pt-1">
            Publiée le {{ formatDateFr(jobStore.currentJob.createdAt) }}
          </p>

          <button
            v-if="authStore.isAuthenticated"
            type="button"
            class="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-status-rejected pt-1 cursor-pointer"
            @click="reportOpen = !reportOpen"
          >
            <Flag class="w-3.5 h-3.5" />
            <span>Signaler cette annonce</span>
          </button>

          <form v-if="reportOpen" class="pt-2 space-y-2" @submit.prevent="handleReportJob">
            <input
              v-model="reportReason"
              type="text"
              required
              minlength="3"
              placeholder="Motif du signalement..."
              class="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              class="w-full rounded-lg bg-status-rejected py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Envoyer le signalement
            </button>
          </form>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div class="flex items-center gap-2 text-sm font-bold text-brand-navy">
            <Building2 class="w-4 h-4 text-brand-sky" />
            <span>À propos de l'entreprise</span>
          </div>
          <p class="font-semibold text-brand-navy">{{ jobStore.currentJob.company.name }}</p>
          <p v-if="jobStore.currentJob.company.sector" class="text-xs text-brand-sky font-medium">
            {{ jobStore.currentJob.company.sector.name }}
          </p>
          <p
            v-if="jobStore.currentJob.company.description"
            class="text-xs text-slate-600 line-clamp-4 leading-relaxed"
          >
            {{ jobStore.currentJob.company.description }}
          </p>
          <RouterLink
            :to="`/entreprises/${jobStore.currentJob.company.id}`"
            class="inline-block text-xs font-semibold text-brand-sky hover:underline pt-1"
          >
            Voir le profil complet de l'entreprise →
          </RouterLink>
        </div>
      </aside>
    </div>
  </div>
</template>
