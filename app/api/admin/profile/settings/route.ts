import { NextRequest, NextResponse } from 'next/server';
import { updateSettings } from '@/app/lib/services/profile.service';
import { UpdateSettingsSchema } from '@/app/lib/dto/profile.dto';
import { requireAuth } from '@/src/lib/auth';

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();

    const validatedData = UpdateSettingsSchema.parse(body);
    const settings = await updateSettings(user.id, validatedData);

    return NextResponse.json({
      success: true,
      message: "Paramètres mis à jour avec succès",
      data: { settings }
    });

  } catch (error) {
    console.error('Update settings error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Authentification') ? 401 : 400 });
  }
}