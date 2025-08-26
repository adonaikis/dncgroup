import { NextRequest, NextResponse } from 'next/server';
import { getClients } from '@/app/lib/services/client.service';
import { ClientSearchSchema } from '@/app/lib/dto/client.dto';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'clients.read');

    const { searchParams } = new URL(request.url);
    const params = {
      search: searchParams.get('search') || undefined,
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      sortBy: searchParams.get('sortBy') || undefined,
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
      isActive: searchParams.get('isActive') ? searchParams.get('isActive') === 'true' : undefined,
      isVip: searchParams.get('isVip') ? searchParams.get('isVip') === 'true' : undefined,
    };

    const validatedParams = ClientSearchSchema.parse(params);
    const result = await getClients(validatedParams);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get clients error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

