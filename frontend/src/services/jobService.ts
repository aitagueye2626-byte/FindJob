import api from './api';
import type { Job, JobFilters, PublicStatsData } from '@/types/job';
import type { PublicCompany } from '@/types/company';

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function fetchPublicStats(): Promise<PublicStatsData> {
  const { data } = await api.get<ApiSuccess<PublicStatsData>>('/public/stats');
  return data.data;
}

export async function fetchJobs(filters: Partial<JobFilters> = {}): Promise<Job[]> {
  const params: Record<string, string> = {};
  if (filters.q?.trim()) params.q = filters.q.trim();
  if (filters.city?.trim()) params.city = filters.city.trim();
  if (filters.categoryId) params.categoryId = filters.categoryId;
  if (filters.contractType) params.contractType = filters.contractType;
  if (filters.experienceLevel) params.experienceLevel = filters.experienceLevel;
  if (filters.minSalary) params.minSalary = filters.minSalary;
  if (filters.sort) params.sort = filters.sort;

  const { data } = await api.get<ApiSuccess<{ jobs: Job[] }>>('/jobs', { params });
  return data.data.jobs;
}

export async function fetchJobById(id: string): Promise<Job> {
  const { data } = await api.get<ApiSuccess<{ job: Job }>>(`/jobs/${id}`);
  return data.data.job;
}

export async function fetchCompanies(params?: {
  q?: string;
  sectorId?: string;
  city?: string;
}): Promise<PublicCompany[]> {
  const { data } = await api.get<ApiSuccess<{ companies: PublicCompany[] }>>('/companies', {
    params,
  });
  return data.data.companies;
}

export async function fetchCompanyById(id: string): Promise<PublicCompany> {
  const { data } = await api.get<ApiSuccess<{ company: PublicCompany }>>(`/companies/${id}`);
  return data.data.company;
}

export interface FavoriteRecord {
  id: string;
  jobId: string;
  createdAt: string;
  job: Job;
}

export async function fetchFavoritesRequest(): Promise<FavoriteRecord[]> {
  const { data } = await api.get<ApiSuccess<{ favorites: FavoriteRecord[] }>>('/favorites');
  return data.data.favorites;
}

export async function addFavoriteRequest(jobId: string): Promise<void> {
  await api.post(`/favorites/${jobId}`);
}

export async function removeFavoriteRequest(jobId: string): Promise<void> {
  await api.delete(`/favorites/${jobId}`);
}
