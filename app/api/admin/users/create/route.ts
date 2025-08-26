import { NextResponse } from 'next/server';
import { createUser } from '@/app/lib/services/user.service';
import { CreateUserSchema } from '@/app/lib/dto/user.dto';
import { requirePermission } from '@/src/lib/auth';



export async function POST(request: Request) {
  try {
    const user = await requirePermission(request, 'users.create');
    const body = await request.json();

    const validatedData = CreateUserSchema.parse(body);
    const newUser = await createUser(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Utilisateur créé avec succès",
      data: { user: newUser }
    });

  } catch (error) {
    console.error('Create user error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}