<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Save, BadgeCheck, Clock, Upload, Trash2, Loader2 } from 'lucide-vue-next';
import { useRecruiterStore } from '@/stores/recruiterStore';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { fetchReferentialsRequest } from '@/services/authService';
import { extractApiError } from '@/services/api';
import { getInitials } from '@/utils/formatters';
import type { Sector } from '@/types/user';

const recruiterStore = useRecruiterStore();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();

const sectors = ref<Sector[]>([]);
const initialLoading = ref(true);
const selectedLogoName = ref('');

const form = reactive({
  name: '',
  logoUrl: '',
  sectorId: '',
  address: '',
  city: '',
  description: '',
  website: '',
  phone: '',
  contactEmail: '',
});

function populate(): void {
  const c = recruiterStore.company;
  if (!c) return;
  form.name = c.name;
  form.logoUrl = c.logoUrl || '';
  form.sectorId = c.sectorId || '';
  form.address = c.address || '';
  form.city = c.city;
  form.description = c.description || '';
  form.website = c.website || '';
  form.phone = c.phone || '';
  form.contactEmail = c.contactEmail || '';
}

function resizeImageFileToDataUrl(file: File, maxDim = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Impossible de lire le fichier image.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (file.type === 'image/svg+xml') {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Format image non pris en charge.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleLogoFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    notificationStore.error('Veuillez sélectionner une image (PNG, JPG, WEBP ou SVG).');
    input.value = '';
    return;
  }

  if (file.size > 4 * 1024 * 1024) {
    notificationStore.error('La taille maximale du logo est de 4 Mo.');
    input.value = '';
    return;
  }

  try {
    form.logoUrl = await resizeImageFileToDataUrl(file);
    selectedLogoName.value = file.name;
  } catch (err) {
    notificationStore.error(
      err instanceof Error ? err.message : 'Impossible de charger cette image.'
    );
  } finally {
    input.value = '';
  }
}

function removeLogo(): void {
  form.logoUrl = '';
  selectedLogoName.value = '';
}

async function handleSave(): Promise<void> {
  try {
    const updated = await recruiterStore.saveCompany(form);
    if (authStore.user?.recruiterProfile) {
      authStore.user.recruiterProfile.company = updated;
    }
    notificationStore.success('Profil entreprise et logo enregistrés avec succès.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  initialLoading.value = true;
  try {
    const [refs] = await Promise.all([fetchReferentialsRequest(), recruiterStore.loadCompany()]);
    sectors.value = refs.sectors;
    populate();
  } finally {
    initialLoading.value = false;
  }
});
</script>

<template>
  <div class="space-y-6 max-w-4xl">
    <div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Identité employeur
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">Profil entreprise</h1>
      <p class="text-sm text-slate-500 mt-1">
        Ces informations et votre logo sont présentés aux candidats sur vos offres et dans l'annuaire.
      </p>
    </div>

    <div
      v-if="initialLoading"
      class="bg-white rounded-2xl border border-slate-200 py-14 flex items-center justify-center gap-2.5 text-sm font-medium text-slate-600"
    >
      <Loader2 class="w-5 h-5 animate-spin" />
      <span>Chargement du profil entreprise en cours...</span>
    </div>

    <template v-else>
      <!-- Bandeau statut de vérification Admin -->
      <div
        v-if="recruiterStore.company"
        class="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3 text-sm text-slate-700"
      >
        <BadgeCheck
          v-if="recruiterStore.company.verificationStatus === 'VERIFIED'"
          class="w-5 h-5 text-status-accepted shrink-0"
        />
        <Clock v-else class="w-5 h-5 text-status-pending shrink-0" />
        <span>
          <template v-if="recruiterStore.company.verificationStatus === 'VERIFIED'">
            <strong class="text-slate-900">Entreprise vérifiée :</strong> vos nouvelles offres
            d'emploi sont publiées immédiatement.
          </template>
          <template v-else>
            <strong class="text-slate-900">Vérification en attente :</strong> complétez votre profil
            ci-dessous ; un administrateur validera votre entreprise et vos premières offres.
          </template>
        </span>
      </div>

      <form
        class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
        @submit.prevent="handleSave"
      >
        <!-- Import du logo depuis l'ordinateur -->
        <div class="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-100">
          <div
            class="w-18 h-18 rounded-2xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center overflow-hidden shrink-0"
          >
            <img
              v-if="form.logoUrl"
              :src="form.logoUrl"
              :alt="form.name"
              class="w-full h-full object-cover"
            />
            <span v-else>{{ getInitials(form.name || 'FJ') }}</span>
          </div>

          <div class="flex-1 space-y-2">
            <div>
              <p class="text-sm font-bold text-slate-900">Logo de l'entreprise</p>
              <p class="text-xs text-slate-500">
                Importez une image directement depuis votre ordinateur (PNG, JPG, WEBP ou SVG · max 4 Mo).
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <label
                class="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition cursor-pointer"
              >
                <Upload class="w-4 h-4" />
                <span>
                  {{ form.logoUrl ? 'Changer le logo' : 'Charger un logo depuis mon ordinateur' }}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  class="hidden"
                  @change="handleLogoFileChange"
                />
              </label>

              <button
                v-if="form.logoUrl"
                type="button"
                class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-600 hover:border-red-200 cursor-pointer"
                @click="removeLogo"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>

              <span v-if="selectedLogoName" class="text-xs text-slate-500 truncate max-w-52">
                {{ selectedLogoName }}
              </span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              Nom de l'entreprise *
            </label>
            <input
              v-model="form.name"
              type="text"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Secteur d'activité</label>
            <select
              v-model="form.sectorId"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
            >
              <option value="">- Choisir un secteur -</option>
              <option v-for="sector in sectors" :key="sector.id" :value="sector.id">
                {{ sector.name }}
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
            <label class="block text-xs font-semibold text-slate-600 mb-1">Adresse</label>
            <input
              v-model="form.address"
              type="text"
              placeholder="Plateau, Almadies..."
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Site Web</label>
            <input
              v-model="form.website"
              type="url"
              placeholder="https://www.entreprise.sn"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Téléphone</label>
            <input
              v-model="form.phone"
              type="tel"
              placeholder="+221 33 800 00 00"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
            />
          </div>

          <div class="sm:col-span-2">
            <label class="block text-xs font-semibold text-slate-600 mb-1">
              Email professionnel de contact
            </label>
            <input
              v-model="form.contactEmail"
              type="email"
              placeholder="recrutement@entreprise.sn"
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">
            Présentation de l'entreprise
          </label>
          <textarea
            v-model="form.description"
            rows="5"
            placeholder="Décrivez votre activité, votre culture d'entreprise et vos projets..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="recruiterStore.saving"
            class="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition disabled:opacity-60 cursor-pointer"
          >
            <Save class="w-4 h-4" />
            <span>{{ recruiterStore.saving ? 'Enregistrement...' : 'Enregistrer' }}</span>
          </button>
        </div>
      </form>
    </template>
  </div>
</template>
