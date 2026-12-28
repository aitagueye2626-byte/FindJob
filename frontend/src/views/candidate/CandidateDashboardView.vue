<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { Send, Clock, CheckCircle2, XCircle, FileText, ArrowRight } from 'lucide-vue-next';
import JobCard from '@/components/jobs/JobCard.vue';
import { useCandidateStore } from '@/stores/candidateStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { useAuthStore } from '@/stores/authStore';

const candidateStore = useCandidateStore();
const favoriteStore = useFavoriteStore();
const authStore = useAuthStore();

onMounted(async () => {
  await Promise.all([candidateStore.loadDashboard(), favoriteStore.loadFavorites()]);
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Espace Candidat
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
        Bonjour, {{ authStore.displayName }}
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Suivez l'état de vos candidatures et découvrez les offres adaptées à votre profil.
      </p>
    </div>

    <!-- Rappel si aucun CV PDF n'a encore été importé -->
    <div
      v-if="candidateStore.dashboard && !candidateStore.dashboard.hasCv"
      class="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div class="flex items-start gap-3">
        <FileText class="w-5 h-5 text-status-pending shrink-0 mt-0.5" />
        <div>
          <p class="text-sm font-bold text-amber-900">Importez votre CV au format PDF</p>
          <p class="text-xs text-amber-800 mt-0.5">
            Un CV PDF associé à votre profil sera automatiquement transmis aux recruteurs lorsque
            vous postulez.
          </p>
        </div>
      </div>
      <RouterLink
        to="/candidat/cv"
        class="rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light shrink-0 text-center"
      >
        Importer mon CV →
      </RouterLink>
    </div>

    <!-- 4 Cartes KPI (Section 6 du cahier des charges) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
        <div class="w-11 h-11 rounded-xl bg-sky-50 text-brand-sky flex items-center justify-center">
          <Send class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-extrabold text-brand-navy">
            {{ candidateStore.dashboard?.stats.totalSent ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures envoyées</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
        <div class="w-11 h-11 rounded-xl bg-amber-50 text-status-pending flex items-center justify-center">
          <Clock class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-extrabold text-status-pending">
            {{ candidateStore.dashboard?.stats.pending ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">En attente / examen</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
        <div class="w-11 h-11 rounded-xl bg-emerald-50 text-status-accepted flex items-center justify-center">
          <CheckCircle2 class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-extrabold text-status-accepted">
            {{ candidateStore.dashboard?.stats.accepted ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures acceptées</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
        <div class="w-11 h-11 rounded-xl bg-red-50 text-status-rejected flex items-center justify-center">
          <XCircle class="w-5 h-5" />
        </div>
        <div>
          <p class="text-2xl font-extrabold text-status-rejected">
            {{ candidateStore.dashboard?.stats.rejected ?? 0 }}
          </p>
          <p class="text-xs font-medium text-slate-500">Candidatures refusées</p>
        </div>
      </div>
    </div>

    <!-- Offres recommandées -->
    <section>
      <div class="flex items-center justify-between gap-4 mb-4">
        <h2 class="text-lg font-bold text-brand-navy">Offres recommandées pour vous</h2>
        <RouterLink
          to="/offres"
          class="inline-flex items-center gap-1 text-xs font-semibold text-brand-sky hover:underline"
        >
          <span>Explorer tout le catalogue</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </RouterLink>
      </div>

      <div
        v-if="candidateStore.dashboard?.recommendedJobs.length"
        class="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        <JobCard
          v-for="job in candidateStore.dashboard.recommendedJobs"
          :key="job.id"
          :job="job"
        />
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500"
      >
        Complétez vos compétences dans votre profil pour obtenir des recommandations personnalisées.
      </div>
    </section>
  </div>
</template>
