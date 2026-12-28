import app from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`[FindJob API] Serveur démarré sur http://localhost:${env.port}`);
  console.log(`[FindJob API] Vérification : http://localhost:${env.port}/api/health`);
});
