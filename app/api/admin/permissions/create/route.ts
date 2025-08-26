import { NextRequest, NextResponse } from 'next/server';
import { createPermission } from '@/app/lib/services/role.service';
import { CreatePermissionSchema } from '@/app/lib/dto/role.dto';
import { requirePermission } from '@/src/lib/auth';


export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'permissions.create');
    const body = await request.json();

    const validatedData = CreatePermissionSchema.parse(body);
    const newPermission = await createPermission(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Permission créée avec succès",
      data: { permission: newPermission }
    });

  } catch (error) {
    console.error('Create permission error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}