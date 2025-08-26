import { NextRequest, NextResponse } from 'next/server';
import { login, setAuthCookie } from '@/src/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({
        success: false,
        message: "Email/nom d'utilisateur et mot de passe requis"
      }, { status: 400 });
    }

    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';
    const userAgent = request.headers.get('user-agent') || 'unknown';

    const result = await login(
      { username, password },
      ipAddress,
      userAgent
    );

    console.log("✅ Token généré :", result.token);
    console.log("✅ Utilisateur connecté :", {
      id: result.user.id,
      email: result.user.email,
      role: result.user.role
    });

    // Définir le cookie d'authentification
    
    await setAuthCookie(result.token);
    const redirectUrl = result.user.role === 'SUPER_ADMIN' || result.user.role === 'ADMIN' 
          ? '/admin/dashboard' 
          : '/admin/dashboard'
    const token = result.token

    console.log("🔀 Redirection prévue vers :", redirectUrl);

    return NextResponse.json({
      success: true,
      message: "Connexion réussie",
      data: {
        user: result.user,
      },
      token,
      redirectUrl
      
    });


  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur de connexion"
    }, { status: 401 });
  }
}