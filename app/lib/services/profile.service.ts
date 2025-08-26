import { prisma } from '@/src/lib/prisma';
import { hashPassword, comparePassword } from '@/src/lib/auth';
import { sendEmailNotification } from '@/src/lib/mail';
import { 
  UpdateProfileDto, 
  ChangePasswordDto, 
  UpdateSettingsDto 
} from '@/app/lib/dto/profile.dto';

export async function updateProfile(userId: string, data: UpdateProfileDto) {
  // Vérifier si l'email ou le username existe déjà
  if (data.email || data.username) {
    const existingUser = await prisma.user.findFirst({
      where: {
        AND: [
          { id: { not: userId } },
          {
            OR: [
              ...(data.email ? [{ email: data.email }] : []),
              ...(data.username ? [{ username: data.username }] : [])
            ]
          }
        ]
      }
    });

    if (existingUser) {
      throw new Error('Email ou nom d\'utilisateur déjà utilisé');
    }
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      nom: true,
      email: true,
      username: true,
      phone: true,
      address: true,
      bio: true,
      avatar: true,
      role: true,
      isActive: true,
      isVerified: true,
      updatedAt: true
    }
  });

  await prisma.activityLog.create({
    data: {
      userId,
      action: 'profile_updated',
      entity: 'user',
      entityId: userId,
      details: { changes: data }
    }
  });

  return user;
}

export async function changePassword(userId: string, data: ChangePasswordDto) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true, email: true, nom: true }
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  const isCurrentPasswordValid = await comparePassword(data.currentPassword, user.password);
  if (!isCurrentPasswordValid) {
    throw new Error('Mot de passe actuel incorrect');
  }

  const hashedPassword = await hashPassword(data.newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  await prisma.session.updateMany({
    where: { userId, isActive: true },
    data: { isActive: false }
  });

  await sendEmailNotification({
    to: user.email,
    subject: 'Mot de passe modifié',
    body: `Bonjour ${user.nom},\n\nVotre mot de passe a été modifié avec succès.\n\nSi ce n'était pas vous, contactez immédiatement notre support.\n\nCordialement,\nL'équipe DNC Travel`,
    type: 'password_change',
    userId
  });

  await prisma.activityLog.create({
    data: {
      userId,
      action: 'password_changed',
      entity: 'user',
      entityId: userId,
      details: { timestamp: new Date().toISOString() }
    }
  });

  return { success: true };
}

export async function updateSettings(userId: string, data: UpdateSettingsDto) {
  const settings = await prisma.userSettings.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data }
  });

  await prisma.activityLog.create({
    data: {
      userId,
      action: 'settings_updated',
      entity: 'user_settings',
      entityId: settings.id,
      details: { changes: data }
    }
  });

  return settings;
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: { include: { permission: true } }
            }
          }
        }
      },
      userPermissions: { include: { permission: true } },
      settings: true,
      _count: { select: { clients: true, sessions: true } }
    }
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  const rolePermissions = user.userRoles.flatMap(ur =>
    ur.role.rolePermissions.map(rp => rp.permission.name)
  );
  const directPermissions = user.userPermissions.map(up => up.permission.name);
  const allPermissions = [...new Set([...rolePermissions, ...directPermissions])];
  const roles = user.userRoles.map(ur => ur.role.name);

  return { ...user, permissions: allPermissions, roles };
}

export async function getActivityHistory(userId: string, page = 1, limit = 20) {
  const activities = await prisma.activityLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit
  });

  const total = await prisma.activityLog.count({ where: { userId } });

  return {
    activities,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}
