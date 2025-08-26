import { NextResponse } from 'next/server';
import { deleteClient } from '@/app/lib/services/client.service';
import { requirePermission } from '@/src/lib/auth';


export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const currentUser = await requirePermission(request, 'clients.delete');

    const deletedClient = await deleteClient(id, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Client supprimé avec succès",
      data: { client: deletedClient }
    });

  } catch (error) {
    console.error('Delete client error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}