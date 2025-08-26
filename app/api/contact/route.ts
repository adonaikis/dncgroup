import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sendContactEmail, sendConfirmationEmail } from '@/src/lib/email';
import { prisma } from '@/src/lib/prisma';

// Schéma de validation pour le formulaire de contact
const ContactSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  destination: z.string().optional(),
  budget: z.string().optional(),
  travelers: z.string().optional(),
  dates: z.string().optional(),
  message: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validation des données
    const validatedData = ContactSchema.parse(body);
    
    // Enregistrer le contact en base de données
    const contact = await prisma.contact.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        destination: validatedData.destination,
        budget: validatedData.budget,
        travelers: validatedData.travelers,
        dates: validatedData.dates,
        message: validatedData.message,
        status: 'new',
        source: 'website_form',
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      },
    });

    // Envoyer l'email à l'administrateur
    try {
      await sendContactEmail(validatedData);
      console.log('✅ Email de contact envoyé à l\'administrateur');
    } catch (emailError) {
      console.error('❌ Erreur envoi email admin:', emailError);
      // On continue même si l'email admin échoue
    }

    // Envoyer l'email de confirmation au client
    try {
      await sendConfirmationEmail(validatedData.email, 'contact');
      console.log('✅ Email de confirmation envoyé au client');
    } catch (confirmError) {
      console.error('❌ Erreur envoi email confirmation:', confirmError);
      // On continue même si l'email de confirmation échoue
    }

    // Log de l'activité
    await prisma.activityLog.create({
      data: {
        action: 'contact_form_submitted',
        entity: 'contact',
        entityId: contact.id,
        details: {
          name: validatedData.name,
          email: validatedData.email,
          destination: validatedData.destination,
          hasPhone: !!validatedData.phone,
          hasMessage: !!validatedData.message,
        },
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Votre demande a été envoyée avec succès ! Nous vous contacterons bientôt.',
      data: {
        contactId: contact.id,
        status: 'sent'
      }
    });

  } catch (error) {
    console.error('❌ Erreur API contact:', error);

    if (error instanceof z.ZodError) {
        return NextResponse.json({
        success: false,
        message: 'Données invalides',
        errors: error.issues.map(err => ({
            field: err.path.join('.'),
            message: err.message
        }))
        }, { status: 400 });
    }

    return NextResponse.json({
      success: false,
      message: 'Une erreur est survenue lors de l\'envoi de votre demande. Veuillez réessayer.'
    }, { status: 500 });
  }
}

// GET - Récupérer les contacts (pour l'admin)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;
    const status = searchParams.get('status');

    const where = status ? { status } : {};

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.contact.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        contacts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('❌ Erreur GET contacts:', error);
    return NextResponse.json({
      success: false,
      message: 'Erreur lors de la récupération des contacts'
    }, { status: 500 });
  }
}