import { NextRequest, NextResponse } from 'next/server';
import { getPayments } from '@/app/lib/services/payment.service';
import { PaymentSearchSchema } from '@/app/lib/dto/payment.dto';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'bookings.read');

    const { searchParams } = new URL(request.url);
    const params = {
      search: searchParams.get('search') || undefined,
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      status: searchParams.get('status') || undefined,
      type: searchParams.get('type') || undefined,
      method: searchParams.get('method') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      bookingId: searchParams.get('bookingId') || undefined,
    };

    const validatedParams = PaymentSearchSchema.parse(params);
    const result = await getPayments(validatedParams);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get payments error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

