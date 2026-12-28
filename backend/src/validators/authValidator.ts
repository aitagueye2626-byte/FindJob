import { AppError } from '../utils/AppError';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegisterCandidateInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  city?: string;
  phone?: string;
}

export interface RegisterRecruiterInput {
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

export interface LoginInput {
  email: string;
  password: string;
}

export function validateRegisterCandidate(body: Record<string, unknown>): RegisterCandidateInput {
  const errors: Record<string, string> = {};

  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const firstName = String(body.firstName ?? '').trim();
  const lastName = String(body.lastName ?? '').trim();
  const city = body.city ? String(body.city).trim() : undefined;
  const phone = body.phone ? String(body.phone).trim() : undefined;

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Veuillez saisir une adresse email valide.';
  }
  if (password.length < 6) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  if (firstName.length < 2) {
    errors.firstName = 'Le prénom doit contenir au moins 2 caractères.';
  }
  if (lastName.length < 2) {
    errors.lastName = 'Le nom doit contenir au moins 2 caractères.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Veuillez corriger les erreurs du formulaire.', 400, errors);
  }

  return { email, password, firstName, lastName, city, phone };
}

export function validateRegisterRecruiter(body: Record<string, unknown>): RegisterRecruiterInput {
  const errors: Record<string, string> = {};

  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const firstName = String(body.firstName ?? '').trim();
  const lastName = String(body.lastName ?? '').trim();
  const companyName = String(body.companyName ?? '').trim();
  const companyCity = String(body.companyCity ?? '').trim();
  const position = body.position ? String(body.position).trim() : undefined;
  const phone = body.phone ? String(body.phone).trim() : undefined;
  const sectorId = body.sectorId ? String(body.sectorId).trim() : undefined;
  const website = body.website ? String(body.website).trim() : undefined;

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = 'Veuillez saisir une adresse email professionnelle valide.';
  }
  if (password.length < 6) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  if (firstName.length < 2) {
    errors.firstName = 'Le prénom doit contenir au moins 2 caractères.';
  }
  if (lastName.length < 2) {
    errors.lastName = 'Le nom doit contenir au moins 2 caractères.';
  }
  if (companyName.length < 2) {
    errors.companyName = 'Le nom de l’entreprise est obligatoire.';
  }
  if (companyCity.length < 2) {
    errors.companyCity = 'La ville de l’entreprise est obligatoire.';
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Veuillez corriger les erreurs du formulaire.', 400, errors);
  }

  return {
    email,
    password,
    firstName,
    lastName,
    position,
    phone,
    companyName,
    companyCity,
    sectorId,
    website,
  };
}

export function validateLogin(body: Record<string, unknown>): LoginInput {
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');

  if (!email || !password) {
    throw new AppError('Veuillez renseigner votre email et votre mot de passe.', 400);
  }

  return { email, password };
}
