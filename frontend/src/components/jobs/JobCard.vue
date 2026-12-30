<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { MapPin, Calendar, Heart, BadgeCheck, ArrowUpRight } from 'lucide-vue-next';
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

const stripeClass = computed(() => {
  switch (props.job.contractType) {
    case 'CDI':
      return 'border-l-brand-navy';
    case 'STAGE':
    case 'ALTERNANCE':
      return 'border-l-brand-sky';
    case 'FREELANCE':
      return 'border-l-amber-500';
    default:
      return 'border-l-emerald-600';
  }
});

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
  <!-- Billet d'offre horizontal style Job Board professionnel -->
  <article
    class="group bg-white rounded-lg border border-slate-300/90 border-l-4 p-5 hover:border-brand-navy hover:shadow-[4px_4px_0px_#0b192c] transition-all"
    :class="stripeClass"
  >
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <!-- Bloc gauche : Logo carré + Poste + Entreprise + Compétences -->
      <div class="flex items-start gap-4 min-w-0 flex-1">
        <RouterLink
          :to="`/entreprises/${job.company.id}`"
          class="w-13 h-13 rounded-md bg-brand-navy text-white font-display font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden border border-slate-200"
        >
          <img
            v-if="job.company.logoUrl"
            :src="job.company.logoUrl"
            :alt="job.company.name"
            class="w-full h-full object-cover"
          />
          <span v-else>{{ getInitials(job.company.name) }}</span>
        </RouterLink>

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-1">
            <RouterLink
              :to="`/entreprises/${job.company.id}`"
              class="font-bold text-slate-700 hover:text-brand-sky inline-flex items-center gap-1"
            >
              <span>{{ job.company.name }}</span>
              <BadgeCheck
                v-if="job.company.verificationStatus === 'VERIFIED'"
                class="w-3.5 h-3.5 text-brand-sky shrink-0"
                title="Entreprise vérifiée"
              />
            </RouterLink>
            <span class="text-slate-300">·</span>
            <span class="inline-flex items-center gap-1">
              <MapPin class="w-3.5 h-3.5 text-brand-sky" />
              {{ job.city }}, {{ job.country }}
            </span>
            <span class="text-slate-300">·</span>
            <span>{{ EXPERIENCE_LABELS[job.experienceLevel] }}</span>
          </div>

          <RouterLink
            :to="`/offres/${job.id}`"
            class="font-display text-lg sm:text-xl font-bold text-brand-navy group-hover:text-brand-sky transition block leading-snug"
          >
            {{ job.title }}
          </RouterLink>

          <!-- Compétences techniques en étiquettes carrées -->
          <div class="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span
              class="font-mono text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-brand-navy text-white"
            >
              {{ CONTRACT_LABELS[job.contractType] }}
            </span>
            <span
              v-for="skill in job.skills?.slice(0, 4)"
              :key="skill.id"
              class="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700"
            >
              {{ skill.name }}
            </span>
          </div>
        </div>
      </div>

      <!-- Bloc droit : Cartouche Rémunération FCFA + Actions -->
      <div
        class="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0"
      >
        <div class="text-left sm:text-right">
          <p class="font-mono text-xs uppercase tracking-wider text-slate-400">Rémunération</p>
          <p class="font-mono text-sm sm:text-base font-bold text-brand-navy">
            {{ formatSalary(job.salaryMin, job.salaryMax, job.currency) }}
          </p>
          <p class="text-[11px] text-slate-400 inline-flex items-center gap-1 mt-0.5">
            <Calendar class="w-3 h-3" />
            {{ formatDateFr(job.createdAt) }}
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button
            v-if="!authStore.isAuthenticated || authStore.isCandidate"
            type="button"
            class="p-2 rounded-md border transition cursor-pointer"
            :class="
              favoriteStore.isFavorite(job.id)
                ? 'border-red-300 bg-red-50 text-red-600'
                : 'border-slate-300 text-slate-500 hover:border-brand-navy hover:text-brand-navy'
            "
            :aria-label="
              favoriteStore.isFavorite(job.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'
            "
            @click="onToggleFavorite"
          >
            <Heart class="w-4 h-4" :fill="favoriteStore.isFavorite(job.id) ? 'currentColor' : 'none'" />
          </button>

          <RouterLink
            :to="`/offres/${job.id}`"
            class="inline-flex items-center gap-1 rounded-md border border-brand-navy bg-slate-50 group-hover:bg-brand-navy group-hover:text-white px-3.5 py-2 text-xs font-bold text-brand-navy transition"
          >
            <span>Consulter</span>
            <ArrowUpRight class="w-3.5 h-3.5" />
          </RouterLink>
        </div>
      </div>
    </div>
  </article>
</template>
