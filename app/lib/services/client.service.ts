import { prisma } from '@/src/lib/prisma';
import { CreateClientDto, UpdateClientDto, ClientSearchDto } from '@/app/lib/dto/client.dto';
import { sendEmailNotification, sendSmsNotification } from '@/src/lib/mail';

// ========================
// Création d’un client
// ========================
export async function createClient(data: CreateClientDto, createdBy: string) {
  const { notificationMethod, dateNaissance, ...clientData } = data;

  const client = await prisma.client.create({
    data: {
      ...clientData,
      dateNaissance: dateNaissance ? new Date(dateNaissance) : null,
      createdBy,
    },
    include: {
      creator: { select: { nom: true, email: true } }
    }
  });

  // Notification bienvenue
  if (notificationMethod === 'email') {
    await sendEmailNotification({
      to: client.email,
      subject: 'Bienvenue chez DNC group',
      body: `Bonjour ${client.prenom} ${client.nom},\n\nVotre profil client a été créé avec succès chez DNC group.\n\nNous sommes ravis de vous accompagner dans vos projets de voyage.\n\nCordialement,\nL'équipe DNC group`,
      type: 'client_welcome',
      clientId: client.id
    });
  } else if (notificationMethod === 'sms' && client.phone) {
    await sendSmsNotification({
      to: client.phone,
      message: `Bienvenue chez DNC group ${client.prenom}! Votre profil client a été créé avec succès.`,
      type: 'client_welcome',
      clientId: client.id
    });
  }

  // Log activité
  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'client_created',
      entity: 'client',
      entityId: client.id,
      details: {
        clientEmail: client.email,
        clientName: `${client.prenom} ${client.nom}`,
        notificationMethod
      }
    }
  });

  return client;
}

// ========================
// Mise à jour client
// ========================
export async function updateClient(id: string, data: UpdateClientDto, updatedBy?: string) {
  const { dateNaissance, ...updateData } = data;

  const client = await prisma.client.update({
    where: { id },
    data: {
      ...updateData,
      ...(dateNaissance && { dateNaissance: new Date(dateNaissance) })
    },
    include: {
      creator: { select: { nom: true, email: true } }
    }
  });

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'client_updated',
      entity: 'client',
      entityId: client.id,
      details: { changes: data }
    }
  });

  return client;
}

// ========================
// Suppression (soft delete)
// ========================
export async function deleteClient(id: string, deletedBy?: string) {
  const client = await prisma.client.update({
    where: { id },
    data: { isActive: false }
  });

  await prisma.activityLog.create({
    data: {
      userId: deletedBy,
      action: 'client_deleted',
      entity: 'client',
      entityId: client.id,
      details: {
        clientEmail: client.email,
        clientName: `${client.prenom} ${client.nom}`
      }
    }
  });

  return client;
}

// ========================
// Récupération par ID
// ========================
export async function getClientById(id: string) {
  return prisma.client.findUnique({
    where: { id },
    include: {
      creator: { select: { nom: true, email: true } },
      bookings: {
        orderBy: { createdAt: 'desc' },
        take: 5
      },
      _count: {
        select: { bookings: true }
      }
    }
  });
}


// ========================
// Liste des clients
// ========================
export async function getClients(params: ClientSearchDto) {
  const { search, page, limit, sortBy, sortOrder, isActive, isVip } = params;
  
  const where: any = {};
  if (search) {
    where.OR = [
      { nom: { contains: search, mode: 'insensitive' } },
      { prenom: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } }
    ];
  }
  if (typeof isActive === 'boolean') where.isActive = isActive;
  if (typeof isVip === 'boolean') where.isVip = isVip;

  const orderBy: any = {};
  if (sortBy) orderBy[sortBy] = sortOrder;
  else orderBy.createdAt = 'desc';

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      include: {
        creator: { select: { nom: true, email: true } },
        _count: { select: { bookings: true } }
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.client.count({ where })
  ]);

  return {
    clients,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

// ========================
// Envoi de message groupé
// ========================
export async function sendGroupMessage(clientIds: string[], message: string, type: 'email' | 'sms', subject?: string) {
  const clients = await prisma.client.findMany({
    where: { id: { in: clientIds }, isActive: true }
  });

  const results = [];

  for (const client of clients) {
    try {
      if (type === 'email') {
        await sendEmailNotification({
          to: client.email,
          subject: subject || 'Message de DNC group',
          body: message,
          type: 'group_message',
          clientId: client.id
        });
      } else if (type === 'sms') {
        await sendSmsNotification({
          to: client.phone,
          message,
          type: 'group_message',
          clientId: client.id
        });
      }
      results.push({ clientId: client.id, success: true });
    } catch (error) {
      results.push({ clientId: client.id, success: false, error: error instanceof Error ? error.message : String(error) });
    }
  }

  return results;
}
