<script setup lang="ts">
import { reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { Briefcase, CheckCircle2 } from 'lucide-vue-next';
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
  <div class="max-w-4xl mx-auto px-4 py-12">
    <div
      class="bg-white rounded-lg border-2 border-brand-navy shadow-[8px_8px_0px_#0b192c] overflow-hidden grid grid-cols-1 md:grid-cols-12"
    >
      <!-- Panneau éditorial gauche Bleu Nuit -->
      <div class="md:col-span-5 bg-brand-navy text-white p-8 flex flex-col justify-between gap-6">
        <div>
          <div class="inline-flex items-center gap-2 font-display font-bold text-lg mb-6">
            <div class="w-8 h-8 rounded bg-brand-sky flex items-center justify-center">
              <Briefcase class="w-4 h-4 text-white" />
            </div>
            <span>FindJob</span>
          </div>

          <h1 class="font-display text-2xl font-bold leading-snug mb-3">
            Accédez à votre espace professionnel
          </h1>
          <p class="text-xs text-slate-300 leading-relaxed">
            Connectez-vous pour gérer vos candidatures, publier vos offres d'entreprise ou
            superviser la plateforme.
          </p>
        </div>

        <ul class="space-y-2.5 text-xs text-slate-200 border-t border-white/10 pt-5">
          <li class="flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-brand-sky-light shrink-0" />
            <span>Candidat : profil, CV PDF et suivi</span>
          </li>
          <li class="flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-brand-sky-light shrink-0" />
            <span>Entreprise : offres en FCFA et validation</span>
          </li>
          <li class="flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-brand-sky-light shrink-0" />
            <span>Admin : supervision globale &amp; conformité</span>
          </li>
        </ul>
      </div>

      <!-- Formulaire droite -->
      <div class="md:col-span-7 p-8">
        <div class="mb-6">
          <p class="font-mono text-[11px] font-bold uppercase tracking-wider text-brand-sky">
            Authentification
          </p>
          <h2 class="font-display text-2xl font-bold text-brand-navy mt-0.5">Se connecter</h2>
        </div>

        <div
          v-if="errorMessage"
          class="mb-5 rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-status-rejected"
        >
          {{ errorMessage }}
        </div>

        <form class="space-y-4" @submit.prevent="handleSubmit">
          <div>
            <label for="login-email" class="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Adresse email
            </label>
            <input
              id="login-email"
              v-model="form.email"
              type="email"
              required
              placeholder="nom@gmail.com"
              class="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-navy focus:outline-none"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label for="login-password" class="block text-xs font-bold uppercase text-slate-600">
                Mot de passe
              </label>
              <RouterLink
                to="/mot-de-passe-oublie"
                class="text-xs font-semibold text-brand-sky hover:underline"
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
              class="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-navy focus:outline-none"
            />
          </div>

          <button
            type="submit"
            :disabled="authStore.loading"
            class="w-full rounded-md bg-brand-navy py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#0284c7] hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
          >
            {{ authStore.loading ? 'Connexion en cours...' : 'Accéder à mon espace →' }}
          </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-200 text-xs text-slate-600">
          <p class="font-semibold mb-2.5">Créer un nouveau compte :</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <RouterLink
              to="/inscription/candidat"
              class="rounded-md border border-slate-300 px-3 py-2 text-center font-bold text-brand-navy hover:border-brand-navy"
            >
              Compte Candidat
            </RouterLink>
            <RouterLink
              to="/inscription/recruteur"
              class="rounded-md border border-sky-300 bg-sky-50 px-3 py-2 text-center font-bold text-brand-sky hover:bg-sky-100"
            >
              Compte Entreprise
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
