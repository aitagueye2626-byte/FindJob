<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { Search, MapPin, Briefcase, BadgeCheck, ArrowUpRight } from 'lucide-vue-next';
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
  <div>
    <!-- Bandeau supérieur tramé -->
    <section class="fj-grid-bg border-b-2 border-brand-navy/10 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="mb-5">
          <p class="font-mono text-xs font-bold uppercase tracking-wider text-brand-sky">
            Annuaire des employeurs
          </p>
          <h1 class="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-0.5">
            Sociétés présentes sur FindJob
          </h1>
        </div>

        <form
          class="bg-white rounded-lg border-2 border-brand-navy p-2 shadow-[5px_5px_0px_#0b192c] grid grid-cols-1 md:grid-cols-4 gap-2"
          @submit.prevent="handleSearch"
        >
          <div class="flex items-center gap-2.5 px-3 py-2">
            <Search class="w-4 h-4 text-brand-sky shrink-0" />
            <input
              v-model="q"
              type="text"
              placeholder="Nom de la société..."
              class="w-full text-sm font-medium text-brand-navy placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div class="flex items-center gap-2 px-3 py-2 border-t md:border-t-0 md:border-l border-slate-200">
            <MapPin class="w-4 h-4 text-brand-sky shrink-0" />
            <input
              v-model="city"
              type="text"
              placeholder="Ville (Dakar, Thiès...)"
              class="w-full text-sm font-medium text-brand-navy placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div class="px-2 py-1 border-t md:border-t-0 md:border-l border-slate-200 flex items-center">
            <select
              v-model="sectorId"
              class="w-full px-2 py-1.5 text-sm font-medium text-brand-navy bg-white focus:outline-none"
            >
              <option value="">Tous les secteurs</option>
              <option v-for="sector in sectors" :key="sector.id" :value="sector.id">
                {{ sector.name }}
              </option>
            </select>
          </div>

          <button
            type="submit"
            class="rounded-md bg-brand-navy py-2.5 text-sm font-bold text-white hover:bg-brand-sky transition cursor-pointer"
          >
            Filtrer
          </button>
        </form>
      </div>
    </section>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div v-if="jobStore.loading" class="text-center py-12 text-sm text-slate-500">
        Chargement des entreprises...
      </div>

      <div
        v-else-if="jobStore.companies.length > 0"
        class="grid grid-cols-1 md:grid-cols-2 gap-5"
      >
        <RouterLink
          v-for="company in jobStore.companies"
          :key="company.id"
          :to="`/entreprises/${company.id}`"
          class="group bg-white rounded-lg border border-slate-300 border-t-4 border-t-brand-navy p-6 hover:border-brand-navy hover:shadow-[4px_4px_0px_#0b192c] transition flex flex-col justify-between gap-4"
        >
          <div>
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3.5 min-w-0">
                <div
                  class="w-12 h-12 rounded-md bg-brand-navy text-white font-display font-bold flex items-center justify-center shrink-0 overflow-hidden"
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
                    <h2
                      class="font-display text-lg font-bold text-brand-navy group-hover:text-brand-sky truncate"
                    >
                      {{ company.name }}
                    </h2>
                    <BadgeCheck
                      v-if="company.verificationStatus === 'VERIFIED'"
                      class="w-4 h-4 text-brand-sky shrink-0"
                    />
                  </div>
                  <p v-if="company.sector" class="font-mono text-xs text-brand-sky">
                    {{ company.sector.name }}
                  </p>
                </div>
              </div>

              <ArrowUpRight
                class="w-4.5 h-4.5 text-slate-400 group-hover:text-brand-navy shrink-0"
              />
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
            <span class="inline-flex items-center gap-1 font-medium">
              <MapPin class="w-3.5 h-3.5 text-brand-sky" />
              {{ company.city }}, {{ company.country }}
            </span>
            <span
              class="font-mono inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 font-bold text-brand-navy"
            >
              <Briefcase class="w-3.5 h-3.5 text-brand-sky" />
              {{ company._count?.jobs ?? 0 }} offre(s)
            </span>
          </div>
        </RouterLink>
      </div>

      <div
        v-else
        class="bg-white rounded-lg border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500"
      >
        Aucune entreprise trouvée pour ces critères.
      </div>
    </div>
  </div>
</template>
