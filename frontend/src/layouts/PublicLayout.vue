<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import { Briefcase, Menu, X, LogOut, LayoutDashboard, Plus } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();
const mobileMenuOpen = ref(false);

async function handleLogout(): Promise<void> {
  await authStore.logout();
  mobileMenuOpen.value = false;
  notificationStore.success('Vous êtes déconnecté.');
  await router.push('/');
}
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#f3f5f8] text-slate-800">
    <!-- Bandeau éditorial supérieur Bleu Nuit -->
    <div class="bg-brand-navy text-slate-300 text-xs border-b border-white/10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between">
        <p class="font-mono text-[11px] tracking-wide truncate">
          PORTAIL EMPLOI · SÉNÉGAL &amp; INTERNATIONAL · SALAIRES AFFICHÉS EN FCFA
        </p>
        <div class="hidden sm:flex items-center gap-4 text-[11px]">
          <RouterLink to="/entreprises" class="hover:text-white transition">
            Entreprises vérifiées
          </RouterLink>
          <span class="text-slate-600">|</span>
          <RouterLink
            v-if="!authStore.isAuthenticated"
            to="/inscription/recruteur"
            class="text-brand-sky-light font-semibold hover:underline"
          >
            Accès Employeur →
          </RouterLink>
          <span v-else class="text-sky-300 font-medium">
            Connecté : {{ authStore.displayName }}
          </span>
        </div>
      </div>
    </div>

    <!-- Barre de navigation claire à bordure architecturale franche -->
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-brand-navy/10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-17 flex items-center justify-between gap-4">
        <!-- Logo + Navigation -->
        <div class="flex items-center gap-9">
          <RouterLink to="/" class="flex items-center gap-2.5 group">
            <div
              class="w-9 h-9 rounded-md bg-brand-navy border border-brand-navy flex items-center justify-center shadow-[3px_3px_0px_#0284c7] group-hover:translate-x-[1px] group-hover:translate-y-[1px] transition"
            >
              <Briefcase class="w-4.5 h-4.5 text-white" />
            </div>
            <div class="flex flex-col leading-none">
              <span class="font-display text-xl font-bold tracking-tight text-brand-navy">
                Find<span class="text-brand-sky">Job</span>
              </span>
              <span class="font-mono text-[9px] uppercase tracking-widest text-slate-400 mt-0.5">
                Talent Board
              </span>
            </div>
          </RouterLink>

          <!-- Liens Desktop avec soulignement franc -->
          <nav class="hidden md:flex items-center gap-1 text-sm font-semibold text-slate-600">
            <RouterLink
              to="/"
              exact-active-class="!text-brand-navy bg-slate-100"
              class="px-3.5 py-2 rounded-md hover:text-brand-navy hover:bg-slate-50 transition"
            >
              Accueil
            </RouterLink>
            <RouterLink
              to="/offres"
              active-class="!text-brand-navy bg-slate-100"
              class="px-3.5 py-2 rounded-md hover:text-brand-navy hover:bg-slate-50 transition"
            >
              Offres d'emploi
            </RouterLink>
            <RouterLink
              to="/entreprises"
              active-class="!text-brand-navy bg-slate-100"
              class="px-3.5 py-2 rounded-md hover:text-brand-navy hover:bg-slate-50 transition"
            >
              Entreprises
            </RouterLink>
          </nav>
        </div>

        <!-- Actions Auth Desktop -->
        <div class="hidden md:flex items-center gap-2.5">
          <template v-if="authStore.isAuthenticated">
            <RouterLink
              :to="authStore.dashboardRoute"
              class="inline-flex items-center gap-2 rounded-md bg-brand-navy px-4 py-2 text-sm font-semibold text-white shadow-[3px_3px_0px_#0284c7] hover:bg-brand-navy-light transition"
            >
              <LayoutDashboard class="w-4 h-4" />
              <span>Tableau de bord</span>
            </RouterLink>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-brand-navy transition cursor-pointer"
              @click="handleLogout"
            >
              <LogOut class="w-4 h-4" />
              <span>Quitter</span>
            </button>
          </template>
          <template v-else>
            <RouterLink
              to="/connexion"
              class="rounded-md px-3.5 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-100 transition"
            >
              Se connecter
            </RouterLink>
            <RouterLink
              to="/inscription/candidat"
              class="rounded-md border border-brand-navy bg-white px-3.5 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-50 transition"
            >
              Espace Candidat
            </RouterLink>
            <RouterLink
              to="/inscription/recruteur"
              class="inline-flex items-center gap-1.5 rounded-md bg-brand-navy px-4 py-2 text-sm font-semibold text-white shadow-[3px_3px_0px_#0284c7] hover:bg-brand-navy-light transition"
            >
              <Plus class="w-4 h-4 text-brand-sky-light" />
              <span>Publier une offre</span>
            </RouterLink>
          </template>
        </div>

        <!-- Bouton Burger Mobile -->
        <button
          type="button"
          class="md:hidden p-2 rounded-md border border-slate-200 text-brand-navy hover:bg-slate-100"
          aria-label="Menu principal"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="w-5 h-5" />
          <Menu v-else class="w-5 h-5" />
        </button>
      </div>

      <!-- Menu Mobile -->
      <div
        v-if="mobileMenuOpen"
        class="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg"
      >
        <RouterLink
          to="/"
          class="block rounded-md px-3 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-100"
          @click="mobileMenuOpen = false"
        >
          Accueil
        </RouterLink>
        <RouterLink
          to="/offres"
          class="block rounded-md px-3 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-100"
          @click="mobileMenuOpen = false"
        >
          Offres d'emploi
        </RouterLink>
        <RouterLink
          to="/entreprises"
          class="block rounded-md px-3 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-100"
          @click="mobileMenuOpen = false"
        >
          Entreprises
        </RouterLink>

        <div class="pt-3 border-t border-slate-200 flex flex-col gap-2">
          <template v-if="authStore.isAuthenticated">
            <RouterLink
              :to="authStore.dashboardRoute"
              class="rounded-md bg-brand-navy px-4 py-2.5 text-center text-sm font-semibold text-white"
              @click="mobileMenuOpen = false"
            >
              Mon espace ({{ authStore.displayName }})
            </RouterLink>
            <button
              type="button"
              class="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              @click="handleLogout"
            >
              Déconnexion
            </button>
          </template>
          <template v-else>
            <RouterLink
              to="/connexion"
              class="rounded-md border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-brand-navy"
              @click="mobileMenuOpen = false"
            >
              Se connecter
            </RouterLink>
            <RouterLink
              to="/inscription/candidat"
              class="rounded-md bg-brand-sky px-4 py-2 text-center text-sm font-semibold text-white"
              @click="mobileMenuOpen = false"
            >
              Inscription Candidat
            </RouterLink>
            <RouterLink
              to="/inscription/recruteur"
              class="rounded-md bg-brand-navy px-4 py-2 text-center text-sm font-semibold text-white"
              @click="mobileMenuOpen = false"
            >
              Publier une offre (Recruteur)
            </RouterLink>
          </template>
        </div>
      </div>
    </header>

    <!-- Vue courante -->
    <main class="flex-1">
      <RouterView />
    </main>

    <!-- Pied de page architectural -->
    <footer class="bg-brand-navy text-slate-300 border-t-4 border-brand-sky mt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div class="md:col-span-2">
          <div class="flex items-center gap-2.5 text-white font-display font-bold text-xl mb-3">
            <div class="w-8 h-8 rounded-md bg-brand-sky flex items-center justify-center">
              <Briefcase class="w-4 h-4 text-white" />
            </div>
            <span>FindJob</span>
          </div>
          <p class="text-slate-400 leading-relaxed max-w-md">
            Plateforme de recrutement mettant directement en relation les candidats et les sociétés
            au Sénégal et à l'international, avec salaires affichés en FCFA.
          </p>
        </div>
        <div>
          <h3 class="font-mono text-xs uppercase tracking-wider text-sky-300 font-semibold mb-3">
            Explorer
          </h3>
          <ul class="space-y-2 text-slate-300">
            <li><RouterLink to="/offres" class="hover:text-white">Offres d'emploi</RouterLink></li>
            <li><RouterLink to="/entreprises" class="hover:text-white">Annuaire des sociétés</RouterLink></li>
            <li><RouterLink to="/connexion" class="hover:text-white">Connexion</RouterLink></li>
          </ul>
        </div>
        <div>
          <h3 class="font-mono text-xs uppercase tracking-wider text-sky-300 font-semibold mb-3">
            Recrutement
          </h3>
          <ul class="space-y-2 text-slate-300">
            <li><RouterLink to="/inscription/candidat" class="hover:text-white">Créer un profil candidat</RouterLink></li>
            <li><RouterLink to="/inscription/recruteur" class="hover:text-white">Espace Entreprise</RouterLink></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-white/10 py-4">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>&copy; {{ new Date().getFullYear() }} FindJob · Dakar, Sénégal</span>
          <span class="font-mono text-[11px]">Vue.js 3 · TypeScript · Express · Supabase</span>
        </div>
      </div>
    </footer>
  </div>
</template>
