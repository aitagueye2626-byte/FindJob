<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Plus, Save, X, Loader2 } from 'lucide-vue-next';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';
import { CONTRACT_LABELS, EXPERIENCE_LABELS } from '@/utils/formatters';
import type { JobCategory } from '@/types/user';

const route = useRoute();
const router = useRouter();
const recruiterStore = useRecruiterStore();
const notificationStore = useNotificationStore();

const jobId = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''));
const isEdit = computed(() => Boolean(jobId.value));

const categories = ref<JobCategory[]>([]);
const newSkillInput = ref('');
const initialLoading = ref(true);

const form = reactive({
  title: '',
  categoryId: '',
  city: 'Dakar',
  contractType: 'CDI',
  experienceLevel: 'JUNIOR',
  salaryMin: '',
  salaryMax: '',
  currency: 'FCFA',
  deadline: '',
  description: '',
  missions: '',
  skillNames: [] as string[],
});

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

function removeSkill(index: number): void {
  form.skillNames.splice(index, 1);
}

async function handleSubmit(): Promise<void> {
  if (newSkillInput.value.trim()) {
    addTypedSkills();
  }
  try {
    const payload = {
      ...form,
      salaryMin: form.salaryMin !== '' ? Number(form.salaryMin) : null,
      salaryMax: form.salaryMax !== '' ? Number(form.salaryMax) : null,
      deadline: form.deadline || null,
    };

    if (isEdit.value) {
      await recruiterStore.updateJob(jobId.value, payload);
      notificationStore.success("L'offre a été mise à jour.");
    } else {
      const res = await recruiterStore.createJob(payload);
      notificationStore.success(res.message || 'Offre créée avec succès.');
    }

    await router.push('/recruteur/offres');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    const refs = await fetchReferentialsRequest();
    categories.value = refs.categories;

    if (isEdit.value) {
      try {
        const job = await recruiterStore.loadJobById(jobId.value);
        form.title = job.title;
        form.categoryId = job.categoryId || '';
        form.city = job.city;
        form.contractType = job.contractType;
        form.experienceLevel = job.experienceLevel;
        form.salaryMin = job.salaryMin !== null ? String(job.salaryMin) : '';
        form.salaryMax = job.salaryMax !== null ? String(job.salaryMax) : '';
        form.currency = job.currency || 'FCFA';
        form.deadline = job.deadline ? job.deadline.slice(0, 10) : '';
        form.description = job.description;
        form.missions = job.missions;
        form.skillNames = job.skills.map((s) => s.name);
      } catch (error) {
        notificationStore.error(extractApiError(error));
        await router.push('/recruteur/offres');
      }
    }
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <RouterLink
      to="/recruteur/offres"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
    >
      <ArrowLeft class="w-4 h-4" />
      <span>Retour à mes offres</span>
    </RouterLink>

    <div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {{ isEdit ? "Édition d'annonce" : 'Nouvelle annonce' }}
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
        {{ isEdit ? "Modifier l'offre d'emploi" : "Publier une offre d'emploi" }}
      </h1>
    </div>

    <div
      v-if="initialLoading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement du formulaire en cours...</span>
    </div>

    <form
      v-else
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
      @submit.prevent="handleSubmit"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Intitulé du poste *
          </label>
          <input
            v-model="form.title"
            type="text"
            required
            placeholder="Ex : Développeur Fullstack Vue.js / Node.js"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
          <select
            v-model="form.categoryId"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
          >
            <option value="">- Choisir une catégorie -</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Ville *</label>
          <input
            v-model="form.city"
            type="text"
            required
            placeholder="Dakar"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Type de contrat *</label>
          <select
            v-model="form.contractType"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
          >
            <option v-for="(label, code) in CONTRACT_LABELS" :key="code" :value="code">
              {{ label }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Niveau d'expérience *
          </label>
          <select
            v-model="form.experienceLevel"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
          >
            <option v-for="(label, code) in EXPERIENCE_LABELS" :key="code" :value="code">
              {{ label }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Salaire minimum ({{ form.currency }})
          </label>
          <input
            v-model="form.salaryMin"
            type="number"
            min="0"
            step="10000"
            placeholder="Ex : 400000"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Salaire maximum ({{ form.currency }})
          </label>
          <input
            v-model="form.salaryMax"
            type="number"
            min="0"
            step="10000"
            placeholder="Ex : 650000"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Devise</label>
          <select
            v-model="form.currency"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
          >
            <option value="FCFA">FCFA</option>
            <option value="EUR">EUR (€)</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Date limite de candidature
          </label>
          <input
            v-model="form.deadline"
            type="date"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">
          Description du poste *
        </label>
        <textarea
          v-model="form.description"
          rows="4"
          required
          placeholder="Contexte du recrutement, équipe, environnement de travail..."
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">
          Missions principales *
        </label>
        <textarea
          v-model="form.missions"
          rows="4"
          required
          placeholder="- Concevoir et maintenir...\n- Collaborer avec..."
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
        />
      </div>

      <div class="space-y-2.5">
        <div>
          <label class="block text-xs font-semibold text-slate-600">
            Compétences recherchées pour ce poste (saisie libre)
          </label>
          <p class="text-[11px] text-slate-500 mt-0.5">
            Saisissez librement les compétences attendues pour cette offre (séparées par des virgules ou avec Entrée).
          </p>
        </div>
        <div class="flex gap-2">
          <input
            v-model="newSkillInput"
            type="text"
            placeholder="Ex : Vue.js, TypeScript, Comptabilité, Gestion de projet..."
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

        <div v-if="form.skillNames.length > 0" class="flex flex-wrap gap-2 pt-1">
          <span
            v-for="(skillName, idx) in form.skillNames"
            :key="skillName"
            class="inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-white px-3 py-1 text-xs font-medium"
          >
            <span>{{ skillName }}</span>
            <button
              type="button"
              class="text-slate-300 hover:text-white cursor-pointer"
              @click="removeSkill(idx)"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </span>
        </div>
      </div>

      <div class="flex justify-end gap-3 pt-2">
        <RouterLink
          to="/recruteur/offres"
          class="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Annuler
        </RouterLink>
        <button
          type="submit"
          :disabled="recruiterStore.saving"
          class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
        >
          <Save class="w-4 h-4" />
          <span>{{ isEdit ? 'Enregistrer les modifications' : "Publier l'offre" }}</span>
        </button>
      </div>
    </form>
  </div>
</template>
