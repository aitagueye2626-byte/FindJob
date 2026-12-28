import { PrismaClient, Role, UserStatus } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

/**
 * Transforme un libellé en identifiant URL propre (slug).
 * Exemple : "Développement Web & Mobile" -> "developpement-web-mobile"
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function main(): Promise<void> {
  console.log('--- Initialisation de la base PostgreSQL FindJob ---');

  // 1. Création sécurisée du compte ADMINISTRATEUR initial (jamais via inscription publique)
  const adminEmail = (process.env.ADMIN_EMAIL || 'aitagueye2626@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;

  if (!adminPassword || adminPassword.length < 8) {
    throw new Error(
      'ADMIN_INITIAL_PASSWORD doit être défini dans .env (au moins 8 caractères) pour initialiser le compte ADMIN.'
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
    },
    create: {
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });

  console.log(`✓ Compte Administrateur prêt : ${admin.email} (rôle: ${admin.role})`);

  // 2. Référentiel des secteurs d'activité
  const sectors = [
    'Informatique & Services Numériques',
    'Télécommunications',
    'Banque, Assurance & Fintech',
    'Commerce & Grande Distribution',
    'BTP, Génie Civil & Immobilier',
    'Santé & Industrie Pharmaceutique',
    'Éducation, Formation & Recherche',
    'Transport, Logistique & Supply Chain',
    'Agroalimentaire & Agriculture',
    'Énergie & Environnement',
  ];

  for (const name of sectors) {
    const slug = slugify(name);
    await prisma.sector.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }
  console.log(`✓ ${sectors.length} secteurs d'activité initialisés`);

  // 3. Référentiel des catégories d'offres d'emploi
  const categories = [
    'Développement Web & Mobile',
    'Data, BI & Intelligence Artificielle',
    'Systèmes, Réseaux & Cybersécurité',
    'Design UI/UX & Produit',
    'Marketing Digital & Communication',
    'Commercial, Vente & Relation Client',
    'Comptabilité, Audit & Finance',
    'Ressources Humaines & Juridique',
    'Gestion de Projet & Management',
    'Logistique, Achats & Opérations',
  ];

  for (const name of categories) {
    const slug = slugify(name);
    await prisma.jobCategory.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }
  console.log(`✓ ${categories.length} catégories d'emploi initialisées`);

  // 4. Référentiel de compétences professionnelles
  const skills = [
    'Vue.js',
    'TypeScript',
    'JavaScript',
    'Node.js',
    'Express.js',
    'React',
    'Laravel',
    'PHP',
    'PostgreSQL',
    'MySQL',
    'Tailwind CSS',
    'Flutter',
    'Docker',
    'Git',
    'Figma',
    'Gestion de projet Agile',
    'Marketing digital',
    'Analyse de données',
    'Comptabilité OHADA',
    'Relation client',
  ];

  for (const name of skills) {
    const slug = slugify(name);
    await prisma.skill.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }
  console.log(`✓ ${skills.length} compétences initialisées`);

  // 5. Paramètres généraux de la plateforme (administrables depuis /admin/parametres)
  const defaultSettings = [
    {
      key: 'default_currency',
      value: 'FCFA',
      description: 'Devise affichée par défaut pour les salaires sur la plateforme.',
    },
    {
      key: 'auto_publish_verified_companies',
      value: 'true',
      description:
        "Publie immédiatement les nouvelles offres d'une entreprise vérifiée (sinon passage en attente de validation Admin).",
    },
    {
      key: 'max_cv_size_mb',
      value: '5',
      description: 'Taille maximale autorisée pour un fichier CV PDF (en Mo).',
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.platformSetting.upsert({
      where: { key: setting.key },
      update: { description: setting.description },
      create: setting,
    });
  }
  console.log(`✓ ${defaultSettings.length} paramètres plateforme initialisés`);
}

main()
  .catch((error) => {
    console.error('Erreur lors du seed Prisma :', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
