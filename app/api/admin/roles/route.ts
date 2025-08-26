import { NextRequest, NextResponse } from 'next/server';
import { getRoles } from '@/app/lib/services/role.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'roles.read');

    const roles = await getRoles();

    return NextResponse.json({
      success: true,
      data: { roles }
    });

  } catch (error) {
    console.error('Get roles error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}
