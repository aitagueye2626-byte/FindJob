<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Briefcase, CheckCircle2, AlertCircle, Server } from 'lucide-vue-next';
import api from '@/services/api';

/**
 * Interface TypeScript représentant la réponse de `GET /api/health`.
 */
interface HealthResponse {
  success: boolean;
  app: string;
  environment: string;
  defaultCurrency: string;
  timestamp: string;
}

const apiStatus = ref<'loading' | 'connected' | 'offline'>('loading');
const healthData = ref<HealthResponse | null>(null);

async function checkBackendConnection(): Promise<void> {
  try {
    const response = await api.get<HealthResponse>('/health');
    healthData.value = response.data;
    apiStatus.value = 'connected';
  } catch {
    apiStatus.value = 'offline';
  }
}

onMounted(() => {
  checkBackendConnection();
});
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col">
    <!-- Barre de navigation initiale (Bleu nuit) -->
    <header class="bg-brand-navy text-white shadow-sm">
      <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-lg bg-brand-sky flex items-center justify-center">
            <Briefcase class="w-5 h-5 text-white" />
          </div>
          <span class="text-xl font-bold tracking-tight">
            Find<span class="text-brand-sky-light">Job</span>
          </span>
        </div>
        <span class="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-sky-200">
          Étape 1 · Socle initialisé
        </span>
      </div>
    </header>

    <!-- Contenu principal -->
    <main class="flex-1 max-w-4xl mx-auto w-full px-4 py-14">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-10">
        <span class="inline-block text-xs font-semibold uppercase tracking-wider text-brand-sky bg-sky-50 px-3 py-1 rounded-full mb-4">
          Plateforme de recrutement · Sénégal &amp; International
        </span>

        <h1 class="text-3xl md:text-4xl font-bold text-brand-navy mb-3">
          Bienvenue sur le socle technique de FindJob
        </h1>

        <p class="text-slate-600 leading-relaxed mb-8">
          L'architecture Frontend (<strong>Vue.js 3 + TypeScript + Pinia + Tailwind CSS</strong>)
          et Backend (<strong>Node.js + Express + TypeScript</strong>) est prête pour accueillir
          la base de données PostgreSQL / Prisma à l'Étape 2.
        </p>

        <!-- Carte de vérification de connexion API -->
        <div class="rounded-xl border border-slate-200 bg-slate-50 p-5 flex items-start gap-4">
          <Server class="w-6 h-6 text-brand-navy shrink-0 mt-0.5" />
          <div class="flex-1">
            <h2 class="text-sm font-semibold text-brand-navy mb-1">
              État de la connexion avec l'API Backend (`/api/health`)
            </h2>

            <p v-if="apiStatus === 'loading'" class="text-sm text-slate-500">
              Vérification de la connexion au serveur Express en cours...
            </p>

            <div
              v-else-if="apiStatus === 'connected' && healthData"
              class="flex items-center gap-2 text-sm text-status-accepted font-medium"
            >
              <CheckCircle2 class="w-4 h-4" />
              <span>
                Connecté à {{ healthData.app }} (Devise par défaut : {{ healthData.defaultCurrency }})
              </span>
            </div>

            <div
              v-else
              class="flex items-center gap-2 text-sm text-status-pending font-medium"
            >
              <AlertCircle class="w-4 h-4" />
              <span>
                API non démarrée sur le port 4000 (`cd backend &amp;&amp; npm run dev`).
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
