import { ref } from 'vue';
import { defineStore } from 'pinia';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

/**
 * Store Pinia dédié aux notifications visuelles (toasts) dans toute l'application.
 */
export const useNotificationStore = defineStore('notification', () => {
  const toasts = ref<ToastItem[]>([]);
  let nextId = 1;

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

  return {
    toasts,
    notify,
    success,
    error,
    warning,
    dismiss,
  };
});
