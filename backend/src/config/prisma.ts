import { PrismaClient } from '@prisma/client';

/**
 * Instance unique (Singleton) de PrismaClient.
 * Utilise automatiquement DATABASE_URL_POOLED (PgBouncer) en production serverless si disponible,
 * sinon DATABASE_URL.
 */
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const runtimeDbUrl = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(runtimeDbUrl ? { datasources: { db: { url: runtimeDbUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
