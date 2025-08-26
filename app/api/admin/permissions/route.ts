import { NextRequest, NextResponse } from 'next/server';
import { getPermissions } from '@/app/lib/services/role.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'permissions.read');

    const permissions = await getPermissions();

    return NextResponse.json({
      success: true,
      data: { permissions }
    });

  } catch (error) {
    console.error('Get permissions error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}
