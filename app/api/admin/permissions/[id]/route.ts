import { NextResponse } from 'next/server';
import { getPermissionById } from '@/app/lib/services/role.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await requirePermission(request, 'permissions.read');

    const permission = await getPermissionById(id);

    if (!permission) {
      return NextResponse.json({
        success: false,
        message: "Permission non trouvée"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { permission }
    });

  } catch (error) {
    console.error('Get permission error:', error);
     const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}


