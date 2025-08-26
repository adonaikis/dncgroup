import { NextRequest, NextResponse } from 'next/server';
import { createRole } from '@/app/lib/services/role.service';
import { CreateRoleSchema } from '@/app/lib/dto/role.dto';
import { requirePermission } from '@/src/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'roles.create');
    const body = await request.json();

    const validatedData = CreateRoleSchema.parse(body);
    const newRole = await createRole(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Rôle créé avec succès",
      data: { role: newRole }
    });

  } catch (error) {
    console.error('Create role error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}