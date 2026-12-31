import fs from 'node:fs';
import path from 'node:path';
import { ApplicationStatus, JobStatus, Role, VerificationStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/AppError';
import { AuthenticatedUser } from '../middlewares/authMiddleware';
import { CV_UPLOAD_DIR } from '../middlewares/uploadMiddleware';

async function getCandidateByUserId(userId: string) {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    include: {
      skills: true,
      experiences: { orderBy: { startDate: 'desc' } },
      educations: { orderBy: { startDate: 'desc' } },
    },
  });

  if (!profile) {
    throw new AppError('Profil candidat introuvable.', 404);
  }

  return profile;
}

export async function getCandidateDashboard(userId: string) {
  const profile = await getCandidateByUserId(userId);

  const applications = await prisma.application.findMany({
    where: { candidateId: profile.id },
    select: { status: true, jobId: true },
  });

  const totalSent = applications.length;
  const accepted = applications.filter((a) => a.status === ApplicationStatus.ACCEPTED).length;
  const rejected = applications.filter((a) => a.status === ApplicationStatus.REJECTED).length;
  const pending = totalSent - accepted - rejected;

  const appliedJobIds = applications.map((a) => a.jobId);
  const skillIds = profile.skills.map((s) => s.id);

  // Offres recommandées : publiées, non déjà postulées, priorisant les compétences ou la ville du candidat
  const recommendedJobs = await prisma.job.findMany({
    where: {
      status: JobStatus.PUBLISHED,
      company: { verificationStatus: { not: VerificationStatus.SUSPENDED } },
      ...(appliedJobIds.length > 0 ? { id: { notIn: appliedJobIds } } : {}),
      ...(skillIds.length > 0
        ? {
            OR: [
              { skills: { some: { id: { in: skillIds } } } },
              ...(profile.city ? [{ city: { contains: profile.city, mode: 'insensitive' as const } }] : []),
            ],
          }
        : {}),
    },
    include: {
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
    },
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  // Si peu d'offres matchent les compétences, compléter avec les offres récentes
  const jobsToReturn =
    recommendedJobs.length > 0
      ? recommendedJobs
      : await prisma.job.findMany({
          where: {
            status: JobStatus.PUBLISHED,
            company: { verificationStatus: { not: VerificationStatus.SUSPENDED } },
            ...(appliedJobIds.length > 0 ? { id: { notIn: appliedJobIds } } : {}),
          },
          include: {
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
          },
          orderBy: { createdAt: 'desc' },
          take: 4,
        });

  return {
    stats: {
      totalSent,
      pending,
      accepted,
      rejected,
    },
    hasCv: Boolean(profile.cvUrl),
    recommendedJobs: jobsToReturn,
  };
}

export async function getFullProfile(userId: string) {
  return getCandidateByUserId(userId);
}

function slugifySkill(value: string): string {
  const base = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\+/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `competence-${Date.now()}`;
}

export async function resolveOrCreateSkillIds(rawNames: unknown[]): Promise<string[]> {
  const seen = new Set<string>();
  const cleanedNames: string[] = [];

  for (const raw of rawNames) {
    const clean = String(raw ?? '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 60);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleanedNames.push(clean);
  }

  const ids: string[] = [];
  for (const name of cleanedNames) {
    const slug = slugifySkill(name);
    const existing = await prisma.skill.findFirst({
      where: {
        OR: [{ slug }, { name: { equals: name, mode: 'insensitive' } }],
      },
      select: { id: true },
    });

    if (existing) {
      ids.push(existing.id);
    } else {
      const created = await prisma.skill.create({
        data: { name, slug },
        select: { id: true },
      });
      ids.push(created.id);
    }
  }

  return Array.from(new Set(ids));
}

export async function updateProfile(userId: string, body: Record<string, unknown>) {
  const profile = await getCandidateByUserId(userId);

  const firstName = String(body.firstName ?? profile.firstName).trim();
  const lastName = String(body.lastName ?? profile.lastName).trim();
  if (firstName.length < 2 || lastName.length < 2) {
    throw new AppError('Le prénom et le nom doivent contenir au moins 2 caractères.', 400);
  }

  const languages = Array.isArray(body.languages)
    ? body.languages.map((l) => String(l).trim()).filter(Boolean)
    : profile.languages;

  let resolvedSkillIds: string[] | undefined;
  if (Array.isArray(body.skillNames)) {
    resolvedSkillIds = await resolveOrCreateSkillIds(body.skillNames);
  } else if (Array.isArray(body.skillIds)) {
    resolvedSkillIds = body.skillIds.map((id) => String(id).trim()).filter(Boolean);
  }

  return prisma.candidateProfile.update({
    where: { id: profile.id },
    data: {
      firstName,
      lastName,
      photoUrl: body.photoUrl !== undefined ? (String(body.photoUrl).trim() || null) : profile.photoUrl,
      phone: body.phone !== undefined ? (String(body.phone).trim() || null) : profile.phone,
      address: body.address !== undefined ? (String(body.address).trim() || null) : profile.address,
      city: body.city !== undefined ? (String(body.city).trim() || null) : profile.city,
      bio: body.bio !== undefined ? (String(body.bio).trim() || null) : profile.bio,
      languages,
      linkedinUrl:
        body.linkedinUrl !== undefined
          ? String(body.linkedinUrl).trim() || null
          : profile.linkedinUrl,
      githubUrl:
        body.githubUrl !== undefined ? String(body.githubUrl).trim() || null : profile.githubUrl,
      portfolioUrl:
        body.portfolioUrl !== undefined
          ? String(body.portfolioUrl).trim() || null
          : profile.portfolioUrl,
      ...(resolvedSkillIds !== undefined
        ? {
            skills: {
              set: resolvedSkillIds.map((id) => ({ id })),
            },
          }
        : {}),
    },
    include: {
      skills: true,
      experiences: { orderBy: { startDate: 'desc' } },
      educations: { orderBy: { startDate: 'desc' } },
    },
  });
}

export async function addExperience(userId: string, body: Record<string, unknown>) {
  const profile = await getCandidateByUserId(userId);

  const title = String(body.title ?? '').trim();
  const companyName = String(body.companyName ?? '').trim();
  const startDateRaw = String(body.startDate ?? '');

  if (!title || !companyName || !startDateRaw) {
    throw new AppError('Le poste, l’entreprise et la date de début sont obligatoires.', 400);
  }

  const startDate = new Date(startDateRaw);
  const endDate = body.endDate ? new Date(String(body.endDate)) : null;

  return prisma.experience.create({
    data: {
      candidateId: profile.id,
      title,
      companyName,
      location: body.location ? String(body.location).trim() : null,
      startDate,
      endDate,
      isCurrent: Boolean(body.isCurrent),
      description: body.description ? String(body.description).trim() : null,
    },
  });
}

export async function deleteExperience(userId: string, experienceId: string) {
  const profile = await getCandidateByUserId(userId);
  const exp = await prisma.experience.findUnique({ where: { id: experienceId } });

  if (!exp || exp.candidateId !== profile.id) {
    throw new AppError('Expérience introuvable.', 404);
  }

  await prisma.experience.delete({ where: { id: experienceId } });
}

export async function addEducation(userId: string, body: Record<string, unknown>) {
  const profile = await getCandidateByUserId(userId);

  const degree = String(body.degree ?? '').trim();
  const school = String(body.school ?? '').trim();
  const startDateRaw = String(body.startDate ?? '');

  if (!degree || !school || !startDateRaw) {
    throw new AppError('Le diplôme, l’établissement et la date de début sont obligatoires.', 400);
  }

  return prisma.education.create({
    data: {
      candidateId: profile.id,
      degree,
      school,
      fieldOfStudy: body.fieldOfStudy ? String(body.fieldOfStudy).trim() : null,
      startDate: new Date(startDateRaw),
      endDate: body.endDate ? new Date(String(body.endDate)) : null,
      description: body.description ? String(body.description).trim() : null,
    },
  });
}

export async function deleteEducation(userId: string, educationId: string) {
  const profile = await getCandidateByUserId(userId);
  const edu = await prisma.education.findUnique({ where: { id: educationId } });

  if (!edu || edu.candidateId !== profile.id) {
    throw new AppError('Formation introuvable.', 404);
  }

  await prisma.education.delete({ where: { id: educationId } });
}

export async function saveUploadedCv(
  userId: string,
  file: Express.Multer.File | undefined
) {
  if (!file) {
    throw new AppError('Veuillez sélectionner un fichier CV au format PDF.', 400);
  }

  const profile = await getCandidateByUserId(userId);
  const pdfBuffer = file.buffer ?? fs.readFileSync(file.path);

  // Stockage permanent du binaire PDF dans PostgreSQL (Supabase) pour persister au-delà du /tmp serverless
  await prisma.candidateCvFile.upsert({
    where: { candidateId: profile.id },
    create: {
      candidateId: profile.id,
      fileName: file.originalname,
      mimeType: 'application/pdf',
      data: new Uint8Array(pdfBuffer),
    },
    update: {
      fileName: file.originalname,
      mimeType: 'application/pdf',
      data: new Uint8Array(pdfBuffer),
    },
  });

  // Nettoyage des fichiers temporaires locaux éventuels
  if (file.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }
  if (profile.cvUrl && !profile.cvUrl.startsWith('db:')) {
    const previousFilename = path.basename(profile.cvUrl);
    const previousPath = path.join(CV_UPLOAD_DIR, previousFilename);
    if (fs.existsSync(previousPath)) {
      fs.unlinkSync(previousPath);
    }
  }

  const updated = await prisma.candidateProfile.update({
    where: { id: profile.id },
    data: {
      cvUrl: `db:${file.filename}`,
      cvFileName: file.originalname,
    },
  });

  return {
    id: updated.id,
    cvUrl: updated.cvUrl,
    cvFileName: updated.cvFileName,
  };
}

/**
 * Vérifie strictement les permissions avant d'autoriser la lecture ou le téléchargement d'un CV PDF.
 */
export async function resolveProtectedCvFile(
  requester: AuthenticatedUser,
  candidateId: string
): Promise<{ buffer?: Buffer; absolutePath?: string; originalName: string }> {
  const candidate = await prisma.candidateProfile.findUnique({
    where: { id: candidateId },
  });

  if (!candidate || !candidate.cvUrl) {
    throw new AppError('Aucun CV PDF associé à ce profil.', 404);
  }

  // 1. Le candidat propriétaire a accès à son propre CV (l'ADMIN est superviseur uniquement et n'examine pas les dossiers candidats)
  let allowed = requester.role === Role.CANDIDATE && candidate.userId === requester.id;

  // 2. Seule l'entreprise (RECRUITER) auprès de laquelle ce candidat a déposé une candidature a accès au CV
  if (!allowed && requester.role === Role.RECRUITER) {
    const recruiter = await prisma.recruiterProfile.findUnique({
      where: { userId: requester.id },
    });

    if (recruiter) {
      const hasApplied = await prisma.application.findFirst({
        where: {
          candidateId: candidate.id,
          job: { companyId: recruiter.companyId },
        },
        select: { id: true },
      });
      allowed = Boolean(hasApplied);
    }
  }

  if (!allowed) {
    throw new AppError("Vous n'êtes pas autorisé à accéder à ce fichier CV.", 403);
  }

  // Lecture prioritaire depuis PostgreSQL (Supabase)
  const storedCv = await prisma.candidateCvFile.findUnique({
    where: { candidateId: candidate.id },
  });
  if (storedCv) {
    return {
      buffer: Buffer.from(storedCv.data),
      originalName: storedCv.fileName || candidate.cvFileName || 'CV-Candidat.pdf',
    };
  }

  const safeFilename = path.basename(candidate.cvUrl.replace(/^db:/, ''));
  const absolutePath = path.join(CV_UPLOAD_DIR, safeFilename);

  if (!fs.existsSync(absolutePath)) {
    // En environnement cloud éphémère (/tmp), régénère un PDF de synthèse si un CV de démo a été purgé
    if (safeFilename.startsWith('cv-demo-')) {
      if (!fs.existsSync(CV_UPLOAD_DIR)) {
        fs.mkdirSync(CV_UPLOAD_DIR, { recursive: true });
      }
      const cleanName = `${candidate.firstName} ${candidate.lastName}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[()\\]/g, '');
      const stream = `BT\n/F1 18 Tf\n50 760 Td\n(CV - ${cleanName}) Tj\n/F1 12 Tf\n0 -28 Td\n(FindJob - Profil Candidat - ${candidate.city || 'Senegal'}) Tj\nET`;
      const pdf = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000${293 + Buffer.byteLength(stream)} 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${363 + Buffer.byteLength(stream)}\n%%EOF`;
      fs.writeFileSync(absolutePath, pdf, 'utf8');
    } else {
      throw new AppError('Le fichier CV est introuvable sur le serveur.', 404);
    }
  }

  return {
    absolutePath,
    originalName: candidate.cvFileName || 'CV-Candidat.pdf',
  };
}

export async function applyToJob(userId: string, jobId: string, coverLetter?: string) {
  const profile = await getCandidateByUserId(userId);

  if (!jobId) {
    throw new AppError("Identifiant de l'offre manquant.", 400);
  }

  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      status: JobStatus.PUBLISHED,
      company: { verificationStatus: { not: VerificationStatus.SUSPENDED } },
    },
    include: {
      company: {
        include: { recruiters: true },
      },
    },
  });

  if (!job) {
    throw new AppError("Cette offre n'est plus disponible aux candidatures.", 404);
  }

  if (job.deadline && job.deadline.getTime() < Date.now()) {
    throw new AppError('La date limite de candidature pour cette offre est dépassée.', 400);
  }

  const existing = await prisma.application.findUnique({
    where: {
      jobId_candidateId: {
        jobId: job.id,
        candidateId: profile.id,
      },
    },
  });

  if (existing) {
    throw new AppError('Vous avez déjà postulé à cette offre.', 409);
  }

  const application = await prisma.application.create({
    data: {
      jobId: job.id,
      candidateId: profile.id,
      coverLetter: coverLetter?.trim() || null,
      cvUrl: profile.cvUrl,
      status: ApplicationStatus.PENDING,
    },
    select: {
      id: true,
      jobId: true,
      candidateId: true,
      coverLetter: true,
      cvUrl: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      // internalNotes est volontairement exclu pour le candidat
      job: {
        include: {
          company: {
            select: { id: true, name: true, logoUrl: true, city: true, country: true },
          },
          category: true,
        },
      },
    },
  });

  // Notifier les recruteurs de l'entreprise
  if (job.company.recruiters.length > 0) {
    await prisma.notification.createMany({
      data: job.company.recruiters.map((rec) => ({
        userId: rec.userId,
        title: 'Nouvelle candidature reçue',
        message: `${profile.firstName} ${profile.lastName} a postulé à l'offre « ${job.title} ».`,
        type: 'NEW_APPLICATION',
        link: '/recruteur/offres?tab=candidatures',
      })),
    });
  }

  return application;
}

export async function listMyApplications(userId: string) {
  const profile = await getCandidateByUserId(userId);

  return prisma.application.findMany({
    where: { candidateId: profile.id },
    select: {
      id: true,
      jobId: true,
      candidateId: true,
      coverLetter: true,
      cvUrl: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      job: {
        include: {
          company: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
              city: true,
              country: true,
              verificationStatus: true,
            },
          },
          category: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
