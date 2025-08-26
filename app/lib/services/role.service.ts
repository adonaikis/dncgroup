import { prisma } from '@/src/lib/prisma';
import { CreateRoleDto, UpdateRoleDto, CreatePermissionDto, UpdatePermissionDto } from '@/app/lib/dto/role.dto';

export async function createRole(data: CreateRoleDto, createdBy?: string) {
  const { permissions, ...roleData } = data;

  const role = await prisma.role.create({
    data: roleData
  });

  if (permissions.length > 0) {
    const permissionRecords = await prisma.permission.findMany({
      where: { name: { in: permissions } }
    });

    await prisma.rolePermission.createMany({
      data: permissionRecords.map(permission => ({
        roleId: role.id,
        permissionId: permission.id
      }))
    });
  }

  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'role_created',
      entity: 'role',
      entityId: role.id,
      details: {
        roleName: role.name,
        permissions
      }
    }
  });

  return role;
}

export async function updateRole(id: string, data: UpdateRoleDto, updatedBy?: string) {
  const { permissions, ...updateData } = data;

  const role = await prisma.role.update({
    where: { id },
    data: updateData
  });

  if (permissions) {
    await prisma.rolePermission.deleteMany({
      where: { roleId: id }
    });

    if (permissions.length > 0) {
      const permissionRecords = await prisma.permission.findMany({
        where: { name: { in: permissions } }
      });

      await prisma.rolePermission.createMany({
        data: permissionRecords.map(permission => ({
          roleId: role.id,
          permissionId: permission.id
        }))
      });
    }
  }

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'role_updated',
      entity: 'role',
      entityId: role.id,
      details: {
        changes: data
      }
    }
  });

  return role;
}

export async function deleteRole(id: string, deletedBy?: string) {
  const usersWithRole = await prisma.userRole.count({
    where: { roleId: id }
  });

  if (usersWithRole > 0) {
    throw new Error('Impossible de supprimer un rôle assigné à des utilisateurs');
  }

  const role = await prisma.role.delete({
    where: { id }
  });

  await prisma.activityLog.create({
    data: {
      userId: deletedBy,
      action: 'role_deleted',
      entity: 'role',
      entityId: role.id,
      details: {
        roleName: role.name
      }
    }
  });

  return role;
}

export async function getRoles() {
  return prisma.role.findMany({
    include: {
      rolePermissions: {
        include: { permission: true }
      },
      _count: { select: { userRoles: true } }
    },
    orderBy: { name: 'asc' }
  });
}

export async function createPermission(data: CreatePermissionDto, createdBy?: string) {
  const permission = await prisma.permission.create({ data });

  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'permission_created',
      entity: 'permission',
      entityId: permission.id,
      details: {
        permissionName: permission.name,
        category: permission.category
      }
    }
  });

  return permission;
}

export async function getPermissions() {
  return prisma.permission.findMany({
    orderBy: [
      { category: 'asc' },
      { name: 'asc' }
    ],
    include: {
      _count: {
        select: {
          rolePermissions: true,
          userPermissions: true
        }
      }
    }
  });
}

export async function assignRoleToUser(userId: string, roleId: string, assignedBy?: string) {
  const userRole = await prisma.userRole.create({
    data: { userId, roleId, assignedBy },
    include: { user: true, role: true }
  });

  await prisma.activityLog.create({
    data: {
      userId: assignedBy,
      action: 'role_assigned',
      entity: 'user_role',
      entityId: userRole.id,
      details: {
        userId,
        roleId,
        roleName: userRole.role.name,
        userName: userRole.user.nom
      }
    }
  });

  return userRole;
}

export async function getRoleById(id: string) {
  return prisma.role.findUnique({
    where: { id },
    include: {
      rolePermissions: { include: { permission: true } },
      _count: { select: { userRoles: true } }
    }
  });
}

export async function updatePermission(id: string, data: UpdatePermissionDto, updatedBy?: string) {
  const permission = await prisma.permission.update({ where: { id }, data });

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'permission_updated',
      entity: 'permission',
      entityId: permission.id,
      details: { changes: data }
    }
  });

  return permission;
}

export async function deletePermission(id: string, deletedBy?: string) {
  const usageCount =
    (await prisma.rolePermission.count({ where: { permissionId: id } })) +
    (await prisma.userPermission.count({ where: { permissionId: id } }));

  if (usageCount > 0) {
    throw new Error('Impossible de supprimer une permission assignée');
  }

  const permission = await prisma.permission.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: deletedBy,
      action: 'permission_deleted',
      entity: 'permission',
      entityId: permission.id,
      details: { permissionName: permission.name }
    }
  });

  return permission;
}

export async function getPermissionById(id: string) {
  return prisma.permission.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          rolePermissions: true,
          userPermissions: true
        }
      }
    }
  });
}
