import { NextRequest, NextResponse } from 'next/server';
import { getDestinations } from '@/app/lib/services/destination.service';
import { DestinationSearchSchema } from '@/app/lib/dto/destination.dto';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'destinations.read');

    const { searchParams } = new URL(request.url);
    const params = {
      search: searchParams.get('search') || undefined,
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      category: searchParams.get('category') || undefined,
      continent: searchParams.get('continent') || undefined,
      featured: searchParams.get('featured') ? searchParams.get('featured') === 'true' : undefined,
      isActive: searchParams.get('isActive') ? searchParams.get('isActive') === 'true' : undefined,
      sortBy: searchParams.get('sortBy') || undefined,
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    const validatedParams = DestinationSearchSchema.parse(params);
    const result = await getDestinations(validatedParams);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get destinations error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}
