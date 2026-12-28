<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { Search, MapPin, Briefcase, BadgeCheck } from 'lucide-vue-next';
import { useJobStore } from '@/stores/jobStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { getInitials } from '@/utils/formatters';
import type { Sector } from '@/types/user';

const jobStore = useJobStore();
const sectors = ref<Sector[]>([]);
const q = ref('');
const city = ref('');
const sectorId = ref('');

async function handleSearch(): Promise<void> {
  await jobStore.loadCompanies({
    q: q.value.trim() || undefined,
    city: city.value.trim() || undefined,
    sectorId: sectorId.value || undefined,
  });
}

onMounted(async () => {
  const [refs] = await Promise.all([fetchReferentialsRequest(), jobStore.loadCompanies()]);
  sectors.value = refs.sectors;
});
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
    <div class="mb-6">
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Annuaire entreprises
      </span>
      <h1 class="text-3xl font-bold text-brand-navy mt-1">Entreprises qui recrutent</h1>
      <p class="text-sm text-slate-500 mt-1">
        Découvrez les employeurs présents sur FindJob et consultez leurs offres actives.
      </p>
    </div>

    <!-- Barre de recherche entreprises -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm mb-8 grid grid-cols-1 md:grid-cols-4 gap-3"
      @submit.prevent="handleSearch"
    >
      <div class="relative">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
        <input
          v-model="q"
          type="text"
          placeholder="Nom de l'entreprise..."
          class="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <input
        v-model="city"
        type="text"
        placeholder="Ville (ex: Dakar)"
        class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
      />

      <select
        v-model="sectorId"
        class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
      >
        <option value="">Tous les secteurs</option>
        <option v-for="sector in sectors" :key="sector.id" :value="sector.id">
          {{ sector.name }}
        </option>
      </select>

      <button
        type="submit"
        class="rounded-xl bg-brand-navy py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition cursor-pointer"
      >
        Rechercher
      </button>
    </form>

    <div v-if="jobStore.loading" class="text-center py-12 text-sm text-slate-500">
      Chargement des entreprises...
    </div>

    <div
      v-else-if="jobStore.companies.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
    >
      <RouterLink
        v-for="company in jobStore.companies"
        :key="company.id"
        :to="`/entreprises/${company.id}`"
        class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-sky-200 transition flex flex-col justify-between gap-4"
      >
        <div>
          <div class="flex items-start gap-3.5">
            <div
              class="w-13 h-13 rounded-xl bg-brand-navy text-white font-bold flex items-center justify-center shrink-0 overflow-hidden"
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
                <h2 class="text-lg font-bold text-brand-navy truncate">{{ company.name }}</h2>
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

        <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span class="inline-flex items-center gap-1">
            <MapPin class="w-3.5 h-3.5 text-brand-sky" />
            {{ company.city }}, {{ company.country }}
          </span>
          <span class="inline-flex items-center gap-1 font-semibold text-brand-navy">
            <Briefcase class="w-3.5 h-3.5 text-brand-sky" />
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
</template>
