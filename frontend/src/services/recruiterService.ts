import api from './api';
import type { CompanySummary } from '@/types/user';
import type { Job } from '@/types/job';
import type { ApplicationStatus, CandidateFullProfile } from '@/types/application';

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface RecruiterApplicationItem {
  id: string;
  jobId: string;
  candidateId: string;
  coverLetter: string | null;
  cvUrl: string | null;
  status: ApplicationStatus;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    title: string;
    city: string;
    contractType: string;
  };
  candidate: CandidateFullProfile & {
    user: { email: string };
  };
}

export interface RecruiterDashboardData {
  company: CompanySummary;
  stats: {
    totalJobs: number;
    publishedJobs: number;
    receivedApplications: number;
    pendingApplications: number;
    retainedCandidates: number;
  };
  statusBreakdown: Record<ApplicationStatus, number>;
  recentApplications: Array<{
    id: string;
    status: ApplicationStatus;
    createdAt: string;
    job: { id: string; title: string };
    candidate: {
      id: string;
      firstName: string;
      lastName: string;
      city: string | null;
      cvUrl: string | null;
    };
  }>;
}

export async function fetchRecruiterDashboard(): Promise<RecruiterDashboardData> {
  const { data } = await api.get<ApiSuccess<RecruiterDashboardData>>('/recruiter/dashboard');
  return data.data;
}

export async function fetchRecruiterCompany(): Promise<CompanySummary> {
  const { data } = await api.get<ApiSuccess<{ company: CompanySummary }>>('/recruiter/company');
  return data.data.company;
}

export async function updateRecruiterCompanyRequest(
  payload: Record<string, unknown>
): Promise<CompanySummary> {
  const { data } = await api.put<ApiSuccess<{ company: CompanySummary }>>(
    '/recruiter/company',
    payload
  );
  return data.data.company;
}

export async function fetchRecruiterJobs(): Promise<Job[]> {
  const { data } = await api.get<ApiSuccess<{ jobs: Job[] }>>('/recruiter/jobs');
  return data.data.jobs;
}

export async function fetchRecruiterJobById(id: string): Promise<Job> {
  const { data } = await api.get<ApiSuccess<{ job: Job }>>(`/recruiter/jobs/${id}`);
  return data.data.job;
}

export async function createRecruiterJobRequest(
  payload: Record<string, unknown>
): Promise<{ job: Job; message?: string }> {
  const { data } = await api.post<ApiSuccess<{ job: Job }>>('/recruiter/jobs', payload);
  return { job: data.data.job, message: data.message };
}

export async function updateRecruiterJobRequest(
  id: string,
  payload: Record<string, unknown>
): Promise<Job> {
  const { data } = await api.put<ApiSuccess<{ job: Job }>>(`/recruiter/jobs/${id}`, payload);
  return data.data.job;
}

export async function togglePauseRecruiterJobRequest(id: string): Promise<Job> {
  const { data } = await api.patch<ApiSuccess<{ job: Job }>>(`/recruiter/jobs/${id}/pause`);
  return data.data.job;
}

export async function deleteRecruiterJobRequest(id: string): Promise<void> {
  await api.delete(`/recruiter/jobs/${id}`);
}

export async function fetchRecruiterApplications(params?: {
  jobId?: string;
  status?: string;
}): Promise<RecruiterApplicationItem[]> {
  const { data } = await api.get<ApiSuccess<{ applications: RecruiterApplicationItem[] }>>(
    '/recruiter/applications',
    { params }
  );
  return data.data.applications;
}

export async function updateRecruiterApplicationRequest(
  id: string,
  payload: { status?: ApplicationStatus; internalNotes?: string }
): Promise<RecruiterApplicationItem> {
  const { data } = await api.patch<ApiSuccess<{ application: RecruiterApplicationItem }>>(
    `/recruiter/applications/${id}`,
    payload
  );
  return data.data.application;
}
