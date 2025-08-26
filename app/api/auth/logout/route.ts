 import { NextRequest, NextResponse } from 'next/server';
 import { logout, clearAuthCookie } from '@/src/lib/auth';
 import { prisma } from '@/src/lib/prisma';

 export async function POST(request: NextRequest) {
   try {
     const token = request.cookies.get('auth_token')?.value;
     
     if (token) {
       // Invalider la session
       await logout(token);

       // Log de l'activité
       await prisma.activityLog.create({
         data: {
           action: 'user_logout',
           entity: 'session',
           details: { token: token.substring(0, 10) + '...' },
           ipAddress: request.headers.get('x-forwarded-for') || 'unknown'
         }
       });
     }

     // Supprimer le cookie
     await clearAuthCookie();

     return NextResponse.json({
       success: true,
       message: "Déconnexion réussie"
     });

   } catch (error) {
     console.error('Logout error:', error);
     return NextResponse.json({
       success: false,
       message: "Erreur lors de la déconnexion"
     }, { status: 500 });
   }
 }