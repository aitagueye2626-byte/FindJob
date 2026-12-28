import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useNotificationStore } from '@/stores/notificationStore';
import { useAuthStore } from '@/stores/authStore';
import { formatSalary, getInitials } from '@/utils/formatters';
import * as authService from '@/services/authService';

vi.mock('@/services/authService', () => ({
  loginRequest: vi.fn(),
  logoutRequest: vi.fn(),
  fetchMeRequest: vi.fn(),
  registerCandidateRequest: vi.fn(),
  registerRecruiterRequest: vi.fn(),
}));

describe('Stores Pinia & Utilitaires FindJob', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('formate correctement les salaires en FCFA et les initiales entreprises', () => {
    const formatted = formatSalary(350000, 600000, 'FCFA');
    expect(formatted).toContain('FCFA');
    expect(formatted).toContain('350');
    expect(formatted).toContain('600');
    expect(formatSalary(null, null)).toBe('Salaire selon profil');
    expect(getInitials('Teranga Digital Solutions')).toBe('TD');
  });

  it('gère l’ajout et la fermeture des notifications visuelles (notificationStore)', () => {
    const store = useNotificationStore();
    expect(store.toasts).toHaveLength(0);

    store.notify('Offre sauvegardée', 'success', 0);
    store.notify('Erreur réseau', 'error', 0);
    expect(store.toasts).toHaveLength(2);
    expect(store.toasts[0]?.type).toBe('success');

    store.dismiss(store.toasts[0]!.id);
    expect(store.toasts).toHaveLength(1);
    expect(store.toasts[0]?.message).toBe('Erreur réseau');
  });

  it('met à jour la session, le rôle et la route cible lors de la connexion et déconnexion (authStore)', async () => {
    const mockedLogin = vi.mocked(authService.loginRequest);
    mockedLogin.mockResolvedValueOnce({
      token: 'fake-jwt-token',
      user: {
        id: 'u-1',
        email: 'candidat@findjob.sn',
        role: 'CANDIDATE',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
        candidateProfile: {
          id: 'cp-1',
          userId: 'u-1',
          firstName: 'Fatou',
          lastName: 'Diagne',
          photoUrl: null,
          phone: null,
          address: null,
          city: 'Dakar',
          bio: null,
          cvUrl: null,
          cvFileName: null,
          languages: [],
          linkedinUrl: null,
          githubUrl: null,
          portfolioUrl: null,
        },
        recruiterProfile: null,
      },
    });

    const authStore = useAuthStore();
    expect(authStore.isAuthenticated).toBe(false);

    await authStore.login({ email: 'candidat@findjob.sn', password: 'Password123!' });

    expect(authStore.isAuthenticated).toBe(true);
    expect(authStore.isCandidate).toBe(true);
    expect(authStore.isAdmin).toBe(false);
    expect(authStore.displayName).toBe('Fatou Diagne');
    expect(authStore.dashboardRoute).toBe('/candidat/dashboard');
    expect(localStorage.getItem('findjob_token')).toBe('fake-jwt-token');

    await authStore.logout();
    expect(authStore.isAuthenticated).toBe(false);
    expect(localStorage.getItem('findjob_token')).toBeNull();
  });
});
