<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { Search, Ban, CheckCircle2, Trash2, Pencil, X } from 'lucide-vue-next';
import ConfirmModal from '@/components/admin/ConfirmModal.vue';
import { useAdminStore } from '@/stores/adminStore';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { extractApiError } from '@/services/api';
import { formatDateFr } from '@/utils/formatters';
import type { AdminUserItem } from '@/types/admin';

const adminStore = useAdminStore();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();

const q = ref('');
const roleFilter = ref('');
const statusFilter = ref('');

const editingUser = ref<AdminUserItem | null>(null);
const editForm = reactive({
  firstName: '',
  lastName: '',
  city: '',
  position: '',
});

const confirmState = reactive<{
  open: boolean;
  mode: 'suspend' | 'delete';
  user: AdminUserItem | null;
}>({
  open: false,
  mode: 'suspend',
  user: null,
});

function displayUserName(u: AdminUserItem): string {
  if (u.candidateProfile) {
    return `${u.candidateProfile.firstName} ${u.candidateProfile.lastName}`;
  }
  if (u.recruiterProfile) {
    return `${u.recruiterProfile.firstName} ${u.recruiterProfile.lastName}`;
  }
  return 'Administrateur';
}

async function applyFilters(): Promise<void> {
  await adminStore.loadUsers({
    q: q.value.trim() || undefined,
    role: roleFilter.value || undefined,
    status: statusFilter.value || undefined,
  });
}

function openEditModal(u: AdminUserItem): void {
  editingUser.value = u;
  editForm.firstName =
    u.candidateProfile?.firstName || u.recruiterProfile?.firstName || '';
  editForm.lastName =
    u.candidateProfile?.lastName || u.recruiterProfile?.lastName || '';
  editForm.city = u.candidateProfile?.city || '';
  editForm.position = u.recruiterProfile?.position || '';
}

async function handleSaveEdit(): Promise<void> {
  if (!editingUser.value) return;
  try {
    await adminStore.updateUser(editingUser.value.id, editForm);
    notificationStore.success('Informations utilisateur mises à jour.');
    editingUser.value = null;
  } catch (error) {
    notificationStore.error(extractApiError(error));
  }
}

function askConfirm(mode: 'suspend' | 'delete', user: AdminUserItem): void {
  confirmState.mode = mode;
  confirmState.user = user;
  confirmState.open = true;
}

async function executeConfirmed(): Promise<void> {
  const u = confirmState.user;
  if (!u) return;

  try {
    if (confirmState.mode === 'suspend') {
      const nextStatus = await adminStore.toggleUserStatus(u.id);
      notificationStore.success(
        nextStatus === 'SUSPENDED' ? 'Compte suspendu.' : 'Compte réactivé.'
      );
    } else {
      await adminStore.removeUser(u.id);
      notificationStore.success('Compte supprimé.');
    }
  } catch (error) {
    notificationStore.error(extractApiError(error));
  } finally {
    confirmState.open = false;
  }
}

onMounted(async () => {
  await applyFilters();
});
</script>

