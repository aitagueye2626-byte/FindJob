<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Save, BadgeCheck, Clock } from 'lucide-vue-next';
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

async function handleSave(): Promise<void> {
  try {
    const updated = await recruiterStore.saveCompany(form);
    if (authStore.user?.recruiterProfile) {
      authStore.user.recruiterProfile.company = updated;
    }
    notificationStore.success('Profil entreprise enregistré avec succès.');
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

onMounted(async () => {
  const [refs] = await Promise.all([fetchReferentialsRequest(), recruiterStore.loadCompany()]);
  sectors.value = refs.sectors;
  populate();
});
</script>

<template>
  <div class="space-y-6 max-w-4xl">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Identité employeur
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Profil entreprise</h1>
      <p class="text-sm text-slate-500 mt-1">
        Ces informations sont présentées aux candidats sur vos offres et dans l'annuaire.
      </p>
    </div>

    <!-- Bandeau statut de vérification Admin -->
    <div
      v-if="recruiterStore.company"
      class="rounded-2xl border p-4 flex items-center gap-3 text-sm"
      :class="
        recruiterStore.company.verificationStatus === 'VERIFIED'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
          : 'border-amber-200 bg-amber-50 text-amber-900'
      "
    >
      <BadgeCheck
        v-if="recruiterStore.company.verificationStatus === 'VERIFIED'"
        class="w-5 h-5 text-status-accepted shrink-0"
      />
      <Clock v-else class="w-5 h-5 text-status-pending shrink-0" />
      <span>
        <template v-if="recruiterStore.company.verificationStatus === 'VERIFIED'">
          <strong>Entreprise vérifiée :</strong> vos nouvelles offres d'emploi sont publiées
          immédiatement.
        </template>
        <template v-else>
          <strong>Vérification en attente :</strong> complétez votre profil ci-dessous ; un
          administrateur validera votre entreprise et vos premières offres.
        </template>
      </span>
    </div>

    <form
      class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5"
      @submit.prevent="handleSave"
    >
      <div class="flex items-center gap-4 pb-4 border-b border-slate-100">
        <div
          class="w-16 h-16 rounded-2xl bg-brand-navy text-white font-bold text-lg flex items-center justify-center overflow-hidden shrink-0"
        >
          <img
            v-if="form.logoUrl"
            :src="form.logoUrl"
            :alt="form.name"
            class="w-full h-full object-cover"
          />
          <span v-else>{{ getInitials(form.name || 'FJ') }}</span>
        </div>
        <div class="flex-1">
          <label class="block text-xs font-semibold text-slate-600 mb-1">URL du logo</label>
          <input
            v-model="form.logoUrl"
            type="url"
            placeholder="https://..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-brand-sky focus:outline-none"
          />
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Secteur d'activité</label>
          <select
            v-model="form.sectorId"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-brand-sky focus:outline-none"
          >
            <option value="">— Choisir un secteur —</option>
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Adresse</label>
          <input
            v-model="form.address"
            type="text"
            placeholder="Plateau, Almadies..."
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Site Web</label>
          <input
            v-model="form.website"
            type="url"
            placeholder="https://www.entreprise.sn"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Téléphone</label>
          <input
            v-model="form.phone"
            type="tel"
            placeholder="+221 33 800 00 00"
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
            class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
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
          class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="recruiterStore.saving"
          class="inline-flex items-center gap-2 rounded-xl bg-brand-navy px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-navy-light transition disabled:opacity-60 cursor-pointer"
        >
          <Save class="w-4 h-4" />
          <span>{{ recruiterStore.saving ? 'Enregistrement...' : 'Enregistrer' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>
