<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { Building2 } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';
import type { Sector } from '@/types/user';

const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const router = useRouter();

const sectors = ref<Sector[]>([]);
const errorMessage = ref('');

const form = reactive({
  firstName: '',
  lastName: '',
  position: '',
  email: '',
  phone: '',
  companyName: '',
  companyCity: 'Dakar',
  sectorId: '',
  website: '',
  password: '',
});

onMounted(async () => {
  try {
    const data = await fetchReferentialsRequest();
    sectors.value = data.sectors;
  } catch {
    // La liste de secteurs est optionnelle à l'inscription
  }
});

async function handleSubmit(): Promise<void> {
  errorMessage.value = '';
  try {
    await authStore.registerRecruiter({
      ...form,
      sectorId: form.sectorId || undefined,
      website: form.website || undefined,
    });
    notificationStore.success('Votre espace recruteur a été créé avec succès !');
    await router.push('/recruteur/dashboard');
  } catch (error) {
    errorMessage.value = extractApiError(error, 'Impossible de créer le compte recruteur.');
  }
}
</script>

<template>
  <div class="max-w-xl mx-auto px-4 py-12">
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
      <div class="mb-6 text-center">
        <span class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-sky-50 text-brand-sky mb-3">
          <Building2 class="w-6 h-6" />
        </span>
        <h1 class="text-2xl font-bold text-brand-navy">Inscription Recruteur</h1>
        <p class="text-sm text-slate-500 mt-1">
          Enregistrez votre entreprise, publiez vos offres en FCFA et gérez vos candidatures.
        </p>
      </div>

      <div
        v-if="errorMessage"
        class="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-status-rejected"
      >
        {{ errorMessage }}
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400">
          1. Vos coordonnées recruteur
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="rec-firstname" class="block text-sm font-medium text-slate-700 mb-1">
              Prénom *
            </label>
            <input
              id="rec-firstname"
              v-model="form.firstName"
              type="text"
              required
              placeholder="Mamadou"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
          <div>
            <label for="rec-lastname" class="block text-sm font-medium text-slate-700 mb-1">
              Nom *
            </label>
            <input
              id="rec-lastname"
              v-model="form.lastName"
              type="text"
              required
              placeholder="Ndiaye"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="rec-email" class="block text-sm font-medium text-slate-700 mb-1">
              Email professionnel *
            </label>
            <input
              id="rec-email"
              v-model="form.email"
              type="email"
              required
              placeholder="rh@entreprise.sn"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
          <div>
            <label for="rec-position" class="block text-sm font-medium text-slate-700 mb-1">
              Fonction
            </label>
            <input
              id="rec-position"
              v-model="form.position"
              type="text"
              placeholder="Responsable RH"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
        </div>

        <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">
          2. Votre entreprise
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="rec-company" class="block text-sm font-medium text-slate-700 mb-1">
              Nom de l'entreprise *
            </label>
            <input
              id="rec-company"
              v-model="form.companyName"
              type="text"
              required
              placeholder="Ex: Teranga Digital"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
          <div>
            <label for="rec-city" class="block text-sm font-medium text-slate-700 mb-1">
              Ville *
            </label>
            <input
              id="rec-city"
              v-model="form.companyCity"
              type="text"
              required
              placeholder="Dakar"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="rec-sector" class="block text-sm font-medium text-slate-700 mb-1">
              Secteur d'activité
            </label>
            <select
              id="rec-sector"
              v-model="form.sectorId"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            >
              <option value="">— Sélectionner un secteur —</option>
              <option v-for="sector in sectors" :key="sector.id" :value="sector.id">
                {{ sector.name }}
              </option>
            </select>
          </div>
          <div>
            <label for="rec-phone" class="block text-sm font-medium text-slate-700 mb-1">
              Téléphone
            </label>
            <input
              id="rec-phone"
              v-model="form.phone"
              type="tel"
              placeholder="+221 33 800 00 00"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none focus:ring-2 focus:ring-brand-sky/20"
            />
          </div>
        </div>

        <div>
          <label for="rec-password" class="block text-sm font-medium text-slate-700 mb-1">
            Mot de passe (6 caractères min.) *
          </label>
          <input
            id="rec-password"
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
          {{ authStore.loading ? 'Création en cours...' : 'Créer mon espace recruteur' }}
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-600">
        Vous cherchez un emploi ?
        <RouterLink to="/inscription/candidat" class="font-semibold text-brand-sky hover:underline">
          Inscription Candidat
        </RouterLink>
        ·
        <RouterLink to="/connexion" class="font-semibold text-brand-navy hover:underline">
          Se connecter
        </RouterLink>
      </p>
    </div>
  </div>
</template>
