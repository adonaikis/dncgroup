import { NextResponse } from 'next/server';
import { deleteBooking } from '@/app/lib/services/booking.service';
import { requirePermission } from '@/src/lib/auth';


export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'bookings.delete');

    const deletedBooking = await deleteBooking(id, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Réservation annulée avec succès",
      data: { booking: deletedBooking }
    });

  } catch (error) {
    console.error('Delete booking error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}