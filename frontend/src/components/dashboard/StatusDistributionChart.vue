<script setup lang="ts">
import { computed } from 'vue';

export interface ChartBarItem {
  label: string;
  value: number;
  colorClass: string;
}

const props = defineProps<{
  title: string;
  items: ChartBarItem[];
}>();

const total = computed(() => props.items.reduce((sum, item) => sum + item.value, 0));

function percentage(val: number): number {
  if (total.value === 0) return 0;
  return Math.round((val / total.value) * 100);
}
</script>

<template>
  <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-base font-bold text-brand-navy">{{ title }}</h2>
      <span class="text-xs font-semibold text-slate-400">Total : {{ total }}</span>
    </div>

    <div class="space-y-3">
      <div v-for="item in items" :key="item.label" class="space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-medium text-slate-700">{{ item.label }}</span>
          <span class="font-bold text-brand-navy">
            {{ item.value }} ({{ percentage(item.value) }}%)
          </span>
        </div>
        <div class="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500"
            :class="item.colorClass"
            :style="{ width: `${percentage(item.value)}%` }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
