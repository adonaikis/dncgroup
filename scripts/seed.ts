import { PrismaClient, RoleEnum } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Début du seeding...');

  // 1. Créer les permissions de base
  const permissions = [
    // Permissions utilisateurs
    { name: 'users.read', description: 'Voir les utilisateurs', category: 'users' },
    { name: 'users.create', description: 'Créer des utilisateurs', category: 'users' },
    { name: 'users.update', description: 'Modifier les utilisateurs', category: 'users' },
    { name: 'users.delete', description: 'Supprimer les utilisateurs', category: 'users' },
    
    // Permissions clients
    { name: 'clients.read', description: 'Voir les clients', category: 'clients' },
    { name: 'clients.create', description: 'Créer des clients', category: 'clients' },
    { name: 'clients.update', description: 'Modifier les clients', category: 'clients' },
    { name: 'clients.delete', description: 'Supprimer les clients', category: 'clients' },
    
    // Permissions réservations
    { name: 'bookings.read', description: 'Voir les réservations', category: 'bookings' },
    { name: 'bookings.create', description: 'Créer des réservations', category: 'bookings' },
    { name: 'bookings.update', description: 'Modifier les réservations', category: 'bookings' },
    { name: 'bookings.delete', description: 'Supprimer les réservations', category: 'bookings' },
    
    // Permissions rôles
    { name: 'roles.read', description: 'Voir les rôles', category: 'roles' },
    { name: 'roles.create', description: 'Créer des rôles', category: 'roles' },
    { name: 'roles.update', description: 'Modifier les rôles', category: 'roles' },
    { name: 'roles.delete', description: 'Supprimer les rôles', category: 'roles' },
    
    // Permissions permissions
    { name: 'permissions.read', description: 'Voir les permissions', category: 'permissions' },
    { name: 'permissions.create', description: 'Créer des permissions', category: 'permissions' },
    { name: 'permissions.update', description: 'Modifier les permissions', category: 'permissions' },
    { name: 'permissions.delete', description: 'Supprimer les permissions', category: 'permissions' },
    
    // Permissions système
    { name: 'system.settings', description: 'Gérer les paramètres système', category: 'system' },
    { name: 'system.logs', description: 'Voir les logs système', category: 'system' },
    { name: 'analytics.read', description: 'Voir les analytics', category: 'analytics' },
    
    // Permission globale
    { name: '*', description: 'Accès complet (Super Admin)', category: 'system' }
  ];

  console.log('📝 Création des permissions...');
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { name: permission.name },
      update: {},
      create: permission
    });
  }

  // 2. Créer les rôles de base
  const roles = [
    {
      name: 'SUPER_ADMIN',
      description: 'Accès complet à toutes les fonctionnalités'
    },
    {
      name: 'ADMIN',
      description: 'Administrateur avec accès étendu'
    },
    {
      name: 'MEMBRE',
      description: 'Membre standard avec accès limité'
    },
    {
      name: 'CLIENT',
      description: 'Client avec accès minimal'
    }
  ];

  console.log('🛡️ Création des rôles...');
  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role
    });
  }

  // 3. Assigner les permissions aux rôles
  console.log('🔗 Attribution des permissions aux rôles...');
  
  // Super Admin - Toutes les permissions
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  const allPermissions = await prisma.permission.findMany();
  
  if (superAdminRole) {
    for (const permission of allPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: superAdminRole.id,
            permissionId: permission.id
          }
        },
        update: {},
        create: {
          roleId: superAdminRole.id,
          permissionId: permission.id
        }
      });
    }
  }

  // Admin - Permissions étendues
  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const adminPermissions = allPermissions.filter(p => 
    p.name.includes('users.') || 
    p.name.includes('clients.') || 
    p.name.includes('bookings.') ||
    p.name === 'analytics.read'
  );
  
  if (adminRole) {
    for (const permission of adminPermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: adminRole.id,
            permissionId: permission.id
          }
        },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: permission.id
        }
      });
    }
  }

  // Membre - Permissions limitées
  const membreRole = await prisma.role.findUnique({ where: { name: 'MEMBRE' } });
  const membrePermissions = allPermissions.filter(p => 
    p.name.includes('.read') && !p.name.includes('system.')
  );
  
  if (membreRole) {
    for (const permission of membrePermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: membreRole.id,
            permissionId: permission.id
          }
        },
        update: {},
        create: {
          roleId: membreRole.id,
          permissionId: permission.id
        }
      });
    }
  }

  // 4. Créer le Super Admin par défaut
  console.log('👑 Création du Super Admin...');
  const hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!', 12);
  
  const superAdmin = await prisma.user.upsert({
    where: { email: process.env.SUPER_ADMIN_EMAIL || 'admin@dncgroup.com' },
    update: {},
    create: {
      nom: 'Super Administrateur',
      email: process.env.SUPER_ADMIN_EMAIL || 'admin@dncgroup.com',
      username: 'superadmin',
      password: hashedPassword,
      role: RoleEnum.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      bio: 'Compte Super Administrateur par défaut'
    }
  });

  // Assigner le rôle Super Admin
  if (superAdminRole) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: superAdmin.id,
          roleId: superAdminRole.id
        }
      },
      update: {},
      create: {
        userId: superAdmin.id,
        roleId: superAdminRole.id
      }
    });
  }

  // 5. Créer quelques utilisateurs de test
  console.log('👥 Création d\'utilisateurs de test...');
  
  const testUsers = [
    {
      nom: 'Admin Test',
      email: 'admin.test@dncgroup.com',
      username: 'admintest',
      password: await bcrypt.hash('AdminTest123!', 12),
      role: RoleEnum.ADMIN,
      isVerified: true
    },
    {
      nom: 'Membre Test',
      email: 'membre.test@dncgroup.com',
      username: 'membretest',
      password: await bcrypt.hash('MembreTest123!', 12),
      role: RoleEnum.MEMBRE,
      isVerified: true
    }
  ];

  for (const userData of testUsers) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: userData
    });

    // Assigner le rôle approprié
    const role = await prisma.role.findUnique({ where: { name: userData.role } });
    if (role) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId: {
            userId: user.id,
            roleId: role.id
          }
        },
        update: {},
        create: {
          userId: user.id,
          roleId: role.id
        }
      });
    }
  }

  console.log('✅ Seeding terminé avec succès!');
  console.log('📧 Super Admin:', process.env.SUPER_ADMIN_EMAIL || 'admin@dncgroup.com');
  console.log('🔑 Mot de passe:', process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin123!');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });