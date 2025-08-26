import { NextResponse } from 'next/server';
import { updateRole } from '@/app/lib/services/role.service';
import { UpdateRoleSchema } from '@/app/lib/dto/role.dto';
import { requirePermission } from '@/src/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'roles.update');
    const body = await request.json();

    const validatedData = UpdateRoleSchema.parse(body);
    const updatedRole = await updateRole(id, validatedData, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Rôle mis à jour avec succès",
      data: { role: updatedRole }
    });

  } catch (error) {
    console.error('Update role error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}