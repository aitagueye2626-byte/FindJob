import api from './api';
import type { CandidateApplication } from '@/types/application';

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function fetchMyApplicationsRequest(): Promise<CandidateApplication[]> {
  const { data } = await api.get<ApiSuccess<{ applications: CandidateApplication[] }>>(
    '/candidate/applications'
  );
  return data.data.applications;
}

export async function applyToJobRequest(
  jobId: string,
  coverLetter?: string
): Promise<CandidateApplication> {
  const { data } = await api.post<ApiSuccess<{ application: CandidateApplication }>>(
    '/candidate/applications',
    { jobId, coverLetter }
  );
  return data.data.application;
}
