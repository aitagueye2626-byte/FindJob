<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { FileText, Upload, Eye, Download, CheckCircle2 } from 'lucide-vue-next';
import { useCandidateStore } from '@/stores/candidateStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { openProtectedCvPdf } from '@/services/candidateService';
import { extractApiError } from '@/services/api';

const candidateStore = useCandidateStore();
const notificationStore = useNotificationStore();
const selectedFile = ref<File | null>(null);

function handleFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;

  if (!file) {
    selectedFile.value = null;
    return;
  }

  if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
    notificationStore.error('Veuillez choisir uniquement un fichier au format PDF (.pdf).');
    input.value = '';
    selectedFile.value = null;
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    notificationStore.error('La taille maximale autorisée pour le CV est de 5 Mo.');
    input.value = '';
    selectedFile.value = null;
    return;
  }

  selectedFile.value = file;
}

async function handleUpload(): Promise<void> {
  if (!selectedFile.value) return;
  try {
    await candidateStore.uploadCv(selectedFile.value);
    selectedFile.value = null;
    notificationStore.success('Votre CV PDF a été enregistré avec succès !');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleOpenCv(download: boolean): Promise<void> {
  const p = candidateStore.profile;
  if (!p) return;
  try {
    await openProtectedCvPdf(p.id, p.cvFileName || 'Mon-CV.pdf', download);
  } catch (error) {
    notificationStore.error(extractApiError(error, 'Impossible de lire le fichier CV.'));
  }
}

onMounted(async () => {
  await candidateStore.loadProfile();
});
</script>

<template>
  <div class="space-y-6 max-w-3xl">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Document professionnel
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Gestion de mon CV (PDF)</h1>
      <p class="text-sm text-slate-500 mt-1">
        Votre CV est stocké de manière sécurisée : seuls vous, les administrateurs et les
        recruteurs auprès desquels vous postulez peuvent le consulter.
      </p>
    </div>

    <!-- CV actuellement enregistré -->
    <div
      v-if="candidateStore.profile?.cvUrl"
      class="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div class="flex items-start gap-3.5">
        <div class="w-11 h-11 rounded-xl bg-emerald-50 text-status-accepted flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-status-accepted">
            CV actif sur votre profil
          </p>
          <p class="text-base font-bold text-brand-navy mt-0.5">
            {{ candidateStore.profile.cvFileName || 'CV.pdf' }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-brand-navy hover:bg-slate-50 cursor-pointer"
          @click="handleOpenCv(false)"
        >
          <Eye class="w-4 h-4 text-brand-sky" />
          <span>Consulter</span>
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl bg-brand-sky px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500 cursor-pointer"
          @click="handleOpenCv(true)"
        >
          <Download class="w-4 h-4" />
          <span>Télécharger</span>
        </button>
      </div>
    </div>

    <!-- Formulaire d'importation / remplacement -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
      @submit.prevent="handleUpload"
    >
      <div class="flex items-center gap-3">
        <FileText class="w-6 h-6 text-brand-sky" />
        <h2 class="text-lg font-bold text-brand-navy">
          {{ candidateStore.profile?.cvUrl ? 'Remplacer mon CV actuel' : 'Importer mon CV PDF' }}
        </h2>
      </div>

      <label
        class="block border-2 border-dashed border-slate-300 hover:border-brand-sky rounded-2xl p-8 text-center cursor-pointer transition bg-slate-50/60"
      >
        <Upload class="w-8 h-8 text-brand-sky mx-auto mb-2" />
        <p class="text-sm font-semibold text-brand-navy">
          {{ selectedFile ? selectedFile.name : 'Cliquez pour sélectionner un fichier PDF' }}
        </p>
        <p class="text-xs text-slate-500 mt-1">Format accepté : PDF uniquement · Taille max : 5 Mo</p>
        <input type="file" accept="application/pdf,.pdf" class="hidden" @change="handleFileChange" />
      </label>

      <button
        type="submit"
        :disabled="!selectedFile || candidateStore.saving"
        class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-50 cursor-pointer"
      >
        <Upload class="w-4 h-4" />
        <span>
          {{
            candidateStore.saving
              ? 'Envoi en cours...'
              : candidateStore.profile?.cvUrl
                ? 'Remplacer mon CV'
                : 'Importer mon CV'
          }}
        </span>
      </button>
    </form>
  </div>
</template>
