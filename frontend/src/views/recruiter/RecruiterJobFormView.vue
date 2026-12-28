<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Save } from 'lucide-vue-next';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';
import { CONTRACT_LABELS, EXPERIENCE_LABELS } from '@/utils/formatters';
import type { JobCategory, Skill } from '@/types/user';

const route = useRoute();
const router = useRouter();
const recruiterStore = useRecruiterStore();
const notificationStore = useNotificationStore();

const jobId = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''));
const isEdit = computed(() => Boolean(jobId.value));

const categories = ref<JobCategory[]>([]);
const skills = ref<Skill[]>([]);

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
  skillIds: [] as string[],
});

function toggleSkill(id: string): void {
  if (form.skillIds.includes(id)) {
    form.skillIds = form.skillIds.filter((s) => s !== id);
  } else {
    form.skillIds.push(id);
  }
}

async function handleSubmit(): Promise<void> {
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
  const refs = await fetchReferentialsRequest();
  categories.value = refs.categories;
  skills.value = refs.skills;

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
      form.skillIds = job.skills.map((s) => s.id);
    } catch (error) {
      notificationStore.error(extractApiError(error));
      await router.push('/recruteur/offres');
    }
  }
});
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <RouterLink
      to="/recruteur/offres"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-navy"
    >
      <ArrowLeft class="w-4 h-4" />
      <span>Retour à mes offres</span>
    </RouterLink>

    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        {{ isEdit ? "Édition d'annonce" : 'Nouvelle annonce' }}
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
        {{ isEdit ? "Modifier l'offre d'emploi" : "Publier une offre d'emploi" }}
      </h1>
    </div>

    <form
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
          <select
            v-model="form.categoryId"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
          >
            <option value="">— Choisir une catégorie —</option>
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Type de contrat *</label>
          <select
            v-model="form.contractType"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Devise</label>
          <select
            v-model="form.currency"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <div>
        <label class="block text-sm font-bold text-brand-navy mb-2">
          Compétences requises ({{ form.skillIds.length }} sélectionnée(s))
        </label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="skill in skills"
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
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
        >
          <Save class="w-4 h-4" />
          <span>{{ isEdit ? 'Enregistrer les modifications' : "Publier l'offre" }}</span>
        </button>
      </div>
    </form>
  </div>
</template>
