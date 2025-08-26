// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

declare global {
  // On garde une référence globale pour éviter de recréer Prisma en dev
  // (sinon Next.js hot reload crée plein de connexions et casse les prepared statements)
  var prisma: PrismaClient | undefined;
}

// Création de l’instance (ou réutilisation si déjà existante)
export const prisma =
  global.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['query'],
  });

// En dev, on sauvegarde l’instance dans la variable globale
if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}
