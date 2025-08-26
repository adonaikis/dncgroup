import { NextRequest, NextResponse } from 'next/server';
import { updateClient } from '@/app/lib/services/client.service';
import { UpdateClientSchema } from '@/app/lib/dto/client.dto';
import { requirePermission } from '@/src/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'clients.update');
    const body = await request.json();

    const validatedData = UpdateClientSchema.parse(body);
    const updatedClient = await updateClient(id, validatedData, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Client mis à jour avec succès",
      data: { client: updatedClient }
    });

  } catch (error) {
    console.error('Update client error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}