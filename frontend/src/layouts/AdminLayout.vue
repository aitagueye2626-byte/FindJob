<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Flag,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();
const sidebarOpen = ref(false);

const adminNav = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: Users },
  { to: '/admin/offres', label: "Offres d'emploi", icon: Briefcase },
  { to: '/admin/entreprises', label: 'Entreprises', icon: Building2 },
  { to: '/admin/signalements', label: 'Signalements', icon: Flag },
  { to: '/admin/rapports', label: 'Statistiques & Rapports', icon: BarChart3 },
  { to: '/admin/parametres', label: 'Paramètres plateforme', icon: Settings },
];

async function handleLogout(): Promise<void> {
  await authStore.logout();
  notificationStore.success('Session administrateur fermée.');
  await router.push('/connexion');
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
    <!-- En-tête Mobile Admin -->
    <div class="lg:hidden sticky top-0 z-30 bg-brand-navy text-white px-4 h-14 flex items-center justify-between">
      <div class="flex items-center gap-2 font-bold">
        <ShieldCheck class="w-5 h-5 text-brand-sky-light" />
        <span>FindJob · Administration</span>
      </div>
      <button type="button" class="p-1.5" @click="sidebarOpen = !sidebarOpen">
        <X v-if="sidebarOpen" class="w-6 h-6" />
        <Menu v-else class="w-6 h-6" />
      </button>
    </div>

    <!-- Sidebar Indépendante Administrateur (Ardoise sobre, fixe au scroll) -->
    <aside
      class="w-full lg:w-68 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-slate-900 text-slate-200 flex-col justify-between shrink-0"
      :class="sidebarOpen ? 'flex' : 'hidden lg:flex'"
    >
      <div>
        <div class="hidden lg:flex items-center gap-3 px-6 h-16 border-b border-white/10">
          <div class="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center">
            <ShieldCheck class="w-5 h-5 text-white" />
          </div>
          <div>
            <p class="font-bold text-white text-base leading-tight">FindJob Admin</p>
            <p class="text-[11px] text-slate-400 font-medium">Supervision Plateforme</p>
          </div>
        </div>

        <div class="px-5 py-3.5 border-b border-white/10">
          <span class="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-slate-200 mb-1">
            Rôle ADMIN · Superviseur
          </span>
          <p class="text-xs text-slate-300 truncate">{{ authStore.user?.email }}</p>
        </div>

        <nav class="p-3 space-y-1">
          <RouterLink
            v-for="item in adminNav"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
            active-class="bg-white !text-slate-900 font-semibold hover:!bg-white hover:!text-slate-900"
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="w-4 h-4 shrink-0" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>
      </div>

      <div class="p-3 border-t border-white/10 space-y-1">
        <RouterLink
          to="/"
          class="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 transition"
        >
          <ExternalLink class="w-4 h-4" />
          <span>Voir le site public</span>
        </RouterLink>
        <button
          type="button"
          class="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/15 transition cursor-pointer"
          @click="handleLogout"
        >
          <LogOut class="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>

    <!-- Zone principale Administration -->
    <div class="flex-1 flex flex-col min-w-0">
      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <RouterView />
      </main>
    </div>
  </div>
</template>
