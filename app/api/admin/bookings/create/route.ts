import { NextRequest, NextResponse } from 'next/server';
import { createBooking } from '@/app/lib/services/booking.service';
import { CreateBookingSchema } from '@/app/lib/dto/booking.dto';
import { requirePermission } from '@/src/lib/auth';


export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'bookings.create');
    const body = await request.json();

    const validatedData = CreateBookingSchema.parse(body);
    const newBooking = await createBooking(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Réservation créée avec succès",
      data: { booking: newBooking }
    });

  } catch (error) {
    console.error('Create booking error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}