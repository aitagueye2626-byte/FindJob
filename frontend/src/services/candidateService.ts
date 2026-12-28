import api from './api';
import type {
  CandidateDashboardData,
  CandidateFullProfile,
  Education,
  Experience,
} from '@/types/application';

interface ApiSuccess<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function fetchCandidateDashboard(): Promise<CandidateDashboardData> {
  const { data } = await api.get<ApiSuccess<CandidateDashboardData>>('/candidate/dashboard');
  return data.data;
}

export async function fetchCandidateProfile(): Promise<CandidateFullProfile> {
  const { data } = await api.get<ApiSuccess<{ profile: CandidateFullProfile }>>(
    '/candidate/profile'
  );
  return data.data.profile;
}

export async function updateCandidateProfileRequest(
  payload: Record<string, unknown>
): Promise<CandidateFullProfile> {
  const { data } = await api.put<ApiSuccess<{ profile: CandidateFullProfile }>>(
    '/candidate/profile',
    payload
  );
  return data.data.profile;
}

export async function createExperienceRequest(
  payload: Record<string, unknown>
): Promise<Experience> {
  const { data } = await api.post<ApiSuccess<{ experience: Experience }>>(
    '/candidate/experiences',
    payload
  );
  return data.data.experience;
}

export async function deleteExperienceRequest(id: string): Promise<void> {
  await api.delete(`/candidate/experiences/${id}`);
}

export async function createEducationRequest(
  payload: Record<string, unknown>
): Promise<Education> {
  const { data } = await api.post<ApiSuccess<{ education: Education }>>(
    '/candidate/educations',
    payload
  );
  return data.data.education;
}

export async function deleteEducationRequest(id: string): Promise<void> {
  await api.delete(`/candidate/educations/${id}`);
}

export async function uploadCandidateCvRequest(
  file: File
): Promise<{ id: string; cvUrl: string; cvFileName: string }> {
  const formData = new FormData();
  formData.append('cv', file);

  const { data } = await api.post<
    ApiSuccess<{ cv: { id: string; cvUrl: string; cvFileName: string } }>
  >('/candidate/cv', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data.data.cv;
}

/**
 * Ouvre ou télécharge un CV PDF protégé en passant le token JWT dans l'en-tête Axios.
 */
export async function openProtectedCvPdf(
  candidateId: string,
  fileName = 'CV.pdf',
  download = false
): Promise<void> {
  const response = await api.get<Blob>(`/files/cv/${candidateId}`, {
    params: download ? { download: '1' } : undefined,
    responseType: 'blob',
  });

  const blob = new Blob([response.data], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  if (download) {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } else {
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  }

  setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
}
