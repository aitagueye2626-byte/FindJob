<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Bell, CheckCheck } from 'lucide-vue-next';
import { useNotificationStore, type AppNotificationItem } from '@/stores/notificationStore';
import { formatDateFr } from '@/utils/formatters';

const notificationStore = useNotificationStore();
const router = useRouter();
const open = ref(false);
const containerRef = ref<HTMLElement | null>(null);
let pollTimer: ReturnType<typeof setInterval> | null = null;

function toggleDropdown(): void {
  open.value = !open.value;
  if (open.value) {
    notificationStore.fetchInbox();
  }
}

function handleClickOutside(event: MouseEvent): void {
  if (containerRef.value && !containerRef.value.contains(event.target as Node)) {
    open.value = false;
  }
}

async function handleSelect(item: AppNotificationItem): Promise<void> {
  if (!item.isRead) {
    await notificationStore.markAsRead(item.id);
  }
  open.value = false;
  if (item.link) {
    await router.push(item.link);
  }
}

onMounted(() => {
  notificationStore.fetchInbox();
  pollTimer = setInterval(() => {
    notificationStore.fetchInbox();
  }, 25000);
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
  document.removeEventListener('click', handleClickOutside);
});
</script>

<template>
  <div ref="containerRef" class="relative">
    <button
      type="button"
      class="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition cursor-pointer"
      aria-label="Notifications"
      @click.stop="toggleDropdown"
    >
      <Bell class="w-4 h-4" />
      <span
        v-if="notificationStore.unreadCount > 0"
        class="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center"
      >
        {{ notificationStore.unreadCount > 9 ? '9+' : notificationStore.unreadCount }}
      </span>
    </button>

    <div
      v-if="open"
      class="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-xl z-50 overflow-hidden"
    >
      <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
        <div>
          <p class="text-sm font-bold text-slate-900">Notifications</p>
          <p class="text-[11px] text-slate-500">
            {{
              notificationStore.unreadCount > 0
                ? `${notificationStore.unreadCount} non lue(s)`
                : 'À jour'
            }}
          </p>
        </div>
        <button
          v-if="notificationStore.unreadCount > 0"
          type="button"
          class="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          @click="notificationStore.markAllAsRead()"
        >
          <CheckCheck class="w-3.5 h-3.5" />
          <span>Tout lire</span>
        </button>
      </div>

      <div class="max-h-80 overflow-y-auto divide-y divide-slate-100">
        <button
          v-for="item in notificationStore.inbox"
          :key="item.id"
          type="button"
          class="w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer"
          :class="!item.isRead ? 'bg-slate-50/80' : 'bg-white'"
          @click="handleSelect(item)"
        >
          <span
            class="mt-1.5 w-2 h-2 rounded-full shrink-0"
            :class="!item.isRead ? 'bg-slate-900' : 'bg-slate-200'"
          />
          <div class="min-w-0 flex-1">
            <p class="text-xs font-bold text-slate-900">{{ item.title }}</p>
            <p class="text-xs text-slate-600 leading-relaxed mt-0.5">{{ item.message }}</p>
            <p class="text-[11px] text-slate-400 mt-1">{{ formatDateFr(item.createdAt) }}</p>
          </div>
        </button>

        <div
          v-if="notificationStore.inbox.length === 0"
          class="px-4 py-8 text-center text-xs text-slate-500"
        >
          Aucune notification pour le moment.
        </div>
      </div>
    </div>
  </div>
</template>
