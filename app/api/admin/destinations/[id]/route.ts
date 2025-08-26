import { NextResponse } from 'next/server';
import { getDestinationById } from '@/app/lib/services/destination.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await requirePermission(request, 'destinations.read');

    const destination = await getDestinationById(id);

    if (!destination) {
      return NextResponse.json({
        success: false,
        message: "Destination non trouvée"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { destination }
    });

  } catch (error) {
    console.error('Get destination error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

