import { NextResponse } from 'next/server';
import { deleteDestination, getDestinationById } from '@/app/lib/services/destination.service';
import { requirePermission } from '@/src/lib/auth';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'destinations.delete');

    const deletedDestination = await deleteDestination(id, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Destination supprimée avec succès",
      data: { destination: deletedDestination }
    });

  } catch (error) {
    console.error('Delete destination error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}