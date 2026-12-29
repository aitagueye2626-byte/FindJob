import fs from 'node:fs';
import path from 'node:path';
import {
  ApplicationStatus,
  ContractType,
  ExperienceLevel,
  JobStatus,
  PrismaClient,
  ReportStatus,
  ReportTargetType,
  Role,
  UserStatus,
  VerificationStatus,
} from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
const CV_DIR = path.resolve(__dirname, '../uploads/cvs');

/**
 * Génère un véritable fichier PDF minimal et valide lisible dans le navigateur.
 */
function writeMinimalValidPdf(filename: string, titleText: string, subtitleText: string): string {
  if (!fs.existsSync(CV_DIR)) {
    fs.mkdirSync(CV_DIR, { recursive: true });
  }

  const safe = (str: string) =>
    str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[()\\]/g, '');

  const streamContent = [
    'BT',
    '/F1 20 Tf',
    '50 750 Td',
    `(${safe(titleText)}) Tj`,
    '/F1 12 Tf',
    '0 -30 Td',
    `(${safe(subtitleText)}) Tj`,
    '0 -25 Td',
    '(FindJob - Profil Candidat - Dakar, Senegal) Tj',
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const fullPath = path.join(CV_DIR, filename);
  fs.writeFileSync(fullPath, pdf, 'utf8');
  return filename;
}

