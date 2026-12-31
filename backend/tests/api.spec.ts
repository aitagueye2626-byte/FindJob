import fs from 'node:fs';
import path from 'node:path';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app';
import { prisma } from '../src/config/prisma';
import { CV_UPLOAD_DIR } from '../src/middlewares/uploadMiddleware';

describe('FindJob API — Authentification, Permissions & Parcours Métier', () => {
  let server: Server;
  let baseUrl = '';
  const testStart = new Date();

  const candidateEmail = 'vitest_candidate@findjob.test';
  const recruiterAEmail = 'vitest_recruiter_a@findjob.test';
  const recruiterBEmail = 'vitest_recruiter_b@findjob.test';

  let adminToken = '';
  let adminId = '';
  let candidateToken = '';
  let candidateProfileId = '';
  let recruiterAToken = '';
  let companyAId = '';
  let recruiterBToken = '';
  let jobId = '';
  let applicationId = '';
  let uploadedCvName = '';

  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [candidateEmail, recruiterAEmail, recruiterBEmail] } },
    });
    await prisma.company.deleteMany({
      where: { contactEmail: { in: [recruiterAEmail, recruiterBEmail] } },
    });

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const port = (server.address() as AddressInfo).port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    if (uploadedCvName) {
      const filePath = path.join(CV_UPLOAD_DIR, path.basename(uploadedCvName));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await prisma.auditLog.deleteMany({ where: { createdAt: { gte: testStart } } });
    await prisma.user.deleteMany({
      where: { email: { in: [candidateEmail, recruiterAEmail, recruiterBEmail] } },
    });
    await prisma.company.deleteMany({
      where: { contactEmail: { in: [recruiterAEmail, recruiterBEmail] } },
    });
    await prisma.$disconnect();

    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('vérifie la santé de l’API et la connexion PostgreSQL avec devise FCFA', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.database).toBe('connected');
    expect(body.defaultCurrency).toBe('FCFA');
  });

  it('authentifie l’administrateur initial sans jamais exposer passwordHash', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL || 'aitagueye2626@gmail.com',
        password: process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMeAdmin123!',
      }),
    });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.data.user.role).toBe('ADMIN');
    expect('passwordHash' in body.data.user).toBe(false);

    adminToken = body.data.token;
    adminId = body.data.user.id;
  });

  it('inscrit un candidat et deux recruteurs distincts, et rejette un email en doublon (409)', async () => {
    const candRes = await fetch(`${baseUrl}/api/auth/register/candidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: candidateEmail,
        password: 'Password123!',
        firstName: 'Aïssatou',
        lastName: 'Ba',
        city: 'Dakar',
      }),
    });
    const candBody = await candRes.json();
    expect(candRes.status).toBe(201);
    expect(candBody.data.user.role).toBe('CANDIDATE');
    candidateToken = candBody.data.token;
    candidateProfileId = candBody.data.user.candidateProfile.id;

    const dupRes = await fetch(`${baseUrl}/api/auth/register/candidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: candidateEmail,
        password: 'Password123!',
        firstName: 'Autre',
        lastName: 'Nom',
      }),
    });
    expect(dupRes.status).toBe(409);

    const recARes = await fetch(`${baseUrl}/api/auth/register/recruiter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: recruiterAEmail,
        password: 'Password123!',
        firstName: 'Pape',
        lastName: 'Diop',
        companyName: 'Vitest Tech A',
        companyCity: 'Dakar',
      }),
    });
    const recABody = await recARes.json();
    expect(recARes.status).toBe(201);
    recruiterAToken = recABody.data.token;
    companyAId = recABody.data.user.recruiterProfile.companyId;

    const recBRes = await fetch(`${baseUrl}/api/auth/register/recruiter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: recruiterBEmail,
        password: 'Password123!',
        firstName: 'Mame',
        lastName: 'Sarr',
        companyName: 'Vitest Tech B',
        companyCity: 'Thiès',
      }),
    });
    recruiterBToken = (await recBRes.json()).data.token;
  });

  it('applique strictement le contrôle des rôles (RBAC) sur les routes privées', async () => {
    const noAuthMe = await fetch(`${baseUrl}/api/auth/me`);
    expect(noAuthMe.status).toBe(401);

    const candOnRecruiter = await fetch(`${baseUrl}/api/recruiter/dashboard`, {
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    expect(candOnRecruiter.status).toBe(403);

    const recOnAdmin = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${recruiterAToken}` },
    });
    expect(recOnAdmin.status).toBe(403);

    const adminSelfSuspend = await fetch(`${baseUrl}/api/admin/users/${adminId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(adminSelfSuspend.status).toBe(400);
  });

  it('protège l’upload et la lecture du CV PDF contre les fichiers invalides et les recruteurs tiers', async () => {
    const txtForm = new FormData();
    txtForm.append('cv', new Blob(['texte'], { type: 'text/plain' }), 'faux.txt');
    const badRes = await fetch(`${baseUrl}/api/candidate/cv`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${candidateToken}` },
      body: txtForm,
    });
    expect(badRes.status).toBe(400);

    const pdfForm = new FormData();
    pdfForm.append(
      'cv',
      new Blob(['%PDF-1.4\n%%EOF'], { type: 'application/pdf' }),
      'CV_Aissatou.pdf'
    );
    const okRes = await fetch(`${baseUrl}/api/candidate/cv`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${candidateToken}` },
      body: pdfForm,
    });
    const okBody = await okRes.json();
    expect(okRes.status).toBe(200);
    uploadedCvName = okBody.data.cv.cvUrl;

    // Recruteur A n'a reçu aucune candidature de cette candidate -> 403
    const forbiddenCv = await fetch(`${baseUrl}/api/files/cv/${candidateProfileId}`, {
      headers: { Authorization: `Bearer ${recruiterAToken}` },
    });
    expect(forbiddenCv.status).toBe(403);

    // L'Admin est superviseur uniquement : il n'examine ni les CV ni les demandes des candidats -> 403
    const adminForbiddenCv = await fetch(`${baseUrl}/api/files/cv/${candidateProfileId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(adminForbiddenCv.status).toBe(403);
  });

  it('gère le cycle complet : création offre -> modération Admin -> favori -> candidature -> recrutement -> signalement & AuditLog', async () => {
    // 1. Recruteur A (entreprise PENDING) crée une offre -> statut PENDING
    const jobRes = await fetch(`${baseUrl}/api/recruiter/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterAToken}`,
      },
      body: JSON.stringify({
        title: 'Développeur Fullstack Vue 3 & Node',
        description: 'Développement complet de notre plateforme SaaS.',
        missions: 'Concevoir les composants Vue 3 et les endpoints Express/Prisma.',
        city: 'Dakar',
        contractType: 'CDI',
        experienceLevel: 'JUNIOR',
        salaryMin: 400000,
        salaryMax: 650000,
        currency: 'FCFA',
      }),
    });
    const jobBody = await jobRes.json();
    expect(jobRes.status).toBe(201);
    expect(jobBody.data.job.status).toBe('PENDING');
    jobId = jobBody.data.job.id;

    // 2. Recruteur B tente de modifier l'offre du Recruteur A -> 403
    const hijackRes = await fetch(`${baseUrl}/api/recruiter/jobs/${jobId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${recruiterBToken}` },
    });
    expect(hijackRes.status).toBe(403);

    // 3. L'Admin vérifie l'entreprise A et publie l'offre
    const verComp = await fetch(`${baseUrl}/api/admin/companies/${companyAId}/moderate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ verificationStatus: 'VERIFIED' }),
    });
    expect(verComp.status).toBe(200);

    const modJob = await fetch(`${baseUrl}/api/admin/jobs/${jobId}/moderate`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'PUBLISHED' }),
    });
    expect(modJob.status).toBe(200);

    // 4. L'offre est maintenant trouvable publiquement avec filtre salaire FCFA
    const pubList = await (
      await fetch(`${baseUrl}/api/jobs?city=Dakar&minSalary=350000`)
    ).json();
    expect(pubList.data.jobs.some((j: { id: string }) => j.id === jobId)).toBe(true);

    // 4b. La candidate saisit librement ses propres compétences dans son profil
    const profRes = await fetch(`${baseUrl}/api/candidate/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`,
      },
      body: JSON.stringify({
        firstName: 'Aïssatou',
        lastName: 'Ba',
        city: 'Dakar',
        skillNames: ['Vue.js 3', 'Analyse Financière', 'TypeScript'],
      }),
    });
    const profBody = await profRes.json();
    expect(profRes.status).toBe(200);
    expect(profBody.data.profile.skills.map((s: { name: string }) => s.name)).toEqual(
      expect.arrayContaining(['Vue.js 3', 'Analyse Financière', 'TypeScript'])
    );

    // 5. La candidate ajoute en favori puis postule
    const favRes = await fetch(`${baseUrl}/api/favorites/${jobId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    expect(favRes.status).toBe(201);

    const applyRes = await fetch(`${baseUrl}/api/candidate/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${candidateToken}`,
      },
      body: JSON.stringify({ jobId, coverLetter: 'Disponible immédiatement à Dakar.' }),
    });
    const applyBody = await applyRes.json();
    expect(applyRes.status).toBe(201);
    applicationId = applyBody.data.application.id;

    // 6. Maintenant le Recruteur A peut lire le CV PDF (200) et accepter la candidature avec note interne
    const allowedCv = await fetch(`${baseUrl}/api/files/cv/${candidateProfileId}`, {
      headers: { Authorization: `Bearer ${recruiterAToken}` },
    });
    expect(allowedCv.status).toBe(200);

    const acceptRes = await fetch(`${baseUrl}/api/recruiter/applications/${applicationId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterAToken}`,
      },
      body: JSON.stringify({
        status: 'ACCEPTED',
        internalNotes: 'Profil retenu après test technique.',
      }),
    });
    expect(acceptRes.status).toBe(200);

    // La candidate voit ACCEPTED mais jamais internalNotes
    const myApps = await (
      await fetch(`${baseUrl}/api/candidate/applications`, {
        headers: { Authorization: `Bearer ${candidateToken}` },
      })
    ).json();
    const myApp = myApps.data.applications.find((a: { id: string }) => a.id === applicationId);
    expect(myApp.status).toBe('ACCEPTED');
    expect('internalNotes' in myApp).toBe(false);

    // 6b. Vérification des notifications envoyées au recruteur (lors de la candidature) et au candidat (lors de la réponse)
    const recNotifs = await (
      await fetch(`${baseUrl}/api/notifications`, {
        headers: { Authorization: `Bearer ${recruiterAToken}` },
      })
    ).json();
    expect(recNotifs.data.unreadCount).toBeGreaterThanOrEqual(1);
    expect(
      recNotifs.data.notifications.some((n: { type: string }) => n.type === 'NEW_APPLICATION')
    ).toBe(true);

    const candNotifs = await (
      await fetch(`${baseUrl}/api/notifications`, {
        headers: { Authorization: `Bearer ${candidateToken}` },
      })
    ).json();
    expect(candNotifs.data.unreadCount).toBeGreaterThanOrEqual(1);
    expect(
      candNotifs.data.notifications.some((n: { type: string }) => n.type === 'APPLICATION_STATUS')
    ).toBe(true);

    const readAllRes = await fetch(`${baseUrl}/api/notifications/read-all`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${candidateToken}` },
    });
    expect(readAllRes.status).toBe(200);

    // 7. Vérification que le journal d'audit Admin a enregistré les décisions
    const dash = await (
      await fetch(`${baseUrl}/api/admin/dashboard`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
    ).json();
    expect(dash.data.recentLogs.length).toBeGreaterThanOrEqual(2);
  });
});
