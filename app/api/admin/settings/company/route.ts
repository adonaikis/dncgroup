import { NextRequest, NextResponse } from 'next/server';
import { UpdateCompanySettingsSchema } from '@/app/lib/dto/settings.dto';
import { requirePermission } from '@/src/lib/auth';
import { prisma } from '@/src/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'system.settings');

    // Récupérer les paramètres de l'entreprise
    const settings = await prisma.companySettings.findFirst({
      orderBy: { updatedAt: 'desc' }
    });

    return NextResponse.json({
      success: true,
      data: settings || {
        companyName: 'DNC group',
        companyEmail: 'contact@dncgroup.com',
        companyPhone: '+243 891 234 567',
        companyAddress: 'Kinshasa, République Démocratique du Congo',
        companyWebsite: 'https://dncgroup.org',
        timezone: 'Africa/Kinshasa',
        currency: 'USD',
        language: 'fr'
      }
    });

  } catch (error) {
    console.error('Get company settings error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requirePermission(request, 'system.settings');
    const body = await request.json();

    const validatedData = UpdateCompanySettingsSchema.parse(body);

    const settings = await prisma.companySettings.upsert({
      where: { id: 'default' },
      update: {
        ...validatedData,
        updatedBy: user.id,
        updatedAt: new Date()
      },
      create: {
        id: 'default',
        ...validatedData,
        updatedBy: user.id
      }
    });

    // Log de l'activité
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'company_settings_updated',
        entity: 'company_settings',
        entityId: settings.id,
        details: { changes: validatedData }
      }
    });

    return NextResponse.json({
      success: true,
      message: "Paramètres de l'entreprise mis à jour avec succès",
      data: settings
    });

  } catch (error) {
    console.error('Update company settings error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 400 });
  }
}