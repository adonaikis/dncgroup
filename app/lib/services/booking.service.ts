import { prisma } from '@/src/lib/prisma'; 
import { CreateBookingDto, UpdateBookingDto } from '@/app/lib/dto/booking.dto';
import { sendEmailNotification } from '@/src/lib/mail';

// Créer une réservation
export const createBooking = async (data: CreateBookingDto, createdBy: string) => {
  const { dateDepart, dateRetour, clientId, destinationId, ...bookingData } = data;

  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) throw new Error('Client non trouvé');

  const booking = await prisma.booking.create({
    data: {
      ...bookingData,
      dateDepart: new Date(dateDepart),
      dateRetour: dateRetour ? new Date(dateRetour) : null,
      createdBy,            // user qui a créé
      clientId,             // 👈 directement
      destinationId         // 👈 directement
    },
    include: {
      client: true,
      destination: true,
      creator: { select: { nom: true, email: true } }
    }
  });

  await sendEmailNotification({
    to: client.email,
    subject: 'Nouvelle réservation - DNC Travel',
    body: `Bonjour ${client.prenom} ${client.nom},\n\nVotre réservation pour ${booking.destination.name} a été créée avec succès.\n\nDétails:\n- Destination: ${booking.destination.name}\n- Date de départ: ${booking.dateDepart.toLocaleDateString('fr-FR')}\n- Nombre de personnes: ${booking.nombrePersonnes}\n- Montant: ${booking.montantTotal} ${booking.devise}\n\nNous vous contacterons bientôt pour finaliser les détails.\n\nCordialement,\nL'équipe DNC Travel`,
    type: 'booking_confirmation',
    clientId: client.id
  });

  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'booking_created',
      entity: 'booking',
      entityId: booking.id,
      details: {
        clientId: client.id,
        destination: booking.destination.name,
        amount: booking.montantTotal
      }
    }
  });

  return booking;
};

// Mettre à jour une réservation
export const updateBooking = async (id: string, data: UpdateBookingDto, updatedBy?: string) => {
  const { dateDepart, dateRetour, clientId, destinationId, ...updateData } = data;

  const booking = await prisma.booking.update({
    where: { id },
    data: {
      ...updateData,
      ...(dateDepart && { dateDepart: new Date(dateDepart) }),
      ...(dateRetour && { dateRetour: new Date(dateRetour) }),
      ...(clientId && { client: { connect: { id: clientId } } }),              // ✅ relation
      ...(destinationId && { destination: { connect: { id: destinationId } } }) // ✅ relation
    },
    include: {
      client: true,
      destination: true,
      creator: { select: { nom: true, email: true } }
    }
  });

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'booking_updated',
      entity: 'booking',
      entityId: booking.id,
      details: { changes: data }
    }
  });

  return booking;
};

// Supprimer (annuler) une réservation
export const deleteBooking = async (id: string, deletedBy?: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { client: true, destination: true }
  });
  if (!booking) throw new Error('Réservation non trouvée');

  const deletedBooking = await prisma.booking.update({
    where: { id },
    data: { status: 'cancelled' }
  });

  await sendEmailNotification({
    to: booking.client.email,
    subject: 'Réservation annulée - DNC Travel',
    body: `Bonjour ${booking.client.prenom},\n\nVotre réservation pour ${booking.destination.name} a été annulée.\n\nSi vous avez des questions, n'hésitez pas à nous contacter.\n\nCordialement,\nL'équipe DNC Travel`,
    type: 'booking_cancellation',
    clientId: booking.client.id
  });

  await prisma.activityLog.create({
    data: {
      userId: deletedBy,
      action: 'booking_cancelled',
      entity: 'booking',
      entityId: booking.id,
      details: {
        clientId: booking.client.id,
        destination: booking.destination.name
      }
    }
  });

  return deletedBooking;
};

// Récupérer une réservation par ID
export const getBookingById = async (id: string) => {
  return prisma.booking.findUnique({
    where: { id },
    include: {
      client: true,
      destination: true,
      creator: { select: { nom: true, email: true } }
    }
  });
};

// Liste paginée de réservations
export const getBookings = async (page = 1, limit = 10, search?: string, status?: string) => {
  const where: any = {};

  if (search) {
    where.OR = [
      { destination: { name: { contains: search, mode: 'insensitive' } } }, // ✅ recherche corrigée
      { client: { nom: { contains: search, mode: 'insensitive' } } },
      { client: { prenom: { contains: search, mode: 'insensitive' } } },
      { client: { email: { contains: search, mode: 'insensitive' } } }
    ];
  }

  if (status) {
    where.status = status;
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        client: { select: { id: true, nom: true, prenom: true, email: true, phone: true } },
        destination: { select: { id: true, name: true, country: true } }, // ✅ corrigé
        creator: { select: { nom: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.booking.count({ where })
  ]);

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
