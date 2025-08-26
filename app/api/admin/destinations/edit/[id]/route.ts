import { NextResponse } from 'next/server';
import { updateDestination } from '@/app/lib/services/destination.service';
import { UpdateDestinationSchema } from '@/app/lib/dto/destination.dto';
import { requirePermission } from '@/src/lib/auth';


export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'destinations.update');
    const body = await request.json();

    const validatedData = UpdateDestinationSchema.parse(body);
    const updatedDestination = await updateDestination(id, validatedData, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Destination mise à jour avec succès",
      data: { destination: updatedDestination }
    });

  } catch (error) {
    console.error('Update destination error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}
