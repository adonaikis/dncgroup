import { NextRequest, NextResponse } from 'next/server';
import { validateSessionWithDB } from '@/src/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const user = await validateSessionWithDB(request);

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "Utilisateur non authentifié"
      }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json({
      success: false,
      message: "Erreur interne du serveur"
    }, { status: 500 });
  }
}