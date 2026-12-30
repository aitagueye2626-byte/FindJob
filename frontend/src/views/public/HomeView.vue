<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  Search,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Building2,
} from 'lucide-vue-next';
import JobCard from '@/components/jobs/JobCard.vue';
import { useJobStore } from '@/stores/jobStore';
import { useAuthStore } from '@/stores/authStore';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { getInitials } from '@/utils/formatters';

const jobStore = useJobStore();
const authStore = useAuthStore();
const favoriteStore = useFavoriteStore();
const router = useRouter();

const searchKeyword = ref('');
const searchCity = ref('');

const quickTags = ['Vue.js', 'TypeScript', 'Node.js', 'Flutter', 'Dakar', 'Thiès'];

const testimonials = [
  {
    name: 'Aminata Sow',
    role: 'Développeuse Frontend · Dakar',
    quote:
      "Pouvoir filtrer directement les postes avec une fourchette en FCFA claire et suivre l'examen de mon dossier par l'entreprise m'a fait gagner un temps précieux.",
  },
  {
    name: 'Cheikh Tidiane Ndiaye',
    role: 'Directeur RH · Secteur Fintech',
    quote:
      'Nous recevons les CV PDF directement dans notre espace entreprise et validons chaque étape du recrutement en toute autonomie.',
  },
  {
    name: 'Mariama Ba',
    role: 'Analyste Data Junior · Thiès',
    quote:
      'Un seul profil structuré avec mes expériences, mes compétences et mon CV PDF pour candidater auprès d’employeurs vérifiés.',
  },
];

function handleHeroSearch(): void {
  const query: Record<string, string> = {};
  if (searchKeyword.value.trim()) query.q = searchKeyword.value.trim();
  if (searchCity.value.trim()) query.city = searchCity.value.trim();
  router.push({ path: '/offres', query });
}

function quickFilter(term: string): void {
  if (term === 'Dakar' || term === 'Thiès') {
    router.push({ path: '/offres', query: { city: term } });
  } else {
    router.push({ path: '/offres', query: { q: term } });
  }
}

onMounted(async () => {
  await Promise.all([
    jobStore.loadPublicOverview(),
    jobStore.loadJobs({ sort: 'recent' }),
    jobStore.loadCompanies(),
    authStore.isCandidate ? favoriteStore.loadFavorites() : Promise.resolve(),
  ]);
});
</script>

