import { ref, reactive, computed } from 'vue';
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

  const pendingCount = ref(0);
  const loading = computed(() => pendingCount.value > 0);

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
    pendingCount.value += 1;
    try {
      const data = await fetchPublicStats();
      stats.value = data.stats;
      categories.value = data.categories;
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadJobs(customFilters?: Partial<JobFilters>): Promise<void> {
    pendingCount.value += 1;
    try {
      jobs.value = await fetchJobs(customFilters ?? filters);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadJobDetail(id: string): Promise<Job> {
    pendingCount.value += 1;
    try {
      const job = await fetchJobById(id);
      currentJob.value = job;
      return job;
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadCompanies(params?: {
    q?: string;
    sectorId?: string;
    city?: string;
  }): Promise<void> {
    pendingCount.value += 1;
    try {
      companies.value = await fetchCompanies(params);
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
    }
  }

  async function loadCompanyDetail(id: string): Promise<PublicCompany> {
    pendingCount.value += 1;
    try {
      const company = await fetchCompanyById(id);
      currentCompany.value = company;
      return company;
    } finally {
      pendingCount.value = Math.max(0, pendingCount.value - 1);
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
