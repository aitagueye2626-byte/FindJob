import type { Sector, VerificationStatus } from './user';
import type { Job } from './job';

export interface PublicCompany {
  id: string;
  name: string;
  logoUrl: string | null;
  sectorId: string | null;
  sector: Sector | null;
  address: string | null;
  city: string;
  country: string;
  description: string | null;
  website: string | null;
  phone: string | null;
  contactEmail: string | null;
  verificationStatus: VerificationStatus;
  createdAt: string;
  _count?: {
    jobs: number;
  };
  jobs?: Job[];
}
