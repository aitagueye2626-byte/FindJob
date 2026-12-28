import dotenv from 'dotenv';

// Charge automatiquement les variables définies dans le fichier .env
dotenv.config();

/**
 * Interface TypeScript décrivant la configuration du serveur.
 * Typer cet objet évite les fautes de frappe dans le reste du backend.
 */
export interface EnvConfig {
  port: number;
  nodeEnv: string;
  frontendUrl: string;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
}

export const env: EnvConfig = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_only_for_local',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
