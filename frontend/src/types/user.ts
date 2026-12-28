export type UserRole = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

export interface Sector {
  id: string;
  name: string;
  slug: string;
}

export interface JobCategory {
  id: string;
  name: string;
  slug: string;
}

export interface Skill {
  id: string;
  name: string;
  slug: string;
}

export interface CandidateProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  bio: string | null;
  cvUrl: string | null;
  cvFileName: string | null;
  languages: string[];
  linkedinUrl: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  skills?: Skill[];
}

export interface CompanySummary {
  id: string;
  name: string;
  logoUrl: string | null;
  sectorId: string | null;
  sector?: Sector | null;
  address: string | null;
  city: string;
  country: string;
  description: string | null;
  website: string | null;
  phone: string | null;
  contactEmail: string | null;
  verificationStatus: VerificationStatus;
}

export interface RecruiterProfile {
  id: string;
  userId: string;
  companyId: string;
  firstName: string;
  lastName: string;
  position: string | null;
  phone: string | null;
  company: CompanySummary;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  candidateProfile: CandidateProfile | null;
  recruiterProfile: RecruiterProfile | null;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterCandidatePayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  city?: string;
  phone?: string;
}

export interface RegisterRecruiterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  position?: string;
  phone?: string;
  companyName: string;
  companyCity: string;
  sectorId?: string;
  website?: string;
}
