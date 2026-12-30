<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  Users,
  Send,
  ArrowRight,
  BadgeCheck,
  Quote,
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

const testimonials = [
  {
    name: 'Aminata Sow',
    role: 'Développeuse Frontend à Dakar',
    quote:
      "Grâce aux filtres clairs et au suivi des candidatures en temps réel sur FindJob, j'ai décroché mon CDI en moins de trois semaines.",
  },
  {
    name: 'Cheikh Tidiane Ndiaye',
    role: 'Responsable RH — Secteur Fintech',
    quote:
      "L'espace recruteur nous permet de publier nos offres avec une fourchette en FCFA transparente et de qualifier les CV PDF très rapidement.",
  },
  {
    name: 'Mariama Ba',
    role: 'Analyste Data Junior à Thiès',
    quote:
      'Pouvoir centraliser mon profil, mes compétences et mon CV PDF au même endroit rend chaque candidature simple et professionnelle.',
  },
];

function handleHeroSearch(): void {
  const query: Record<string, string> = {};
  if (searchKeyword.value.trim()) query.q = searchKeyword.value.trim();
  if (searchCity.value.trim()) query.city = searchCity.value.trim();
  router.push({ path: '/offres', query });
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
    <!-- 1. HERO & BARRE DE RECHERCHE D'EMPLOI -->
    <section class="relative overflow-hidden bg-brand-navy text-white">
      <!-- Image thématique en arrière-plan de la bannière bleue avec voile bleu nuit lisible -->
      <img
        src="/images/hero-recruitment.jpg"
        alt=""
        aria-hidden="true"
        class="absolute inset-0 w-full h-full object-cover object-center opacity-28 pointer-events-none select-none"
      />
      <div
        class="absolute inset-0 bg-gradient-to-r from-brand-navy/95 via-brand-navy/85 to-slate-900/70 pointer-events-none"
      />

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-20 md:pt-18 md:pb-24">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <!-- Colonne gauche : accroche + recherche -->
          <div class="lg:col-span-7">
            <span
              class="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30 mb-5"
            >
              Recrutement au Sénégal &amp; à l'international
            </span>
            <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
              Accélérez votre carrière ou recrutez vos prochains talents avec
              <span class="text-brand-sky-light">FindJob</span>
            </h1>
            <p class="text-base sm:text-lg text-slate-200 leading-relaxed mb-8">
              Découvrez des opportunités vérifiées avec rémunération transparente en
              <strong>FCFA</strong>, postulez en quelques clics et échangez directement avec les
              entreprises qui recrutent.
            </p>

            <!-- Barre de recherche -->
            <form
              class="bg-white rounded-2xl p-2.5 shadow-2xl flex flex-col sm:flex-row gap-2"
              @submit.prevent="handleHeroSearch"
            >
              <div class="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search class="w-5 h-5 text-brand-sky shrink-0" />
                <input
                  v-model="searchKeyword"
                  type="text"
                  placeholder="Intitulé du poste, compétence ou entreprise..."
                  class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </div>

              <div
                class="sm:w-48 flex items-center gap-2.5 px-3 py-2 border-t sm:border-t-0 sm:border-l border-slate-200"
              >
                <MapPin class="w-5 h-5 text-brand-sky shrink-0" />
                <input
                  v-model="searchCity"
                  type="text"
                  placeholder="Ville (ex: Dakar)"
                  class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                class="rounded-xl bg-brand-sky px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition cursor-pointer shrink-0"
              >
                Rechercher
              </button>
            </form>
          </div>

          <!-- Colonne droite : visuel éditorial reflétant la rencontre Candidat & Entreprise -->
          <div class="lg:col-span-5">
            <div class="relative rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-slate-900/40">
              <img
                src="/images/hero-recruitment.jpg"
                alt="Entretien de recrutement entre une candidate et un recruteur sur FindJob"
                class="w-full h-64 sm:h-76 object-cover object-center"
              />
              <div
                class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-navy/95 via-brand-navy/65 to-transparent p-4 flex items-center gap-3"
              >
                <div class="w-9 h-9 rounded-xl bg-brand-sky/90 text-white flex items-center justify-center shrink-0">
                  <BadgeCheck class="w-5 h-5" />
                </div>
                <div>
                  <p class="text-xs font-bold text-white">
                    Mise en relation directe Candidats &amp; Entreprises
                  </p>
                  <p class="text-[11px] text-sky-200">
                    Offres en FCFA · CV PDF sécurisé · Validation par l'employeur
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. STATISTIQUES DE LA PLATEFORME -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div class="w-11 h-11 rounded-xl bg-sky-50 text-brand-sky flex items-center justify-center">
            <Briefcase class="w-5 h-5" />
          </div>
          <div>
            <p class="text-2xl font-extrabold text-brand-navy">{{ jobStore.stats.publishedJobs }}</p>
            <p class="text-xs font-medium text-slate-500">Offres disponibles</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div class="w-11 h-11 rounded-xl bg-sky-50 text-brand-sky flex items-center justify-center">
            <Building2 class="w-5 h-5" />
          </div>
          <div>
            <p class="text-2xl font-extrabold text-brand-navy">{{ jobStore.stats.activeCompanies }}</p>
            <p class="text-xs font-medium text-slate-500">Entreprises inscrites</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div class="w-11 h-11 rounded-xl bg-emerald-50 text-status-accepted flex items-center justify-center">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <p class="text-2xl font-extrabold text-brand-navy">{{ jobStore.stats.candidatesCount }}</p>
            <p class="text-xs font-medium text-slate-500">Candidats inscrits</p>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div class="w-11 h-11 rounded-xl bg-amber-50 text-status-pending flex items-center justify-center">
            <Send class="w-5 h-5" />
          </div>
          <div>
            <p class="text-2xl font-extrabold text-brand-navy">{{ jobStore.stats.applicationsCount }}</p>
            <p class="text-xs font-medium text-slate-500">Candidatures envoyées</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. OFFRES RÉCENTES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
            Opportunités récentes
          </span>
          <h2 class="text-2xl font-bold text-brand-navy mt-1">Dernières offres publiées</h2>
        </div>
        <RouterLink
          to="/offres"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-sky hover:underline"
        >
          <span>Voir toutes les offres</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <div v-if="jobStore.jobs.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <JobCard v-for="job in jobStore.jobs.slice(0, 6)" :key="job.id" :job="job" />
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center"
      >
        <p class="text-base font-semibold text-brand-navy mb-1">
          Aucune offre publiée pour le moment
        </p>
        <p class="text-sm text-slate-500 mb-5">
          Les premières offres publiées par les recruteurs apparaîtront automatiquement ici.
        </p>
        <RouterLink
          to="/inscription/recruteur"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition"
        >
          <span>Publier la première offre</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>
    </section>

    <!-- 4. CATÉGORIES D'EMPLOIS -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="mb-6">
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Explorer par métier
        </span>
        <h2 class="text-2xl font-bold text-brand-navy mt-1">Catégories d'emplois</h2>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <RouterLink
          v-for="cat in jobStore.categories"
          :key="cat.id"
          :to="{ path: '/offres', query: { categoryId: cat.id } }"
          class="bg-white rounded-xl border border-slate-200 p-4 hover:border-brand-sky hover:shadow-sm transition flex flex-col justify-between gap-2"
        >
          <p class="text-sm font-semibold text-brand-navy leading-snug">{{ cat.name }}</p>
          <span class="text-xs font-medium text-brand-sky">
            {{ cat.jobsCount }} offre{{ cat.jobsCount > 1 ? 's' : '' }}
          </span>
        </RouterLink>
      </div>
    </section>

    <!-- 5. ENTREPRISES PARTENAIRES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
            Écosystème
          </span>
          <h2 class="text-2xl font-bold text-brand-navy mt-1">Entreprises partenaires</h2>
        </div>
        <RouterLink
          to="/entreprises"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-sky hover:underline"
        >
          <span>Toutes les entreprises</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <div
        v-if="jobStore.companies.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <RouterLink
          v-for="company in jobStore.companies.slice(0, 8)"
          :key="company.id"
          :to="`/entreprises/${company.id}`"
          class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-sky-200 hover:shadow-sm transition flex items-center gap-3.5"
        >
          <div
            class="w-12 h-12 rounded-xl bg-brand-navy text-white font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden"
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
            <div class="flex items-center gap-1">
              <p class="font-bold text-brand-navy truncate">{{ company.name }}</p>
              <BadgeCheck
                v-if="company.verificationStatus === 'VERIFIED'"
                class="w-4 h-4 text-brand-sky shrink-0"
              />
            </div>
            <p class="text-xs text-slate-500 truncate">
              {{ company.city }} · {{ company._count?.jobs ?? 0 }} offre(s)
            </p>
          </div>
        </RouterLink>
      </div>

      <div v-else class="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
        Aucune entreprise inscrite pour l'instant.
      </div>
    </section>

    <!-- 6. TÉMOIGNAGES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="mb-6">
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Retours d'expérience
        </span>
        <h2 class="text-2xl font-bold text-brand-navy mt-1">Ils utilisent FindJob</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article
          v-for="item in testimonials"
          :key="item.name"
          class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
        >
          <div>
            <Quote class="w-7 h-7 text-sky-200 mb-3" />
            <p class="text-sm text-slate-600 leading-relaxed">« {{ item.quote }} »</p>
          </div>
          <div class="pt-3 border-t border-slate-100">
            <p class="text-sm font-bold text-brand-navy">{{ item.name }}</p>
            <p class="text-xs text-slate-500">{{ item.role }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- 7. APPEL À L'ACTION (INSCRIPTION & CONNEXION) -->
    <section v-if="!authStore.isAuthenticated" class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div
        class="rounded-3xl bg-brand-navy text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
      >
        <div class="max-w-xl">
          <h2 class="text-2xl sm:text-3xl font-bold mb-2">
            Prêt à rejoindre FindJob dès aujourd'hui ?
          </h2>
          <p class="text-sm sm:text-base text-slate-300">
            Créez gratuitement votre espace candidat ou publiez vos premières offres en tant que
            recruteur.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <RouterLink
            to="/inscription/candidat"
            class="rounded-xl bg-brand-sky px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition"
          >
            Créer un compte Candidat
          </RouterLink>
          <RouterLink
            to="/inscription/recruteur"
            class="rounded-xl bg-white text-brand-navy px-5 py-3 text-sm font-semibold hover:bg-slate-100 transition"
          >
            Espace Recruteur
          </RouterLink>
          <RouterLink
            to="/connexion"
            class="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
          >
            Se connecter
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
