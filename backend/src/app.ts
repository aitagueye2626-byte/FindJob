import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { env } from './config/env';
import { prisma } from './config/prisma';
import authRoutes from './routes/authRoutes';
import referentialRoutes from './routes/referentialRoutes';
import publicRoutes from './routes/publicRoutes';
import favoriteRoutes from './routes/favoriteRoutes';
import candidateRoutes from './routes/candidateRoutes';
import recruiterRoutes from './routes/recruiterRoutes';
import adminRoutes from './routes/adminRoutes';
import fileRoutes from './routes/fileRoutes';
import reportRoutes from './routes/reportRoutes';
import notificationRoutes from './routes/notificationRoutes';
import { errorHandler } from './middlewares/errorHandler';

/**
 * Création et configuration de l'application Express.
 * On sépare `app.ts` de `server.ts` pour pouvoir tester nos routes facilement
 * à l'Étape 9 sans avoir besoin d'ouvrir un vrai port réseau.
 */
const app: Application = express();

// 1. Autoriser le Frontend Vue.js à appeler notre API (supporte plusieurs origines séparées par des virgules)
const allowedOrigins = new Set(
  env.frontendUrl
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
);
if (env.nodeEnv !== 'production') {
  allowedOrigins.add('http://localhost:5173');
  allowedOrigins.add('http://127.0.0.1:5173');
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origine non autorisée par CORS'));
      }
    },
    credentials: true,
  })
);

// 2. Permettre à Express de lire le corps JSON des requêtes POST / PUT / PATCH (jusqu'à 5 Mo pour les logos importés)
app.use(express.json({ limit: '5mb' }));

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

// 4. Montage des routes API
app.use('/api/auth', authRoutes);
app.use('/api/referentials', referentialRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/candidate', candidateRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', publicRoutes);

// 5. Gestion propre des routes inexistantes (404)
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route API introuvable.',
  });
});

// 6. Middleware global de gestion des erreurs (doit toujours être placé en dernier)
app.use(errorHandler);

export default app;
