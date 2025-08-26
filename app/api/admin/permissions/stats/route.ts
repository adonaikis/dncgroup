import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'permissions.read');

    const [totalPermissions, categories, assignedToRoles, assignedToUsers] = await Promise.all([
      prisma.permission.count(),
      prisma.permission.groupBy({
        by: ['category'],
        _count: { category: true }
      }).then(result => result.length),
      prisma.rolePermission.count(),
      prisma.userPermission.count()
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalPermissions,
        categories,
        assignedToRoles,
        assignedToUsers
      }
    });

  } catch (error) {
    console.error('Get permission stats error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}