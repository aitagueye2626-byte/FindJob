import express from 'express';
import app from './app';
import { env } from './config/env';

// Référence explicite à Express pour la détection automatique des backends Node sur le cloud
void express;

if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`[FindJob API] Serveur démarré sur http://localhost:${env.port}`);
    console.log(`[FindJob API] Vérification : http://localhost:${env.port}/api/health`);
  });
}

export default app;
