import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { Role, UserStatus, VerificationStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';
import {
  LoginInput,
  RegisterCandidateInput,
  RegisterRecruiterInput,
} from '../validators/authValidator';

const BCRYPT_ROUNDS = 12;

/**
 * Sélection explicite des champs utilisateur renvoyés au client.
 * `passwordHash`, `resetToken` et `resetTokenExpiresAt` ne sont JAMAIS sélectionnés.
 */
const safeUserSelect = {
  id: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  candidateProfile: {
    include: {
      skills: true,
    },
  },
  recruiterProfile: {
    include: {
      company: {
        include: {
          sector: true,
        },
      },
    },
  },
} as const;

export async function registerCandidate(input: RegisterCandidateInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('Un compte existe déjà avec cette adresse email.', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  // Transaction : le User et son CandidateProfile sont créés ensemble ou pas du tout
  const user = await prisma.$transaction(async (tx) => {
    return tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: Role.CANDIDATE,
        status: UserStatus.ACTIVE,
        candidateProfile: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            city: input.city,
            phone: input.phone,
          },
        },
      },
      select: safeUserSelect,
    });
  });

  const token = signToken({ userId: user.id, role: user.role });

  return { token, user };
}

export async function registerRecruiter(input: RegisterRecruiterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('Un compte existe déjà avec cette adresse email.', 409);
  }

  if (input.sectorId) {
    const sector = await prisma.sector.findUnique({ where: { id: input.sectorId } });
    if (!sector) {
      throw new AppError('Le secteur d’activité sélectionné est invalide.', 400);
    }
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  // Transaction : création atomique de l'entreprise (PENDING), du compte RECRUITER et de son profil
  const user = await prisma.$transaction(async (tx) => {
    const company = await tx.company.create({
      data: {
        name: input.companyName,
        city: input.companyCity,
        sectorId: input.sectorId || null,
        website: input.website || null,
        phone: input.phone || null,
        contactEmail: input.email,
        verificationStatus: VerificationStatus.PENDING,
      },
    });

    return tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: Role.RECRUITER,
        status: UserStatus.ACTIVE,
        recruiterProfile: {
          create: {
            companyId: company.id,
            firstName: input.firstName,
            lastName: input.lastName,
            position: input.position || null,
            phone: input.phone || null,
          },
        },
      },
      select: safeUserSelect,
    });
  });

  const token = signToken({ userId: user.id, role: user.role });

  return { token, user };
}

export async function login(input: LoginInput) {
  const userRecord = await prisma.user.findUnique({
    where: { email: input.email },
  });

  // Même message volontairement générique pour ne pas indiquer si l'email existe
  if (!userRecord) {
    throw new AppError('Email ou mot de passe incorrect.', 401);
  }

  const isPasswordValid = await bcrypt.compare(input.password, userRecord.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Email ou mot de passe incorrect.', 401);
  }

  if (userRecord.status === UserStatus.SUSPENDED) {
    throw new AppError(
      'Votre compte est actuellement suspendu par un administrateur.',
      403
    );
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userRecord.id },
    select: safeUserSelect,
  });

  const token = signToken({ userId: user.id, role: user.role });

  return { token, user };
}

export async function getAuthenticatedUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });

  if (!user) {
    throw new AppError('Utilisateur introuvable.', 404);
  }

  return user;
}

export async function requestPasswordReset(rawEmail: string) {
  const email = String(rawEmail ?? '').trim().toLowerCase();
  if (!email) {
    throw new AppError('Veuillez renseigner votre adresse email.', 400);
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Si l'utilisateur n'existe pas, on renvoie quand même un succès pour éviter l'énumération d'emails
  if (!user) {
    return {
      message:
        'Si un compte est associé à cette adresse, un lien de réinitialisation a été généré.',
    };
  }

  const plainToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(plainToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // Valable 1 heure

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetToken: hashedToken,
      resetTokenExpiresAt: expiresAt,
    },
  });

  return {
    message:
      'Si un compte est associé à cette adresse, un lien de réinitialisation a été généré.',
    // Uniquement en développement local pour faciliter tes tests sans serveur SMTP :
    ...(env.nodeEnv === 'development' ? { devResetToken: plainToken } : {}),
  };
}

export async function resetPassword(rawToken: string, newPassword: string) {
  const token = String(rawToken ?? '').trim();
  const password = String(newPassword ?? '');

  if (!token) {
    throw new AppError('Le jeton de réinitialisation est manquant.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Le nouveau mot de passe doit contenir au moins 6 caractères.', 400);
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await prisma.user.findFirst({
    where: {
      resetToken: hashedToken,
      resetTokenExpiresAt: {
        gt: new Date(),
      },
    },
  });

  if (!user) {
    throw new AppError('Ce lien de réinitialisation est invalide ou a expiré.', 400);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpiresAt: null,
    },
  });

  return {
    message: 'Votre mot de passe a été réinitialisé avec succès. Vous pouvez vous connecter.',
  };
}
