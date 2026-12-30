<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import { MapPin, Clock, Heart, BadgeCheck, ArrowRight } from 'lucide-vue-next';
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
    class="group bg-white rounded-2xl border border-slate-200/90 p-6 hover:border-brand-sky/50 hover:shadow-lg hover:shadow-slate-900/5 transition-all flex flex-col justify-between gap-4"
  >
    <div>
      <!-- Ligne supérieure : Entreprise + Badge Contrat & Favori -->
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3.5 min-w-0">
          <RouterLink
            :to="`/entreprises/${job.company.id}`"
            class="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-brand-navy font-display font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img
              v-if="job.company.logoUrl"
              :src="job.company.logoUrl"
              :alt="job.company.name"
              class="w-full h-full object-cover"
            />
            <span v-else>{{ getInitials(job.company.name) }}</span>
          </RouterLink>

          <div class="min-w-0">
            <div class="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <RouterLink
                :to="`/entreprises/${job.company.id}`"
                class="hover:text-brand-sky truncate"
              >
                {{ job.company.name }}
              </RouterLink>
              <BadgeCheck
                v-if="job.company.verificationStatus === 'VERIFIED'"
                class="w-3.5 h-3.5 text-brand-sky shrink-0"
                title="Entreprise vérifiée"
              />
            </div>
            <RouterLink
              :to="`/offres/${job.id}`"
              class="font-display text-lg font-bold text-brand-navy group-hover:text-brand-sky transition line-clamp-1 mt-0.5 block"
            >
              {{ job.title }}
            </RouterLink>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <span
            class="rounded-full bg-sky-50 text-brand-sky border border-sky-200/70 px-3 py-1 text-xs font-bold"
          >
            {{ CONTRACT_LABELS[job.contractType] }}
          </span>
          <button
            v-if="!authStore.isAuthenticated || authStore.isCandidate"
            type="button"
            class="w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer"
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
      </div>

      <!-- Localisation, Expérience & Salaire FCFA -->
      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
        <span class="inline-flex items-center gap-1.5">
          <MapPin class="w-3.5 h-3.5 text-brand-sky" />
          {{ job.city }}, {{ job.country }}
        </span>
        <span class="inline-flex items-center gap-1.5">
          <Clock class="w-3.5 h-3.5 text-slate-400" />
          {{ EXPERIENCE_LABELS[job.experienceLevel] }}
        </span>
        <span
          class="inline-flex items-center rounded-full bg-emerald-50 text-status-accepted px-3 py-0.5 font-semibold"
        >
          {{ formatSalary(job.salaryMin, job.salaryMax, job.currency) }}
        </span>
      </div>

      <!-- Extrait -->
      <p class="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed">
        {{ job.description }}
      </p>

      <!-- Compétences en pilules légères -->
      <div v-if="job.skills?.length" class="mt-3.5 flex flex-wrap gap-1.5">
        <span
          v-for="skill in job.skills.slice(0, 4)"
          :key="skill.id"
          class="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium"
        >
          {{ skill.name }}
        </span>
      </div>
    </div>

    <!-- Pied de carte -->
    <div class="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
      <span>Publiée le {{ formatDateFr(job.createdAt) }}</span>
      <RouterLink
        :to="`/offres/${job.id}`"
        class="inline-flex items-center gap-1 rounded-full bg-slate-100 group-hover:bg-brand-navy group-hover:text-white px-3.5 py-1.5 text-xs font-semibold text-brand-navy transition"
      >
        <span>Voir l'offre</span>
        <ArrowRight class="w-3.5 h-3.5" />
      </RouterLink>
    </div>
  </article>
</template>
