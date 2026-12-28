<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Plus, Trash2, Save } from 'lucide-vue-next';
import { useCandidateStore } from '@/stores/candidateStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { useAuthStore } from '@/stores/authStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';
import { formatDateFr } from '@/utils/formatters';
import type { Skill } from '@/types/user';

const candidateStore = useCandidateStore();
const notificationStore = useNotificationStore();
const authStore = useAuthStore();

const availableSkills = ref<Skill[]>([]);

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
  skillIds: [] as string[],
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
  form.skillIds = p.skills.map((s) => s.id);
}

function toggleSkill(skillId: string): void {
  if (form.skillIds.includes(skillId)) {
    form.skillIds = form.skillIds.filter((id) => id !== skillId);
  } else {
    form.skillIds.push(skillId);
  }
}

async function handleSaveProfile(): Promise<void> {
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
      skillIds: form.skillIds,
    });

    if (authStore.user && candidateStore.profile) {
      authStore.user.candidateProfile = candidateStore.profile;
    }

    notificationStore.success('Votre profil professionnel a été enregistré.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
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
  const [refs] = await Promise.all([fetchReferentialsRequest(), candidateStore.loadProfile()]);
  availableSkills.value = refs.skills;
  populateForm();
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Mon dossier candidat
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Profil professionnel</h1>
      <p class="text-sm text-slate-500 mt-1">
        Complétez vos informations, compétences, expériences et formations visibles par les
        recruteurs.
      </p>
    </div>

    <!-- 1. Informations générales & Compétences -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
      @submit.prevent="handleSaveProfile"
    >
      <h2 class="text-lg font-bold text-brand-navy">1. Informations personnelles &amp; Liens</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Prénom *</label>
          <input
            v-model="form.firstName"
            type="text"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Nom *</label>
          <input
            v-model="form.lastName"
            type="text"
            required
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Téléphone</label>
          <input
            v-model="form.phone"
            type="tel"
            placeholder="+221 77 000 00 00"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Ville</label>
          <input
            v-model="form.city"
            type="text"
            placeholder="Dakar"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Adresse</label>
          <input
            v-model="form.address"
            type="text"
            placeholder="Quartier, Rue..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
          placeholder="Présentez votre parcours, vos spécialités et ce que vous recherchez..."
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">LinkedIn</label>
          <input
            v-model="form.linkedinUrl"
            type="url"
            placeholder="https://linkedin.com/in/..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">GitHub</label>
          <input
            v-model="form.githubUrl"
            type="url"
            placeholder="https://github.com/..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Portfolio</label>
          <input
            v-model="form.portfolioUrl"
            type="url"
            placeholder="https://..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>
      </div>

      <!-- Sélection des compétences -->
      <div class="pt-4 border-t border-slate-100">
        <label class="block text-sm font-bold text-brand-navy mb-2">
          Compétences ({{ form.skillIds.length }} sélectionnée(s))
        </label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="skill in availableSkills"
            :key="skill.id"
            type="button"
            class="rounded-full px-3 py-1 text-xs font-semibold border transition cursor-pointer"
            :class="
              form.skillIds.includes(skill.id)
                ? 'bg-brand-navy text-white border-brand-navy'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-brand-sky'
            "
            @click="toggleSkill(skill.id)"
          >
            {{ skill.name }}
          </button>
        </div>
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="candidateStore.saving"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
        >
          <Save class="w-4 h-4" />
          <span>{{ candidateStore.saving ? 'Enregistrement...' : 'Enregistrer mon profil' }}</span>
        </button>
      </div>
    </form>

    <!-- 2. Expériences professionnelles -->
    <section class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <h2 class="text-lg font-bold text-brand-navy">2. Expériences professionnelles</h2>

      <div v-if="candidateStore.profile?.experiences.length" class="space-y-3">
        <div
          v-for="exp in candidateStore.profile.experiences"
          :key="exp.id"
          class="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4"
        >
          <div>
            <p class="font-bold text-brand-navy">{{ exp.title }}</p>
            <p class="text-xs font-medium text-brand-sky">
              {{ exp.companyName }}
              <span v-if="exp.location">· {{ exp.location }}</span>
            </p>
            <p class="text-xs text-slate-500 mt-0.5">
              {{ formatDateFr(exp.startDate) }} —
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
            placeholder="Ville (ex: Dakar)"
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
          class="inline-flex items-center gap-1.5 rounded-xl bg-brand-sky px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Ajouter cette expérience</span>
        </button>
      </form>
    </section>

    <!-- 3. Formations -->
    <section class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <h2 class="text-lg font-bold text-brand-navy">3. Diplômes &amp; Formations</h2>

      <div v-if="candidateStore.profile?.educations.length" class="space-y-3">
        <div
          v-for="edu in candidateStore.profile.educations"
          :key="edu.id"
          class="rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4"
        >
          <div>
            <p class="font-bold text-brand-navy">{{ edu.degree }}</p>
            <p class="text-xs font-medium text-brand-sky">
              {{ edu.school }}
              <span v-if="edu.fieldOfStudy">· {{ edu.fieldOfStudy }}</span>
            </p>
            <p class="text-xs text-slate-500 mt-0.5">
              {{ formatDateFr(edu.startDate) }} — {{ formatDateFr(edu.endDate) }}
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
          class="inline-flex items-center gap-1.5 rounded-xl bg-brand-sky px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Ajouter cette formation</span>
        </button>
      </form>
    </section>
  </div>
</template>
