<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { KeyRound } from 'lucide-vue-next';
import { forgotPasswordRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';

const email = ref('');
const loading = ref(false);
const successMessage = ref('');
const devToken = ref('');
const errorMessage = ref('');

async function handleSubmit(): Promise<void> {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  devToken.value = '';

  try {
    const res = await forgotPasswordRequest(email.value);
    successMessage.value = res.message;
    if (res.devResetToken) {
      devToken.value = res.devResetToken;
    }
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
          <KeyRound class="w-6 h-6" />
        </span>
        <h1 class="text-2xl font-bold text-brand-navy">Mot de passe oublié</h1>
        <p class="text-sm text-slate-500 mt-1">
          Saisissez votre email pour recevoir un lien de réinitialisation.
        </p>
      </div>

      <div
        v-if="successMessage"
        class="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 space-y-2"
      >
        <p>{{ successMessage }}</p>
        <RouterLink
          v-if="devToken"
          :to="`/reinitialiser-mot-de-passe?token=${devToken}`"
          class="inline-block font-semibold text-brand-sky underline"
        >
          Réinitialiser maintenant (mode développement) →
        </RouterLink>
      </div>

      <div
        v-if="errorMessage"
        class="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-status-rejected"
      >
        {{ errorMessage }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label for="forgot-email" class="block text-sm font-medium text-slate-700 mb-1">
            Adresse email
          </label>
          <input
            id="forgot-email"
            v-model="email"
            type="email"
            required
            placeholder="votre@email.com"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-xl bg-brand-navy py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
        >
          {{ loading ? 'Envoi en cours...' : 'Envoyer le lien' }}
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
