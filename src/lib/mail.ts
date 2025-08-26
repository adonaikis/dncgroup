import { prisma } from '@/src/lib/prisma';

interface EmailNotificationData {
  to: string;
  subject: string;
  body: string;
  type: string;
  userId?: string;
  clientId?: string;
}

interface SmsNotificationData {
  to: string;
  message: string;
  type: string;
  userId?: string;
  clientId?: string;
}

export async function sendEmailNotification(data: EmailNotificationData) {
  try {
    // Créer la notification en base
    const notification = await prisma.emailNotification.create({
      data: {
        to: data.to,
        subject: data.subject,
        body: data.body,
        type: data.type,
        userId: data.userId,
        clientId: data.clientId,
        status: 'pending'
      }
    });

    // TODO: Intégrer avec un service d'email (SendGrid, Mailgun, etc.)
    // Pour l'instant, on simule l'envoi
    console.log('📧 Email à envoyer:', {
      to: data.to,
      subject: data.subject,
      type: data.type
    });

    // Marquer comme envoyé (simulation)
    await prisma.emailNotification.update({
      where: { id: notification.id },
      data: {
        status: 'sent',
        sentAt: new Date()
      }
    });

    return { success: true, notificationId: notification.id };
  } catch (error) {
    console.error('Erreur envoi email:', error);
    return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
    };
  }
}

export async function sendSmsNotification(data: SmsNotificationData) {
  try {
    // Créer la notification en base
    const notification = await prisma.smsNotification.create({
      data: {
        to: data.to,
        message: data.message,
        type: data.type,
        userId: data.userId,
        clientId: data.clientId,
        status: 'pending'
      }
    });

    // TODO: Intégrer avec un service SMS (Twilio, etc.)
    // Pour l'instant, on simule l'envoi
    console.log('📱 SMS à envoyer:', {
      to: data.to,
      message: data.message,
      type: data.type
    });

    // Marquer comme envoyé (simulation)
    await prisma.smsNotification.update({
      where: { id: notification.id },
      data: {
        status: 'sent',
        sentAt: new Date()
      }
    });

    return { success: true, notificationId: notification.id };
  } catch (error) {
    console.error('Erreur envoi SMS:', error);
    return {
        success: false,
        error: error instanceof Error ? error.message : String(error)
    };
  }
}