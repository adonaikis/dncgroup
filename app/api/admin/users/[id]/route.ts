import { NextResponse } from 'next/server';
import { getUserById} from '@/app/lib/services/user.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    await requirePermission(request, 'users.read');

    const user = await getUserById(id);

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "Utilisateur non trouvé"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error('Get user error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

