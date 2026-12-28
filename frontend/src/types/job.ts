import type { JobCategory, Sector, Skill, VerificationStatus } from './user';

export type ContractType = 'CDI' | 'CDD' | 'STAGE' | 'ALTERNANCE' | 'FREELANCE';
export type ExperienceLevel = 'DEBUTANT' | 'JUNIOR' | 'INTERMEDIAIRE' | 'SENIOR' | 'EXPERT';
export type JobStatus = 'PENDING' | 'PUBLISHED' | 'PAUSED' | 'CLOSED' | 'REJECTED';

export interface JobCompanyInfo {
  id: string;
  name: string;
  logoUrl: string | null;
  city: string;
  country: string;
  verificationStatus: VerificationStatus;
  sector?: Sector | null;
  description?: string | null;
  website?: string | null;
  address?: string | null;
  phone?: string | null;
  contactEmail?: string | null;
}

export interface Job {
  id: string;
  companyId: string;
  categoryId: string | null;
  title: string;
  description: string;
  missions: string;
  city: string;
  country: string;
  contractType: ContractType;
  experienceLevel: ExperienceLevel;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  deadline: string | null;
  status: JobStatus;
  rejectionReason?: string | null;
  createdAt: string;
  company: JobCompanyInfo;
  category: JobCategory | null;
  skills: Skill[];
  _count?: {
    applications: number;
  };
}

export interface JobFilters {
  q: string;
  city: string;
  categoryId: string;
  contractType: string;
  experienceLevel: string;
  minSalary: string;
  sort: 'recent' | 'oldest' | 'salary_desc';
}

export interface CategoryWithCount {
  id: string;
  name: string;
  slug: string;
  jobsCount: number;
}

export interface PublicStatsData {
  stats: {
    publishedJobs: number;
    activeCompanies: number;
    candidatesCount: number;
    applicationsCount: number;
  };
  categories: CategoryWithCount[];
}
