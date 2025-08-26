import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'destinations.read');

    const [total, active, featured, totalBookings] = await Promise.all([
      prisma.destination.count(),
      prisma.destination.count({ where: { isActive: true } }),
      prisma.destination.count({ where: { featured: true } }),
      prisma.booking.count()
    ]);

    return NextResponse.json({
      success: true,
      data: {
        total,
        active,
        featured,
        totalBookings
      }
    });

  } catch (error) {
    console.error('Get destination stats error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}