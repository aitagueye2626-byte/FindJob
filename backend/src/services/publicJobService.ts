import {
  ContractType,
  ExperienceLevel,
  JobStatus,
  Prisma,
  Role,
  VerificationStatus,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

export interface PublicJobFilters {
  q?: string;
  city?: string;
  categoryId?: string;
  contractType?: string;
  experienceLevel?: string;
  minSalary?: number;
  sort?: 'recent' | 'oldest' | 'salary_desc';
}

const VALID_CONTRACTS = Object.values(ContractType) as string[];
const VALID_EXPERIENCES = Object.values(ExperienceLevel) as string[];

const publicJobInclude = {
  company: {
    select: {
      id: true,
      name: true,
      logoUrl: true,
      city: true,
      country: true,
      verificationStatus: true,
      sector: true,
    },
  },
  category: true,
  skills: true,
  _count: {
    select: { applications: true },
  },
} satisfies Prisma.JobInclude;

export async function getPublicStats() {
  const [publishedJobs, activeCompanies, candidatesCount, applicationsCount, categories] =
    await Promise.all([
      prisma.job.count({
        where: {
          status: JobStatus.PUBLISHED,
          company: { verificationStatus: { not: VerificationStatus.SUSPENDED } },
        },
      }),
      prisma.company.count({
        where: { verificationStatus: { not: VerificationStatus.SUSPENDED } },
      }),
      prisma.user.count({
        where: { role: Role.CANDIDATE },
      }),
      prisma.application.count(),
      prisma.jobCategory.findMany({
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: {
              jobs: {
                where: { status: JobStatus.PUBLISHED },
              },
            },
          },
        },
      }),
    ]);

  return {
    stats: {
      publishedJobs,
      activeCompanies,
      candidatesCount,
      applicationsCount,
    },
    categories: categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      jobsCount: cat._count.jobs,
    })),
  };
}

export async function listPublishedJobs(filters: PublicJobFilters) {
  const where: Prisma.JobWhereInput = {
    status: JobStatus.PUBLISHED,
    company: {
      verificationStatus: { not: VerificationStatus.SUSPENDED },
    },
  };

  if (filters.q && filters.q.trim() !== '') {
    const keyword = filters.q.trim();
    where.OR = [
      { title: { contains: keyword, mode: 'insensitive' } },
      { description: { contains: keyword, mode: 'insensitive' } },
      { company: { name: { contains: keyword, mode: 'insensitive' } } },
    ];
  }

  if (filters.city && filters.city.trim() !== '') {
    where.city = { contains: filters.city.trim(), mode: 'insensitive' };
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.contractType && VALID_CONTRACTS.includes(filters.contractType)) {
    where.contractType = filters.contractType as ContractType;
  }

  if (filters.experienceLevel && VALID_EXPERIENCES.includes(filters.experienceLevel)) {
    where.experienceLevel = filters.experienceLevel as ExperienceLevel;
  }

  if (filters.minSalary && filters.minSalary > 0) {
    where.OR = [
      ...(where.OR ?? []),
      { salaryMax: { gte: filters.minSalary } },
      { salaryMin: { gte: filters.minSalary } },
    ];
  }

  let orderBy: Prisma.JobOrderByWithRelationInput = { createdAt: 'desc' };
  if (filters.sort === 'oldest') {
    orderBy = { createdAt: 'asc' };
  } else if (filters.sort === 'salary_desc') {
    orderBy = { salaryMax: 'desc' };
  }

  return prisma.job.findMany({
    where,
    include: publicJobInclude,
    orderBy,
  });
}

export async function getPublishedJobById(id: string) {
  const job = await prisma.job.findFirst({
    where: {
      id,
      status: JobStatus.PUBLISHED,
      company: {
        verificationStatus: { not: VerificationStatus.SUSPENDED },
      },
    },
    include: {
      ...publicJobInclude,
      company: {
        include: {
          sector: true,
        },
      },
    },
  });

  if (!job) {
    throw new AppError("Cette offre d'emploi est introuvable ou n'est plus disponible.", 404);
  }

  return job;
}

export async function listPublicCompanies(q?: string, sectorId?: string, city?: string) {
  const where: Prisma.CompanyWhereInput = {
    verificationStatus: { not: VerificationStatus.SUSPENDED },
  };

  if (q && q.trim() !== '') {
    where.OR = [
      { name: { contains: q.trim(), mode: 'insensitive' } },
      { description: { contains: q.trim(), mode: 'insensitive' } },
    ];
  }

  if (sectorId) {
    where.sectorId = sectorId;
  }

  if (city && city.trim() !== '') {
    where.city = { contains: city.trim(), mode: 'insensitive' };
  }

  return prisma.company.findMany({
    where,
    include: {
      sector: true,
      _count: {
        select: {
          jobs: {
            where: { status: JobStatus.PUBLISHED },
          },
        },
      },
    },
    orderBy: [{ verificationStatus: 'asc' }, { createdAt: 'desc' }],
  });
}

export async function getPublicCompanyById(id: string) {
  const company = await prisma.company.findFirst({
    where: {
      id,
      verificationStatus: { not: VerificationStatus.SUSPENDED },
    },
    include: {
      sector: true,
      jobs: {
        where: { status: JobStatus.PUBLISHED },
        include: publicJobInclude,
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!company) {
    throw new AppError('Entreprise introuvable.', 404);
  }

  return company;
}
