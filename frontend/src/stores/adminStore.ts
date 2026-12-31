import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  addAdminReferentialRequest,
  deleteAdminJobRequest,
  deleteAdminReferentialRequest,
  deleteAdminUserRequest,
  fetchAdminAnalytics,
  fetchAdminCompanies,
  fetchAdminDashboard,
  fetchAdminJobs,
  fetchAdminReports,
  fetchAdminSettings,
  fetchAdminUsers,
  moderateAdminCompanyRequest,
  moderateAdminJobRequest,
  resolveAdminReportRequest,
  saveAdminSettingsRequest,
  toggleAdminUserStatusRequest,
  updateAdminUserRequest,
} from '@/services/adminService';
import type {
  AdminAnalyticsData,
  AdminCompanyItem,
  AdminDashboardData,
  AdminJobItem,
  AdminReportItem,
  AdminSettingsPayload,
  AdminUserItem,
  ReportStatus,
} from '@/types/admin';
import type { JobStatus } from '@/types/job';
import type { VerificationStatus } from '@/types/user';

/**
 * Store Pinia indépendant dédié à l'Espace Administrateur.
 */
export const useAdminStore = defineStore('admin', () => {
  const dashboard = ref<AdminDashboardData | null>(null);
  const users = ref<AdminUserItem[]>([]);
  const jobs = ref<AdminJobItem[]>([]);
  const companies = ref<AdminCompanyItem[]>([]);
  const reports = ref<AdminReportItem[]>([]);
  const analytics = ref<AdminAnalyticsData | null>(null);
  const settingsData = ref<AdminSettingsPayload | null>(null);
  const pendingCount = ref(0);
  const loading = computed(() => pendingCount.value > 0);

  async function loadDashboard(): Promise<void> {
    pendingCount.value += 1;
    try {
      dashboard.value = await fetchAdminDashboard();
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadUsers(params?: { q?: string; role?: string; status?: string }): Promise<void> {
    pendingCount.value += 1;
    try {
      users.value = await fetchAdminUsers(params);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function updateUser(id: string, payload: Record<string, unknown>): Promise<void> {
    const updated = await updateAdminUserRequest(id, payload);
    const idx = users.value.findIndex((u) => u.id === id);
    if (idx !== -1) users.value[idx] = updated;
  }

  async function toggleUserStatus(id: string): Promise<string> {
    const res = await toggleAdminUserStatusRequest(id);
    const target = users.value.find((u) => u.id === id);
    if (target) target.status = res.status as AdminUserItem['status'];
    return res.status;
  }

  async function removeUser(id: string): Promise<void> {
    await deleteAdminUserRequest(id);
    users.value = users.value.filter((u) => u.id !== id);
  }

  async function loadJobs(params?: {
    status?: string;
    sectorId?: string;
    companyId?: string;
    q?: string;
  }): Promise<void> {
    pendingCount.value += 1;
    try {
      jobs.value = await fetchAdminJobs(params);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function moderateJob(
    id: string,
    payload: { status: JobStatus; rejectionReason?: string; title?: string }
  ): Promise<void> {
    const updated = await moderateAdminJobRequest(id, payload);
    const idx = jobs.value.findIndex((j) => j.id === id);
    if (idx !== -1) jobs.value[idx] = updated;
  }

  async function removeJob(id: string): Promise<void> {
    await deleteAdminJobRequest(id);
    jobs.value = jobs.value.filter((j) => j.id !== id);
  }

  async function loadCompanies(params?: { status?: string; q?: string }): Promise<void> {
    pendingCount.value += 1;
    try {
      companies.value = await fetchAdminCompanies(params);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function moderateCompany(
    id: string,
    verificationStatus: VerificationStatus
  ): Promise<void> {
    const updated = await moderateAdminCompanyRequest(id, verificationStatus);
    const idx = companies.value.findIndex((c) => c.id === id);
    if (idx !== -1) companies.value[idx] = updated;
  }

  async function loadReports(status?: string): Promise<void> {
    pendingCount.value += 1;
    try {
      reports.value = await fetchAdminReports(status);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function resolveReport(
    id: string,
    payload: {
      status: Exclude<ReportStatus, 'OPEN'>;
      adminDecisionNote: string;
      enforceTargetAction?: boolean;
    }
  ): Promise<void> {
    const updated = await resolveAdminReportRequest(id, payload);
    const idx = reports.value.findIndex((r) => r.id === id);
    if (idx !== -1) reports.value[idx] = updated;
  }

  async function loadAnalytics(): Promise<void> {
    pendingCount.value += 1;
    try {
      analytics.value = await fetchAdminAnalytics();
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadSettings(): Promise<void> {
    pendingCount.value += 1;
    try {
      settingsData.value = await fetchAdminSettings();
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function saveSettings(values: Record<string, string>): Promise<void> {
    const updated = await saveAdminSettingsRequest(values);
    if (settingsData.value) {
      settingsData.value.settings = updated;
    }
  }

  async function addReferential(kind: 'sector' | 'category' | 'skill', name: string): Promise<void> {
    await addAdminReferentialRequest(kind, name);
    await loadSettings();
  }

  async function removeReferential(
    kind: 'sector' | 'category' | 'skill',
    id: string
  ): Promise<void> {
    await deleteAdminReferentialRequest(kind, id);
    await loadSettings();
  }

  return {
    dashboard,
    users,
    jobs,
    companies,
    reports,
    analytics,
    settingsData,
    loading,
    loadDashboard,
    loadUsers,
    updateUser,
    toggleUserStatus,
    removeUser,
    loadJobs,
    moderateJob,
    removeJob,
    loadCompanies,
    moderateCompany,
    loadReports,
    resolveReport,
    loadAnalytics,
    loadSettings,
    saveSettings,
    addReferential,
    removeReferential,
  };
});
