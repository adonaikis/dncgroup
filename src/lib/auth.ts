import { prisma } from './prisma';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

export interface AuthUser {
  id: string;
  nom: string;
  email: string;
  username?: string;
  whatsapp?: string;
  phone?: string;
  address?: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  permissions: string[];
  roles: string[];
  avatar?: string;
  bio?: string;
}

export interface LoginCredentials {
  username: string; // email ou username
  password: string;
}

export interface RegisterData {
  nom: string;
  email: string;
  username?: string;
  whatsapp?: string;
  password: string;
}

// ===== UTILITAIRES DE CRYPTAGE =====

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function verifyToken(token: string): Promise<any> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload;
  } catch {
    throw new Error('Token invalide');
  }
}

// ===== GESTION DES SESSIONS =====

export async function createSession(userId: string, ipAddress?: string, userAgent?: string): Promise<string> {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
    
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.session.create({
    data: { userId, token, expiresAt, ipAddress, userAgent },
  });

  return token;
}

export async function invalidateSession(token: string): Promise<void> {
  await prisma.session.updateMany({
    where: { token },
    data: { isActive: false },
  });
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  await prisma.session.updateMany({
    where: { userId },
    data: { isActive: false },
  });
}

// ===== RÉCUPÉRATION DES DONNÉES UTILISATEUR =====

export async function getUserWithPermissions(userId: string): Promise<AuthUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId, isActive: true },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: { include: { permission: true } },
            },
          },
        },
      },
      userPermissions: { include: { permission: true } },
    },
  });

  if (!user) return null;

  const rolePermissions = user.userRoles.flatMap(ur => 
    ur.role.rolePermissions.map(rp => rp.permission.name)
  );
  const directPermissions = user.userPermissions.map(up => up.permission.name);
  const allPermissions = [...new Set([...rolePermissions, ...directPermissions])];
  const roles = user.userRoles.map(ur => ur.role.name);

  return {
    id: user.id,
    nom: user.nom,
    email: user.email,
    username: user.username || undefined,
    whatsapp: user.whatsapp || undefined,
    phone: user.phone || undefined,
    address: user.address || undefined,
    role: user.role,
    isActive: user.isActive,
    isVerified: user.isVerified,
    permissions: allPermissions,
    roles,
    avatar: user.avatar || undefined,
    bio: user.bio || undefined,
  };
}

// ===== AUTHENTIFICATION =====

export async function login(credentials: LoginCredentials, ipAddress?: string, userAgent?: string) {
  const { username, password } = credentials;

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: username },
        { username: username }
      ],
      isActive: true,
    },
  });

  if (!user || !(await comparePassword(password, user.password))) {
    throw new Error('Identifiants invalides');
  }

  // Mettre à jour la dernière connexion
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  // Créer la session
  const token = await createSession(user.id, ipAddress, userAgent);
  const authUser = await getUserWithPermissions(user.id);

  if (!authUser) throw new Error('Erreur lors de la récupération des données utilisateur');

  // Envoyer email de notification de connexion
  await sendLoginNotification(user.email, user.nom, ipAddress);

  // Log de l'activité
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'user_login',
      entity: 'user',
      entityId: user.id,
      details: { 
        email: user.email,
        role: user.role,
        ipAddress,
        userAgent 
      },
      ipAddress,
      userAgent
    }
  });

  return { user: authUser, token };
}

