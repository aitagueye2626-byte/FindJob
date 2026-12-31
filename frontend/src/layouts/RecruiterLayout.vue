<script setup lang="ts">
import { ref, computed } from 'vue';
import { RouterLink, RouterView, useRouter } from 'vue-router';
import {
  Briefcase,
  LayoutDashboard,
  Building2,
  FolderKanban,
  Users,
  PlusCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-vue-next';
import NotificationBell from '@/components/common/NotificationBell.vue';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();
const sidebarOpen = ref(false);

const company = computed(() => authStore.user?.recruiterProfile?.company);

const navItems = [
  { to: '/recruteur/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/recruteur/entreprise', label: 'Profil entreprise', icon: Building2 },
  { to: '/recruteur/offres', label: 'Gestion des offres', icon: FolderKanban },
  { to: '/recruteur/candidatures', label: 'Candidatures reçues', icon: Users },
];

async function handleLogout(): Promise<void> {
  await authStore.logout();
  notificationStore.clearInbox();
  notificationStore.success('Déconnexion réussie.');
  await router.push('/connexion');
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
    <!-- En-tête Mobile -->
    <div class="lg:hidden sticky top-0 z-30 bg-brand-navy text-white px-4 h-14 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2 font-bold">
        <Briefcase class="w-5 h-5 text-slate-300" />
        <span>FindJob · Recruteur</span>
      </RouterLink>
      <div class="flex items-center gap-2">
        <NotificationBell />
        <button type="button" class="p-1.5" @click="sidebarOpen = !sidebarOpen">
          <X v-if="sidebarOpen" class="w-6 h-6" />
          <Menu v-else class="w-6 h-6" />
        </button>
      </div>
    </div>

    <!-- Sidebar Recruteur (fixe au scroll sur grand écran) -->
    <aside
      class="w-full lg:w-64 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-white border-r border-slate-200 flex-col justify-between shrink-0"
      :class="sidebarOpen ? 'flex' : 'hidden lg:flex'"
    >
      <div>
        <div class="hidden lg:flex items-center gap-2.5 px-6 h-16 border-b border-slate-100">
          <div class="w-8 h-8 rounded-lg bg-brand-navy flex items-center justify-center">
            <Briefcase class="w-4 h-4 text-white" />
          </div>
          <div>
            <RouterLink to="/" class="font-display font-bold text-brand-navy text-lg leading-none">
              FindJob
            </RouterLink>
            <p class="text-[11px] font-medium text-slate-400 mt-0.5">Espace Entreprise</p>
          </div>
        </div>

        <!-- Résumé entreprise -->
        <div class="p-4 border-b border-slate-100 space-y-1">
          <p class="text-sm font-bold text-brand-navy truncate">
            {{ company?.name || 'Mon entreprise' }}
          </p>
          <p class="text-xs text-slate-500 truncate">{{ authStore.displayName }}</p>
          <span
            class="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
          >
            {{
              company?.verificationStatus === 'VERIFIED'
                ? 'Entreprise vérifiée'
                : company?.verificationStatus === 'PENDING'
                  ? 'Vérification en attente'
                  : 'Action requise'
            }}
          </span>
        </div>

        <div class="p-3">
          <RouterLink
            to="/recruteur/offres/nouvelle"
            class="flex items-center justify-center gap-2 rounded-lg bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition"
            @click="sidebarOpen = false"
          >
            <PlusCircle class="w-4 h-4" />
            <span>Publier une offre</span>
          </RouterLink>
        </div>

        <nav class="px-3 space-y-1">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-brand-navy transition"
            active-class="bg-slate-900 !text-white hover:!bg-slate-800 hover:!text-white"
            @click="sidebarOpen = false"
          >
            <component :is="item.icon" class="w-4 h-4 shrink-0" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>
      </div>

      <div class="p-3 border-t border-slate-100">
        <button
          type="button"
          class="w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer"
          @click="handleLogout"
        >
          <LogOut class="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>

    <!-- Contenu principal -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="hidden lg:flex items-center justify-between px-8 h-16 bg-white border-b border-slate-200/80">
        <p class="text-xs font-medium text-slate-500">
          Espace recrutement · {{ company?.name || 'Entreprise' }}
        </p>
        <div class="flex items-center gap-3">
          <NotificationBell />
          <span class="text-xs font-semibold text-slate-700">{{ authStore.displayName }}</span>
        </div>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <RouterView />
      </main>
    </div>
  </div>
</template>
