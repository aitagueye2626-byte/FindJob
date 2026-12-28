import type {
  JobCategory,
  Sector,
  Skill,
  UserRole,
  UserStatus,
  VerificationStatus,
} from './user';
import type { Job, JobStatus } from './job';
import type { ApplicationStatus } from './application';

export type ReportTargetType = 'JOB' | 'COMPANY' | 'USER';
export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED';

export interface AuditLogEntry {
  id: string;
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
  admin?: { email: string };
}

export interface AdminDashboardData {
  kpis: {
    totalCandidates: number;
    totalRecruiters: number;
    totalCompanies: number;
    pendingCompanies: number;
    totalJobs: number;
    publishedJobs: number;
    pendingJobs: number;
    totalApplications: number;
    openReports: number;
  };
  jobCounts: Record<JobStatus, number>;
  applicationCounts: Record<ApplicationStatus, number>;
  recentLogs: AuditLogEntry[];
}

export interface AdminUserItem {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  candidateProfile: {
    id: string;
    firstName: string;
    lastName: string;
    city: string | null;
    phone: string | null;
    cvUrl: string | null;
  } | null;
  recruiterProfile: {
    id: string;
    firstName: string;
    lastName: string;
    position: string | null;
    company: {
      id: string;
      name: string;
      city: string;
      verificationStatus: VerificationStatus;
    };
  } | null;
}

export interface AdminCompanyItem {
  id: string;
  name: string;
  logoUrl: string | null;
  city: string;
  country: string;
  description: string | null;
  website: string | null;
  phone: string | null;
  contactEmail: string | null;
  verificationStatus: VerificationStatus;
  createdAt: string;
  sector: Sector | null;
  _count: {
    jobs: number;
    recruiters: number;
  };
}

export interface AdminReportItem {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details: string | null;
  status: ReportStatus;
  adminDecisionNote: string | null;
  handledById: string | null;
  handledAt: string | null;
  createdAt: string;
  reporter: { id: string; email: string; role: UserRole };
  handledBy: { id: string; email: string } | null;
}

export interface AdminAnalyticsData {
  registrationsEvolution: Array<{
    month: string;
    candidates: number;
    recruiters: number;
  }>;
  jobsBySector: Array<{
    sector: string;
    companiesCount: number;
    jobsCount: number;
  }>;
  recruiterActivity: Array<{
    companyId: string;
    companyName: string;
    sector: string;
    verificationStatus: VerificationStatus;
    jobsCount: number;
    applicationsReceived: number;
  }>;
  totalApplications: number;
}

export interface PlatformSettingItem {
  key: string;
  value: string;
  description: string | null;
  updatedAt: string;
}

export interface AdminSettingsPayload {
  settings: PlatformSettingItem[];
  sectors: Sector[];
  categories: JobCategory[];
  skills: Skill[];
}

export type AdminJobItem = Job;
