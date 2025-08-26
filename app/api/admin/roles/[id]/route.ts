import { NextResponse } from 'next/server';
import { getRoleById } from '@/app/lib/services/role.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await requirePermission(request, 'roles.read');

    const role = await getRoleById(id);

    if (!role) {
      return NextResponse.json({
        success: false,
        message: "Rôle non trouvé"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { role }
    });

  } catch (error) {
    console.error('Get role error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

