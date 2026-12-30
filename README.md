# FindJob — Plateforme Professionnelle de Recrutement

Plateforme web fullstack moderne, responsive et sécurisée mettant en relation les **candidats** et les **entreprises / recruteurs** au Sénégal et à l'international (rémunérations en **FCFA**), dotée d'un **espace administrateur** indépendant de modération, de gestion des signalements et d'audit.

- 🌐 **Frontend en ligne (Vercel) :** [https://findjob-jade-iota.vercel.app/](https://findjob-jade-iota.vercel.app/)
- ⚙️ **API REST en ligne (Express / Supabase PostgreSQL) :** [https://findjob-api.vercel.app/api/health](https://findjob-api.vercel.app/api/health)
- 💻 **Dépôt GitHub :** [https://github.com/aitagueye2626-byte/FindJob](https://github.com/aitagueye2626-byte/FindJob)

---

## 1. Présentation des 4 Espaces

### Partie Publique
- Page d'accueil avec barre de recherche rapide, statistiques en temps réel, dernières offres publiées, catégories d'emplois, entreprises partenaires et témoignages.
- Catalogue des offres avec recherche par mot-clé et **filtres multicritères** (ville, catégorie, type de contrat `CDI` / `CDD` / `Stage` / `Alternance` / `Freelance`, niveau d'expérience, salaire minimum en `FCFA`) + tri par date ou rémunération.
- Fiche détaillée d'une offre (missions, compétences, date limite, sauvegarde en favori, candidature en ligne et signalement d'annonce).
- Annuaire et profils détaillés des entreprises (avec badge **Entreprise vérifiée** et offres actives).

### Espace Candidat (`CANDIDATE`)
- Tableau de bord personnel (candidatures envoyées, en attente, acceptées, refusées et recommandations personnalisées).
- Profil professionnel complet : coordonnées, biographie, compétences, expériences professionnelles, diplômes/formations, langues parlées et liens professionnels.
- **Gestion sécurisée du CV PDF** : importation, remplacement, consultation et téléchargement protégés par jeton JWT (`<= 5 Mo`, format `.pdf` strict).
- Suivi des candidatures en temps réel sur **6 statuts** (*En attente*, *En cours d'examen*, *Présélectionné*, *Entretien*, *Accepté*, *Refusé*) et gestion des offres favorites.

### Espace Recruteur / Entreprise (`RECRUITER`)
- Tableau de bord employeur avec indicateurs clés et graphique de répartition des candidatures.
- Gestion du profil entreprise et suivi du statut de vérification.
- Publication, modification, mise en pause et suppression d'offres d'emploi en `FCFA` (cloisonnement strict : chaque recruteur ne gère que les offres de son entreprise).
- **Validation des candidatures reçues** : l'entreprise auprès de laquelle le candidat a postulé est **seule décisionnaire** pour lire le CV PDF, présélectionner, convoquer en entretien, valider/accepter ou refuser la candidature et ajouter des **notes internes confidentielles**.

### Espace Administrateur — Superviseur Indépendant (`ADMIN`)
- **Rôle strict de superviseur** : l'administrateur supervise le bon fonctionnement de la plateforme mais **n'intervient jamais dans l'examen des CV ni dans la validation des demandes de candidature** (qui relèvent exclusivement des entreprises recruteuses).
- Dashboard global (KPIs agrégés, statistiques et journal d'audit).
- Supervision des comptes utilisateurs (consultation, suspension / réactivation ou suppression en cas d'abus).
- Vérification de conformité des entreprises, contrôle des annonces et traitement des signalements (`Report`) avec historique des décisions.
- **Journal d'audit (`AuditLog`)** traçant chaque action sensible + Statistiques & export CSV + Paramètres de la plateforme.

---

## 2. Stack Technique

- **Frontend :** Vue.js 3 (Composition API, `<script setup lang="ts">`), TypeScript, Pinia (8 stores spécialisés), Vue Router, Tailwind CSS, Axios, Lucide Vue Next.
- **Backend :** Node.js, Express.js, TypeScript, PostgreSQL 16, Prisma ORM, JWT, bcrypt, Multer.
- **Qualité & Tests :** Vitest + `@vue/test-utils` + `happy-dom` (suites automatisées Backend API/RBAC et Frontend Stores/Composants).
- **Déploiement :** Vercel (Frontend SPA + API Serverless Express) & Supabase (PostgreSQL 17 managé avec pooler transactionnel Supavisor et Row Level Security).

---

## 3. Architecture du Monorepo

```text
findjob/
├── backend/                  # API REST Node.js + Express + TypeScript + Prisma
│   ├── prisma/
│   │   ├── schema.prisma     # 16 modèles PostgreSQL & 9 énumérations
│   │   ├── migrations/       # Migrations SQL Prisma
│   │   ├── seed.ts           # Création sécurisée de l'ADMIN + référentiels
│   │   └── seed-demo.ts      # Jeu de données de démonstration (offres, entreprises, CV PDF)
│   ├── src/
│   │   ├── config/           # Variables d'environnement & singleton Prisma
│   │   ├── controllers/      # Contrôleurs HTTP (Auth, Public, Candidat, Recruteur, Admin)
│   │   ├── middlewares/      # JWT, contrôle des rôles (RBAC), upload PDF, gestion d'erreurs
│   │   ├── routes/           # Définition des endpoints REST
│   │   ├── services/         # Logique métier, vérifications de propriété & AuditLog
│   │   ├── utils/            # Helpers JWT & AppError
│   │   ├── validators/       # Validation des entrées
│   │   ├── app.ts            # Configuration Express & CORS
│   │   └── server.ts         # Entrée serveur HTTP
│   └── tests/                # Suite de tests d'intégration API & sécurité (Vitest)
├── frontend/                 # Application SPA Vue.js 3 + TypeScript + Pinia
│   └── src/
│       ├── components/       # Composants réutilisables (common, jobs, dashboard, admin)
│       ├── layouts/          # 4 Layouts (Public, Candidate, Recruiter, Admin) à sidebar fixe
│       ├── router/           # Routes imbriquées & gardes de sécurité par rôle
│       ├── services/         # Client Axios (intercepteur JWT) & services API
│       ├── stores/           # Stores Pinia (auth, job, application, candidate, recruiter, favorite, notification, admin)
│       ├── types/            # Interfaces TypeScript partagées
│       ├── utils/            # Formatage monétaire FCFA & dates FR
│       ├── views/            # Pages (public, auth, candidate, recruiter, admin)
│       └── __tests__/        # Tests unitaires Stores Pinia & Composants Vue 3
├── docker-compose.yml        # Base PostgreSQL 16 locale prête à l'emploi (port 5433)
├── render.yaml               # Blueprint de déploiement Render (API + PostgreSQL)
└── vercel.json               # Configuration de déploiement Vercel (Frontend SPA)
```

---

## 4. Installation & Démarrage en Local

### Prérequis
- Node.js 20+ et npm
- Docker (ou PostgreSQL 16 local)

### Étapes
```bash
# 1. Démarrer PostgreSQL 16 via Docker (port 5433)
docker compose up -d

# 2. Installer et initialiser le Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run prisma:seed-demo
npm run dev
# -> API disponible sur http://localhost:4000/api/health

# 3. Dans un second terminal, lancer le Frontend Vue.js 3
cd frontend
cp .env.example .env
npm install
npm run dev
# -> Application disponible sur http://localhost:5173
```

---

## 5. Comptes de Démonstration (après `npm run prisma:seed-demo`)

| Rôle | Email | Mot de passe |
|---|---|---|
| **Candidat** *(pré-rempli sur `/connexion`)* | `candidat@gmail.com` | `Password123!` |
| **Recruteur** *(Teranga Digital Solutions)* | `recruteur@gmail.com` | `Password123!` |
| **Administrateur** | `aitagueye2626@gmail.com` | `ChangeMeAdmin123!` |

---

## 6. Exécution des Tests Automatisés

```bash
# Tests d'intégration API, Authentification, RBAC & Sécurité CV PDF
cd backend && npm test

# Tests unitaires Stores Pinia & Composants Vue.js 3
cd frontend && npm test
```

---

## 7. Déploiement en Production (Vercel + Supabase)

1. **Base de données PostgreSQL sur Supabase :**
   - Projet PostgreSQL managé en région Europe de l'Ouest avec Row Level Security (RLS) activé sur les 18 tables et connexion poolée via Supavisor (`?pgbouncer=true&connection_limit=1&sslmode=require`).
2. **Backend API Express sur Vercel (`findjob-api`) :**
   - Déployé sur `https://findjob-api.vercel.app` avec variables d'environnement `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` et `NODE_ENV=production`.
3. **Frontend Vue.js 3 sur Vercel (`findjob`) :**
   - Déployé sur `https://findjob-jade-iota.vercel.app` avec `VITE_API_URL=https://findjob-api.vercel.app/api`.
