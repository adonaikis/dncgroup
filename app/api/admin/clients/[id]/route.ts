import { NextResponse } from 'next/server';
import { getClientById } from '@/app/lib/services/client.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    const { id } = await params

    await requirePermission(request, 'clients.read');

    const client = await getClientById(id);

    if (!client) {
      return NextResponse.json({
        success: false,
        message: "Client non trouvé"
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { client }
    });

  } catch (error) {
    console.error('Get client error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

