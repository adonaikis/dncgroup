import { NextRequest, NextResponse } from 'next/server';
import { createMessage } from '@/app/lib/services/message.service';
import { CreateMessageSchema } from '@/app/lib/dto/message.dto';
import { requirePermission } from '@/src/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'messages.create');
    const body = await request.json();

    const validatedData = CreateMessageSchema.parse(body);
    const newMessage = await createMessage(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Message créé avec succès",
      data: { message: newMessage }
    });

  } catch (error) {
    console.error('Create message error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}