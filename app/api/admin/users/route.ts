import { NextResponse } from 'next/server';
import { getUsers } from '@/app/lib/services/user.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'users.read');

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;
    const search = searchParams.get('search') || undefined;

    const result = await getUsers(page, limit, search);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get users error:', error);
  
    const err = error as Error;

    return NextResponse.json({
      success: false,
      message: err.message || "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

