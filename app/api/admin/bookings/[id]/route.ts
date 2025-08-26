import { NextResponse } from 'next/server';
import { getBookingById } from '@/app/lib/services/booking.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await requirePermission(request, 'bookings.read');

    const booking = await getBookingById(id);

    if (!booking) {
      return NextResponse.json({
        success: false,
        message: "Réservation non trouvée"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { booking }
    });

  } catch (error) {
    console.error('Get booking error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

