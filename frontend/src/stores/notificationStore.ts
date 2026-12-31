import { ref } from 'vue';
import { defineStore } from 'pinia';
import api from '@/services/api';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

export interface AppNotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

/**
 * Store Pinia dédié aux notifications visuelles (toasts) et au centre de notifications
 * persistantes (candidatures reçues côté recruteur, réponses côté candidat).
 */
export const useNotificationStore = defineStore('notification', () => {
  const toasts = ref<ToastItem[]>([]);
  let nextId = 1;

  const inbox = ref<AppNotificationItem[]>([]);
  const unreadCount = ref(0);
  const inboxLoading = ref(false);

  function notify(message: string, type: ToastType = 'info', durationMs = 4200): void {
    const id = nextId++;
    toasts.value.push({ id, type, message });

    if (durationMs > 0) {
      setTimeout(() => {
        dismiss(id);
      }, durationMs);
    }
  }

  function success(message: string): void {
    notify(message, 'success');
  }

  function error(message: string): void {
    notify(message, 'error', 5500);
  }

  function warning(message: string): void {
    notify(message, 'warning');
  }

  function dismiss(id: number): void {
    toasts.value = toasts.value.filter((item) => item.id !== id);
  }

  async function fetchInbox(): Promise<void> {
    if (!localStorage.getItem('findjob_token')) return;
    inboxLoading.value = true;
    try {
      const { data } = await api.get<{
        success: boolean;
        data: { notifications: AppNotificationItem[]; unreadCount: number };
      }>('/notifications');
      inbox.value = data.data.notifications;
      unreadCount.value = data.data.unreadCount;
    } catch {
      // Silencieux en cas d'expiration de session
    } finally {
      inboxLoading.value = false;
    }
  }

  async function markAsRead(id: string): Promise<void> {
    const target = inbox.value.find((n) => n.id === id);
    if (target && !target.isRead) {
      target.isRead = true;
      unreadCount.value = Math.max(0, unreadCount.value - 1);
    }
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      // Silencieux
    }
  }

  async function markAllAsRead(): Promise<void> {
    inbox.value = inbox.value.map((n) => ({ ...n, isRead: true }));
    unreadCount.value = 0;
    try {
      await api.patch('/notifications/read-all');
    } catch {
      // Silencieux
    }
  }

  function clearInbox(): void {
    inbox.value = [];
    unreadCount.value = 0;
  }

  return {
    toasts,
    inbox,
    unreadCount,
    inboxLoading,
    notify,
    success,
    error,
    warning,
    dismiss,
    fetchInbox,
    markAsRead,
    markAllAsRead,
    clearInbox,
  };
});
