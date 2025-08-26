import { NextRequest, NextResponse } from 'next/server';
import { createClient} from '@/app/lib/services/client.service';
import { CreateClientSchema } from '@/app/lib/dto/client.dto';
import { requirePermission } from '@/src/lib/auth';


export async function POST(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'clients.create');
    const body = await request.json();

    const validatedData = CreateClientSchema.parse(body);
    const newClient = await createClient(validatedData, user.id);

    return NextResponse.json({
      success: true,
      message: "Client créé avec succès",
      data: { client: newClient }
    });

  } catch (error) {
    console.error('Create client error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}