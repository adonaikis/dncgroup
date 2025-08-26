import { NextRequest, NextResponse } from 'next/server';
import { getBookings } from '@/app/lib/services/booking.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'bookings.read');

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || undefined;
    const status = searchParams.get('status') || undefined;

    const result = await getBookings(page, limit, search, status);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get bookings error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

