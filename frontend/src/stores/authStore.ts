import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { TOKEN_STORAGE_KEY } from '@/services/api';
import {
  fetchMeRequest,
  loginRequest,
  logoutRequest,
  registerCandidateRequest,
  registerRecruiterRequest,
} from '@/services/authService';
import type {
  LoginPayload,
  RegisterCandidatePayload,
  RegisterRecruiterPayload,
  User,
} from '@/types/user';

/**
 * Store Pinia responsable de l'authentification et de l'utilisateur connecté.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY));
  const loading = ref(false);
  const initialized = ref(false);

  // Propriétés calculées (getters réactifs)
  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const isCandidate = computed(() => user.value?.role === 'CANDIDATE');
  const isRecruiter = computed(() => user.value?.role === 'RECRUITER');
  const isAdmin = computed(() => user.value?.role === 'ADMIN');

  const displayName = computed(() => {
    if (!user.value) return '';
    if (user.value.candidateProfile) {
      return `${user.value.candidateProfile.firstName} ${user.value.candidateProfile.lastName}`;
    }
    if (user.value.recruiterProfile) {
      return `${user.value.recruiterProfile.firstName} ${user.value.recruiterProfile.lastName}`;
    }
    return user.value.email;
  });

  const dashboardRoute = computed(() => {
    if (user.value?.role === 'ADMIN') return '/admin/dashboard';
    if (user.value?.role === 'RECRUITER') return '/recruteur/dashboard';
    if (user.value?.role === 'CANDIDATE') return '/candidat/dashboard';
    return '/';
  });

  function setSession(newToken: string, newUser: User): void {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
  }

  function clearSession(): void {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  /**
   * Restaure l'utilisateur connecté à partir du token stocké lorsque la page est rechargée.
   */
  async function initAuth(): Promise<void> {
    if (initialized.value) return;

    if (!token.value) {
      initialized.value = true;
      return;
    }

    try {
      user.value = await fetchMeRequest();
    } catch {
      clearSession();
    } finally {
      initialized.value = true;
    }
  }

  async function login(payload: LoginPayload): Promise<User> {
    loading.value = true;
    try {
      const result = await loginRequest(payload);
      setSession(result.token, result.user);
      return result.user;
    } finally {
      loading.value = false;
    }
  }

  async function registerCandidate(payload: RegisterCandidatePayload): Promise<User> {
    loading.value = true;
    try {
      const result = await registerCandidateRequest(payload);
      setSession(result.token, result.user);
      return result.user;
    } finally {
      loading.value = false;
    }
  }

  async function registerRecruiter(payload: RegisterRecruiterPayload): Promise<User> {
    loading.value = true;
    try {
      const result = await registerRecruiterRequest(payload);
      setSession(result.token, result.user);
      return result.user;
    } finally {
      loading.value = false;
    }
  }

  async function logout(): Promise<void> {
    try {
      if (token.value) {
        await logoutRequest();
      }
    } catch {
      // Même si le serveur est injoignable, on nettoie la session locale
    } finally {
      clearSession();
    }
  }

  return {
    user,
    token,
    loading,
    initialized,
    isAuthenticated,
    isCandidate,
    isRecruiter,
    isAdmin,
    displayName,
    dashboardRoute,
    initAuth,
    login,
    registerCandidate,
    registerRecruiter,
    logout,
    clearSession,
  };
});
