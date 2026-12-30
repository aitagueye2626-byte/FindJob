<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import {
  Briefcase,
  LayoutDashboard,
  UserCircle,
  FileText,
  Send,
  Heart,
  Search,
  LogOut,
  Menu,
  X,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();
const sidebarOpen = ref(false);

const navItems = [
  { to: '/candidat/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/candidat/profil', label: 'Profil professionnel', icon: UserCircle },
  { to: '/candidat/cv', label: 'Gestion du CV (PDF)', icon: FileText },
  { to: '/candidat/candidatures', label: 'Mes candidatures', icon: Send },
  { to: '/candidat/favoris', label: 'Offres favorites', icon: Heart },
];

async function handleLogout(): Promise<void> {
  await authStore.logout();
  notificationStore.success('Déconnexion réussie.');
  await router.push('/connexion');
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
    <!-- En-tête Mobile -->
    <div class="lg:hidden sticky top-0 z-30 bg-brand-navy text-white px-4 h-14 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2 font-bold">
        <Briefcase class="w-5 h-5 text-brand-sky-light" />
        <span>FindJob · Candidat</span>
      </RouterLink>
      <button type="button" class="p-1.5" @click="sidebarOpen = !sidebarOpen">
        <X v-if="sidebarOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>
    </div>

    <!-- Sidebar Candidat (fixe au scroll sur grand écran) -->
    <aside
      class="w-full lg:w-64 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-white border-r-2 border-brand-navy/10 flex-col justify-between shrink-0"
      :class="sidebarOpen ? 'flex' : 'hidden lg:flex'"
    >
      <div>
        <div class="hidden lg:flex items-center gap-2.5 px-6 h-16 border-b border-slate-200">
          <div class="w-8 h-8 rounded-md bg-brand-navy shadow-[2px_2px_0px_#0284c7] flex items-center justify-center">
            <Briefcase class="w-4 h-4 text-white" />
          </div>
          <div>
            <RouterLink to="/" class="font-display font-bold text-brand-navy text-lg leading-none">
              Find<span class="text-brand-sky">Job</span>
            </RouterLink>
            <p class="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Espace Candidat
            </p>
          </div>
        </div>

        <!-- Carte utilisateur -->
        <div class="p-4 border-b border-slate-100">
          <p class="text-sm font-semibold text-brand-navy truncate">{{ authStore.displayName }}</p>
          <p class="text-xs text-slate-500 truncate">{{ authStore.user?.email }}</p>
        </div>

        <nav class="p-3 space-y-1">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 rounded-md border-l-3 border-transparent px-3.5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-brand-navy transition"
            active-class="!border-brand-sky bg-sky-50/70 !text-brand-navy"
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="w-4 h-4 shrink-0" />
            <span>{{ item.label }}</span>
          </RouterLink>

          <div class="pt-3 mt-3 border-t border-slate-100">
            <RouterLink
              to="/offres"
              class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-navy hover:bg-slate-100 transition"
              @click="sidebarOpen = false"
            >
              <Search class="w-4 h-4 text-brand-sky" />
              <span>Rechercher un emploi</span>
            </RouterLink>
          </div>
        </nav>
      </div>

      <div class="p-3 border-t border-slate-100">
        <button
          type="button"
          class="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition cursor-pointer"
          @click="handleLogout"
        >
          <LogOut class="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>

    <!-- Contenu principal -->
    <div class="flex-1 flex flex-col min-w-0">
      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <RouterView />
      </main>
    </div>
  </div>
</template>
