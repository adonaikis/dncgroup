import { NextRequest } from 'next/server';
import { getUserWithPermissions } from './auth';
import { cookies } from 'next/headers';
/**
 * Fonction pour valider une session avec la base de données
 * À utiliser dans les API routes, pas dans le middleware
 */
export async function validateSessionWithDB(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    if (!token) return null;

    // Ici on peut utiliser Prisma car on est dans une API route
    const { prisma } = await import('./prisma');
    
    const session = await prisma.session.findUnique({
      where: { token, isActive: true },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    return getUserWithPermissions(session.userId);
  } catch (error) {
    console.error("Erreur validateSessionWithDB:", error);
    return null;
  }
}

/**
 * Middleware pour les API routes qui nécessitent une authentification
 */
export async function requireAuthAPI(request: NextRequest) {
  const user = await validateSessionWithDB(request);
  if (!user) {
    throw new Error('Authentification requise');
  }
  return user;
}

/**
 * Middleware pour les API routes qui nécessitent des permissions spécifiques
 */
export async function requirePermissionAPI(request: NextRequest, permission: string) {
  const user = await requireAuthAPI(request);
  if (!user.permissions.includes(permission) && !user.permissions.includes('*') && user.role !== 'SUPER_ADMIN') {
    throw new Error('Permission insuffisante');
  }
  return user;
}