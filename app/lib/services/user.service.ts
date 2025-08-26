import { prisma } from '@/src/lib/prisma';
import { hashPassword } from '@/src/lib/auth';
import { CreateUserDto, UpdateUserDto } from '@/app/lib/dto/user.dto';
import { sendEmailNotification } from '@/src/lib/mail';

// ===== Création d'un utilisateur =====
export async function createUser(data: CreateUserDto, createdBy?: string) {
  const { password, ...userData } = data;
  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      ...userData,
      password: hashedPassword,
    },
    include: {
      userRoles: {
        include: { role: true }
      }
    }
  });

  // Assigner rôle par défaut si nécessaire
  if (data.role && data.role !== 'MEMBRE') {
    const role = await prisma.role.findUnique({
      where: { name: data.role }
    });
    if (role) {
      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: role.id,
          assignedBy: createdBy
        }
      });
    }
  }

  // Email de bienvenue
  await sendEmailNotification({
    to: user.email,
    subject: 'Bienvenue chez DNC Travel',
    body: `Bonjour ${user.nom},\n\nVotre compte a été créé avec succès.\n\nVos identifiants:\nEmail: ${user.email}\nMot de passe: [Confidentiel]\n\nCordialement,\nL'équipe DNC Travel`,
    type: 'welcome'
  });

  // Log activité
  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'user_created',
      entity: 'user',
      entityId: user.id,
      details: {
        userEmail: user.email,
        userRole: data.role
      }
    }
  });

  return user;
}

// ===== Mise à jour d'un utilisateur =====
export async function updateUser(id: string, data: UpdateUserDto, updatedBy?: string) {
  const user = await prisma.user.update({
    where: { id },
    data,
    include: {
      userRoles: {
        include: { role: true }
      }
    }
  });

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'user_updated',
      entity: 'user',
      entityId: user.id,
      details: { changes: data }
    }
  });

  return user;
}

// ===== Suppression (désactivation) d'un utilisateur =====
export async function deleteUser(id: string, deletedBy?: string) {
  const user = await prisma.user.update({
    where: { id },
    data: { isActive: false }
  });

  await prisma.session.updateMany({
    where: { userId: id },
    data: { isActive: false }
  });

  await prisma.activityLog.create({
    data: {
      userId: deletedBy,
      action: 'user_deleted',
      entity: 'user',
      entityId: user.id,
      details: { userEmail: user.email }
    }
  });

  return user;
}

// ===== Récupérer un utilisateur par ID =====
export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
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
      sessions: { // ✅ Add this
        orderBy: { createdAt: 'desc' }
      },
      _count: {
        select: { clients: true, sessions: true }
      }
    }
  });
}


// ===== Liste paginée d'utilisateurs =====
export async function getUsers(page = 1, limit = 10, search?: string) {
  const where: any = {};
  if (search) {
    where.OR = [
      { nom: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      include: {
        userRoles: { include: { role: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.user.count({ where })
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}
