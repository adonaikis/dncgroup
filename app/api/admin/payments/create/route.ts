import { NextRequest, NextResponse } from 'next/server';
import { createPayment } from '@/app/lib/services/payment.service';
import { CreatePaymentSchema } from '@/app/lib/dto/payment.dto';
import { requirePermission } from '@/src/lib/auth';


export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'bookings.update');
    const body = await request.json();

    const validatedData = CreatePaymentSchema.parse(body);
    const result = await createPayment(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Paiement enregistré avec succès",
      data: result
    });

  } catch (error) {
    console.error('Create payment error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}