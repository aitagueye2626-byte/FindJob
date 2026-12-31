<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import {
  Plus,
  Trash2,
  Save,
  X,
  FileText,
  Upload,
  Eye,
  Download,
  CheckCircle2,
  Loader2,
} from 'lucide-vue-next';
import { useCandidateStore } from '@/stores/candidateStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useAuthStore } from '@/stores/authStore';
import { openProtectedCvPdf } from '@/services/candidateService';
import { extractApiError } from '@/services/api';
import { formatDateFr } from '@/utils/formatters';

const candidateStore = useCandidateStore();
const notificationStore = useNotificationStore();
const authStore = useAuthStore();

const newSkillInput = ref('');
const selectedCvFile = ref<File | null>(null);
const initialLoading = ref(true);

const form = reactive({
  firstName: '',
  lastName: '',
  photoUrl: '',
  phone: '',
  address: '',
  city: '',
  bio: '',
  languagesInput: '',
  linkedinUrl: '',
  githubUrl: '',
  portfolioUrl: '',
  skillNames: [] as string[],
});

const expForm = reactive({
  title: '',
  companyName: '',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  description: '',
});

const eduForm = reactive({
  degree: '',
  school: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: '',
  description: '',
});

function populateForm(): void {
  const p = candidateStore.profile;
  if (!p) return;
  form.firstName = p.firstName;
  form.lastName = p.lastName;
  form.photoUrl = p.photoUrl || '';
  form.phone = p.phone || '';
  form.address = p.address || '';
  form.city = p.city || '';
  form.bio = p.bio || '';
  form.languagesInput = (p.languages || []).join(', ');
  form.linkedinUrl = p.linkedinUrl || '';
  form.githubUrl = p.githubUrl || '';
  form.portfolioUrl = p.portfolioUrl || '';
  form.skillNames = p.skills.map((s) => s.name);
}

function addTypedSkills(): void {
  const parts = newSkillInput.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const part of parts) {
    const exists = form.skillNames.some((s) => s.toLowerCase() === part.toLowerCase());
    if (!exists) {
      form.skillNames.push(part);
    }
  }
  newSkillInput.value = '';
}

function removeTypedSkill(index: number): void {
  form.skillNames.splice(index, 1);
}

