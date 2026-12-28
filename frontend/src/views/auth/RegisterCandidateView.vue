<script setup lang="ts">
import { reactive, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { UserPlus } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: 'Dakar',
  password: '',
});
const errorMessage = ref('');

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  try {
    await authStore.registerCandidate(form);
    notificationStore.success('Votre compte candidat a été créé avec succès !');
    await router.push('/candidat/dashboard');
  } catch (error) {
    errorMessage.value = extractApiError(error, 'Impossible de créer le compte candidat.');
  }
}
</script>

<template>
  <div class="max-w-lg mx-auto px-4 py-12">
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <div class="mb-6 text-center">
        <span class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 text-brand-sky mb-3">
          <UserPlus class="w-6 h-6" />
        </span>
        <h1 class="text-2xl font-bold text-brand-navy">Inscription Candidat</h1>
        <p class="text-sm text-slate-500 mt-1">
          Créez votre profil, déposez votre CV PDF et postulez aux meilleures offres.
        </p>
      </div>

      <div
        v-if="errorMessage"
        class="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-status-rejected"
      >
        {{ errorMessage }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="cand-firstname" class="block text-sm font-medium text-slate-700 mb-1">
              Prénom *
            </label>
            <input
              id="cand-firstname"
              v-model="form.firstName"
              type="text"
              required
              placeholder="Awa"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
          <div>
            <label for="cand-lastname" class="block text-sm font-medium text-slate-700 mb-1">
              Nom *
            </label>
            <input
              id="cand-lastname"
              v-model="form.lastName"
              type="text"
              required
              placeholder="Diop"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
        </div>

        <div>
          <label for="cand-email" class="block text-sm font-medium text-slate-700 mb-1">
            Adresse email *
          </label>
          <input
            id="cand-email"
            v-model="form.email"
            type="email"
            required
            placeholder="awa.diop@email.com"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="cand-city" class="block text-sm font-medium text-slate-700 mb-1">
              Ville
            </label>
            <input
              id="cand-city"
              v-model="form.city"
              type="text"
              placeholder="Dakar"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
          <div>
            <label for="cand-phone" class="block text-sm font-medium text-slate-700 mb-1">
              Téléphone
            </label>
            <input
              id="cand-phone"
              v-model="form.phone"
              type="tel"
              placeholder="+221 77 000 00 00"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
        </div>

        <div>
          <label for="cand-password" class="block text-sm font-medium text-slate-700 mb-1">
            Mot de passe (6 caractères min.) *
          </label>
          <input
            id="cand-password"
            v-model="form.password"
            type="password"
            minlength="6"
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
          {{ authStore.loading ? 'Création du compte...' : 'Créer mon compte candidat' }}
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-600">
        Vous recrutez ?
        <RouterLink to="/inscription/recruteur" class="font-semibold text-brand-sky hover:underline">
          Créer un espace Recruteur
        </RouterLink>
        ·
        <RouterLink to="/connexion" class="font-semibold text-brand-navy hover:underline">
          Se connecter
        </RouterLink>
      </p>
    </div>
  </div>
</template>
