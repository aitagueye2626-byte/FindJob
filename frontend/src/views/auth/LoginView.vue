<script setup lang="ts">
import { reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { LogIn } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();
const route = useRoute();

const form = reactive({
  email: 'candidat@gmail.com',
  password: 'Password123!',
});
const errorMessage = ref('');

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  try {
    await authStore.login(form);
    notificationStore.success(`Bienvenue, ${authStore.displayName} !`);

    const redirectQuery = typeof route.query.redirect === 'string' ? route.query.redirect : null;
    await router.push(redirectQuery || authStore.dashboardRoute);
  } catch (error) {
    errorMessage.value = extractApiError(error, 'Impossible de vous connecter.');
  }
}
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-14">
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <div class="mb-6 text-center">
        <span class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 text-brand-sky mb-3">
          <LogIn class="w-6 h-6" />
        </span>
        <h1 class="text-2xl font-bold text-brand-navy">Connexion à FindJob</h1>
        <p class="text-sm text-slate-500 mt-1">
          Accédez à votre espace candidat, recruteur ou administrateur.
        </p>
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
            placeholder="exemple@domaine.sn"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <label for="login-password" class="block text-sm font-medium text-slate-700">
              Mot de passe
            </label>
            <RouterLink
              to="/mot-de-passe-oublie"
              class="text-xs font-medium text-brand-sky hover:underline"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="w-full rounded-xl bg-brand-navy py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
        >
          {{ authStore.loading ? 'Connexion en cours...' : 'Se connecter' }}
        </button>
      </form>

      <div class="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600 space-y-2">
        <p>Pas encore de compte ?</p>
        <div class="flex flex-col sm:flex-row gap-2 justify-center">
          <RouterLink
            to="/inscription/candidat"
            class="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-slate-50"
          >
            Créer un compte Candidat
          </RouterLink>
          <RouterLink
            to="/inscription/recruteur"
            class="rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-brand-sky hover:bg-sky-100"
          >
            Créer un compte Recruteur
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
