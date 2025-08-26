import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'users.read');

    const [total, active, verified, admins, newThisMonth] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { isVerified: true } }),
      prisma.user.count({ 
        where: { 
          role: { 
            in: ['SUPER_ADMIN', 'ADMIN'] 
          } 
        } 
      }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        total,
        active,
        verified,
        admins,
        newThisMonth
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}