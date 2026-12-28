# FindJob — Plateforme Professionnelle de Recrutement

Plateforme web fullstack mettant en relation les **candidats** et les **entreprises / recruteurs** au Sénégal et à l'international, avec un **espace administrateur** complet de modération et de pilotage.

## Stack Technique

- **Frontend :** Vue.js 3 (Composition API), TypeScript, Pinia, Vue Router, Tailwind CSS, Axios, Lucide Vue Next.
- **Backend :** Node.js, Express.js, TypeScript, PostgreSQL, Prisma ORM, JWT, bcrypt.
- **Déploiement cible :** Vercel (Frontend) & Render (Backend + PostgreSQL).

## Structure du Dépôt

```text
findjob/
├── backend/    # API REST Express + TypeScript + Prisma (PostgreSQL)
└── frontend/   # Application SPA Vue.js 3 + TypeScript + Pinia + Tailwind CSS
```

## Démarrage en local

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

L'API démarre par défaut sur `http://localhost:4000` (`GET /api/health`).

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

L'application Vue.js démarre sur `http://localhost:5173`.
