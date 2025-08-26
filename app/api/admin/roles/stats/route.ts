import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'roles.read');

    const [totalRoles, activeRoles, totalPermissions, assignedRoles] = await Promise.all([
      prisma.role.count(),
      prisma.role.count({ where: { isActive: true } }),
      prisma.permission.count(),
      prisma.userRole.count()
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalRoles,
        activeRoles,
        totalPermissions,
        assignedRoles
      }
    });

  } catch (error) {
    console.error('Get role stats error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}