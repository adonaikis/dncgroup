import { NextResponse } from 'next/server';
import { updateUser } from '@/app/lib/services/user.service';
import { UpdateUserSchema } from '@/app/lib/dto/user.dto';
import { requirePermission } from '@/src/lib/auth';



export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'users.update');
    const body = await request.json();

    const validatedData = UpdateUserSchema.parse(body);
    const updatedUser = await updateUser(id, validatedData, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
      data: { user: updatedUser }
    });

  } catch (error) {
    console.error('Update user error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}