async function handleSaveProfile(): Promise<void> {
  if (newSkillInput.value.trim()) {
    addTypedSkills();
  }
  try {
    const languages = form.languagesInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    await candidateStore.saveProfile({
      firstName: form.firstName,
      lastName: form.lastName,
      photoUrl: form.photoUrl,
      phone: form.phone,
      address: form.address,
      city: form.city,
      bio: form.bio,
      languages,
      linkedinUrl: form.linkedinUrl,
      githubUrl: form.githubUrl,
      portfolioUrl: form.portfolioUrl,
      skillNames: form.skillNames,
    });

    if (authStore.user && candidateStore.profile) {
      authStore.user.candidateProfile = candidateStore.profile;
    }

    populateForm();
    notificationStore.success('Votre profil professionnel a été enregistré en base de données.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

function handleCvFileChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;

  if (!file) {
    selectedCvFile.value = null;
    return;
  }

  if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) {
    notificationStore.error('Veuillez choisir uniquement un fichier au format PDF (.pdf).');
    input.value = '';
    selectedCvFile.value = null;
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    notificationStore.error('La taille maximale autorisée pour le CV est de 5 Mo.');
    input.value = '';
    selectedCvFile.value = null;
    return;
  }

  selectedCvFile.value = file;
}

async function handleUploadCv(): Promise<void> {
  if (!selectedCvFile.value) return;
  try {
    await candidateStore.uploadCv(selectedCvFile.value);
    selectedCvFile.value = null;
    notificationStore.success('Votre CV PDF a été enregistré avec succès.');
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

async function handleAddExperience(): Promise<void> {
  try {
    await candidateStore.addExperience({
      ...expForm,
      endDate: expForm.isCurrent || !expForm.endDate ? null : expForm.endDate,
    });
    expForm.title = '';
    expForm.companyName = '';
    expForm.location = '';
    expForm.startDate = '';
    expForm.endDate = '';
    expForm.isCurrent = false;
    expForm.description = '';
    notificationStore.success('Expérience professionnelle ajoutée.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleAddEducation(): Promise<void> {
  try {
    await candidateStore.addEducation({
      ...eduForm,
      endDate: eduForm.endDate || null,
    });
    eduForm.degree = '';
    eduForm.school = '';
    eduForm.fieldOfStudy = '';
    eduForm.startDate = '';
    eduForm.endDate = '';
    eduForm.description = '';
    notificationStore.success('Formation ajoutée.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    await candidateStore.loadProfile();
    populateForm();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Mon dossier candidat
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Profil professionnel</h1>
      <p class="text-sm text-slate-500 mt-1">
        Gérez vos informations, saisissez vos compétences et importez votre CV PDF au même endroit.
      </p>
    </div>

    <div
      v-if="initialLoading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement de votre profil professionnel en cours...</span>
    </div>

    <template v-else>
    <!-- 1. Informations personnelles & saisie libre des compétences -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
      @submit.prevent="handleSaveProfile"
    >
      <h2 class="text-lg font-bold text-slate-900">1. Informations personnelles &amp; Compétences</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Prénom *</label>
          <input
            v-model="form.firstName"
            type="text"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nom *</label>
          <input
            v-model="form.lastName"
            type="text"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Téléphone</label>
          <input
            v-model="form.phone"
            type="tel"
            placeholder="+221 77 000 00 00"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Ville</label>
          <input
            v-model="form.city"
            type="text"
            placeholder="Dakar"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Adresse</label>
          <input
            v-model="form.address"
            type="text"
            placeholder="Quartier, Rue..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            URL Photo de profil (optionnel)
          </label>
          <input
            v-model="form.photoUrl"
            type="url"
            placeholder="https://..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">
          Biographie professionnelle
        </label>
        <textarea
          v-model="form.bio"
          rows="4"
          placeholder="Présentez votre parcours, vos spécialités et le poste recherché..."
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">
          Langues parlées (séparées par des virgules)
        </label>
        <input
          v-model="form.languagesInput"
          type="text"
          placeholder="Français, Wolof, Anglais"
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">LinkedIn</label>
          <input
            v-model="form.linkedinUrl"
            type="url"
            placeholder="https://linkedin.com/in/..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">GitHub</label>
          <input
            v-model="form.githubUrl"
            type="url"
            placeholder="https://github.com/..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Portfolio</label>
          <input
            v-model="form.portfolioUrl"
            type="url"
            placeholder="https://..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
      </div>

      <!-- Saisie libre des compétences par le candidat -->
      <div class="pt-4 border-t border-slate-100 space-y-3">
        <div>
          <label class="block text-sm font-bold text-slate-900">
            Mes compétences ({{ form.skillNames.length }})
          </label>
          <p class="text-xs text-slate-500 mt-0.5">
            Saisissez librement vos compétences (appuyez sur Entrée ou cliquez sur Ajouter).
          </p>
        </div>

        <div class="flex gap-2">
          <input
            v-model="newSkillInput"
            type="text"
            placeholder="Ex : Vue.js, Comptabilité, Gestion de projet, Python..."
            class="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-600 focus:outline-none"
            @keydown.enter.prevent="addTypedSkills"
          />
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
            @click="addTypedSkills"
          >
            <Plus class="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </div>

        <div v-if="form.skillNames.length > 0" class="flex flex-wrap gap-2">
          <span
            v-for="(skillName, idx) in form.skillNames"
            :key="skillName"
            class="inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-white px-3 py-1 text-xs font-medium"
          >
            <span>{{ skillName }}</span>
            <button
              type="button"
              class="text-slate-300 hover:text-white cursor-pointer"
              :aria-label="`Retirer ${skillName}`"
              @click="removeTypedSkill(idx)"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </span>
        </div>
        <p v-else class="text-xs text-slate-400">
          Aucune compétence ajoutée pour le moment.
        </p>
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="candidateStore.saving"
          class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
        >
          <Save class="w-4 h-4" />
          <span>{{ candidateStore.saving ? 'Enregistrement...' : 'Enregistrer mon profil' }}</span>
        </button>
      </div>
    </form>

    <!-- 2. Gestion du CV PDF directement intégrée au Profil professionnel -->
    <section
      id="mon-cv"
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
    >
      <div class="flex items-center gap-2.5">
        <FileText class="w-5 h-5 text-slate-700" />
        <div>
          <h2 class="text-lg font-bold text-slate-900">2. Mon CV (PDF)</h2>
          <p class="text-xs text-slate-500">
            Votre CV est transmis uniquement aux entreprises auprès desquelles vous postulez.
          </p>
        </div>
      </div>

      <div
        v-if="candidateStore.profile?.cvUrl"
        class="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div class="flex items-center gap-3">
          <CheckCircle2 class="w-5 h-5 text-status-accepted shrink-0" />
          <div>
            <p class="text-xs font-medium text-slate-500">CV enregistré sur votre profil</p>
            <p class="text-sm font-bold text-slate-900">
              {{ candidateStore.profile.cvFileName || 'CV.pdf' }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
            @click="handleOpenCv(false)"
          >
            <Eye class="w-3.5 h-3.5" />
            <span>Consulter</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            @click="handleOpenCv(true)"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Télécharger</span>
          </button>
        </div>
      </div>

      <form class="space-y-4" @submit.prevent="handleUploadCv">
        <label
          class="block border border-dashed border-slate-300 hover:border-slate-500 rounded-xl p-6 text-center cursor-pointer transition bg-slate-50/60"
        >
          <Upload class="w-6 h-6 text-slate-500 mx-auto mb-2" />
          <p class="text-sm font-semibold text-slate-800">
            {{
              selectedCvFile
                ? selectedCvFile.name
                : candidateStore.profile?.cvUrl
                  ? 'Cliquez ici pour remplacer votre CV PDF'
                  : 'Cliquez ici pour sélectionner votre CV au format PDF'
            }}
          </p>
          <p class="text-xs text-slate-500 mt-1">Format PDF uniquement · Taille maximale : 5 Mo</p>
          <input
            type="file"
            accept="application/pdf,.pdf"
            class="hidden"
            @change="handleCvFileChange"
          />
        </label>

        <div v-if="selectedCvFile" class="flex justify-end">
          <button
            type="submit"
            :disabled="candidateStore.saving"
            class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition disabled:opacity-50 cursor-pointer"
          >
            <Upload class="w-3.5 h-3.5" />
            <span>
              {{ candidateStore.saving ? 'Envoi en cours...' : 'Enregistrer ce CV PDF' }}
            </span>
          </button>
        </div>
      </form>
    </section>

    <!-- 3. Expériences professionnelles -->
    <section class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
      <h2 class="text-lg font-bold text-slate-900">3. Expériences professionnelles</h2>

      <div v-if="candidateStore.profile?.experiences.length" class="space-y-3">
        <div
          v-for="exp in candidateStore.profile.experiences"
          :key="exp.id"
          class="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4"
        >
          <div>
            <p class="font-bold text-slate-900">{{ exp.title }}</p>
            <p class="text-xs font-medium text-slate-600">
              {{ exp.companyName }}
              <span v-if="exp.location">· {{ exp.location }}</span>
            </p>
            <p class="text-xs text-slate-500 mt-0.5">
              {{ formatDateFr(exp.startDate) }} -
              {{ exp.isCurrent ? 'Poste actuel' : formatDateFr(exp.endDate) }}
            </p>
            <p v-if="exp.description" class="text-xs text-slate-600 mt-2">
              {{ exp.description }}
            </p>
          </div>
          <button
            type="button"
            class="text-slate-400 hover:text-red-600 p-1.5 cursor-pointer"
            aria-label="Supprimer l'expérience"
            @click="candidateStore.removeExperience(exp.id)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>

      <form class="rounded-xl bg-slate-50 p-4 space-y-3" @submit.prevent="handleAddExperience">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Ajouter une expérience
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            v-model="expForm.title"
            type="text"
            required
            placeholder="Intitulé du poste *"
            class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            v-model="expForm.companyName"
            type="text"
            required
            placeholder="Entreprise *"
            class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            v-model="expForm.location"
            type="text"
            placeholder="Ville (ex : Dakar)"
            class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div>
            <label class="block text-[11px] text-slate-500 mb-0.5">Date de début *</label>
            <input
              v-model="expForm.startDate"
              type="date"
              required
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-[11px] text-slate-500 mb-0.5">Date de fin</label>
            <input
              v-model="expForm.endDate"
              type="date"
              :disabled="expForm.isCurrent"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-50"
            />
          </div>
          <label class="inline-flex items-center gap-2 text-xs font-medium text-slate-700 pt-4">
            <input v-model="expForm.isCurrent" type="checkbox" class="rounded" />
            <span>J'occupe actuellement ce poste</span>
          </label>
        </div>
        <textarea
          v-model="expForm.description"
          rows="2"
          placeholder="Missions et réalisations principales..."
          class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          class="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Ajouter cette expérience</span>
        </button>
      </form>
    </section>

    <!-- 4. Formations -->
    <section class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
      <h2 class="text-lg font-bold text-slate-900">4. Diplômes &amp; Formations</h2>

      <div v-if="candidateStore.profile?.educations.length" class="space-y-3">
        <div
          v-for="edu in candidateStore.profile.educations"
          :key="edu.id"
          class="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4"
        >
          <div>
            <p class="font-bold text-slate-900">{{ edu.degree }}</p>
            <p class="text-xs font-medium text-slate-600">
              {{ edu.school }}
              <span v-if="edu.fieldOfStudy">· {{ edu.fieldOfStudy }}</span>
            </p>
            <p class="text-xs text-slate-500 mt-0.5">
              {{ formatDateFr(edu.startDate) }} - {{ formatDateFr(edu.endDate) }}
            </p>
          </div>
          <button
            type="button"
            class="text-slate-400 hover:text-red-600 p-1.5 cursor-pointer"
            aria-label="Supprimer la formation"
            @click="candidateStore.removeEducation(edu.id)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>

      <form class="rounded-xl bg-slate-50 p-4 space-y-3" @submit.prevent="handleAddEducation">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-500">
          Ajouter une formation
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            v-model="eduForm.degree"
            type="text"
            required
            placeholder="Diplôme / Certification *"
            class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            v-model="eduForm.school"
            type="text"
            required
            placeholder="École / Université *"
            class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            v-model="eduForm.fieldOfStudy"
            type="text"
            placeholder="Domaine d'étude"
            class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] text-slate-500 mb-0.5">Date de début *</label>
            <input
              v-model="eduForm.startDate"
              type="date"
              required
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-[11px] text-slate-500 mb-0.5">Date de fin</label>
            <input
              v-model="eduForm.endDate"
              type="date"
              class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          class="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Ajouter cette formation</span>
        </button>
      </form>
    </section>
    </template>
  </div>
</template>
