<script setup lang="ts">
import { APPLICATION_STATUS_LABELS, type ApplicationStatus } from '@/types/application';

defineProps<{
  status: ApplicationStatus;
}>();
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
    :class="{
      'bg-amber-50 text-status-pending border border-amber-200':
        status === 'PENDING' || status === 'REVIEWING',
      'bg-sky-50 text-brand-sky border border-sky-200':
        status === 'SHORTLISTED' || status === 'INTERVIEW',
      'bg-emerald-50 text-status-accepted border border-emerald-200': status === 'ACCEPTED',
      'bg-red-50 text-status-rejected border border-red-200': status === 'REJECTED',
    }"
  >
    {{ APPLICATION_STATUS_LABELS[status] }}
  </span>
</template>