export async function register(data: RegisterData) {
  const { nom, email, username, whatsapp, password } = data;

  // Vérifier si l'utilisateur existe déjà
  const existingUser = await prisma.user.findFirst({
    where: { 
      OR: [
        { email },
        ...(username ? [{ username }] : []),
        ...(whatsapp ? [{ whatsapp }] : [])
      ]
    },
  });

  if (existingUser) {
    throw new Error('Un utilisateur avec ces informations existe déjà');
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: { 
      nom, 
      email, 
      username, 
      whatsapp, 
      password: hashedPassword, 
      role: 'MEMBRE' 
    },
  });

  // Assigner le rôle MEMBRE par défaut
  const memberRole = await prisma.role.findUnique({ where: { name: 'MEMBRE' } });
  if (memberRole) {
    await prisma.userRole.create({ 
      data: { userId: user.id, roleId: memberRole.id } 
    });
  }

  const token = await createSession(user.id);
  const authUser = await getUserWithPermissions(user.id);

  if (!authUser) throw new Error('Erreur lors de la création du compte');

  // Log de l'activité
  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: 'user_registration',
      entity: 'user',
      entityId: user.id,
      details: { 
        email: user.email,
        role: user.role 
      }
    }
  });

  return { user: authUser, token };
}

export async function logout(token: string): Promise<void> {
  await invalidateSession(token);
}

// ATTENTION: Cette fonction ne doit plus être utilisée dans le middleware
export async function validateSession(token: string): Promise<AuthUser | null> {
  try {
    const session = await prisma.session.findUnique({
      where: { token, isActive: true },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    return getUserWithPermissions(session.userId);
  } catch (error) {
    console.error("Erreur validateSession:", error);
    return null;
  }
}

// ===== MIDDLEWARES D'AUTHENTIFICATION (pour API routes) =====

export async function getUserFromToken(token: string): Promise<AuthUser | null> {
  return validateSession(token);
}

export async function getUserFromRequest(request: Request): Promise<AuthUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  
  return getUserFromToken(token);
}

export async function requireAuth(request: Request): Promise<AuthUser> {
  const user = await getUserFromRequest(request);
  if (!user) {
    throw new Error('Authentification requise');
  }
  return user;
}

export async function requirePermission(request: Request, permission: string): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (!user.permissions.includes(permission) && !user.permissions.includes('*')) {
    throw new Error('Permission insuffisante');
  }
  return user;
}

export async function requireRole(request: Request, role: string): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (!user.roles.includes(role) && user.role !== 'SUPER_ADMIN') {
    throw new Error('Rôle insuffisant');
  }
  return user;
}

export async function requireSuperAdmin(request: Request): Promise<AuthUser> {
  const user = await requireAuth(request);
  if (user.role !== 'SUPER_ADMIN') {
    throw new Error('Accès Super Admin requis');
  }
  return user;
}

// ===== GESTION DES COOKIES =====

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'development',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 jours
    path: '/',
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
}

// ===== NOTIFICATIONS =====

export async function sendLoginNotification(email: string, nom: string, ipAddress?: string) {
  try {
    await prisma.emailNotification.create({
      data: {
        to: email,
        subject: 'Nouvelle connexion à votre compte',
        body: `Bonjour ${nom},\n\nUne nouvelle connexion à votre compte a été détectée.\n\nAdresse IP: ${ipAddress || 'Inconnue'}\nDate: ${new Date().toLocaleString('fr-FR')}\n\nSi ce n'était pas vous, veuillez contacter immédiatement notre support.\n\nCordialement,\nL'équipe DNC Group`,
        type: 'login_alert'
      }
    });
  } catch (error) {
    console.error('Erreur envoi notification de connexion:', error);
  }
}

// ===== INITIALISATION DU SUPER ADMIN =====

export async function createSuperAdmin() {
  try {
    // Vérifier si le Super Admin existe déjà
    const existingSuperAdmin = await prisma.user.findFirst({
      where: { role: 'SUPER_ADMIN' }
    });

    if (existingSuperAdmin) {
      console.log('Super Admin déjà existant');
      return;
    }

    // Créer le Super Admin
    const hashedPassword = await hashPassword(process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!');
    
    const superAdmin = await prisma.user.create({
      data: {
        nom: 'Super Administrateur',
        email: process.env.SUPER_ADMIN_EMAIL || 'admin@dncgroup.com',
        username: 'superadmin',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        isActive: true,
        isVerified: true
      }
    });

    console.log('Super Admin créé avec succès:', superAdmin.email);
  } catch (error) {
    console.error('Erreur création Super Admin:', error);
  }
}