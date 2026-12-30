<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { Search, MapPin, Briefcase, BadgeCheck, Loader2 } from 'lucide-vue-next';
import { useJobStore } from '@/stores/jobStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { getInitials } from '@/utils/formatters';
import type { Sector } from '@/types/user';

const jobStore = useJobStore();
const sectors = ref<Sector[]>([]);
const q = ref('');
const city = ref('');
const sectorId = ref('');
const initialLoading = ref(true);

async function handleSearch(): Promise<void> {
  await jobStore.loadCompanies({
    q: q.value.trim() || undefined,
    city: city.value.trim() || undefined,
    sectorId: sectorId.value || undefined,
  });
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    const [refs] = await Promise.all([fetchReferentialsRequest(), jobStore.loadCompanies()]);
    sectors.value = refs.sectors;
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div>
    <section
      class="relative bg-brand-navy text-white bg-cover bg-center py-12"
      style="background-image: url('/images/hero-recruitment.jpg')"
    >
      <div class="absolute inset-0 bg-brand-navy/80" />
      <div class="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <h1 class="font-display text-2xl sm:text-4xl font-bold mb-2">Entreprises qui recrutent</h1>
        <p class="text-sm text-slate-200 mb-6">
          Découvrez les sociétés présentes sur FindJob et consultez leurs offres actives.
        </p>

        <form
          class="bg-white rounded-3xl sm:rounded-full p-2 shadow-xl grid grid-cols-1 sm:grid-cols-4 gap-2"
          @submit.prevent="handleSearch"
        >
          <div class="flex items-center gap-2 pl-4 pr-2 py-2">
            <Search class="w-4 h-4 text-brand-sky shrink-0" />
            <input
              v-model="q"
              type="text"
              placeholder="Nom de l'entreprise..."
              class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div class="flex items-center gap-2 px-3 py-2 border-t sm:border-t-0 sm:border-l border-slate-200">
            <MapPin class="w-4 h-4 text-brand-sky shrink-0" />
            <input
              v-model="city"
              type="text"
              placeholder="Ville (Dakar...)"
              class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div class="px-3 py-2 border-t sm:border-t-0 sm:border-l border-slate-200 flex items-center">
            <select
              v-model="sectorId"
              class="w-full text-sm text-slate-700 bg-white focus:outline-none"
            >
              <option value="">Tous les secteurs</option>
              <option v-for="sector in sectors" :key="sector.id" :value="sector.id">
                {{ sector.name }}
              </option>
            </select>
          </div>

          <button
            type="submit"
            class="rounded-2xl sm:rounded-full bg-brand-sky py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition cursor-pointer"
          >
            Rechercher
          </button>
        </form>
      </div>
    </section>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div
        v-if="initialLoading || jobStore.loading"
        class="bg-white rounded-2xl border border-slate-200/80 py-12 flex flex-col items-center justify-center gap-3 text-sm font-semibold text-brand-sky"
      >
        <Loader2 class="w-6 h-6 animate-spin" />
        <span>Chargement des entreprises en cours...</span>
      </div>

      <div
        v-else-if="jobStore.companies.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        <RouterLink
          v-for="company in jobStore.companies"
          :key="company.id"
          :to="`/entreprises/${company.id}`"
          class="bg-white rounded-2xl border border-slate-200/90 p-6 hover:border-brand-sky/50 hover:shadow-lg hover:shadow-slate-900/5 transition flex flex-col justify-between gap-4"
        >
          <div>
            <div class="flex items-start gap-3.5">
              <div
                class="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-brand-navy font-display font-bold flex items-center justify-center shrink-0 overflow-hidden"
              >
                <img
                  v-if="company.logoUrl"
                  :src="company.logoUrl"
                  :alt="company.name"
                  class="w-full h-full object-cover"
                />
                <span v-else>{{ getInitials(company.name) }}</span>
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <h2 class="font-display text-lg font-bold text-brand-navy truncate">
                    {{ company.name }}
                  </h2>
                  <BadgeCheck
                    v-if="company.verificationStatus === 'VERIFIED'"
                    class="w-4 h-4 text-brand-sky shrink-0"
                  />
                </div>
                <p v-if="company.sector" class="text-xs font-medium text-brand-sky">
                  {{ company.sector.name }}
                </p>
              </div>
            </div>

            <p
              v-if="company.description"
              class="mt-3 text-sm text-slate-600 line-clamp-2 leading-relaxed"
            >
              {{ company.description }}
            </p>
          </div>

          <div
            class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500"
          >
            <span class="inline-flex items-center gap-1">
              <MapPin class="w-3.5 h-3.5 text-brand-sky" />
              {{ company.city }}, {{ company.country }}
            </span>
            <span
              class="inline-flex items-center gap-1 rounded-full bg-sky-50 text-brand-sky px-3 py-1 font-semibold"
            >
              <Briefcase class="w-3.5 h-3.5" />
              {{ company._count?.jobs ?? 0 }} offre(s)
            </span>
          </div>
        </RouterLink>
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500"
      >
        Aucune entreprise trouvée pour ces critères.
      </div>
    </div>
  </div>
</template>
