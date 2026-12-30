<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  Search,
  MapPin,
  ArrowRight,
  BadgeCheck,
  Quote,
  Loader2,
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
const initialLoading = ref(true);

const quickTags = ['Vue.js', 'TypeScript', 'Node.js', 'Flutter', 'Dakar', 'Stage'];

const testimonials = [
  {
    name: 'Aminata Sow',
    role: 'Développeuse Frontend à Dakar',
    quote:
      "Grâce aux filtres clairs et au suivi des candidatures en temps réel sur FindJob, j'ai décroché mon CDI en moins de trois semaines.",
  },
  {
    name: 'Cheikh Tidiane Ndiaye',
    role: 'Responsable RH · Secteur Fintech',
    quote:
      "L'espace entreprise nous permet de publier nos offres avec une fourchette en FCFA transparente et de valider directement les candidatures reçues.",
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

function quickFilter(term: string): void {
  if (term === 'Dakar') {
    router.push({ path: '/offres', query: { city: 'Dakar' } });
  } else if (term === 'Stage') {
    router.push({ path: '/offres', query: { contractType: 'STAGE' } });
  } else {
    router.push({ path: '/offres', query: { q: term } });
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await Promise.all([
      jobStore.loadPublicOverview(),
      jobStore.loadJobs({ sort: 'recent' }),
      jobStore.loadCompanies(),
      authStore.isCandidate ? favoriteStore.loadFavorites() : Promise.resolve(),
    ]);
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div>
    <!-- 1. GRAND HERO IMMERSIF AVEC L'IMAGE EN PLEIN BACKGROUND -->
    <section
      class="relative overflow-hidden bg-brand-navy text-white bg-cover bg-center"
      style="background-image: url('/images/hero-recruitment.jpg')"
    >
      <!-- Voile Bleu Nuit translucide equilibré pour bien voir l'image en arrière-plan tout en gardant le texte parfaitement net -->
      <div
        class="absolute inset-0 bg-gradient-to-b from-brand-navy/75 via-brand-navy/68 to-brand-navy/85"
      />

      <div class="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <span
          class="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-sky-200 border border-white/25 mb-6"
        >
          Recrutement au Sénégal &amp; à l'international
        </span>

        <h1 class="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight mb-5">
          Trouvez votre prochain emploi ou recrutez vos futurs talents sur
          <span class="text-brand-sky-light">FindJob</span>
        </h1>

        <p class="text-base sm:text-lg text-slate-100/95 leading-relaxed max-w-2xl mx-auto mb-9">
          Accédez à des offres vérifiées avec salaires transparents en <strong>FCFA</strong>,
          envoyez votre CV PDF en quelques clics et échangez directement avec les entreprises.
        </p>

        <!-- Barre de recherche flottante en pilule -->
        <form
          class="bg-white rounded-3xl sm:rounded-full p-2 shadow-2xl max-w-3xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          @submit.prevent="handleHeroSearch"
        >
          <div class="flex-1 flex items-center gap-2.5 pl-4 pr-2 py-2.5">
            <Search class="w-5 h-5 text-brand-sky shrink-0" />
            <input
              v-model="searchKeyword"
              type="text"
              placeholder="Poste, compétence ou entreprise..."
              class="w-full text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div
            class="sm:w-52 flex items-center gap-2 px-4 py-2.5 border-t sm:border-t-0 sm:border-l border-slate-200"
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
            class="rounded-2xl sm:rounded-full bg-brand-sky px-7 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition cursor-pointer shrink-0"
          >
            Rechercher
          </button>
        </form>

        <!-- Suggestions rapides en pilules translucides sur l'image -->
        <div class="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span class="text-sky-200/90 font-medium mr-1">Recherches fréquentes :</span>
          <button
            v-for="tag in quickTags"
            :key="tag"
            type="button"
            class="px-3.5 py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white font-medium transition cursor-pointer"
            @click="quickFilter(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>
    </section>

    <!-- 2. BANDEAU CHIFFRES CLÉS ÉPURÉ PLEINE LARGEUR -->
    <section class="bg-white border-b border-slate-200/80">
      <div
        class="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y sm:divide-y-0 md:divide-x divide-slate-100"
      >
        <div>
          <p class="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
            {{ initialLoading && jobStore.stats.publishedJobs === 0 ? '...' : jobStore.stats.publishedJobs }}
          </p>
          <p class="text-xs font-medium text-slate-500 mt-0.5">Offres disponibles</p>
        </div>
        <div>
          <p class="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
            {{ initialLoading && jobStore.stats.activeCompanies === 0 ? '...' : jobStore.stats.activeCompanies }}
          </p>
          <p class="text-xs font-medium text-slate-500 mt-0.5">Entreprises partenaires</p>
        </div>
        <div>
          <p class="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
            {{ initialLoading && jobStore.stats.candidatesCount === 0 ? '...' : jobStore.stats.candidatesCount }}
          </p>
          <p class="text-xs font-medium text-slate-500 mt-0.5">Candidats inscrits</p>
        </div>
        <div>
          <p class="font-display text-2xl sm:text-3xl font-bold text-brand-sky">
            {{ initialLoading && jobStore.stats.applicationsCount === 0 ? '...' : jobStore.stats.applicationsCount }}
          </p>
          <p class="text-xs font-medium text-slate-500 mt-0.5">Candidatures transmises</p>
        </div>
      </div>
    </section>

    <!-- 3. CATÉGORIES EN CAPSULES ÉQUILIBRÉES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
      <div class="text-center max-w-2xl mx-auto mb-8">
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Domaines métiers
        </span>
        <h2 class="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
          Explorer par catégorie
        </h2>
      </div>

      <div class="flex flex-wrap justify-center gap-3">
        <RouterLink
          v-for="cat in jobStore.categories"
          :key="cat.id"
          :to="{ path: '/offres', query: { categoryId: cat.id } }"
          class="inline-flex items-center gap-2.5 bg-white rounded-full border border-slate-200 px-4.5 py-2.5 text-sm font-semibold text-brand-navy hover:border-brand-sky hover:text-brand-sky shadow-2xs transition"
        >
          <span>{{ cat.name }}</span>
          <span class="rounded-full bg-sky-50 text-brand-sky px-2.5 py-0.5 text-xs font-bold">
            {{ cat.jobsCount }}
          </span>
        </RouterLink>
      </div>
    </section>

    <!-- 4. DERNIÈRES OFFRES EN GRILLE 2 COLONNES AÉRÉE -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
            Opportunités récentes
          </span>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
            Dernières offres publiées
          </h2>
        </div>
        <RouterLink
          to="/offres"
          class="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-4 py-2 text-sm font-semibold text-brand-navy hover:border-brand-sky hover:text-brand-sky transition self-start sm:self-auto"
        >
          <span>Voir toutes les offres</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <!-- Etat de chargement initial ou en cours -->
      <div
        v-if="(initialLoading || jobStore.loading) && jobStore.jobs.length === 0"
        class="space-y-5"
      >
        <div class="flex items-center justify-center gap-2.5 py-4 text-sm font-semibold text-brand-sky">
          <Loader2 class="w-5 h-5 animate-spin" />
          <span>Chargement des offres d'emploi en cours...</span>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div
            v-for="n in 4"
            :key="n"
            class="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 animate-pulse"
          >
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-slate-200 shrink-0" />
              <div class="space-y-2 flex-1">
                <div class="h-3 w-28 rounded bg-slate-200" />
                <div class="h-4 w-56 rounded bg-slate-200" />
              </div>
            </div>
            <div class="h-3 w-48 rounded bg-slate-100" />
            <div class="h-3 w-full rounded bg-slate-100" />
          </div>
        </div>
      </div>

      <div v-else-if="jobStore.jobs.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <JobCard v-for="job in jobStore.jobs.slice(0, 6)" :key="job.id" :job="job" />
      </div>

      <div
        v-else
        class="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500"
      >
        Aucune offre publiée pour le moment.
      </div>
    </section>

    <!-- 5. ENTREPRISES PARTENAIRES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
            Employeurs vérifiés
          </span>
          <h2 class="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
            Entreprises partenaires
          </h2>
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
          class="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-brand-sky/50 hover:shadow-md transition flex items-center gap-3.5"
        >
          <div
            class="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-brand-navy font-display font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden"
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
              <p class="font-display font-bold text-brand-navy truncate">{{ company.name }}</p>
              <BadgeCheck
                v-if="company.verificationStatus === 'VERIFIED'"
                class="w-4 h-4 text-brand-sky shrink-0"
              />
            </div>
            <p class="text-xs text-slate-500 truncate mt-0.5">
              {{ company.city }} · {{ company._count?.jobs ?? 0 }} offre(s)
            </p>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- 6. TÉMOIGNAGES -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div class="text-center max-w-xl mx-auto mb-8">
        <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
          Retours d'expérience
        </span>
        <h2 class="font-display text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
          Ils utilisent FindJob
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
        <article
          v-for="item in testimonials"
          :key="item.name"
          class="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col justify-between gap-4"
        >
          <div>
            <Quote class="w-7 h-7 text-sky-200 mb-3" />
            <p class="text-sm text-slate-600 leading-relaxed">« {{ item.quote }} »</p>
          </div>
          <div class="pt-3 border-t border-slate-100">
            <p class="font-display text-sm font-bold text-brand-navy">{{ item.name }}</p>
            <p class="text-xs text-slate-500">{{ item.role }}</p>
          </div>
        </article>
      </div>
    </section>

    <!-- 7. APPEL À L'ACTION FINAL -->
    <section v-if="!authStore.isAuthenticated" class="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
      <div
        class="relative overflow-hidden rounded-3xl bg-brand-navy text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 bg-cover bg-center"
        style="background-image: url('/images/hero-recruitment.jpg')"
      >
        <div class="absolute inset-0 bg-brand-navy/85" />
        <div class="relative z-10 max-w-xl">
          <h2 class="font-display text-2xl sm:text-3xl font-bold mb-2">
            Prêt à rejoindre FindJob dès aujourd'hui ?
          </h2>
          <p class="text-sm sm:text-base text-slate-200">
            Créez gratuitement votre profil candidat ou publiez vos premières offres en tant
            qu'entreprise recruteuse.
          </p>
        </div>
        <div class="relative z-10 flex flex-wrap gap-3">
          <RouterLink
            to="/inscription/candidat"
            class="rounded-full bg-brand-sky px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition"
          >
            Créer un compte Candidat
          </RouterLink>
          <RouterLink
            to="/inscription/recruteur"
            class="rounded-full bg-white text-brand-navy px-6 py-3 text-sm font-semibold hover:bg-slate-100 transition"
          >
            Espace Entreprise
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
