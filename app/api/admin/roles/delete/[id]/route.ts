import { NextResponse } from 'next/server';
import { deleteRole } from '@/app/lib/services/role.service';
import { requirePermission } from '@/src/lib/auth';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params
    const currentUser = await requirePermission(request, 'roles.delete');

    const deletedRole = await deleteRole(id, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Rôle supprimé avec succès",
      data: { role: deletedRole }
    });

  } catch (error) {
    console.error('Delete role error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}