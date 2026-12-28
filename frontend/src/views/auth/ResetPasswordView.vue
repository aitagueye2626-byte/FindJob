<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { Lock } from 'lucide-vue-next';
import { resetPasswordRequest } from '@/services/authService';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';

const route = useRoute();
const router = useRouter();
const notificationStore = useNotificationStore();

const token = ref(typeof route.query.token === 'string' ? route.query.token : '');
const password = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const errorMessage = ref('');

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Les deux mots de passe ne correspondent pas.';
    return;
  }

  loading.value = true;
  try {
    const res = await resetPasswordRequest(token.value, password.value);
    notificationStore.success(res.message);
    await router.push('/connexion');
  } catch (error) {
    errorMessage.value = extractApiError(error);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="max-w-md mx-auto px-4 py-14">
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <div class="mb-6 text-center">
        <span class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 text-brand-sky mb-3">
          <Lock class="w-6 h-6" />
        </span>
        <h1 class="text-2xl font-bold text-brand-navy">Nouveau mot de passe</h1>
        <p class="text-sm text-slate-500 mt-1">
          Choisissez un nouveau mot de passe sécurisé pour votre compte.
        </p>
      </div>

      <div
        v-if="errorMessage"
        class="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-status-rejected"
      >
        {{ errorMessage }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div v-if="!route.query.token">
          <label for="reset-token" class="block text-sm font-medium text-slate-700 mb-1">
            Jeton de réinitialisation
          </label>
          <input
            id="reset-token"
            v-model="token"
            type="text"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label for="reset-password" class="block text-sm font-medium text-slate-700 mb-1">
            Nouveau mot de passe
          </label>
          <input
            id="reset-password"
            v-model="password"
            type="password"
            minlength="6"
            required
            placeholder="6 caractères minimum"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <div>
          <label for="reset-confirm" class="block text-sm font-medium text-slate-700 mb-1">
            Confirmer le mot de passe
          </label>
          <input
            id="reset-confirm"
            v-model="confirmPassword"
            type="password"
            minlength="6"
            required
            placeholder="Confirmer"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-xl bg-brand-navy py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
        >
          {{ loading ? 'Mise à jour...' : 'Enregistrer le mot de passe' }}
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-600">
        <RouterLink to="/connexion" class="font-semibold text-brand-navy hover:underline">
          ← Retour à la connexion
        </RouterLink>
      </p>
    </div>
  </div>
</template>
