import type { CandidateProfile, Skill } from './user';
import type { Job } from './job';

export type ApplicationStatus =
  | 'PENDING'
  | 'REVIEWING'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'ACCEPTED'
  | 'REJECTED';

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING: 'En attente',
  REVIEWING: "En cours d'examen",
  SHORTLISTED: 'Présélectionné',
  INTERVIEW: 'Entretien',
  ACCEPTED: 'Accepté',
  REJECTED: 'Refusé',
};

export interface Experience {
  id: string;
  candidateId: string;
  title: string;
  companyName: string;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
}

export interface Education {
  id: string;
  candidateId: string;
  degree: string;
  school: string;
  fieldOfStudy: string | null;
  startDate: string;
  endDate: string | null;
  description: string | null;
}

export interface CandidateFullProfile extends CandidateProfile {
  skills: Skill[];
  experiences: Experience[];
  educations: Education[];
}

export interface CandidateApplication {
  id: string;
  jobId: string;
  candidateId: string;
  coverLetter: string | null;
  cvUrl: string | null;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  job: Job;
}

export interface CandidateDashboardData {
  stats: {
    totalSent: number;
    pending: number;
    accepted: number;
    rejected: number;
  };
  hasCv: boolean;
  recommendedJobs: Job[];
}
