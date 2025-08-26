import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const PROTECTED_ROUTES = ['/admin', '/dashboard', '/profile'];
const GUEST_ONLY_ROUTES = ['/login', '/register'];

function getJwtSecretKey() {
  return new TextEncoder().encode(JWT_SECRET);
}

async function verifyJWT(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    return payload;
  } catch (error) {
    console.error("❌ Erreur vérification JWT :", error);
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;

  console.log("📌 Middleware détecté - Path:", pathname);
  console.log("📌 Token trouvé:", token ? "Oui" : "Non");

  let jwtPayload = null;
  let isAuthenticated = false;

  // Vérification JWT uniquement (sans Prisma)
  if (token) {
    try {
      jwtPayload = await verifyJWT(token);
      if (jwtPayload?.userId) {
        isAuthenticated = true;
        console.log("✅ JWT valide:", jwtPayload);
      }
    } catch (error) {
      console.log("❌ Token invalide:", error);
      // Token invalide, le supprimer
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('auth_token');
      return response;
    }
  }

  // Si utilisateur authentifié et sur une page guest-only → rediriger
  if (isAuthenticated && GUEST_ONLY_ROUTES.some(route => pathname.startsWith(route))) {
    console.log("🔀 Redirection vers dashboard (utilisateur déjà connecté)");
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  // Si route protégée mais pas d'utilisateur → rediriger vers login
  if (PROTECTED_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`))) {
    if (!isAuthenticated) {
      console.log("🚫 Accès refusé - Redirection vers login");
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Ajouter les informations utilisateur aux headers pour les API routes
  const requestHeaders = new Headers(request.headers);
  if (isAuthenticated && jwtPayload) {
    requestHeaders.set('x-user-id', jwtPayload.userId as string);
    requestHeaders.set('x-jwt-payload', JSON.stringify(jwtPayload));
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (authentication endpoints)
     * - api/health (health check)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/admin/:path*',
    '/dashboard/:path*',
    '/profile/:path*',
    '/((?!api/auth|api/health|_next/static|_next/image|favicon.ico|public).*)',
    '/((?!api|_next/static|_next/image|favicon.ico).*)'
  ],
};