import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'messages.read');

    const [total, sent, scheduled, draft, failed] = await Promise.all([
      prisma.message.count(),
      prisma.message.count({ where: { status: 'sent' } }),
      prisma.message.count({ where: { status: 'scheduled' } }),
      prisma.message.count({ where: { status: 'draft' } }),
      prisma.message.count({ where: { status: 'failed' } })
    ]);

    return NextResponse.json({
      success: true,
      data: {
        total,
        sent,
        scheduled,
        draft,
        failed
      }
    });

  } catch (error) {
    console.error('Get message stats error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}