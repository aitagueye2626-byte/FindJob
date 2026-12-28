import {
  ApplicationStatus,
  JobStatus,
  Prisma,
  ReportStatus,
  ReportTargetType,
  Role,
  UserStatus,
  VerificationStatus,
} from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function logAdminAction(params: {
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: Prisma.InputJsonValue;
  ipAddress?: string;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      adminId: params.adminId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      details: params.details,
      ipAddress: params.ipAddress || null,
    },
  });
}

// ----------------------------------------------------------------------------
// 1. DASHBOARD ADMINISTRATEUR
// ----------------------------------------------------------------------------
export async function getAdminDashboard() {
  const [
    totalCandidates,
    totalRecruiters,
    totalCompanies,
    pendingCompanies,
    jobsByStatus,
    appsByStatus,
    openReports,
    recentLogs,
  ] = await Promise.all([
    prisma.user.count({ where: { role: Role.CANDIDATE } }),
    prisma.user.count({ where: { role: Role.RECRUITER } }),
    prisma.company.count(),
    prisma.company.count({ where: { verificationStatus: VerificationStatus.PENDING } }),
    prisma.job.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.application.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.report.count({ where: { status: ReportStatus.OPEN } }),
    prisma.auditLog.findMany({
      include: {
        admin: { select: { email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 12,
    }),
  ]);

  const jobCounts: Record<JobStatus, number> = {
    PENDING: 0,
    PUBLISHED: 0,
    PAUSED: 0,
    CLOSED: 0,
    REJECTED: 0,
  };
  let totalJobs = 0;
  for (const row of jobsByStatus) {
    jobCounts[row.status] = row._count._all;
    totalJobs += row._count._all;
  }

  const applicationCounts: Record<ApplicationStatus, number> = {
    PENDING: 0,
    REVIEWING: 0,
    SHORTLISTED: 0,
    INTERVIEW: 0,
    ACCEPTED: 0,
    REJECTED: 0,
  };
  let totalApplications = 0;
  for (const row of appsByStatus) {
    applicationCounts[row.status] = row._count._all;
    totalApplications += row._count._all;
  }

  return {
    kpis: {
      totalCandidates,
      totalRecruiters,
      totalCompanies,
      pendingCompanies,
      totalJobs,
      publishedJobs: jobCounts.PUBLISHED,
      pendingJobs: jobCounts.PENDING,
      totalApplications,
      openReports,
    },
    jobCounts,
    applicationCounts,
    recentLogs,
  };
}

// ----------------------------------------------------------------------------
// 2. GESTION DES UTILISATEURS
// ----------------------------------------------------------------------------
export async function listAdminUsers(filters: { q?: string; role?: string; status?: string }) {
  const where: Prisma.UserWhereInput = {};

  if (filters.role && Object.values(Role).includes(filters.role as Role)) {
    where.role = filters.role as Role;
  }
  if (filters.status && Object.values(UserStatus).includes(filters.status as UserStatus)) {
    where.status = filters.status as UserStatus;
  }
  if (filters.q && filters.q.trim() !== '') {
    const q = filters.q.trim();
    where.OR = [
      { email: { contains: q, mode: 'insensitive' } },
      { candidateProfile: { firstName: { contains: q, mode: 'insensitive' } } },
      { candidateProfile: { lastName: { contains: q, mode: 'insensitive' } } },
      { recruiterProfile: { firstName: { contains: q, mode: 'insensitive' } } },
      { recruiterProfile: { lastName: { contains: q, mode: 'insensitive' } } },
    ];
  }

  return prisma.user.findMany({
    where,
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      candidateProfile: {
        select: { id: true, firstName: true, lastName: true, city: true, phone: true, cvUrl: true },
      },
      recruiterProfile: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          position: true,
          company: { select: { id: true, name: true, city: true, verificationStatus: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateAdminUser(
  adminId: string,
  targetUserId: string,
  body: Record<string, unknown>,
  ipAddress?: string
) {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: { candidateProfile: true, recruiterProfile: true },
  });

  if (!target) {
    throw new AppError('Utilisateur introuvable.', 404);
  }

  if (target.candidateProfile && (body.firstName || body.lastName || body.city !== undefined)) {
    await prisma.candidateProfile.update({
      where: { id: target.candidateProfile.id },
      data: {
        firstName: body.firstName ? String(body.firstName).trim() : target.candidateProfile.firstName,
        lastName: body.lastName ? String(body.lastName).trim() : target.candidateProfile.lastName,
        city:
          body.city !== undefined
            ? String(body.city).trim() || null
            : target.candidateProfile.city,
      },
    });
  }

  if (target.recruiterProfile && (body.firstName || body.lastName || body.position !== undefined)) {
    await prisma.recruiterProfile.update({
      where: { id: target.recruiterProfile.id },
      data: {
        firstName: body.firstName ? String(body.firstName).trim() : target.recruiterProfile.firstName,
        lastName: body.lastName ? String(body.lastName).trim() : target.recruiterProfile.lastName,
        position:
          body.position !== undefined
            ? String(body.position).trim() || null
            : target.recruiterProfile.position,
      },
    });
  }

  await logAdminAction({
    adminId,
    action: 'UPDATE_USER_INFO',
    targetType: 'USER',
    targetId: targetUserId,
    details: { email: target.email },
    ipAddress,
  });

  return prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      candidateProfile: true,
      recruiterProfile: { include: { company: true } },
    },
  });
}

export async function toggleUserStatus(
  adminId: string,
  targetUserId: string,
  ipAddress?: string
) {
  if (adminId === targetUserId) {
    throw new AppError('Vous ne pouvez pas suspendre votre propre compte administrateur.', 400);
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target) {
    throw new AppError('Utilisateur introuvable.', 404);
  }

  const nextStatus =
    target.status === UserStatus.ACTIVE ? UserStatus.SUSPENDED : UserStatus.ACTIVE;

  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: { status: nextStatus },
    select: { id: true, email: true, role: true, status: true, createdAt: true },
  });

  await logAdminAction({
    adminId,
    action: nextStatus === UserStatus.SUSPENDED ? 'SUSPEND_USER' : 'REACTIVATE_USER',
    targetType: 'USER',
    targetId: targetUserId,
    details: { email: target.email, newStatus: nextStatus },
    ipAddress,
  });

  return updated;
}

export async function deleteAdminUser(
  adminId: string,
  targetUserId: string,
  ipAddress?: string
) {
  if (adminId === targetUserId) {
    throw new AppError('Vous ne pouvez pas supprimer votre propre compte administrateur.', 400);
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target) {
    throw new AppError('Utilisateur introuvable.', 404);
  }

  if (target.role === Role.ADMIN) {
    const activeAdmins = await prisma.user.count({
      where: { role: Role.ADMIN, status: UserStatus.ACTIVE },
    });
    if (activeAdmins <= 1) {
      throw new AppError('Impossible de supprimer le dernier administrateur actif.', 400);
    }
  }

  await prisma.user.delete({ where: { id: targetUserId } });

  await logAdminAction({
    adminId,
    action: 'DELETE_USER',
    targetType: 'USER',
    targetId: targetUserId,
    details: { email: target.email, role: target.role },
    ipAddress,
  });
}

// ----------------------------------------------------------------------------
// 3. GESTION & MODÉRATION DES OFFRES D'EMPLOI
// ----------------------------------------------------------------------------
export async function listAdminJobs(filters: {
  status?: string;
  sectorId?: string;
  companyId?: string;
  q?: string;
}) {
  const where: Prisma.JobWhereInput = {};

  if (filters.status && Object.values(JobStatus).includes(filters.status as JobStatus)) {
    where.status = filters.status as JobStatus;
  }
  if (filters.companyId) {
    where.companyId = filters.companyId;
  }
  if (filters.sectorId) {
    where.company = { sectorId: filters.sectorId };
  }
  if (filters.q && filters.q.trim() !== '') {
    where.OR = [
      { title: { contains: filters.q.trim(), mode: 'insensitive' } },
      { company: { name: { contains: filters.q.trim(), mode: 'insensitive' } } },
    ];
  }

  return prisma.job.findMany({
    where,
    include: {
      company: { include: { sector: true } },
      category: true,
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function moderateAdminJob(
  adminId: string,
  jobId: string,
  body: Record<string, unknown>,
  ipAddress?: string
) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: { company: { include: { recruiters: true } } },
  });

  if (!job) {
    throw new AppError('Offre introuvable.', 404);
  }

  const requestedStatus = String(body.status ?? '');
  if (!Object.values(JobStatus).includes(requestedStatus as JobStatus)) {
    throw new AppError("Statut d'offre invalide.", 400);
  }

  const nextStatus = requestedStatus as JobStatus;
  const rejectionReason =
    nextStatus === JobStatus.REJECTED
      ? String(body.rejectionReason ?? 'Offre non conforme aux conditions de la plateforme.').trim()
      : null;

  const updated = await prisma.job.update({
    where: { id: jobId },
    data: {
      status: nextStatus,
      rejectionReason,
      ...(body.title ? { title: String(body.title).trim() } : {}),
    },
    include: {
      company: { include: { sector: true } },
      category: true,
      _count: { select: { applications: true } },
    },
  });

  if (job.company.recruiters.length > 0) {
    await prisma.notification.createMany({
      data: job.company.recruiters.map((rec) => ({
        userId: rec.userId,
        title: "Modération de votre offre d'emploi",
        message:
          nextStatus === JobStatus.PUBLISHED
            ? `Votre offre « ${updated.title} » a été validée et publiée.`
            : `Le statut de votre offre « ${updated.title} » est passé à ${nextStatus}.`,
        type: 'MODERATION',
        link: '/recruteur/offres',
      })),
    });
  }

  await logAdminAction({
    adminId,
    action: nextStatus === JobStatus.PUBLISHED ? 'APPROVE_JOB' : `SET_JOB_${nextStatus}`,
    targetType: 'JOB',
    targetId: jobId,
    details: { title: updated.title, status: nextStatus, rejectionReason },
    ipAddress,
  });

  return updated;
}

export async function deleteAdminJob(adminId: string, jobId: string, ipAddress?: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) {
    throw new AppError('Offre introuvable.', 404);
  }

  await prisma.job.delete({ where: { id: jobId } });

  await logAdminAction({
    adminId,
    action: 'DELETE_JOB',
    targetType: 'JOB',
    targetId: jobId,
    details: { title: job.title },
    ipAddress,
  });
}

// ----------------------------------------------------------------------------
// 4. GESTION & VÉRIFICATION DES ENTREPRISES
// ----------------------------------------------------------------------------
export async function listAdminCompanies(filters: { status?: string; q?: string }) {
  const where: Prisma.CompanyWhereInput = {};

  if (
    filters.status &&
    Object.values(VerificationStatus).includes(filters.status as VerificationStatus)
  ) {
    where.verificationStatus = filters.status as VerificationStatus;
  }
  if (filters.q && filters.q.trim() !== '') {
    where.OR = [
      { name: { contains: filters.q.trim(), mode: 'insensitive' } },
      { city: { contains: filters.q.trim(), mode: 'insensitive' } },
    ];
  }

  return prisma.company.findMany({
    where,
    include: {
      sector: true,
      _count: { select: { jobs: true, recruiters: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function moderateAdminCompany(
  adminId: string,
  companyId: string,
  statusRaw: string,
  ipAddress?: string
) {
  if (!Object.values(VerificationStatus).includes(statusRaw as VerificationStatus)) {
    throw new AppError('Statut de vérification invalide.', 400);
  }

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) {
    throw new AppError('Entreprise introuvable.', 404);
  }

  const nextStatus = statusRaw as VerificationStatus;

  const updated = await prisma.company.update({
    where: { id: companyId },
    data: { verificationStatus: nextStatus },
    include: {
      sector: true,
      _count: { select: { jobs: true, recruiters: true } },
    },
  });

  await logAdminAction({
    adminId,
    action: `COMPANY_${nextStatus}`,
    targetType: 'COMPANY',
    targetId: companyId,
    details: { companyName: company.name, status: nextStatus },
    ipAddress,
  });

  return updated;
}

// ----------------------------------------------------------------------------
// 5. GESTION DES SIGNALEMENTS (REPORT)
// ----------------------------------------------------------------------------
export async function listAdminReports(status?: string) {
  const where: Prisma.ReportWhereInput = {};
  if (status && Object.values(ReportStatus).includes(status as ReportStatus)) {
    where.status = status as ReportStatus;
  }

  return prisma.report.findMany({
    where,
    include: {
      reporter: { select: { id: true, email: true, role: true } },
      handledBy: { select: { id: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function handleAdminReport(
  adminId: string,
  reportId: string,
  body: Record<string, unknown>,
  ipAddress?: string
) {
  const report = await prisma.report.findUnique({ where: { id: reportId } });
  if (!report) {
    throw new AppError('Signalement introuvable.', 404);
  }

  const statusRaw = String(body.status ?? '');
  if (statusRaw !== ReportStatus.RESOLVED && statusRaw !== ReportStatus.DISMISSED) {
    throw new AppError('Statut de décision invalide (RESOLVED ou DISMISSED attendu).', 400);
  }

  const decisionNote = String(body.adminDecisionNote ?? '').trim();
  if (decisionNote.length < 3) {
    throw new AppError('Veuillez renseigner une note de décision administrative.', 400);
  }

  // Action corrective optionnelle immédiate sur la cible signalée
  if (body.enforceTargetAction === true && statusRaw === ReportStatus.RESOLVED) {
    if (report.targetType === ReportTargetType.JOB) {
      await prisma.job.updateMany({
        where: { id: report.targetId },
        data: { status: JobStatus.REJECTED, rejectionReason: decisionNote },
      });
    } else if (report.targetType === ReportTargetType.COMPANY) {
      await prisma.company.updateMany({
        where: { id: report.targetId },
        data: { verificationStatus: VerificationStatus.SUSPENDED },
      });
    } else if (report.targetType === ReportTargetType.USER && report.targetId !== adminId) {
      await prisma.user.updateMany({
        where: { id: report.targetId },
        data: { status: UserStatus.SUSPENDED },
      });
    }
  }

  const updated = await prisma.report.update({
    where: { id: reportId },
    data: {
      status: statusRaw as ReportStatus,
      adminDecisionNote: decisionNote,
      handledById: adminId,
      handledAt: new Date(),
    },
    include: {
      reporter: { select: { id: true, email: true, role: true } },
      handledBy: { select: { id: true, email: true } },
    },
  });

  await logAdminAction({
    adminId,
    action: `REPORT_${statusRaw}`,
    targetType: 'REPORT',
    targetId: reportId,
    details: {
      reportTargetType: report.targetType,
      reportTargetId: report.targetId,
      decisionNote,
      enforced: Boolean(body.enforceTargetAction),
    },
    ipAddress,
  });

  return updated;
}

// ----------------------------------------------------------------------------
// 6. STATISTIQUES & RAPPORTS
// ----------------------------------------------------------------------------
export async function getAdminReportsAnalytics() {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [recentUsers, sectorsWithCompanies, topCompanies, totalApplications] = await Promise.all([
    prisma.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true, role: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.sector.findMany({
      include: {
        companies: {
          include: {
            _count: { select: { jobs: true } },
          },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.company.findMany({
      include: {
        sector: true,
        jobs: {
          include: {
            _count: { select: { applications: true } },
          },
        },
      },
      take: 10,
    }),
    prisma.application.count(),
  ]);

  // Agrégation mensuelle des inscriptions sur les 6 derniers mois
  const monthlyMap = new Map<string, { month: string; candidates: number; recruiters: number }>();
  for (let i = 0; i < 6; i++) {
    const d = new Date(sixMonthsAgo);
    d.setMonth(sixMonthsAgo.getMonth() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' }).format(d);
    monthlyMap.set(key, { month: label, candidates: 0, recruiters: 0 });
  }

  for (const u of recentUsers) {
    const key = `${u.createdAt.getFullYear()}-${String(u.createdAt.getMonth() + 1).padStart(2, '0')}`;
    const bucket = monthlyMap.get(key);
    if (bucket) {
      if (u.role === Role.CANDIDATE) bucket.candidates += 1;
      if (u.role === Role.RECRUITER) bucket.recruiters += 1;
    }
  }

  const jobsBySector = sectorsWithCompanies.map((sec) => ({
    sector: sec.name,
    companiesCount: sec.companies.length,
    jobsCount: sec.companies.reduce((sum, c) => sum + c._count.jobs, 0),
  }));

  const recruiterActivity = topCompanies
    .map((comp) => ({
      companyId: comp.id,
      companyName: comp.name,
      sector: comp.sector?.name || 'Non classé',
      verificationStatus: comp.verificationStatus,
      jobsCount: comp.jobs.length,
      applicationsReceived: comp.jobs.reduce((sum, j) => sum + j._count.applications, 0),
    }))
    .sort((a, b) => b.jobsCount - a.jobsCount);

  return {
    registrationsEvolution: Array.from(monthlyMap.values()),
    jobsBySector,
    recruiterActivity,
    totalApplications,
  };
}

// ----------------------------------------------------------------------------
// 7. PARAMÈTRES DE LA PLATEFORME & RÉFÉRENTIELS
// ----------------------------------------------------------------------------
export async function getPlatformSettingsData() {
  const [settings, sectors, categories, skills] = await Promise.all([
    prisma.platformSetting.findMany({ orderBy: { key: 'asc' } }),
    prisma.sector.findMany({ orderBy: { name: 'asc' } }),
    prisma.jobCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.skill.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return { settings, sectors, categories, skills };
}

export async function updatePlatformSettings(
  adminId: string,
  settingsInput: Record<string, string>,
  ipAddress?: string
) {
  const entries = Object.entries(settingsInput);
  for (const [key, value] of entries) {
    await prisma.platformSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });
  }

  await logAdminAction({
    adminId,
    action: 'UPDATE_PLATFORM_SETTINGS',
    targetType: 'SETTING',
    targetId: 'global',
    details: settingsInput,
    ipAddress,
  });

  return prisma.platformSetting.findMany({ orderBy: { key: 'asc' } });
}

export async function addReferentialItem(
  adminId: string,
  kind: 'sector' | 'category' | 'skill',
  rawName: string,
  ipAddress?: string
) {
  const name = String(rawName ?? '').trim();
  const slug = slugify(name);
  if (name.length < 2 || !slug) {
    throw new AppError('Le libellé doit contenir au moins 2 caractères.', 400);
  }

  let created;
  if (kind === 'sector') {
    created = await prisma.sector.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  } else if (kind === 'category') {
    created = await prisma.jobCategory.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  } else {
    created = await prisma.skill.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }

  await logAdminAction({
    adminId,
    action: `ADD_${kind.toUpperCase()}`,
    targetType: kind.toUpperCase(),
    targetId: created.id,
    details: { name },
    ipAddress,
  });

  return created;
}

export async function removeReferentialItem(
  adminId: string,
  kind: 'sector' | 'category' | 'skill',
  id: string,
  ipAddress?: string
) {
  if (kind === 'sector') {
    await prisma.sector.delete({ where: { id } });
  } else if (kind === 'category') {
    await prisma.jobCategory.delete({ where: { id } });
  } else {
    await prisma.skill.delete({ where: { id } });
  }

  await logAdminAction({
    adminId,
    action: `DELETE_${kind.toUpperCase()}`,
    targetType: kind.toUpperCase(),
    targetId: id,
    ipAddress,
  });
}
