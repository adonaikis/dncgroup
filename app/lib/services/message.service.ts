import { prisma } from '@/src/lib/prisma';
import { CreateMessageDto, MessageSearchDto } from '@/app/lib/dto/message.dto';
import { sendEmailNotification, sendSmsNotification } from '@/src/lib/mail';

// ✅ Créer un message
export async function createMessage(data: CreateMessageDto, createdBy: string) {
  const { recipients, customRecipients, scheduledAt, ...messageData } = data;

  const message = await prisma.message.create({
    data: {
      ...messageData,
      createdBy,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      status: scheduledAt ? 'scheduled' : 'draft',
    },
  });

  // Ajout des destinataires
  if (data.recipientType === 'custom' && customRecipients) {
    await prisma.messageRecipient.createMany({
      data: customRecipients.map((email) => ({
        messageId: message.id,
        recipientEmail: email,
        recipientType: 'custom',
      })),
    });
  } else {
    await prisma.messageRecipient.createMany({
      data: recipients.map((id) => ({
        messageId: message.id,
        recipientId: id,
        recipientType: data.recipientType,
      })),
    });
  }

  // Log activité
  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'message_created',
      entity: 'message',
      entityId: message.id,
      details: {
        subject: message.subject,
        type: message.type,
        recipientCount: recipients.length + (customRecipients?.length || 0),
      },
    },
  });

  return message;
}

// ✅ Envoyer un message
export async function sendMessage(messageId: string, sentBy: string) {
  const message = await prisma.message.findUnique({
    where: { id: messageId },
    include: {
      recipients: {
        include: {
          user: true,
          client: true,
        },
      },
    },
  });

  if (!message) {
    throw new Error('Message non trouvé');
  }

  const results: Array<{ recipientId: string; success: boolean; error?: string }> = [];

  for (const recipient of message.recipients) {
    try {
      let recipientEmail = '';
      let recipientName = '';

      if (recipient.recipientType === 'users' && recipient.user) {
        recipientEmail = recipient.user.email;
        recipientName = recipient.user.nom;
      } else if (recipient.recipientType === 'clients' && recipient.client) {
        recipientEmail = recipient.client.email;
        recipientName = `${recipient.client.prenom} ${recipient.client.nom}`;
      } else if (recipient.recipientType === 'custom') {
        recipientEmail = recipient.recipientEmail!;
        recipientName = 'Client';
      }

      if (message.type === 'email') {
        await sendEmailNotification({
          to: recipientEmail,
          subject: message.subject,
          body: message.content.replace('{{name}}', recipientName),
          type: 'group_message',
          userId: recipient.recipientId ?? undefined,
        });
      } else if (message.type === 'sms') {
        await sendSmsNotification({
          to: recipient.client?.phone || '',
          message: message.content.replace('{{name}}', recipientName),
          type: 'group_message',
          clientId: recipient.recipientId ?? undefined,
        });
      }

      results.push({ recipientId: recipient.id, success: true });
    } catch (error: any) {
      results.push({ recipientId: recipient.id, success: false, error: error.message });
    }
  }

  // Mettre à jour le statut
  await prisma.message.update({
    where: { id: messageId },
    data: {
      status: 'sent',
      sentAt: new Date(),
      sentBy,
    },
  });

  return results;
}

// ✅ Récupérer les messages
export async function getMessages(params: MessageSearchDto) {
  const { search, page, limit, type, status, dateFrom, dateTo } = params;

  const where: any = {};

  if (search) {
    where.OR = [
      { subject: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (type) where.type = type;
  if (status) where.status = status;
  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where,
      include: {
        creator: { select: { nom: true, email: true } },
        _count: { select: { recipients: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.message.count({ where }),
  ]);

  return {
    messages,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
