import { NextRequest, NextResponse } from 'next/server';
import { createDestination } from '@/app/lib/services/destination.service';
import { CreateDestinationSchema } from '@/app/lib/dto/destination.dto';
import { requirePermission } from '@/src/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'destinations.create');
    const body = await request.json();

    const validatedData = CreateDestinationSchema.parse(body);
    const newDestination = await createDestination(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Destination créée avec succès",
      data: { destination: newDestination }
    });

  } catch (error) {
    console.error('Create destination error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}