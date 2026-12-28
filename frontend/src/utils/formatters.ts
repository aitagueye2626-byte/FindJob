import type { ContractType, ExperienceLevel } from '@/types/job';

export const CONTRACT_LABELS: Record<ContractType, string> = {
  CDI: 'CDI',
  CDD: 'CDD',
  STAGE: 'Stage',
  ALTERNANCE: 'Alternance',
  FREELANCE: 'Freelance / Consultant',
};

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  DEBUTANT: 'Débutant (0 – 1 an)',
  JUNIOR: 'Junior (1 – 3 ans)',
  INTERMEDIAIRE: 'Intermédiaire (3 – 5 ans)',
  SENIOR: 'Senior (5 – 8 ans)',
  EXPERT: 'Expert (8+ ans)',
};

/**
 * Formate une fourchette salariale avec séparateurs de milliers en français (défaut : FCFA).
 */
export function formatSalary(
  min: number | null,
  max: number | null,
  currency = 'FCFA'
): string {
  const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);

  if (min && max) {
    if (min === max) return `${fmt(min)} ${currency}`;
    return `${fmt(min)} – ${fmt(max)} ${currency}`;
  }
  if (min) return `À partir de ${fmt(min)} ${currency}`;
  if (max) return `Jusqu'à ${fmt(max)} ${currency}`;
  return 'Salaire selon profil';
}

/**
 * Formate une date ISO en français lisible (ex: "28 déc. 2026").
 */
export function formatDateFr(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Non précisée';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Non précisée';

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Retourne 1 ou 2 initiales pour afficher un avatar propre lorsqu'une entreprise n'a pas de logo.
 */
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
