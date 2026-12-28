<script setup lang="ts">
import { ref, watch } from 'vue';
import { AlertTriangle, X } from 'lucide-vue-next';

const props = defineProps<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  requireNote?: boolean;
  notePlaceholder?: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'confirm', note: string): void;
}>();

const note = ref('');

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) note.value = '';
  }
);

function handleConfirm(): void {
  if (props.requireNote && note.value.trim().length < 3) return;
  emit('confirm', note.value.trim());
}
</script>

<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <div
            class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            :class="
              danger
                ? 'bg-red-50 text-status-rejected'
                : 'bg-amber-50 text-status-pending'
            "
          >
            <AlertTriangle class="w-5 h-5" />
          </div>
          <h3 class="text-base font-bold text-brand-navy">{{ title }}</h3>
        </div>
        <button
          type="button"
          class="text-slate-400 hover:text-slate-600 cursor-pointer"
          @click="emit('close')"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <p class="text-sm text-slate-600 leading-relaxed">{{ description }}</p>

      <div v-if="requireNote">
        <label class="block text-xs font-semibold text-slate-600 mb-1">
          Motif / Note administrative *
        </label>
        <textarea
          v-model="note"
          rows="3"
          required
          :placeholder="notePlaceholder || 'Précisez le motif de cette décision...'"
          class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-sky focus:outline-none"
        />
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <button
          type="button"
          class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          @click="emit('close')"
        >
          Annuler
        </button>
        <button
          type="button"
          :disabled="requireNote && note.trim().length < 3"
          class="rounded-xl px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50 cursor-pointer"
          :class="
            danger
              ? 'bg-status-rejected hover:bg-red-700'
              : 'bg-brand-navy hover:bg-brand-navy-light'
          "
          @click="handleConfirm"
        >
          {{ confirmLabel || 'Confirmer' }}
        </button>
      </div>
    </div>
  </div>
</template>