<template>
  <div>
    <!-- 1. HERO SPLIT EDITORIAL (Grille architecturale claire + Collage encadré Bleu Nuit) -->
    <section class="fj-grid-bg border-b-2 border-brand-navy/10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-18">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Colonne gauche : Typographie Space Grotesk + Barre de recherche à relief franc -->
          <div class="lg:col-span-7">
            <div
              class="inline-flex items-center gap-2 rounded-md border border-brand-navy/20 bg-white px-3 py-1 text-xs font-mono font-semibold text-brand-navy mb-5 shadow-[2px_2px_0px_#0284c7]"
            >
              <span class="w-2 h-2 rounded-full bg-brand-sky" />
              <span>RECRUTEMENT DIRECT · SÉNÉGAL &amp; INTERNATIONAL</span>
            </div>

            <h1
              class="font-display text-3xl sm:text-5xl font-bold text-brand-navy leading-[1.12] mb-5"
            >
              Trouvez le poste qui correspond à vos compétences, avec salaire affiché en
              <span class="underline decoration-brand-sky decoration-4 underline-offset-4">FCFA</span>.
            </h1>

            <p class="text-base sm:text-lg text-slate-600 leading-relaxed mb-7 max-w-2xl">
              Explorez les offres publiées par des sociétés vérifiées, transmettez votre CV PDF en
              un clic et suivez les décisions prises directement par les recruteurs.
            </p>

            <!-- Barre de recherche "Command Bar" à relief architectural -->
            <form
              class="bg-white rounded-lg border-2 border-brand-navy p-2 shadow-[6px_6px_0px_#0b192c] flex flex-col sm:flex-row gap-2"
              @submit.prevent="handleHeroSearch"
            >
              <div class="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search class="w-5 h-5 text-brand-sky shrink-0" />
                <input
                  v-model="searchKeyword"
                  type="text"
                  placeholder="Métier, technologie ou entreprise..."
                  class="w-full text-sm font-medium text-brand-navy placeholder-slate-400 focus:outline-none"
                />
              </div>

              <div
                class="sm:w-46 flex items-center gap-2 px-3 py-2 border-t sm:border-t-0 sm:border-l border-slate-200"
              >
                <MapPin class="w-4.5 h-4.5 text-brand-sky shrink-0" />
                <input
                  v-model="searchCity"
                  type="text"
                  placeholder="Ville (Dakar...)"
                  class="w-full text-sm font-medium text-brand-navy placeholder-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                class="rounded-md bg-brand-navy px-6 py-3 text-sm font-bold text-white hover:bg-brand-sky transition cursor-pointer shrink-0"
              >
                Trouver un poste
              </button>
            </form>

            <!-- Recherches rapides cliquables -->
            <div class="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span class="font-mono text-slate-500 uppercase text-[11px] mr-1">Populaires :</span>
              <button
                v-for="tag in quickTags"
                :key="tag"
                type="button"
                class="font-mono px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 hover:border-brand-navy hover:text-brand-navy transition cursor-pointer"
                @click="quickFilter(tag)"
              >
                {{ tag }}
              </button>
            </div>

            <!-- Indicateurs en ligne épurés -->
            <div
              class="mt-8 pt-6 border-t border-slate-300/80 grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              <div>
                <p class="font-mono text-2xl font-bold text-brand-navy">
                  {{ jobStore.stats.publishedJobs }}
                </p>
                <p class="text-xs text-slate-500 font-medium">Postes ouverts</p>
              </div>
              <div>
                <p class="font-mono text-2xl font-bold text-brand-navy">
                  {{ jobStore.stats.activeCompanies }}
                </p>
                <p class="text-xs text-slate-500 font-medium">Sociétés actives</p>
              </div>
              <div>
                <p class="font-mono text-2xl font-bold text-brand-navy">
                  {{ jobStore.stats.candidatesCount }}
                </p>
                <p class="text-xs text-slate-500 font-medium">Profils candidats</p>
              </div>
              <div>
                <p class="font-mono text-2xl font-bold text-brand-sky">
                  {{ jobStore.stats.applicationsCount }}
                </p>
                <p class="text-xs text-slate-500 font-medium">Mises en relation</p>
              </div>
            </div>
          </div>

          <!-- Colonne droite : Cadre photo éditorial Bleu Nuit décalé -->
          <div class="lg:col-span-5">
            <div class="relative">
              <div
                class="rounded-lg bg-brand-navy p-3 border-2 border-brand-navy shadow-[10px_10px_0px_#0284c7]"
              >
                <div class="relative rounded overflow-hidden">
                  <img
                    src="/images/hero-recruitment.jpg"
                    alt="Entretien de recrutement entre une candidate et un recruteur à Dakar"
                    class="w-full h-72 sm:h-84 object-cover object-center"
                  />
                  <div
                    class="absolute top-3 left-3 rounded bg-brand-navy/90 backdrop-blur px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-300 border border-white/15"
                  >
                    DAKAR · ENTRETIEN DIRECT
                  </div>
                </div>

                <!-- Légende magazine intégrée dans le bloc Bleu Nuit -->
                <div class="pt-3 px-1 text-white flex items-center justify-between gap-3">
                  <div>
                    <p class="font-display text-sm font-bold">
                      Candidature directe auprès de l'employeur
                    </p>
                    <p class="text-xs text-slate-300 mt-0.5">
                      CV PDF confidentiel · Réponse validée par la société
                    </p>
                  </div>
                  <span
                    class="w-9 h-9 rounded-md bg-brand-sky text-white flex items-center justify-center shrink-0"
                  >
                    <BadgeCheck class="w-5 h-5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. RUBAN HORIZONTAL DES CATÉGORIES DE MÉTIERS -->
    <section class="bg-white border-b border-slate-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-5">
        <div class="flex items-center justify-between gap-4 mb-3">
          <h2 class="font-mono text-xs font-bold uppercase tracking-wider text-slate-500">
            Parcourir par domaine métier
          </h2>
          <RouterLink
            to="/offres"
            class="text-xs font-bold text-brand-sky hover:underline inline-flex items-center gap-1"
          >
            <span>Tout le catalogue</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </RouterLink>
        </div>

        <div class="flex flex-wrap gap-2">
          <RouterLink
            v-for="cat in jobStore.categories"
            :key="cat.id"
            :to="{ path: '/offres', query: { categoryId: cat.id } }"
            class="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-brand-navy hover:border-brand-navy hover:bg-brand-navy hover:text-white transition group"
          >
            <span>{{ cat.name }}</span>
            <span
              class="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white text-brand-sky group-hover:bg-brand-sky group-hover:text-white transition"
            >
              {{ cat.jobsCount }}
            </span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 3. FIL D'OFFRES À LA UNE (2 colonnes asymétriques 8/4 type Portail Emploi) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Liste principale de billets d'offres horizontaux -->
        <div class="lg:col-span-8 space-y-4">
          <div class="flex items-end justify-between gap-4 pb-2 border-b-2 border-brand-navy">
            <div>
              <p class="font-mono text-xs uppercase tracking-wider text-brand-sky font-bold">
                Flux en direct
              </p>
              <h2 class="font-display text-2xl font-bold text-brand-navy">
                Dernières offres publiées
              </h2>
            </div>
            <RouterLink
              to="/offres"
              class="inline-flex items-center gap-1 text-sm font-bold text-brand-navy hover:text-brand-sky"
            >
              <span>Voir les {{ jobStore.stats.publishedJobs }} offres</span>
              <ArrowUpRight class="w-4 h-4" />
            </RouterLink>
          </div>

          <div v-if="jobStore.jobs.length > 0" class="space-y-3.5">
            <JobCard v-for="job in jobStore.jobs.slice(0, 6)" :key="job.id" :job="job" />
          </div>

          <div
            v-else
            class="bg-white rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500"
          >
            Aucune offre publiée pour le moment.
          </div>
        </div>

        <!-- Encadré éditorial latéral : Espace Employeur & Avantages Candidat -->
        <aside class="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div
            class="rounded-lg bg-brand-navy text-white p-6 border-2 border-brand-navy shadow-[6px_6px_0px_#0284c7]"
          >
            <span
              class="font-mono text-[11px] uppercase tracking-wider text-sky-300 font-semibold"
            >
              Espace Entreprise
            </span>
            <h3 class="font-display text-xl font-bold mt-1 mb-2">
              Vous recrutez des profils qualifiés au Sénégal ?
            </h3>
            <p class="text-xs text-slate-300 leading-relaxed mb-4">
              Créez votre fiche société, publiez vos postes en FCFA et validez directement les
              candidatures reçues depuis votre tableau de bord employeur.
            </p>
            <ul class="space-y-2 text-xs text-slate-200 mb-5">
              <li class="flex items-center gap-2">
                <CheckCircle2 class="w-4 h-4 text-brand-sky-light shrink-0" />
                <span>Lecture directe des CV PDF</span>
              </li>
              <li class="flex items-center gap-2">
                <CheckCircle2 class="w-4 h-4 text-brand-sky-light shrink-0" />
                <span>Décision autonome (entretien, validation, refus)</span>
              </li>
              <li class="flex items-center gap-2">
                <CheckCircle2 class="w-4 h-4 text-brand-sky-light shrink-0" />
                <span>Notes internes confidentielles par candidat</span>
              </li>
            </ul>
            <RouterLink
              to="/inscription/recruteur"
              class="block w-full text-center rounded-md bg-brand-sky py-2.5 text-xs font-bold text-white hover:bg-sky-500 transition"
            >
              Ouvrir un compte Entreprise →
            </RouterLink>
          </div>

          <!-- Aperçu rapide des sociétés partenaires dans la colonne latérale -->
          <div class="bg-white rounded-lg border border-slate-300 p-5">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-display text-base font-bold text-brand-navy flex items-center gap-2">
                <Building2 class="w-4 h-4 text-brand-sky" />
                <span>Sociétés qui recrutent</span>
              </h3>
              <RouterLink to="/entreprises" class="text-xs font-bold text-brand-sky hover:underline">
                Annuaire →
              </RouterLink>
            </div>

            <div class="divide-y divide-slate-100">
              <RouterLink
                v-for="company in jobStore.companies.slice(0, 5)"
                :key="company.id"
                :to="`/entreprises/${company.id}`"
                class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <div
                    class="w-9 h-9 rounded bg-slate-100 border border-slate-200 text-brand-navy font-display font-bold text-xs flex items-center justify-center shrink-0"
                  >
                    {{ getInitials(company.name) }}
                  </div>
                  <div class="min-w-0">
                    <p
                      class="text-sm font-bold text-brand-navy group-hover:text-brand-sky truncate inline-flex items-center gap-1"
                    >
                      <span>{{ company.name }}</span>
                      <BadgeCheck
                        v-if="company.verificationStatus === 'VERIFIED'"
                        class="w-3.5 h-3.5 text-brand-sky shrink-0"
                      />
                    </p>
                    <p class="text-xs text-slate-500 truncate">{{ company.city }}</p>
                  </div>
                </div>
                <span class="font-mono text-xs font-bold text-brand-navy shrink-0">
                  {{ company._count?.jobs ?? 0 }} poste(s)
                </span>
              </RouterLink>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <!-- 4. TÉMOIGNAGES ÉDITORIAUX À FILET VERTICAL -->
    <section class="bg-white border-t border-slate-200 py-14">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="mb-8">
          <p class="font-mono text-xs font-bold uppercase tracking-wider text-brand-sky">
            Retours terrain
          </p>
          <h2 class="font-display text-2xl font-bold text-brand-navy mt-1">
            Candidats et recruteurs témoignent
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article
            v-for="item in testimonials"
            :key="item.name"
            class="border-l-4 border-brand-sky bg-[#f3f5f8] rounded-r-lg p-6 flex flex-col justify-between gap-4"
          >
            <p class="text-sm text-slate-700 leading-relaxed">« {{ item.quote }} »</p>
            <div>
              <p class="font-display text-sm font-bold text-brand-navy">{{ item.name }}</p>
              <p class="font-mono text-xs text-slate-500">{{ item.role }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>
