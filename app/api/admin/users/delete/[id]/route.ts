import { NextResponse } from 'next/server';
import { deleteUser} from '@/app/lib/services/user.service';
import { requirePermission } from '@/src/lib/auth';



export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'users.delete');

    // Empêcher la suppression de son propre compte
    if (id === currentUser.id) {
      return NextResponse.json({
        success: false,
        message: "Vous ne pouvez pas supprimer votre propre compte"
      }, { status: 400 });
    }

    const deletedUser = await deleteUser(id, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Utilisateur supprimé avec succès",
      data: { user: deletedUser }
    });

  } catch (error) {
    console.error('Delete user error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}