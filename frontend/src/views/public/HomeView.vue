<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { CheckCircle2, AlertCircle, Server, ArrowRight } from 'lucide-vue-next';
import api from '@/services/api';

interface HealthResponse {
  success: boolean;
  app: string;
  environment: string;
  database: 'connected' | 'disconnected';
  defaultCurrency: string;
  timestamp: string;
}

const apiStatus = ref<'loading' | 'connected' | 'offline'>('loading');
const healthData = ref<HealthResponse | null>(null);

onMounted(async () => {
  try {
    const response = await api.get<HealthResponse>('/health');
    healthData.value = response.data;
    apiStatus.value = 'connected';
  } catch {
    apiStatus.value = 'offline';
  }
});
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 py-14">
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-10">
      <span
        class="inline-block text-xs font-semibold uppercase tracking-wider text-brand-sky bg-sky-50 px-3 py-1 rounded-full mb-4"
      >
        Plateforme de recrutement · Sénégal &amp; International
      </span>

      <h1 class="text-3xl md:text-4xl font-bold text-brand-navy mb-3">
        Trouvez le bon poste ou recrutez les meilleurs talents avec FindJob
      </h1>

      <p class="text-slate-600 leading-relaxed mb-6 max-w-2xl">
        L'authentification JWT, les 4 espaces (Public, Candidat, Recruteur, Administrateur) et la
        protection des routes par rôle sont actifs. À l'Étape 5, cette page deviendra la page
        d'accueil complète avec barre de recherche, offres récentes en FCFA et entreprises partenaires.
      </p>

      <div class="flex flex-wrap gap-3 mb-8">
        <RouterLink
          to="/inscription/candidat"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition"
        >
          <span>Je cherche un emploi</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
        <RouterLink
          to="/inscription/recruteur"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-sky px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition"
        >
          <span>Je recrute des talents</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>

      <!-- État API + PostgreSQL -->
      <div class="rounded-xl border border-slate-200 bg-slate-50 p-5 flex items-start gap-4">
        <Server class="w-6 h-6 text-brand-navy shrink-0 mt-0.5" />
        <div class="flex-1">
          <h2 class="text-sm font-semibold text-brand-navy mb-1">
            État du système (`GET /api/health`)
          </h2>

          <p v-if="apiStatus === 'loading'" class="text-sm text-slate-500">
            Vérification de la connexion au serveur Express...
          </p>

          <div
            v-else-if="apiStatus === 'connected' && healthData"
            class="flex items-center gap-2 text-sm text-status-accepted font-medium"
          >
            <CheckCircle2 class="w-4 h-4" />
            <span>
              {{ healthData.app }} connecté · PostgreSQL : {{ healthData.database }} · Devise :
              {{ healthData.defaultCurrency }}
            </span>
          </div>

          <div v-else class="flex items-center gap-2 text-sm text-status-pending font-medium">
            <AlertCircle class="w-4 h-4" />
            <span>API Backend hors ligne sur le port 4000.</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
