import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import {
  createRecruiterJobRequest,
  deleteRecruiterJobRequest,
  fetchRecruiterApplications,
  fetchRecruiterCompany,
  fetchRecruiterDashboard,
  fetchRecruiterJobById,
  fetchRecruiterJobs,
  togglePauseRecruiterJobRequest,
  updateRecruiterApplicationRequest,
  updateRecruiterCompanyRequest,
  updateRecruiterJobRequest,
  type RecruiterApplicationItem,
  type RecruiterDashboardData,
} from '@/services/recruiterService';
import type { CompanySummary } from '@/types/user';
import type { Job } from '@/types/job';
import type { ApplicationStatus } from '@/types/application';

/**
 * Store Pinia dédié à l'Espace Recruteur : entreprise, offres publiées et candidatures reçues.
 */
export const useRecruiterStore = defineStore('recruiter', () => {
  const dashboard = ref<RecruiterDashboardData | null>(null);
  const company = ref<CompanySummary | null>(null);
  const jobs = ref<Job[]>([]);
  const applications = ref<RecruiterApplicationItem[]>([]);
  const pendingCount = ref(0);
  const loading = computed(() => pendingCount.value > 0);
  const saving = ref(false);

  async function loadDashboard(): Promise<void> {
    pendingCount.value += 1;
    try {
      dashboard.value = await fetchRecruiterDashboard();
      company.value = dashboard.value.company;
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadCompany(): Promise<void> {
    pendingCount.value += 1;
    try {
      company.value = await fetchRecruiterCompany();
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function saveCompany(payload: Record<string, unknown>): Promise<CompanySummary> {
    saving.value = true;
    try {
      const updated = await updateRecruiterCompanyRequest(payload);
      company.value = updated;
      return updated;
    } finally {
      saving.value = false;
    }
  }

  async function loadJobs(): Promise<void> {
    pendingCount.value += 1;
    try {
      jobs.value = await fetchRecruiterJobs();
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadJobById(id: string): Promise<Job> {
    return fetchRecruiterJobById(id);
  }

  async function createJob(
    payload: Record<string, unknown>
  ): Promise<{ job: Job; message?: string }> {
    saving.value = true;
    try {
      const res = await createRecruiterJobRequest(payload);
      jobs.value.unshift(res.job);
      return res;
    } finally {
      saving.value = false;
    }
  }

  async function updateJob(id: string, payload: Record<string, unknown>): Promise<Job> {
    saving.value = true;
    try {
      const updated = await updateRecruiterJobRequest(id, payload);
      const idx = jobs.value.findIndex((j) => j.id === id);
      if (idx !== -1) jobs.value[idx] = updated;
      return updated;
    } finally {
      saving.value = false;
    }
  }

  async function togglePauseJob(id: string): Promise<Job> {
    const updated = await togglePauseRecruiterJobRequest(id);
    const idx = jobs.value.findIndex((j) => j.id === id);
    if (idx !== -1) jobs.value[idx] = updated;
    return updated;
  }

  async function removeJob(id: string): Promise<void> {
    await deleteRecruiterJobRequest(id);
    jobs.value = jobs.value.filter((j) => j.id !== id);
  }

  async function loadApplications(params?: { jobId?: string; status?: string }): Promise<void> {
    pendingCount.value += 1;
    try {
      applications.value = await fetchRecruiterApplications(params);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function updateApplication(
    id: string,
    payload: { status?: ApplicationStatus; internalNotes?: string }
  ): Promise<RecruiterApplicationItem> {
    const updated = await updateRecruiterApplicationRequest(id, payload);
    const idx = applications.value.findIndex((a) => a.id === id);
    if (idx !== -1) applications.value[idx] = updated;
    return updated;
  }

  return {
    dashboard,
    company,
    jobs,
    applications,
    loading,
    saving,
    loadDashboard,
    loadCompany,
    saveCompany,
    loadJobs,
    loadJobById,
    createJob,
    updateJob,
    togglePauseJob,
    removeJob,
    loadApplications,
    updateApplication,
  };
});
