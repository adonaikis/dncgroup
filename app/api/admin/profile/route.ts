import { NextRequest, NextResponse } from 'next/server';
import { getProfile, updateProfile } from '@/app/lib/services/profile.service';
import { UpdateProfileSchema } from '@/app/lib/dto/profile.dto';
import { requireAuth } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const profile = await getProfile(user.id);

    return NextResponse.json({
      success: true,
      data: { profile }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Authentification') ? 401 : 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();

    const validatedData = UpdateProfileSchema.parse(body);
    const updatedProfile = await updateProfile(user.id, validatedData);

    return NextResponse.json({
      success: true,
      message: "Profil mis à jour avec succès",
      data: { profile: updatedProfile }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Authentification') ? 401 : 400 });
  }
}