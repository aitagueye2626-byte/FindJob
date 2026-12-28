import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { env } from './config/env';
import { prisma } from './config/prisma';

/**
 * Création et configuration de l'application Express.
 * On sépare `app.ts` de `server.ts` pour pouvoir tester nos routes facilement
 * à l'Étape 9 sans avoir besoin d'ouvrir un vrai port réseau.
 */
const app: Application = express();

// 1. Autoriser le Frontend Vue.js à appeler notre API
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);

// 2. Permettre à Express de lire le corps JSON des requêtes POST / PUT / PATCH
app.use(express.json());

// 3. Route de vérification (Healthcheck) pour tester que l'API et PostgreSQL répondent
app.get('/api/health', async (_req: Request, res: Response) => {
  let databaseStatus: 'connected' | 'disconnected' = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseStatus = 'connected';
  } catch {
    databaseStatus = 'disconnected';
  }

  res.status(200).json({
    success: true,
    app: 'FindJob API',
    environment: env.nodeEnv,
    database: databaseStatus,
    defaultCurrency: 'FCFA',
    timestamp: new Date().toISOString(),
  });
});

// 4. Gestion propre des routes inexistantes (404)
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route API introuvable.',
  });
});

export default app;
