<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import { Briefcase, Menu, X, LogOut, LayoutDashboard } from 'lucide-vue-next';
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
  <div class="min-h-screen flex flex-col bg-[#f6f8fb] text-slate-800">
    <!-- Barre de navigation blanche, fine et lumineuse avec boutons en pilule -->
    <header class="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-17 flex items-center justify-between">
        <!-- Logo -->
        <RouterLink to="/" class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-full bg-brand-navy flex items-center justify-center shadow-sm">
            <Briefcase class="w-4.5 h-4.5 text-brand-sky-light" />
          </div>
          <span class="font-display text-xl font-bold tracking-tight text-brand-navy">
            Find<span class="text-brand-sky">Job</span>
          </span>
        </RouterLink>

        <!-- Navigation centrée en capsules douces -->
        <nav class="hidden md:flex items-center gap-1.5 bg-slate-100/90 p-1 rounded-full text-sm font-medium text-slate-600">
          <RouterLink
            to="/"
            exact-active-class="bg-white !text-brand-navy shadow-xs font-semibold"
            class="px-4 py-1.5 rounded-full hover:text-brand-navy transition"
          >
            Accueil
          </RouterLink>
          <RouterLink
            to="/offres"
            active-class="bg-white !text-brand-navy shadow-xs font-semibold"
            class="px-4 py-1.5 rounded-full hover:text-brand-navy transition"
          >
            Offres d'emploi
          </RouterLink>
          <RouterLink
            to="/entreprises"
            active-class="bg-white !text-brand-navy shadow-xs font-semibold"
            class="px-4 py-1.5 rounded-full hover:text-brand-navy transition"
          >
            Entreprises
          </RouterLink>
        </nav>

        <!-- Actions Auth Desktop -->
        <div class="hidden md:flex items-center gap-2.5">
          <template v-if="authStore.isAuthenticated">
            <RouterLink
              :to="authStore.dashboardRoute"
              class="inline-flex items-center gap-2 rounded-full bg-brand-navy px-4.5 py-2 text-sm font-semibold text-white hover:bg-brand-navy-light transition"
            >
              <LayoutDashboard class="w-4 h-4" />
              <span>Mon espace</span>
            </RouterLink>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              @click="handleLogout"
            >
              <LogOut class="w-4 h-4" />
              <span>Déconnexion</span>
            </button>
          </template>
          <template v-else>
            <RouterLink
              to="/connexion"
              class="rounded-full px-4 py-2 text-sm font-semibold text-brand-navy hover:bg-slate-100 transition"
            >
              Connexion
            </RouterLink>
            <RouterLink
              to="/inscription/candidat"
              class="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-brand-navy hover:border-brand-sky hover:text-brand-sky transition"
            >
              Candidat
            </RouterLink>
            <RouterLink
              to="/inscription/recruteur"
              class="rounded-full bg-brand-sky px-4.5 py-2 text-sm font-semibold text-white hover:bg-sky-500 shadow-sm transition"
            >
              Publier une offre
            </RouterLink>
          </template>
        </div>

        <!-- Bouton Burger Mobile -->
        <button
          type="button"
          class="md:hidden p-2 rounded-full text-brand-navy hover:bg-slate-100"
          aria-label="Menu principal"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="w-6 h-6" />
          <Menu v-else class="w-6 h-6" />
        </button>
      </div>

      <!-- Menu Mobile -->
      <div
        v-if="mobileMenuOpen"
        class="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 shadow-lg"
      >
        <RouterLink
          to="/"
          class="block rounded-xl px-3.5 py-2 text-sm font-medium text-brand-navy hover:bg-slate-50"
          @click="mobileMenuOpen = false"
        >
          Accueil
        </RouterLink>
        <RouterLink
          to="/offres"
          class="block rounded-xl px-3.5 py-2 text-sm font-medium text-brand-navy hover:bg-slate-50"
          @click="mobileMenuOpen = false"
        >
          Offres d'emploi
        </RouterLink>
        <RouterLink
          to="/entreprises"
          class="block rounded-xl px-3.5 py-2 text-sm font-medium text-brand-navy hover:bg-slate-50"
          @click="mobileMenuOpen = false"
        >
          Entreprises
        </RouterLink>

        <div class="pt-3 border-t border-slate-100 flex flex-col gap-2">
          <template v-if="authStore.isAuthenticated">
            <RouterLink
              :to="authStore.dashboardRoute"
              class="rounded-full bg-brand-navy px-4 py-2.5 text-center text-sm font-semibold text-white"
              @click="mobileMenuOpen = false"
            >
              Mon espace ({{ authStore.displayName }})
            </RouterLink>
            <button
              type="button"
              class="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
              @click="handleLogout"
            >
              Déconnexion
            </button>
          </template>
          <template v-else>
            <RouterLink
              to="/connexion"
              class="rounded-full border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-brand-navy"
              @click="mobileMenuOpen = false"
            >
              Connexion
            </RouterLink>
            <RouterLink
              to="/inscription/candidat"
              class="rounded-full bg-brand-navy px-4 py-2 text-center text-sm font-semibold text-white"
              @click="mobileMenuOpen = false"
            >
              Inscription Candidat
            </RouterLink>
            <RouterLink
              to="/inscription/recruteur"
              class="rounded-full bg-brand-sky px-4 py-2 text-center text-sm font-semibold text-white"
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

    <!-- Pied de page sobre et équilibré -->
    <footer class="bg-brand-navy text-slate-300 mt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <div class="flex items-center gap-2.5 text-white font-display font-bold text-lg mb-3">
            <div class="w-8 h-8 rounded-full bg-brand-sky flex items-center justify-center">
              <Briefcase class="w-4 h-4 text-white" />
            </div>
            <span>FindJob</span>
          </div>
          <p class="text-slate-400 leading-relaxed">
            La plateforme de recrutement pensée pour connecter les talents et les entreprises au
            Sénégal et à l'international, avec rémunérations en FCFA.
          </p>
        </div>
        <div>
          <h3 class="text-white font-semibold mb-3">Navigation</h3>
          <ul class="space-y-2 text-slate-400">
            <li><RouterLink to="/offres" class="hover:text-white">Explorer les offres</RouterLink></li>
            <li><RouterLink to="/entreprises" class="hover:text-white">Annuaire des entreprises</RouterLink></li>
            <li><RouterLink to="/connexion" class="hover:text-white">Se connecter</RouterLink></li>
          </ul>
        </div>
        <div>
          <h3 class="text-white font-semibold mb-3">Espaces dédiés</h3>
          <ul class="space-y-2 text-slate-400">
            <li><RouterLink to="/inscription/candidat" class="hover:text-white">Créer un profil candidat</RouterLink></li>
            <li><RouterLink to="/inscription/recruteur" class="hover:text-white">Publier des offres (Entreprise)</RouterLink></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        &copy; {{ new Date().getFullYear() }} FindJob · Tous droits réservés.
      </div>
    </footer>
  </div>
</template>