<template>
  <div class="space-y-6">
    <div>
      <span class="text-xs font-bold uppercase tracking-wider text-brand-sky">
        Comptes &amp; Accès
      </span>
      <h1 class="text-2xl sm:text-3xl font-bold text-brand-navy mt-1">Gestion des utilisateurs</h1>
      <p class="text-sm text-slate-500 mt-1">
        Recherchez, consultez, modifiez, suspendez ou supprimez les comptes utilisateurs.
      </p>
    </div>

    <!-- Filtres -->
    <form
      class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3"
      @submit.prevent="applyFilters"
    >
      <div class="relative sm:col-span-2">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          v-model="q"
          type="text"
          placeholder="Nom, prénom ou adresse email..."
          class="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <select
        v-model="roleFilter"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        @change="applyFilters"
      >
        <option value="">Tous les rôles</option>
        <option value="CANDIDATE">Candidats</option>
        <option value="RECRUITER">Recruteurs</option>
        <option value="ADMIN">Administrateurs</option>
      </select>

      <select
        v-model="statusFilter"
        class="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        @change="applyFilters"
      >
        <option value="">Tous les statuts</option>
        <option value="ACTIVE">Actifs</option>
        <option value="SUSPENDED">Suspendus</option>
      </select>
    </form>

    <!-- Tableau -->
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-5 py-3.5">Utilisateur</th>
              <th class="px-5 py-3.5">Rôle &amp; Détail</th>
              <th class="px-5 py-3.5">Statut</th>
              <th class="px-5 py-3.5">Inscrit le</th>
              <th class="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="u in adminStore.users" :key="u.id" class="hover:bg-slate-50/70">
              <td class="px-5 py-4">
                <p class="font-bold text-brand-navy">{{ displayUserName(u) }}</p>
                <p class="text-xs text-slate-500">{{ u.email }}</p>
              </td>

              <td class="px-5 py-4">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="{
                    'bg-sky-50 text-brand-sky': u.role === 'CANDIDATE',
                    'bg-indigo-50 text-indigo-700': u.role === 'RECRUITER',
                    'bg-brand-navy text-white': u.role === 'ADMIN',
                  }"
                >
                  {{ u.role }}
                </span>
                <p v-if="u.recruiterProfile" class="text-xs text-slate-500 mt-0.5">
                  {{ u.recruiterProfile.company.name }}
                </p>
                <p v-else-if="u.candidateProfile?.city" class="text-xs text-slate-500 mt-0.5">
                  {{ u.candidateProfile.city }}
                </p>
              </td>

              <td class="px-5 py-4">
                <span
                  class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold border"
                  :class="
                    u.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-status-accepted border-emerald-200'
                      : 'bg-red-50 text-status-rejected border-red-200'
                  "
                >
                  {{ u.status === 'ACTIVE' ? 'Actif' : 'Suspendu' }}
                </span>
              </td>

              <td class="px-5 py-4 text-slate-500">{{ formatDateFr(u.createdAt) }}</td>

              <td class="px-5 py-4">
                <div
                  v-if="u.id !== authStore.user?.id"
                  class="flex items-center justify-end gap-1.5"
                >
                  <button
                    v-if="u.role !== 'ADMIN'"
                    type="button"
                    class="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title="Consulter / Modifier"
                    @click="openEditModal(u)"
                  >
                    <Pencil class="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    class="p-1.5 rounded-lg border cursor-pointer"
                    :class="
                      u.status === 'ACTIVE'
                        ? 'border-amber-200 text-status-pending hover:bg-amber-50'
                        : 'border-emerald-200 text-status-accepted hover:bg-emerald-50'
                    "
                    :title="u.status === 'ACTIVE' ? 'Suspendre le compte' : 'Réactiver le compte'"
                    @click="askConfirm('suspend', u)"
                  >
                    <Ban v-if="u.status === 'ACTIVE'" class="w-4 h-4" />
                    <CheckCircle2 v-else class="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    class="p-1.5 rounded-lg border border-red-200 text-status-rejected hover:bg-red-50 cursor-pointer"
                    title="Supprimer le compte"
                    @click="askConfirm('delete', u)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
                <span v-else class="block text-right text-xs text-slate-400">Votre compte</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modale d'édition profil utilisateur -->
    <div
      v-if="editingUser"
      class="fixed inset-0 z-40 bg-slate-900/50 flex items-center justify-center p-4"
      @click.self="editingUser = null"
    >
      <form
        class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
        @submit.prevent="handleSaveEdit"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-brand-navy">
            Modifier — {{ editingUser.email }}
          </h3>
          <button type="button" class="text-slate-400" @click="editingUser = null">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Prénom</label>
            <input
              v-model="editForm.firstName"
              type="text"
              required
              class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Nom</label>
            <input
              v-model="editForm.lastName"
              type="text"
              required
              class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div v-if="editingUser.candidateProfile">
          <label class="block text-xs font-semibold text-slate-600 mb-1">Ville</label>
          <input
            v-model="editForm.city"
            type="text"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div v-if="editingUser.recruiterProfile">
          <label class="block text-xs font-semibold text-slate-600 mb-1">Fonction</label>
          <input
            v-model="editForm.position"
            type="text"
            class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
            @click="editingUser = null"
          >
            Annuler
          </button>
          <button
            type="submit"
            class="rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </div>

    <ConfirmModal
      :open="confirmState.open"
      :title="
        confirmState.mode === 'delete'
          ? 'Supprimer définitivement ce compte ?'
          : confirmState.user?.status === 'ACTIVE'
            ? 'Suspendre ce compte utilisateur ?'
            : 'Réactiver ce compte utilisateur ?'
      "
      :description="
        confirmState.mode === 'delete'
          ? `Le compte ${confirmState.user?.email} ainsi que ses données associées seront supprimés et l'action sera tracée dans le journal d'audit.`
          : `Le changement de statut sur ${confirmState.user?.email} prend effet immédiatement.`
      "
      :danger="confirmState.mode === 'delete' || confirmState.user?.status === 'ACTIVE'"
      :confirm-label="
        confirmState.mode === 'delete'
          ? 'Supprimer'
          : confirmState.user?.status === 'ACTIVE'
            ? 'Suspendre'
            : 'Réactiver'
      "
      @close="confirmState.open = false"
      @confirm="executeConfirmed"
    />
  </div>
</template>
