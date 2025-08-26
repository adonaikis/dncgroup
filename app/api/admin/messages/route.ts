import { NextRequest, NextResponse } from 'next/server';
import { getMessages } from '@/app/lib/services/message.service';
import { MessageSearchSchema } from '@/app/lib/dto/message.dto';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'messages.read');

    const { searchParams } = new URL(request.url);
    const params = {
      search: searchParams.get('search') || undefined,
      page: Number(searchParams.get('page')) || 1,
      limit: Number(searchParams.get('limit')) || 10,
      type: searchParams.get('type') || undefined,
      status: searchParams.get('status') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
    };

    const validatedParams = MessageSearchSchema.parse(params);
    const result = await getMessages(validatedParams);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get messages error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

