import { NextResponse } from 'next/server';
import { updateBooking } from '@/app/lib/services/booking.service';
import { UpdateBookingSchema } from '@/app/lib/dto/booking.dto';
import { requirePermission } from '@/src/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const currentUser = await requirePermission(request, 'bookings.update');
    const body = await request.json();

    const validatedData = UpdateBookingSchema.parse(body);
    const updatedBooking = await updateBooking(id, validatedData, currentUser.id);

    return NextResponse.json({
      success: true,
      message: "Réservation mise à jour avec succès",
      data: { booking: updatedBooking }
    });

  } catch (error) {
    console.error('Update booking error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}