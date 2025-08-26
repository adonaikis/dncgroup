import { NextRequest, NextResponse } from 'next/server';
import { changePassword } from '@/app/lib/services/profile.service';
import { ChangePasswordSchema } from '@/app/lib/dto/profile.dto';
import { requireAuth } from '@/src/lib/auth';

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();

    const validatedData = ChangePasswordSchema.parse(body);
    await changePassword(user.id, validatedData);

    return NextResponse.json({
      success: true,
      message: "Mot de passe modifié avec succès"
    });

  } catch (error) {
    console.error('Change password error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Authentification') ? 401 : 400 });
  }
}