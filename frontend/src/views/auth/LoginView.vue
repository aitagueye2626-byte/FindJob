<script setup lang="ts">
import { reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { LogIn } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';

type DemoRoleKey = 'candidate' | 'recruiter' | 'admin';

const DEMO_ACCOUNTS: Record<
  DemoRoleKey,
  { label: string; email: string; password: string }
> = {
  candidate: {
    label: 'Candidat',
    email: 'candidat@gmail.com',
    password: 'Password123!',
  },
  recruiter: {
    label: 'Recruteur',
    email: 'recruteur@gmail.com',
    password: 'Password123!',
  },
  admin: {
    label: 'Admin',
    email: 'aitagueye2626@gmail.com',
    password: 'ChangeMeAdmin123!',
  },
};

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();
const route = useRoute();

const selectedRole = ref<DemoRoleKey>('candidate');
const form = reactive({
  email: DEMO_ACCOUNTS.candidate.email,
  password: DEMO_ACCOUNTS.candidate.password,
});
const errorMessage = ref('');

function selectDemoRole(role: DemoRoleKey): void {
  selectedRole.value = role;
  form.email = DEMO_ACCOUNTS[role].email;
  form.password = DEMO_ACCOUNTS[role].password;
  errorMessage.value = '';
}

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  try {
    await authStore.login(form);
    notificationStore.fetchInbox();
    notificationStore.success(`Bienvenue, ${authStore.displayName} !`);

    const redirectQuery = typeof route.query.redirect === 'string' ? route.query.redirect : null;
    await router.push(redirectQuery || authStore.dashboardRoute);
  } catch (error) {
    errorMessage.value = extractApiError(error, 'Impossible de vous connecter.');
  }
}
</script>

<template>
  <section
    class="relative min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-14 bg-slate-900 bg-cover bg-center"
    style="background-image: url('/images/hero-recruitment.jpg')"
  >
    <div class="absolute inset-0 bg-slate-900/78 backdrop-blur-[2px]" />

    <div class="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-8">
      <div class="mb-6 text-center">
        <span
          class="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-100 text-slate-800 mb-3"
        >
          <LogIn class="w-5 h-5" />
        </span>
        <h1 class="font-display text-2xl font-bold text-slate-900">Connexion à FindJob</h1>
        <p class="text-sm text-slate-500 mt-1">
          Sélectionnez un profil pour pré-remplir les identifiants ou saisissez votre compte.
        </p>
      </div>

      <!-- Sélecteur de rôle 1-clic pour tester facilement -->
      <div class="mb-5">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 text-center">
          Tester un espace en 1 clic
        </p>
        <div class="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            v-for="(account, key) in DEMO_ACCOUNTS"
            :key="key"
            type="button"
            class="rounded-lg py-2 text-xs font-semibold transition cursor-pointer"
            :class="
              selectedRole === key
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            "
            @click="selectDemoRole(key as DemoRoleKey)"
          >
            {{ account.label }}
          </button>
        </div>
      </div>

      <div
        v-if="errorMessage"
        class="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-status-rejected"
      >
        {{ errorMessage }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label for="login-email" class="block text-sm font-medium text-slate-700 mb-1">
            Adresse email
          </label>
          <input
            id="login-email"
            v-model="form.email"
            type="email"
            required
            placeholder="nom@gmail.com"
            class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="login-password" class="block text-sm font-medium text-slate-700">
              Mot de passe
            </label>
            <RouterLink
              to="/mot-de-passe-oublie"
              class="text-xs font-medium text-slate-600 hover:underline"
            >
              Mot de passe oublié ?
            </RouterLink>
          </div>
          <input
            id="login-password"
            v-model="form.password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="w-full rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
        >
          {{ authStore.loading ? 'Connexion en cours...' : 'Se connecter' }}
        </button>
      </form>

      <div class="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600 space-y-2.5">
        <p class="text-xs text-slate-500">Pas encore de compte ?</p>
        <div class="flex flex-col sm:flex-row gap-2 justify-center">
          <RouterLink
            to="/inscription/candidat"
            class="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Compte Candidat
          </RouterLink>
          <RouterLink
            to="/inscription/recruteur"
            class="rounded-full border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200"
          >
            Compte Entreprise
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
