import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sendNewsletterEmail, sendConfirmationEmail } from '@/src/lib/email';
import { prisma } from '@/src/lib/prisma';

// Schéma de validation pour la newsletter
const NewsletterSchema = z.object({
  email: z.string().email('Email invalide'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validation des données
    const validatedData = NewsletterSchema.parse(body);
    
    // Vérifier si l'email existe déjà
    const existingSubscriber = await prisma.newsletterSubscriber.findUnique({
      where: { email: validatedData.email }
    });

    if (existingSubscriber) {
      if (existingSubscriber.isActive) {
        return NextResponse.json({
          success: false,
          message: 'Cet email est déjà abonné à notre newsletter.'
        }, { status: 400 });
      } else {
        // Réactiver l'abonnement
        await prisma.newsletterSubscriber.update({
          where: { email: validatedData.email },
          data: {
            isActive: true,
            subscribedAt: new Date(),
            unsubscribedAt: null,
          }
        });
      }
    } else {
      // Créer un nouvel abonnement
      await prisma.newsletterSubscriber.create({
        data: {
          email: validatedData.email,
          isActive: true,
          source: 'website_footer',
          ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        },
      });
    }

    // Envoyer l'email à l'administrateur
    try {
      await sendNewsletterEmail(validatedData);
      console.log('✅ Email newsletter envoyé à l\'administrateur');
    } catch (emailError) {
      console.error('❌ Erreur envoi email admin newsletter:', emailError);
      // On continue même si l'email admin échoue
    }

    // Envoyer l'email de confirmation au client
    try {
      await sendConfirmationEmail(validatedData.email, 'newsletter');
      console.log('✅ Email de confirmation newsletter envoyé au client');
    } catch (confirmError) {
      console.error('❌ Erreur envoi email confirmation newsletter:', confirmError);
      // On continue même si l'email de confirmation échoue
    }

    // Log de l'activité
    await prisma.activityLog.create({
      data: {
        action: 'newsletter_subscription',
        entity: 'newsletter_subscriber',
        entityId: validatedData.email,
        details: {
          email: validatedData.email,
          source: 'website_footer',
          action: existingSubscriber ? 'reactivated' : 'new_subscription'
        },
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Merci pour votre abonnement ! Vous recevrez bientôt nos meilleures offres.',
      data: {
        email: validatedData.email,
        status: 'subscribed'
      }
    });

  } catch (error) {
    console.error('❌ Erreur API newsletter:', error);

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
      message: 'Une erreur est survenue lors de l\'abonnement. Veuillez réessayer.'
    }, { status: 500 });
  }
}

// GET - Récupérer les abonnés (pour l'admin)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;
    const active = searchParams.get('active');

    const where = active !== null ? { isActive: active === 'true' } : {};

    const [subscribers, total, activeCount] = await Promise.all([
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { subscribedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.newsletterSubscriber.count({ where }),
      prisma.newsletterSubscriber.count({ where: { isActive: true } }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        subscribers,
        stats: {
          total,
          active: activeCount,
          inactive: total - activeCount,
        },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('❌ Erreur GET newsletter:', error);
    return NextResponse.json({
      success: false,
      message: 'Erreur lors de la récupération des abonnés'
    }, { status: 500 });
  }
}

// DELETE - Désabonnement
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({
        success: false,
        message: 'Email requis'
      }, { status: 400 });
    }

    await prisma.newsletterSubscriber.update({
      where: { email },
      data: {
        isActive: false,
        unsubscribedAt: new Date(),
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Désabonnement effectué avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur désabonnement:', error);
    return NextResponse.json({
      success: false,
      message: 'Erreur lors du désabonnement'
    }, { status: 500 });
  }
}