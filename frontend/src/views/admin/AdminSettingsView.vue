<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Plus, Trash2, Save } from 'lucide-vue-next';
import { useAdminStore } from '@/stores/adminStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';

const adminStore = useAdminStore();
const notificationStore = useNotificationStore();

const settingsForm = reactive({
  default_currency: 'FCFA',
  auto_publish_verified_companies: 'true',
  max_cv_size_mb: '5',
});

const newSector = ref('');
const newCategory = ref('');
const newSkill = ref('');

function syncForm(): void {
  for (const item of adminStore.settingsData?.settings ?? []) {
    if (item.key in settingsForm) {
      settingsForm[item.key as keyof typeof settingsForm] = item.value;
    }
  }
}

async function handleSaveSettings(): Promise<void> {
  try {
    await adminStore.saveSettings({ ...settingsForm });
    notificationStore.success('Paramètres généraux enregistrés.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleAdd(kind: 'sector' | 'category' | 'skill'): Promise<void> {
  const value =
    kind === 'sector'
      ? newSector.value
      : kind === 'category'
        ? newCategory.value
        : newSkill.value;

  if (!value.trim()) return;
  try {
    await adminStore.addReferential(kind, value.trim());
    if (kind === 'sector') newSector.value = '';
    if (kind === 'category') newCategory.value = '';
    if (kind === 'skill') newSkill.value = '';
    notificationStore.success('Élément ajouté.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

async function handleRemove(kind: 'sector' | 'category' | 'skill', id: string): Promise<void> {
  try {
    await adminStore.removeReferential(kind, id);
    notificationStore.success('Élément supprimé.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  await adminStore.loadSettings();
  syncForm();
});
</script>

<template>
  <div class="space-y-8">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Configuration Globale
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">
        Paramètres de la plateforme
      </h1>
      <p class="text-sm text-slate-500 mt-1">
        Configurez les règles générales et administrez les secteurs, catégories d'emploi et
        compétences.
      </p>
    </div>

    <!-- 1. Paramètres généraux -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
      @submit.prevent="handleSaveSettings"
    >
      <h2 class="text-base font-bold text-brand-navy">1. Paramètres généraux</h2>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Devise par défaut des salaires
          </label>
          <select
            v-model="settingsForm.default_currency"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="FCFA">FCFA</option>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Publication directe (entreprises vérifiées)
          </label>
          <select
            v-model="settingsForm.auto_publish_verified_companies"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="true">Activée (recommandé)</option>
            <option value="false">Désactivée (validation Admin systématique)</option>
          </select>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Taille maximale CV PDF (Mo)
          </label>
          <input
            v-model="settingsForm.max_cv_size_mb"
            type="number"
            min="1"
            max="20"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-5 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light cursor-pointer"
        >
          <Save class="w-4 h-4" />
          <span>Enregistrer les paramètres</span>
        </button>
      </div>
    </form>

    <!-- 2. Secteurs, Catégories et Compétences -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Secteurs -->
      <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 class="text-base font-bold text-brand-navy">
          Secteurs d'activité ({{ adminStore.settingsData?.sectors.length ?? 0 }})
        </h2>
        <form class="flex gap-2" @submit.prevent="handleAdd('sector')">
          <input
            v-model="newSector"
            type="text"
            placeholder="Nouveau secteur..."
            class="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            class="rounded-xl bg-brand-sky px-3 py-1.5 text-white cursor-pointer"
          >
            <Plus class="w-4 h-4" />
          </button>
        </form>
        <ul class="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
          <li
            v-for="item in adminStore.settingsData?.sectors ?? []"
            :key="item.id"
            class="py-2 flex items-center justify-between gap-2"
          >
            <span class="font-medium text-slate-700">{{ item.name }}</span>
            <button
              type="button"
              class="text-slate-400 hover:text-red-600 cursor-pointer"
              @click="handleRemove('sector', item.id)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </li>
        </ul>
      </section>

      <!-- Catégories d'emploi -->
      <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 class="text-base font-bold text-brand-navy">
          Catégories d'emploi ({{ adminStore.settingsData?.categories.length ?? 0 }})
        </h2>
        <form class="flex gap-2" @submit.prevent="handleAdd('category')">
          <input
            v-model="newCategory"
            type="text"
            placeholder="Nouvelle catégorie..."
            class="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            class="rounded-xl bg-brand-sky px-3 py-1.5 text-white cursor-pointer"
          >
            <Plus class="w-4 h-4" />
          </button>
        </form>
        <ul class="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
          <li
            v-for="item in adminStore.settingsData?.categories ?? []"
            :key="item.id"
            class="py-2 flex items-center justify-between gap-2"
          >
            <span class="font-medium text-slate-700">{{ item.name }}</span>
            <button
              type="button"
              class="text-slate-400 hover:text-red-600 cursor-pointer"
              @click="handleRemove('category', item.id)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </li>
        </ul>
      </section>

      <!-- Compétences -->
      <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 class="text-base font-bold text-brand-navy">
          Compétences ({{ adminStore.settingsData?.skills.length ?? 0 }})
        </h2>
        <form class="flex gap-2" @submit.prevent="handleAdd('skill')">
          <input
            v-model="newSkill"
            type="text"
            placeholder="Nouvelle compétence..."
            class="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            class="rounded-xl bg-brand-sky px-3 py-1.5 text-white cursor-pointer"
          >
            <Plus class="w-4 h-4" />
          </button>
        </form>
        <ul class="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
          <li
            v-for="item in adminStore.settingsData?.skills ?? []"
            :key="item.id"
            class="py-2 flex items-center justify-between gap-2"
          >
            <span class="font-medium text-slate-700">{{ item.name }}</span>
            <button
              type="button"
              class="text-slate-400 hover:text-red-600 cursor-pointer"
              @click="handleRemove('skill', item.id)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
