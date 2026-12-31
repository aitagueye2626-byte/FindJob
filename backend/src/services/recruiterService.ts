import {
  ApplicationStatus,
  ContractType,
  ExperienceLevel,
  JobStatus,
  VerificationStatus,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { resolveOrCreateSkillIds } from './candidateService';

const VALID_CONTRACTS = Object.values(ContractType) as string[];
const VALID_EXPERIENCES = Object.values(ExperienceLevel) as string[];
const VALID_APP_STATUSES = Object.values(ApplicationStatus) as string[];

async function getRecruiterWithCompany(userId: string) {
  const recruiter = await prisma.recruiterProfile.findUnique({
    where: { userId },
    include: {
      company: {
        include: { sector: true },
      },
    },
  });

  if (!recruiter) {
    throw new AppError('Profil recruteur introuvable.', 404);
  }

  return recruiter;
}

export async function getRecruiterDashboard(userId: string) {
  const recruiter = await getRecruiterWithCompany(userId);
  const companyId = recruiter.companyId;

  const [jobs, applications] = await Promise.all([
    prisma.job.findMany({
      where: { companyId },
      include: {
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.application.findMany({
      where: { job: { companyId } },
      include: {
        job: { select: { id: true, title: true } },
        candidate: {
          select: { id: true, firstName: true, lastName: true, city: true, cvUrl: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const publishedJobs = jobs.filter((j) => j.status === JobStatus.PUBLISHED).length;
  const receivedApplications = applications.length;
  const pendingApplications = applications.filter(
    (a) => a.status === ApplicationStatus.PENDING || a.status === ApplicationStatus.REVIEWING
  ).length;
  const retainedCandidates = applications.filter(
    (a) => a.status === ApplicationStatus.ACCEPTED
  ).length;

  const statusBreakdown: Record<ApplicationStatus, number> = {
    PENDING: 0,
    REVIEWING: 0,
    SHORTLISTED: 0,
    INTERVIEW: 0,
    ACCEPTED: 0,
    REJECTED: 0,
  };

  for (const app of applications) {
    statusBreakdown[app.status] += 1;
  }

  return {
    company: recruiter.company,
    stats: {
      totalJobs: jobs.length,
      publishedJobs,
      receivedApplications,
      pendingApplications,
      retainedCandidates,
    },
    statusBreakdown,
    recentApplications: applications.slice(0, 5),
  };
}

export async function getCompanyProfile(userId: string) {
  const recruiter = await getRecruiterWithCompany(userId);
  return recruiter.company;
}

export async function updateCompanyProfile(userId: string, body: Record<string, unknown>) {
  const recruiter = await getRecruiterWithCompany(userId);

  if (recruiter.company.verificationStatus === VerificationStatus.SUSPENDED) {
    throw new AppError('Votre entreprise est suspendue par un administrateur.', 403);
  }

  const name = String(body.name ?? recruiter.company.name).trim();
  const city = String(body.city ?? recruiter.company.city).trim();

  if (name.length < 2 || city.length < 2) {
    throw new AppError("Le nom et la ville de l'entreprise sont obligatoires.", 400);
  }

  return prisma.company.update({
    where: { id: recruiter.companyId },
    data: {
      name,
      city,
      logoUrl:
        body.logoUrl !== undefined
          ? String(body.logoUrl).trim() || null
          : recruiter.company.logoUrl,
      sectorId:
        body.sectorId !== undefined
          ? String(body.sectorId).trim() || null
          : recruiter.company.sectorId,
      address:
        body.address !== undefined
          ? String(body.address).trim() || null
          : recruiter.company.address,
      description:
        body.description !== undefined
          ? String(body.description).trim() || null
          : recruiter.company.description,
      website:
        body.website !== undefined
          ? String(body.website).trim() || null
          : recruiter.company.website,
      phone:
        body.phone !== undefined ? String(body.phone).trim() || null : recruiter.company.phone,
      contactEmail:
        body.contactEmail !== undefined
          ? String(body.contactEmail).trim() || null
          : recruiter.company.contactEmail,
    },
    include: { sector: true },
  });
}

export async function listRecruiterJobs(userId: string) {
  const recruiter = await getRecruiterWithCompany(userId);

  return prisma.job.findMany({
    where: { companyId: recruiter.companyId },
    include: {
      category: true,
      skills: true,
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getRecruiterJobById(userId: string, jobId: string) {
  const recruiter = await getRecruiterWithCompany(userId);
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      category: true,
      skills: true,
      _count: { select: { applications: true } },
    },
  });

  if (!job) {
    throw new AppError('Offre introuvable.', 404);
  }
  if (job.companyId !== recruiter.companyId) {
    throw new AppError("Accès interdit : cette offre appartient à une autre entreprise.", 403);
  }

  return job;
}

function validateJobPayload(body: Record<string, unknown>) {
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  const missions = String(body.missions ?? '').trim();
  const city = String(body.city ?? '').trim();
  const contractType = String(body.contractType ?? '');
  const experienceLevel = String(body.experienceLevel ?? '');
  const categoryId = body.categoryId ? String(body.categoryId).trim() : null;
  const currency = body.currency ? String(body.currency).trim() : 'FCFA';

  const salaryMin =
    body.salaryMin !== undefined && body.salaryMin !== '' && body.salaryMin !== null
      ? Number(body.salaryMin)
      : null;
  const salaryMax =
    body.salaryMax !== undefined && body.salaryMax !== '' && body.salaryMax !== null
      ? Number(body.salaryMax)
      : null;
  const deadline = body.deadline ? new Date(String(body.deadline)) : null;

  const skillIds = Array.isArray(body.skillIds)
    ? body.skillIds.map((id) => String(id).trim()).filter(Boolean)
    : [];
  const skillNames = Array.isArray(body.skillNames) ? body.skillNames : null;

  if (title.length < 3) {
    throw new AppError("Le titre de l'offre doit contenir au moins 3 caractères.", 400);
  }
  if (description.length < 10) {
    throw new AppError("La description de l'offre est obligatoire (10 caractères min.).", 400);
  }
  if (missions.length < 10) {
    throw new AppError('Veuillez détailler les missions du poste (10 caractères min.).', 400);
  }
  if (city.length < 2) {
    throw new AppError("La ville de l'offre est obligatoire.", 400);
  }
  if (!VALID_CONTRACTS.includes(contractType)) {
    throw new AppError('Type de contrat invalide.', 400);
  }
  if (!VALID_EXPERIENCES.includes(experienceLevel)) {
    throw new AppError("Niveau d'expérience invalide.", 400);
  }
  if (salaryMin !== null && salaryMax !== null && salaryMax < salaryMin) {
    throw new AppError('Le salaire maximum doit être supérieur ou égal au salaire minimum.', 400);
  }

  return {
    title,
    description,
    missions,
    city,
    contractType: contractType as ContractType,
    experienceLevel: experienceLevel as ExperienceLevel,
    categoryId: categoryId || null,
    salaryMin,
    salaryMax,
    currency: currency || 'FCFA',
    deadline,
    skillIds,
    skillNames,
  };
}

export async function createRecruiterJob(userId: string, body: Record<string, unknown>) {
  const recruiter = await getRecruiterWithCompany(userId);

  if (recruiter.company.verificationStatus === VerificationStatus.SUSPENDED) {
    throw new AppError(
      'Votre entreprise est suspendue et ne peut pas publier de nouvelles offres.',
      403
    );
  }

  const parsed = validateJobPayload(body);
  const finalSkillIds =
    parsed.skillNames !== null
      ? await resolveOrCreateSkillIds(parsed.skillNames)
      : parsed.skillIds;

  // Règle métier validée : publication directe si l'entreprise est VERIFIED (et setting activé), sinon PENDING
  const autoPublishSetting = await prisma.platformSetting.findUnique({
    where: { key: 'auto_publish_verified_companies' },
  });
  const autoPublish = (autoPublishSetting?.value ?? 'true') === 'true';

  const initialStatus =
    autoPublish && recruiter.company.verificationStatus === VerificationStatus.VERIFIED
      ? JobStatus.PUBLISHED
      : JobStatus.PENDING;

  return prisma.job.create({
    data: {
      companyId: recruiter.companyId,
      createdById: recruiter.id,
      categoryId: parsed.categoryId,
      title: parsed.title,
      description: parsed.description,
      missions: parsed.missions,
      city: parsed.city,
      contractType: parsed.contractType,
      experienceLevel: parsed.experienceLevel,
      salaryMin: parsed.salaryMin,
      salaryMax: parsed.salaryMax,
      currency: parsed.currency,
      deadline: parsed.deadline,
      status: initialStatus,
      ...(finalSkillIds.length > 0
        ? {
            skills: {
              connect: finalSkillIds.map((id) => ({ id })),
            },
          }
        : {}),
    },
    include: {
      category: true,
      skills: true,
      _count: { select: { applications: true } },
    },
  });
}

export async function updateRecruiterJob(
  userId: string,
  jobId: string,
  body: Record<string, unknown>
) {
  const existing = await getRecruiterJobById(userId, jobId);
  const parsed = validateJobPayload(body);
  const finalSkillIds =
    parsed.skillNames !== null
      ? await resolveOrCreateSkillIds(parsed.skillNames)
      : parsed.skillIds;

  // Si une offre refusée est corrigée par le recruteur, elle repasse en attente de validation Admin
  const nextStatus =
    existing.status === JobStatus.REJECTED ? JobStatus.PENDING : existing.status;

  return prisma.job.update({
    where: { id: existing.id },
    data: {
      categoryId: parsed.categoryId,
      title: parsed.title,
      description: parsed.description,
      missions: parsed.missions,
      city: parsed.city,
      contractType: parsed.contractType,
      experienceLevel: parsed.experienceLevel,
      salaryMin: parsed.salaryMin,
      salaryMax: parsed.salaryMax,
      currency: parsed.currency,
      deadline: parsed.deadline,
      status: nextStatus,
      rejectionReason: nextStatus === JobStatus.PENDING ? null : existing.rejectionReason,
      skills: {
        set: finalSkillIds.map((id) => ({ id })),
      },
    },
    include: {
      category: true,
      skills: true,
      _count: { select: { applications: true } },
    },
  });
}

export async function togglePauseRecruiterJob(userId: string, jobId: string) {
  const existing = await getRecruiterJobById(userId, jobId);

  if (existing.status !== JobStatus.PUBLISHED && existing.status !== JobStatus.PAUSED) {
    throw new AppError(
      'Seules les offres publiées ou en pause peuvent changer cet état (les offres en attente doivent d’abord être validées par un administrateur).',
      400
    );
  }

  const nextStatus =
    existing.status === JobStatus.PUBLISHED ? JobStatus.PAUSED : JobStatus.PUBLISHED;

  return prisma.job.update({
    where: { id: existing.id },
    data: { status: nextStatus },
    include: {
      category: true,
      skills: true,
      _count: { select: { applications: true } },
    },
  });
}

export async function deleteRecruiterJob(userId: string, jobId: string) {
  const existing = await getRecruiterJobById(userId, jobId);
  await prisma.job.delete({ where: { id: existing.id } });
}

export async function listRecruiterApplications(
  userId: string,
  filters?: { jobId?: string; status?: string }
) {
  const recruiter = await getRecruiterWithCompany(userId);

  return prisma.application.findMany({
    where: {
      job: { companyId: recruiter.companyId },
      ...(filters?.jobId ? { jobId: filters.jobId } : {}),
      ...(filters?.status && VALID_APP_STATUSES.includes(filters.status)
        ? { status: filters.status as ApplicationStatus }
        : {}),
    },
    include: {
      job: {
        select: { id: true, title: true, city: true, contractType: true },
      },
      candidate: {
        include: {
          user: { select: { email: true } },
          skills: true,
          experiences: { orderBy: { startDate: 'desc' } },
          educations: { orderBy: { startDate: 'desc' } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateRecruiterApplication(
  userId: string,
  applicationId: string,
  body: Record<string, unknown>
) {
  const recruiter = await getRecruiterWithCompany(userId);

  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: true,
      candidate: true,
    },
  });

  if (!application) {
    throw new AppError('Candidature introuvable.', 404);
  }
  if (application.job.companyId !== recruiter.companyId) {
    throw new AppError(
      'Accès interdit : cette candidature concerne une autre entreprise.',
      403
    );
  }

  let nextStatus = application.status;
  if (body.status !== undefined) {
    const requested = String(body.status);
    if (!VALID_APP_STATUSES.includes(requested)) {
      throw new AppError('Statut de candidature invalide.', 400);
    }
    nextStatus = requested as ApplicationStatus;
  }

  const nextNotes =
    body.internalNotes !== undefined
      ? String(body.internalNotes).trim() || null
      : application.internalNotes;

  const updated = await prisma.application.update({
    where: { id: application.id },
    data: {
      status: nextStatus,
      internalNotes: nextNotes,
    },
    include: {
      job: {
        select: { id: true, title: true, city: true, contractType: true },
      },
      candidate: {
        include: {
          user: { select: { email: true } },
          skills: true,
          experiences: { orderBy: { startDate: 'desc' } },
          educations: { orderBy: { startDate: 'desc' } },
        },
      },
    },
  });

  // Informer le candidat lorsque l'entreprise examine ou valide/refuse sa candidature
  if (nextStatus !== application.status) {
    const statusLabelsFr: Record<ApplicationStatus, string> = {
      PENDING: 'En attente',
      REVIEWING: "En cours d'examen",
      SHORTLISTED: 'Présélectionnée',
      INTERVIEW: 'Convoquée en entretien',
      ACCEPTED: 'Validée / Acceptée',
      REJECTED: 'Non retenue',
    };
    await prisma.notification.create({
      data: {
        userId: application.candidate.userId,
        title: `Décision de ${recruiter.company.name}`,
        message: `L'entreprise ${recruiter.company.name} a mis à jour votre candidature au poste « ${application.job.title} » : ${statusLabelsFr[nextStatus]}.`,
        type: 'APPLICATION_STATUS',
        link: '/candidat/candidatures',
      },
    });
  }

  return updated;
}
