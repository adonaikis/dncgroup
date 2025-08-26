import { NextResponse } from 'next/server';
import { updatePermission } from '@/app/lib/services/role.service';
import { UpdatePermissionSchema } from '@/app/lib/dto/role.dto';
import { requirePermission } from '@/src/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'permissions.update');
    const body = await request.json();

    const validatedData = UpdatePermissionSchema.parse(body);
    const updatedPermission = await updatePermission(id, validatedData, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Permission mise à jour avec succès",
      data: { permission: updatedPermission }
    });

  } catch (error) {
    console.error('Update permission error:', error);
     const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}