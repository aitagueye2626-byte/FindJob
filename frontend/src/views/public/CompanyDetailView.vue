<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { ArrowLeft, MapPin, Globe, Mail, Phone, BadgeCheck, Loader2 } from 'lucide-vue-next';
import JobCard from '@/components/jobs/JobCard.vue';
import { useJobStore } from '@/stores/jobStore';
import { extractApiError } from '@/services/api';
import { getInitials } from '@/utils/formatters';

const route = useRoute();
const jobStore = useJobStore();
const errorMessage = ref('');
const initialLoading = ref(true);

onMounted(async () => {
  initialLoading.value = true;
  try {
    await jobStore.loadCompanyDetail(String(route.params.id));
  } catch (error) {
    errorMessage.value = extractApiError(error, 'Entreprise introuvable.');
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10">
    <RouterLink
      to="/entreprises"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-navy mb-6"
    >
      <ArrowLeft class="w-4 h-4" />
      <span>Retour aux entreprises</span>
    </RouterLink>

    <div
      v-if="initialLoading || jobStore.loading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement du profil entreprise en cours...</span>
    </div>

    <div
      v-else-if="errorMessage"
      class="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-status-rejected"
    >
      {{ errorMessage }}
    </div>

    <div v-else-if="jobStore.currentCompany" class="space-y-8">
      <!-- Carte d'identité de l'entreprise -->
      <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center gap-5">
          <div
            class="w-20 h-20 rounded-2xl bg-brand-navy text-white font-bold text-2xl flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img
              v-if="jobStore.currentCompany.logoUrl"
              :src="jobStore.currentCompany.logoUrl"
              :alt="jobStore.currentCompany.name"
              class="w-full h-full object-cover"
            />
            <span v-else>{{ getInitials(jobStore.currentCompany.name) }}</span>
          </div>

          <div class="flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy">
                {{ jobStore.currentCompany.name }}
              </h1>
              <span
                v-if="jobStore.currentCompany.verificationStatus === 'VERIFIED'"
                class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-brand-sky"
              >
                <BadgeCheck class="w-3.5 h-3.5" />
                Entreprise vérifiée
              </span>
            </div>

            <p v-if="jobStore.currentCompany.sector" class="text-sm font-medium text-brand-sky mt-1">
              {{ jobStore.currentCompany.sector.name }}
            </p>

            <div class="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
              <span class="inline-flex items-center gap-1.5">
                <MapPin class="w-4 h-4 text-brand-sky" />
                {{ jobStore.currentCompany.city }}, {{ jobStore.currentCompany.country }}
              </span>
              <a
                v-if="jobStore.currentCompany.website"
                :href="jobStore.currentCompany.website"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 text-brand-sky hover:underline"
              >
                <Globe class="w-4 h-4" />
                Site Web
              </a>
              <span
                v-if="jobStore.currentCompany.contactEmail"
                class="inline-flex items-center gap-1.5"
              >
                <Mail class="w-4 h-4 text-slate-400" />
                {{ jobStore.currentCompany.contactEmail }}
              </span>
              <span v-if="jobStore.currentCompany.phone" class="inline-flex items-center gap-1.5">
                <Phone class="w-4 h-4 text-slate-400" />
                {{ jobStore.currentCompany.phone }}
              </span>
            </div>
          </div>
        </div>

        <div
          v-if="jobStore.currentCompany.description"
          class="mt-6 pt-5 border-t border-slate-100 text-sm text-slate-700 whitespace-pre-line leading-relaxed"
        >
          {{ jobStore.currentCompany.description }}
        </div>
      </div>

      <!-- Offres publiées par l'entreprise -->
      <section>
        <h2 class="text-xl font-bold text-brand-navy mb-4">
          Offres publiées par {{ jobStore.currentCompany.name }} ({{
            jobStore.currentCompany.jobs?.length ?? 0
          }})
        </h2>

        <div
          v-if="jobStore.currentCompany.jobs?.length"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <JobCard v-for="job in jobStore.currentCompany.jobs" :key="job.id" :job="job" />
        </div>

        <div
          v-else
          class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500"
        >
          Cette entreprise n'a aucune offre active en ce moment.
        </div>
      </section>
    </div>
  </div>
</template>
