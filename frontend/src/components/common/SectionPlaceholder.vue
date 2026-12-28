<script setup lang="ts">
defineProps<{
  title: string;
  stepLabel: string;
  description: string;
}>();
</script>

<template>
  <div class="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
    <span
      class="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-sky-50 text-brand-sky mb-3"
    >
      {{ stepLabel }}
    </span>
    <h1 class="text-2xl font-bold text-brand-navy mb-2">{{ title }}</h1>
    <p class="text-sm text-slate-600 leading-relaxed max-w-2xl">
      {{ description }}
    </p>
  </div>
</template>
