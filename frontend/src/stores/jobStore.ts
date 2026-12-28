import { ref, reactive } from 'vue';
import { defineStore } from 'pinia';
import {
  fetchCompanies,
  fetchCompanyById,
  fetchJobById,
  fetchJobs,
  fetchPublicStats,
} from '@/services/jobService';
import type { CategoryWithCount, Job, JobFilters } from '@/types/job';
import type { PublicCompany } from '@/types/company';

/**
 * Store Pinia dédié aux offres publiques, aux filtres de recherche et à l'annuaire des entreprises.
 */
export const useJobStore = defineStore('jobs', () => {
  const jobs = ref<Job[]>([]);
  const currentJob = ref<Job | null>(null);
  const companies = ref<PublicCompany[]>([]);
  const currentCompany = ref<PublicCompany | null>(null);
  const categories = ref<CategoryWithCount[]>([]);
  const stats = ref({
    publishedJobs: 0,
    activeCompanies: 0,
    candidatesCount: 0,
    applicationsCount: 0,
  });

  const loading = ref(false);

  const filters = reactive<JobFilters>({
    q: '',
    city: '',
    categoryId: '',
    contractType: '',
    experienceLevel: '',
    minSalary: '',
    sort: 'recent',
  });

  function resetFilters(): void {
    filters.q = '';
    filters.city = '';
    filters.categoryId = '';
    filters.contractType = '';
    filters.experienceLevel = '';
    filters.minSalary = '';
    filters.sort = 'recent';
  }

  async function loadPublicOverview(): Promise<void> {
    const data = await fetchPublicStats();
    stats.value = data.stats;
    categories.value = data.categories;
  }

  async function loadJobs(customFilters?: Partial<JobFilters>): Promise<void> {
    loading.value = true;
    try {
      jobs.value = await fetchJobs(customFilters ?? filters);
    } finally {
      loading.value = false;
    }
  }

  async function loadJobDetail(id: string): Promise<Job> {
    loading.value = true;
    try {
      const job = await fetchJobById(id);
      currentJob.value = job;
      return job;
    } finally {
      loading.value = false;
    }
  }

  async function loadCompanies(params?: {
    q?: string;
    sectorId?: string;
    city?: string;
  }): Promise<void> {
    loading.value = true;
    try {
      companies.value = await fetchCompanies(params);
    } finally {
      loading.value = false;
    }
  }

  async function loadCompanyDetail(id: string): Promise<PublicCompany> {
    loading.value = true;
    try {
      const company = await fetchCompanyById(id);
      currentCompany.value = company;
      return company;
    } finally {
      loading.value = false;
    }
  }

  return {
    jobs,
    currentJob,
    companies,
    currentCompany,
    categories,
    stats,
    loading,
    filters,
    resetFilters,
    loadPublicOverview,
    loadJobs,
    loadJobDetail,
    loadCompanies,
    loadCompanyDetail,
  };
});