async function main(): Promise<void> {
  const forceReset = process.argv.includes('--reset');
  const alreadySeeded = await prisma.user.findUnique({
    where: { email: 'recruteur@gmail.com' },
  });

  if (alreadySeeded && !forceReset) {
    console.log('✓ Données de démonstration déjà présentes (utilisez --reset pour réinitialiser).');
    return;
  }

  console.log('--- Peuplement des données de démonstration FindJob ---');

  const passwordHash = await bcrypt.hash('Password123!', 12);

  // Récupération des référentiels existants (créés par seed.ts)
  const sectors = await prisma.sector.findMany();
  const categories = await prisma.jobCategory.findMany();
  const skills = await prisma.skill.findMany();

  const findSector = (keyword: string) =>
    sectors.find((s) => s.name.toLowerCase().includes(keyword.toLowerCase()))?.id ??
    sectors[0]?.id ??
    null;

  const findCategory = (keyword: string) =>
    categories.find((c) => c.name.toLowerCase().includes(keyword.toLowerCase()))?.id ??
    categories[0]?.id ??
    null;

  const findSkills = (names: string[]) =>
    skills
      .filter((sk) => names.some((n) => sk.name.toLowerCase() === n.toLowerCase()))
      .map((sk) => ({ id: sk.id }));

  // Nettoyage idempotent des anciens comptes de démo avant recréation propre
  const demoEmails = [
    'recruteur@gmail.com',
    'fintech@gmail.com',
    'telecom@gmail.com',
    'agro@gmail.com',
    'btp@gmail.com',
    'candidat@gmail.com',
    'ousmane.sow@gmail.com',
    'mariama.fall@gmail.com',
  ];
  await prisma.user.deleteMany({ where: { email: { in: demoEmails } } });
  await prisma.company.deleteMany({ where: { contactEmail: { in: demoEmails } } });

  // --------------------------------------------------------------------------
  // 1. ENTREPRISES & RECRUTEURS
  // --------------------------------------------------------------------------
  const companiesSpec = [
    {
      email: 'recruteur@gmail.com',
      firstName: 'Mamadou',
      lastName: 'Ndiaye',
      position: 'Responsable Talent Acquisition',
      companyName: 'Teranga Digital Solutions',
      city: 'Dakar',
      address: 'Almadies, Zone 12, Dakar',
      website: 'https://teranga-digital.sn',
      phone: '+221 33 820 10 10',
      sectorId: findSector('informatique'),
      status: VerificationStatus.VERIFIED,
      description:
        'Agence d’ingénierie logicielle basée à Dakar accompagnant les entreprises africaines et internationales dans la conception de plateformes web et mobiles modernes.',
    },
    {
      email: 'fintech@gmail.com',
      firstName: 'Khady',
      lastName: 'Fall',
      position: 'Directrice des Ressources Humaines',
      companyName: 'Koom PayTech Sénégal',
      city: 'Dakar',
      address: 'Plateau, Avenue Léopold Sédar Senghor',
      website: 'https://koom-paytech.sn',
      phone: '+221 33 849 55 00',
      sectorId: findSector('banque'),
      status: VerificationStatus.VERIFIED,
      description:
        'Fintech sénégalaise spécialisée dans les paiements mobiles instantanés, la facturation digitale et l’inclusion financière en Afrique de l’Ouest.',
    },
    {
      email: 'telecom@gmail.com',
      firstName: 'Cheikh',
      lastName: 'Gueye',
      position: 'Chargé de Recrutement IT',
      companyName: 'Dakar Cloud & Réseaux',
      city: 'Dakar',
      address: 'VDN, Mermoz, Dakar',
      website: 'https://dakarcloud.sn',
      phone: '+221 33 867 40 20',
      sectorId: findSector('télécommunications'),
      status: VerificationStatus.VERIFIED,
      description:
        'Opérateur d’infrastructures cloud souveraines, hébergement haute disponibilité et cybersécurité pour les institutions et grandes entreprises.',
    },
    {
      email: 'agro@gmail.com',
      firstName: 'Astou',
      lastName: 'Diouf',
      position: 'Responsable RH',
      companyName: 'Baobab Agro & Supply',
      city: 'Thiès',
      address: 'Zone Industrielle, Thiès',
      website: 'https://baobab-agro.sn',
      phone: '+221 33 951 18 80',
      sectorId: findSector('agroalimentaire'),
      status: VerificationStatus.VERIFIED,
      description:
        'Entreprise agro-industrielle valorisant les filières locales avec une chaîne logistique modernisée à travers tout le Sénégal.',
    },
    {
      email: 'btp@gmail.com',
      firstName: 'Ibrahima',
      lastName: 'Seck',
      position: 'Directeur Administratif',
      companyName: 'Sahel BTP & Ingénierie',
      city: 'Saint-Louis',
      address: 'Île Nord, Saint-Louis',
      website: 'https://sahel-btp.sn',
      phone: '+221 33 961 22 44',
      sectorId: findSector('btp'),
      status: VerificationStatus.PENDING, // En attente pour tester la vérification Admin !
      description:
        'Bureau d’études et de construction d’ouvrages publics, bâtiments durables et aménagements urbains dans la région Nord.',
    },
  ];

  const createdCompanies: Record<string, { companyId: string; recruiterId: string; userId: string }> =
    {};

  for (const spec of companiesSpec) {
    const company = await prisma.company.create({
      data: {
        name: spec.companyName,
        city: spec.city,
        address: spec.address,
        website: spec.website,
        phone: spec.phone,
        contactEmail: spec.email,
        sectorId: spec.sectorId,
        verificationStatus: spec.status,
        description: spec.description,
      },
    });

    const user = await prisma.user.create({
      data: {
        email: spec.email,
        passwordHash,
        role: Role.RECRUITER,
        status: UserStatus.ACTIVE,
        recruiterProfile: {
          create: {
            companyId: company.id,
            firstName: spec.firstName,
            lastName: spec.lastName,
            position: spec.position,
            phone: spec.phone,
          },
        },
      },
      include: { recruiterProfile: true },
    });

    createdCompanies[spec.email] = {
      companyId: company.id,
      recruiterId: user.recruiterProfile!.id,
      userId: user.id,
    };
  }
  console.log('✓ 5 entreprises et 5 comptes recruteurs créés');

  // --------------------------------------------------------------------------
  // 2. OFFRES D'EMPLOI (10 PUBLISHED + 2 PENDING EN FCFA)
  // --------------------------------------------------------------------------
  const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const in45Days = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000);

  const jobsSpec = [
    {
      owner: 'recruteur@gmail.com',
      title: 'Développeur Fullstack Vue.js 3 & Node.js',
      category: findCategory('développement'),
      city: 'Dakar',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.JUNIOR,
      salaryMin: 550000,
      salaryMax: 850000,
      status: JobStatus.PUBLISHED,
      skills: ['Vue.js', 'TypeScript', 'Node.js', 'Express.js', 'PostgreSQL', 'Tailwind CSS'],
      description:
        'Rejoignez l’équipe produit de Teranga Digital Solutions à Dakar pour concevoir des applications web modernes à fort impact pour nos clients au Sénégal et à l’international.',
      missions:
        '- Développer des interfaces réactives en Vue.js 3 (Composition API, Pinia, TypeScript).\n- Concevoir et sécuriser des API REST avec Node.js, Express et Prisma/PostgreSQL.\n- Participer aux revues de code, aux tests automatisés (Vitest) et aux déploiements continus.',
    },
    {
      owner: 'recruteur@gmail.com',
      title: 'Product Designer UI/UX (Figma)',
      category: findCategory('design'),
      city: 'Dakar',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.JUNIOR,
      salaryMin: 450000,
      salaryMax: 650000,
      status: JobStatus.PUBLISHED,
      skills: ['Figma', 'Tailwind CSS', 'Gestion de projet Agile'],
      description:
        'Nous recherchons un(e) Designer UI/UX passionné(e) capable de transformer des parcours métiers complexes en expériences simples, accessibles et élégantes.',
      missions:
        '- Animer les ateliers de découverte utilisateur et concevoir les wireframes.\n- Réaliser des maquettes haute-fidélité et prototypes interactifs sous Figma.\n- Maintenir notre Design System en collaboration étroite avec les développeurs Vue.js et Flutter.',
    },
    {
      owner: 'recruteur@gmail.com',
      title: 'Stagiaire Développement Web Frontend',
      category: findCategory('développement'),
      city: 'Dakar',
      contractType: ContractType.STAGE,
      experienceLevel: ExperienceLevel.DEBUTANT,
      salaryMin: 150000,
      salaryMax: 200000,
      status: JobStatus.PUBLISHED,
      skills: ['JavaScript', 'Vue.js', 'Tailwind CSS', 'Git'],
      description:
        'Stage pré-embauche de 6 mois encadré par nos développeurs seniors pour monter en compétence sur Vue.js 3, TypeScript et les bonnes pratiques Git.',
      missions:
        '- Intégrer des composants responsives fidèles aux maquettes Figma.\n- Consommer des API REST avec Axios et gérer l’état applicatif avec Pinia.\n- Écrire vos premiers tests unitaires de composants.',
    },
    {
      owner: 'fintech@gmail.com',
      title: 'Ingénieur Backend TypeScript & PostgreSQL',
      category: findCategory('développement'),
      city: 'Dakar',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.INTERMEDIAIRE,
      salaryMin: 900000,
      salaryMax: 1400000,
      status: JobStatus.PUBLISHED,
      skills: ['TypeScript', 'Node.js', 'Express.js', 'PostgreSQL', 'Docker'],
      description:
        'Au cœur de l’équipe Paiements de Koom PayTech, vous construisez des microservices transactionnels fiables traitant des milliers d’opérations par minute.',
      missions:
        '- Architecturer des services Node.js / TypeScript performants et sécurisés.\n- Optimiser les requêtes et transactions PostgreSQL.\n- Garantir la traçabilité, la sécurité JWT et la résilience des intégrations partenaires.',
    },
    {
      owner: 'fintech@gmail.com',
      title: 'Développeur Mobile Flutter (iOS & Android)',
      category: findCategory('développement'),
      city: 'Dakar',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.INTERMEDIAIRE,
      salaryMin: 750000,
      salaryMax: 1150000,
      status: JobStatus.PUBLISHED,
      skills: ['Flutter', 'Git', 'Figma'],
      description:
        'Participez à l’évolution de notre application mobile utilisée quotidiennement par des centaines de milliers d’utilisateurs au Sénégal.',
      missions:
        '- Développer de nouvelles fonctionnalités fluides sous Flutter & Dart.\n- Optimiser les performances sur les smartphones entrée et milieu de gamme.\n- Assurer la qualité des livraisons sur l’App Store et Google Play.',
    },
    {
      owner: 'fintech@gmail.com',
      title: 'Chef de Projet Digital Agile (Scrum)',
      category: findCategory('gestion de projet'),
      city: 'Dakar',
      contractType: ContractType.FREELANCE,
      experienceLevel: ExperienceLevel.SENIOR,
      salaryMin: 1000000,
      salaryMax: 1500000,
      status: JobStatus.PUBLISHED,
      skills: ['Gestion de projet Agile', 'Analyse de données'],
      description:
        'Mission de pilotage d’une squad pluridisciplinaire (6 développeurs, 1 QA, 1 Designer) pour le lancement de notre portail entreprises.',
      missions:
        '- Organiser et faciliter les cérémonies Scrum.\n- Prioriser le backlog produit avec les parties prenantes métiers.\n- Suivre les indicateurs de vélocité, de qualité et de mise en production.',
    },
    {
      owner: 'telecom@gmail.com',
      title: 'Ingénieur DevOps, Docker & Cybersécurité',
      category: findCategory('systèmes'),
      city: 'Dakar',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.SENIOR,
      salaryMin: 1100000,
      salaryMax: 1650000,
      status: JobStatus.PUBLISHED,
      skills: ['Docker', 'PostgreSQL', 'Git'],
      description:
        'Rejoignez Dakar Cloud & Réseaux pour automatiser nos pipelines CI/CD et renforcer la sécurité de nos environnements conteneurisés.',
      missions:
        '- Administrer les clusters Linux et orchestrer les conteneurs Docker.\n- Mettre en place la supervision, les sauvegardes PostgreSQL et les audits de sécurité.\n- Accompagner les équipes de développement sur le durcissement applicatif.',
    },
    {
      owner: 'telecom@gmail.com',
      title: 'Data Analyst & Business Intelligence',
      category: findCategory('data'),
      city: 'Dakar',
      contractType: ContractType.CDD,
      experienceLevel: ExperienceLevel.JUNIOR,
      salaryMin: 500000,
      salaryMax: 750000,
      status: JobStatus.PUBLISHED,
      skills: ['Analyse de données', 'PostgreSQL', 'MySQL'],
      description:
        'Exploitez nos données opérationnelles pour éclairer les décisions stratégiques et construire des tableaux de bord automatisés.',
      missions:
        '- Écrire et optimiser des requêtes analytiques SQL (PostgreSQL / MySQL).\n- Concevoir des tableaux de bord clairs pour les directions métiers.\n- Identifier les tendances d’usage et proposer des pistes d’optimisation.',
    },
    {
      owner: 'agro@gmail.com',
      title: 'Coordinateur Logistique & Supply Chain',
      category: findCategory('logistique'),
      city: 'Thiès',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.INTERMEDIAIRE,
      salaryMin: 450000,
      salaryMax: 650000,
      status: JobStatus.PUBLISHED,
      skills: ['Gestion de projet Agile', 'Analyse de données'],
      description:
        'Pilotez les flux d’approvisionnement et de distribution régionale depuis notre plateforme logistique de Thiès.',
      missions:
        '- Planifier les tournées de transport et optimiser les niveaux de stocks.\n- Coordonner les transporteurs et les équipes d’entrepôt.\n- Suivre les indicateurs de délais et de qualité de livraison.',
    },
    {
      owner: 'agro@gmail.com',
      title: 'Chargé(e) Marketing Digital & Relation Client',
      category: findCategory('marketing'),
      city: 'Thiès',
      contractType: ContractType.ALTERNANCE,
      experienceLevel: ExperienceLevel.DEBUTANT,
      salaryMin: 175000,
      salaryMax: 250000,
      status: JobStatus.PUBLISHED,
      skills: ['Marketing digital', 'Relation client'],
      description:
        'Développez la visibilité digitale de nos marques locales et animez notre communauté de distributeurs partenaires.',
      missions:
        '- Créer des contenus engageants pour nos réseaux sociaux et campagnes email.\n- Répondre aux demandes clients et suivre la satisfaction.\n- Analyser les performances mensuelles des campagnes.',
    },
    // 2 offres en attente de modération Admin (PENDING)
    {
      owner: 'btp@gmail.com',
      title: 'Conducteur de Travaux Génie Civil',
      category: findCategory('gestion de projet'),
      city: 'Saint-Louis',
      contractType: ContractType.CDI,
      experienceLevel: ExperienceLevel.INTERMEDIAIRE,
      salaryMin: 600000,
      salaryMax: 900000,
      status: JobStatus.PENDING,
      skills: ['Gestion de projet Agile'],
      description:
        'Supervision technique, financière et humaine de chantiers de construction dans la région de Saint-Louis.',
      missions:
        '- Coordonner les équipes terrain et les sous-traitants.\n- Veiller au respect des délais, du budget et des normes de sécurité.\n- Rédiger les rapports d’avancement hebdomadaires.',
    },
    {
      owner: 'btp@gmail.com',
      title: 'Comptable OHADA Confirmé(e)',
      category: findCategory('comptabilité'),
      city: 'Saint-Louis',
      contractType: ContractType.CDD,
      experienceLevel: ExperienceLevel.JUNIOR,
      salaryMin: 350000,
      salaryMax: 500000,
      status: JobStatus.PENDING,
      skills: ['Comptabilité OHADA'],
      description:
        'Tenue de la comptabilité générale et analytique des chantiers conformément au référentiel SYSCOHADA révisé.',
      missions:
        '- Saisir et lettrer les écritures comptables et rapprochements bancaires.\n- Préparer les déclarations fiscales et sociales mensuelles.\n- Suivre la facturation fournisseurs et clients.',
    },
  ];

  const createdJobs: { id: string; title: string; owner: string }[] = [];

  for (const j of jobsSpec) {
    const ownerInfo = createdCompanies[j.owner]!;
    const job = await prisma.job.create({
      data: {
        companyId: ownerInfo.companyId,
        createdById: ownerInfo.recruiterId,
        categoryId: j.category,
        title: j.title,
        description: j.description,
        missions: j.missions,
        city: j.city,
        contractType: j.contractType,
        experienceLevel: j.experienceLevel,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        currency: 'FCFA',
        deadline: j.status === JobStatus.PUBLISHED ? in45Days : in30Days,
        status: j.status,
        skills: {
          connect: findSkills(j.skills),
        },
      },
    });
    createdJobs.push({ id: job.id, title: job.title, owner: j.owner });
  }
  console.log(`✓ ${createdJobs.length} offres d'emploi créées (10 publiées + 2 en attente Admin)`);

  // --------------------------------------------------------------------------
  // 3. CANDIDATS COMPLETS AVEC VRAIS CV PDF
  // --------------------------------------------------------------------------
  const cvAwa = writeMinimalValidPdf(
    'cv-demo-awa-diop.pdf',
    'Awa Diop - Developpeuse Fullstack Web & Mobile',
    'Vue.js 3 | TypeScript | Node.js | Express | PostgreSQL | Flutter'
  );
  const cvOusmane = writeMinimalValidPdf(
    'cv-demo-ousmane-sow.pdf',
    'Ousmane Sow - Product Designer UI/UX',
    'Figma | Design System | Prototypage | Recherche Utilisateur'
  );
  const cvMariama = writeMinimalValidPdf(
    'cv-demo-mariama-fall.pdf',
    'Mariama Fall - Developpeuse Frontend Junior',
    'Vue.js 3 | JavaScript | Tailwind CSS | Git'
  );

  const candAwaUser = await prisma.user.create({
    data: {
      email: 'candidat@gmail.com',
      passwordHash,
      role: Role.CANDIDATE,
      status: UserStatus.ACTIVE,
      candidateProfile: {
        create: {
          firstName: 'Awa',
          lastName: 'Diop',
          city: 'Dakar',
          address: 'Sacré-Cœur 3, Dakar',
          phone: '+221 77 412 34 56',
          bio: 'Développeuse Fullstack certifiée, spécialisée en Vue.js 3, TypeScript, Node.js et PostgreSQL. Passionnée par les interfaces soignées et le code maintenable.',
          cvUrl: cvAwa,
          cvFileName: 'CV_Awa_Diop_Fullstack.pdf',
          languages: ['Français (Courant)', 'Wolof (Maternel)', 'Anglais (Technique)'],
          linkedinUrl: 'https://linkedin.com/in/awa-diop-dev',
          githubUrl: 'https://github.com/awa-diop',
          skills: {
            connect: findSkills([
              'Vue.js',
              'TypeScript',
              'Node.js',
              'Express.js',
              'PostgreSQL',
              'Tailwind CSS',
              'Git',
            ]),
          },
          experiences: {
            create: [
              {
                title: 'Développeuse Fullstack Junior',
                companyName: 'Studio Numérique Dakar',
                location: 'Dakar',
                startDate: new Date('2025-03-01'),
                isCurrent: true,
                description:
                  'Développement d’applications web en Vue.js 3 / TypeScript et API REST Express / PostgreSQL.',
              },
              {
                title: 'Stagiaire Développeuse Web',
                companyName: 'Agence Teranga Web',
                location: 'Dakar',
                startDate: new Date('2024-06-01'),
                endDate: new Date('2024-12-15'),
                isCurrent: false,
                description: 'Intégration responsive Tailwind CSS et maquettage sous Figma.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'Certification Développement Fullstack Web & Mobile',
                school: 'Orange Digital Center — Dakar',
                fieldOfStudy: 'Génie Logiciel',
                startDate: new Date('2024-01-15'),
                endDate: new Date('2024-11-30'),
              },
              {
                degree: 'Licence Informatique Appliquée',
                school: 'Université Cheikh Anta Diop (UCAD)',
                fieldOfStudy: 'Informatique',
                startDate: new Date('2021-10-01'),
                endDate: new Date('2024-07-15'),
              },
            ],
          },
        },
      },
    },
    include: { candidateProfile: true },
  });

  const candOusmaneUser = await prisma.user.create({
    data: {
      email: 'ousmane.sow@gmail.com',
      passwordHash,
      role: Role.CANDIDATE,
      status: UserStatus.ACTIVE,
      candidateProfile: {
        create: {
          firstName: 'Ousmane',
          lastName: 'Sow',
          city: 'Dakar',
          phone: '+221 78 310 90 12',
          bio: 'Designer UI/UX avec 2 ans d’expérience sur Figma et la création de Design Systems pour applications mobiles et SaaS.',
          cvUrl: cvOusmane,
          cvFileName: 'CV_Ousmane_Sow_UIUX.pdf',
          languages: ['Français', 'Wolof', 'Anglais'],
          skills: { connect: findSkills(['Figma', 'Tailwind CSS', 'Gestion de projet Agile']) },
          experiences: {
            create: [
              {
                title: 'UI/UX Designer',
                companyName: 'Dakar Creative Lab',
                location: 'Dakar',
                startDate: new Date('2024-09-01'),
                isCurrent: true,
                description: 'Conception de parcours mobiles et tests utilisateurs.',
              },
            ],
          },
        },
      },
    },
    include: { candidateProfile: true },
  });

  const candMariamaUser = await prisma.user.create({
    data: {
      email: 'mariama.fall@gmail.com',
      passwordHash,
      role: Role.CANDIDATE,
      status: UserStatus.ACTIVE,
      candidateProfile: {
        create: {
          firstName: 'Mariama',
          lastName: 'Fall',
          city: 'Thiès',
          phone: '+221 76 540 22 11',
          bio: 'Jeune diplômée passionnée par le développement Frontend moderne (Vue.js, Tailwind CSS) à la recherche d’un premier poste ou stage pré-embauche.',
          cvUrl: cvMariama,
          cvFileName: 'CV_Mariama_Fall_Frontend.pdf',
          languages: ['Français', 'Wolof'],
          skills: { connect: findSkills(['Vue.js', 'JavaScript', 'Tailwind CSS', 'Git']) },
        },
      },
    },
    include: { candidateProfile: true },
  });

  console.log('✓ 3 profils candidats complets avec CV PDF créés');

  // --------------------------------------------------------------------------
  // 4. CANDIDATURES, FAVORIS & SIGNALEMENT POUR TESTER LES 3 TABLEAUX DE BORD
  // --------------------------------------------------------------------------
  const jobFullstack = createdJobs[0]!; // Teranga Digital
  const jobDesign = createdJobs[1]!; // Teranga Digital
  const jobStage = createdJobs[2]!; // Teranga Digital
  const jobBackendFintech = createdJobs[3]!; // Koom PayTech
  const jobFlutterFintech = createdJobs[4]!; // Koom PayTech

  // Candidatures d'Awa (candidat@gmail.com) sur différentes offres avec statuts variés
  await prisma.application.createMany({
    data: [
      {
        jobId: jobFullstack.id,
        candidateId: candAwaUser.candidateProfile!.id,
        coverLetter:
          'Bonjour, développeuse Fullstack Vue.js 3 / TypeScript & Node.js basée à Dakar, je serais ravie de contribuer aux projets de Teranga Digital Solutions.',
        cvUrl: cvAwa,
        status: ApplicationStatus.INTERVIEW,
        internalNotes: 'Profil très solide sur Vue 3 et Prisma. Entretien technique planifié jeudi à 10h.',
      },
      {
        jobId: jobBackendFintech.id,
        candidateId: candAwaUser.candidateProfile!.id,
        coverLetter:
          'Passionnée par les architectures API robustes sous Express et PostgreSQL, je vous soumets ma candidature.',
        cvUrl: cvAwa,
        status: ApplicationStatus.PENDING,
      },
      {
        jobId: jobFlutterFintech.id,
        candidateId: candAwaUser.candidateProfile!.id,
        coverLetter: 'Expérience concrète en développement multiplateforme web et mobile.',
        cvUrl: cvAwa,
        status: ApplicationStatus.ACCEPTED,
        internalNotes: 'Excellente maîtrise technique, proposition d’embauche validée.',
      },
    ],
  });

  // Autres candidatures reçues par Teranga Digital (recruteur@gmail.com) pour tester son espace recruteur
  await prisma.application.createMany({
    data: [
      {
        jobId: jobDesign.id,
        candidateId: candOusmaneUser.candidateProfile!.id,
        coverLetter:
          'Voici mon portfolio Figma et mon CV PDF pour le poste de Product Designer UI/UX.',
        cvUrl: cvOusmane,
        status: ApplicationStatus.SHORTLISTED,
        internalNotes: 'Très beau sens du détail UI.',
      },
      {
        jobId: jobStage.id,
        candidateId: candMariamaUser.candidateProfile!.id,
        coverLetter:
          'Très motivée à l’idée d’apprendre auprès de votre équipe Frontend à Dakar !',
        cvUrl: cvMariama,
        status: ApplicationStatus.PENDING,
      },
    ],
  });

  // Favoris pour Awa
  await prisma.favorite.createMany({
    data: [
      { userId: candAwaUser.id, jobId: jobFullstack.id },
      { userId: candAwaUser.id, jobId: createdJobs[6]!.id },
    ],
  });

  // 1 signalement ouvert pour tester /admin/signalements
  await prisma.report.create({
    data: {
      reporterId: candOusmaneUser.id,
      targetType: ReportTargetType.JOB,
      targetId: createdJobs[10]!.id,
      reason: 'Informations de contact à vérifier',
      details: 'Merci de vérifier le numéro RCCM de cette nouvelle entreprise avant publication.',
      status: ReportStatus.OPEN,
    },
  });

  console.log('✓ 5 candidatures, 2 favoris et 1 signalement ouvert créés');
  console.log('--- Données de démonstration prêtes ! ---');
}

main()
  .catch((err) => {
    console.error('Erreur lors du peuplement démo :', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
