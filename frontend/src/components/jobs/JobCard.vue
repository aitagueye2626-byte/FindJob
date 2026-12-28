<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import { MapPin, Briefcase, Banknote, Calendar, Heart, BadgeCheck } from 'lucide-vue-next';
import type { Job } from '@/types/job';
import {
  CONTRACT_LABELS,
  EXPERIENCE_LABELS,
  formatDateFr,
  formatSalary,
  getInitials,
} from '@/utils/formatters';
import { useAuthStore } from '@/stores/authStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { useNotificationStore } from '@/stores/notificationStore';

const props = defineProps<{
  job: Job;
}>();

const authStore = useAuthStore();
const favoriteStore = useFavoriteStore();
const notificationStore = useNotificationStore();
const router = useRouter();

async function onToggleFavorite(): Promise<void> {
  if (!authStore.isAuthenticated) {
    notificationStore.warning('Connectez-vous en tant que candidat pour enregistrer des favoris.');
    await router.push({ path: '/connexion', query: { redirect: `/offres/${props.job.id}` } });
    return;
  }
  if (!authStore.isCandidate) {
    notificationStore.warning('Les favoris sont réservés aux comptes candidats.');
    return;
  }

  try {
    const added = await favoriteStore.toggleFavorite(props.job.id);
    notificationStore.success(
      added ? 'Offre enregistrée dans vos favoris.' : 'Offre retirée de vos favoris.'
    );
  } catch {
    notificationStore.error('Impossible de mettre à jour vos favoris.');
  }
}
</script>

<template>
  <article
    class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-sky-200 transition flex flex-col justify-between gap-4"
  >
    <div>
      <!-- En-tête : Logo entreprise + Titre + Bouton Favori -->
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-start gap-3.5 min-w-0">
          <div
            class="w-12 h-12 rounded-xl bg-brand-navy text-white font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img
              v-if="job.company.logoUrl"
              :src="job.company.logoUrl"
              :alt="job.company.name"
              class="w-full h-full object-cover"
            />
            <span v-else>{{ getInitials(job.company.name) }}</span>
          </div>

          <div class="min-w-0">
            <RouterLink
              :to="`/offres/${job.id}`"
              class="text-lg font-bold text-brand-navy hover:text-brand-sky transition line-clamp-1"
            >
              {{ job.title }}
            </RouterLink>
            <div class="flex items-center gap-1.5 text-sm text-slate-600 mt-0.5">
              <RouterLink
                :to="`/entreprises/${job.company.id}`"
                class="font-medium hover:underline truncate"
              >
                {{ job.company.name }}
              </RouterLink>
              <BadgeCheck
                v-if="job.company.verificationStatus === 'VERIFIED'"
                class="w-4 h-4 text-brand-sky shrink-0"
                title="Entreprise vérifiée"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          class="p-2 rounded-xl border transition cursor-pointer shrink-0"
          :class="
            favoriteStore.isFavorite(job.id)
              ? 'border-red-200 bg-red-50 text-red-500'
              : 'border-slate-200 text-slate-400 hover:text-red-500 hover:bg-slate-50'
          "
          :aria-label="
            favoriteStore.isFavorite(job.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'
          "
          @click="onToggleFavorite"
        >
          <Heart class="w-4 h-4" :fill="favoriteStore.isFavorite(job.id) ? 'currentColor' : 'none'" />
        </button>
      </div>

      <!-- Métadonnées clés -->
      <div class="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
        <span class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
          <MapPin class="w-3.5 h-3.5 text-brand-sky" />
          {{ job.city }}, {{ job.country }}
        </span>
        <span class="inline-flex items-center gap-1 rounded-lg bg-sky-50 text-brand-sky px-2.5 py-1 font-semibold">
          <Briefcase class="w-3.5 h-3.5" />
          {{ CONTRACT_LABELS[job.contractType] }}
        </span>
        <span class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
          {{ EXPERIENCE_LABELS[job.experienceLevel] }}
        </span>
      </div>

      <!-- Salaire en FCFA -->
      <p class="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy">
        <Banknote class="w-4 h-4 text-status-accepted" />
        <span>{{ formatSalary(job.salaryMin, job.salaryMax, job.currency) }}</span>
      </p>

      <!-- Extrait description -->
      <p class="mt-2.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
        {{ job.description }}
      </p>

      <!-- Tags compétences -->
      <div v-if="job.skills?.length" class="mt-3 flex flex-wrap gap-1.5">
        <span
          v-for="skill in job.skills.slice(0, 4)"
          :key="skill.id"
          class="text-xs px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200 text-slate-600"
        >
          {{ skill.name }}
        </span>
      </div>
    </div>

    <!-- Pied de carte -->
    <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
      <span class="inline-flex items-center gap-1">
        <Calendar class="w-3.5 h-3.5" />
        Publiée le {{ formatDateFr(job.createdAt) }}
      </span>
      <RouterLink
        :to="`/offres/${job.id}`"
        class="font-semibold text-brand-sky hover:underline text-sm"
      >
        Voir l'offre →
      </RouterLink>
    </div>
  </article>
</template>
