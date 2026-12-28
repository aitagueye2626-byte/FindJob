<script setup lang="ts">
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-vue-next';
import { useNotificationStore } from '@/stores/notificationStore';

const notificationStore = useNotificationStore();
</script>

<template>
  <div
    class="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    aria-live="polite"
  >
    <div
      v-for="toast in notificationStore.toasts"
      :key="toast.id"
      class="pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg transition-all"
      :class="{
        'border-emerald-200': toast.type === 'success',
        'border-red-200': toast.type === 'error',
        'border-amber-200': toast.type === 'warning',
        'border-sky-200': toast.type === 'info',
      }"
    >
      <CheckCircle2
        v-if="toast.type === 'success'"
        class="w-5 h-5 text-status-accepted shrink-0 mt-0.5"
      />
      <XCircle
        v-else-if="toast.type === 'error'"
        class="w-5 h-5 text-status-rejected shrink-0 mt-0.5"
      />
      <AlertTriangle
        v-else-if="toast.type === 'warning'"
        class="w-5 h-5 text-status-pending shrink-0 mt-0.5"
      />
      <Info v-else class="w-5 h-5 text-brand-sky shrink-0 mt-0.5" />

      <p class="flex-1 text-sm font-medium text-slate-800 leading-snug">
        {{ toast.message }}
      </p>

      <button
        type="button"
        class="text-slate-400 hover:text-slate-600 cursor-pointer"
        aria-label="Fermer la notification"
        @click="notificationStore.dismiss(toast.id)"
      >
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
