import { PrismaClient } from '@prisma/client';

/**
 * Instance unique (Singleton) de PrismaClient.
 * Évite d'ouvrir trop de connexions vers PostgreSQL lorsque le serveur recharge
 * en mode développement (`tsx watch`).
 */
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
