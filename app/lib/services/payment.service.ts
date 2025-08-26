import { prisma } from '@/src/lib/prisma';
import { CreatePaymentDto, UpdatePaymentDto, PaymentSearchDto } from '@/app/lib/dto/payment.dto';
import { sendEmailNotification, sendSmsNotification } from '@/src/lib/mail';

// --- CREATE PAYMENT ---
export async function createPayment(data: CreatePaymentDto, createdBy: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: data.bookingId },
    include: { client: true, destination: true }
  });

  if (!booking) {
    throw new Error('Réservation non trouvée');
  }

  const reference = `PAY-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const payment = await prisma.payment.create({
    data: {
      ...data,
      reference
    },
    include: {
      booking: {
        include: { client: true, destination: true }
      }
    }
  });

  await prisma.booking.update({
    where: { id: data.bookingId },
    data: {
      montantPaye: {
        increment: data.amount
      }
    }
  });

  const invoice = await generateInvoice(payment.id, createdBy);

  await sendPaymentNotification(payment, 'payment_received');

  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'payment_created',
      entity: 'payment',
      entityId: payment.id,
      details: {
        bookingId: data.bookingId,
        amount: data.amount,
        type: data.type,
        clientId: booking.clientId
      }
    }
  });

  return { payment, invoice };
}

// --- GENERATE INVOICE ---
export async function generateInvoice(paymentId: string, createdBy: string) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      booking: {
        include: { client: true, destination: true }
      }
    }
  });

  if (!payment) {
    throw new Error('Paiement non trouvé');
  }

  const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

  const taxRate = 0.10;
  const taxAmount = payment.amount * taxRate;
  const totalAmount = payment.amount + taxAmount;

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);

  const invoice = await prisma.invoice.create({
    data: {
      bookingId: payment.bookingId,
      paymentId: payment.id,
      invoiceNumber,
      amount: payment.amount,
      currency: payment.currency,
      taxAmount,
      totalAmount,
      dueDate,
      status: 'sent',
      sentAt: new Date(),
      description: `Paiement ${payment.type} pour ${payment.booking.destination.name}`,
      items: [
        {
          description: `${payment.type === 'advance' ? 'Avance' : payment.type === 'partial' ? 'Paiement partiel' : 'Solde final'} - ${payment.booking.destination.name}`,
          quantity: 1,
          unitPrice: payment.amount,
          total: payment.amount
        }
      ]
    }
  });

  await sendInvoiceByEmail(invoice.id);

  return invoice;
}

// --- SEND INVOICE ---
export async function sendInvoiceByEmail(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      booking: {
        include: { client: true, destination: true }
      },
      payment: true
    }
  });

  if (!invoice) return;

  const client = invoice.booking.client;
  const emailBody = `
Bonjour ${client.prenom} ${client.nom},

Veuillez trouver ci-joint votre facture pour votre réservation.

Détails de la facture:
- Numéro: ${invoice.invoiceNumber}
- Montant: ${invoice.amount} ${invoice.currency}
- Taxes: ${invoice.taxAmount} ${invoice.currency}
- Total: ${invoice.totalAmount} ${invoice.currency}
- Date d'échéance: ${invoice.dueDate.toLocaleDateString('fr-FR')}

Voyage: ${invoice.booking.destination.name}
Date de départ: ${invoice.booking.dateDepart.toLocaleDateString('fr-FR')}

Merci de votre confiance.

Cordialement,
L'équipe DNC Group
  `;

  await sendEmailNotification({
    to: client.email,
    subject: `Facture ${invoice.invoiceNumber} - DNC Group`,
    body: emailBody,
    type: 'invoice',
    clientId: client.id
  });
}

// --- SEND PAYMENT NOTIFICATION ---
export async function sendPaymentNotification(payment: any, type: string) {
  const client = payment.booking.client;
  const remainingAmount = payment.booking.montantTotal - payment.booking.montantPaye - payment.amount;

  let emailSubject = '';
  let emailBody = '';
  let smsMessage = '';

  switch (type) {
    case 'payment_received':
      emailSubject = 'Paiement reçu - DNC Group';
      emailBody = `
Bonjour ${client.prenom} ${client.nom},

Nous avons bien reçu votre paiement de ${payment.amount} ${payment.currency} pour votre réservation.

Détails:
- Destination: ${payment.booking.destination.name}
- Montant payé: ${payment.amount} ${payment.currency}
- Montant restant: ${remainingAmount} ${payment.currency}
- Référence: ${payment.reference}

${remainingAmount > 0 ? 
  `Il vous reste ${remainingAmount} ${payment.currency} à régler avant votre départ.` : 
  'Votre réservation est entièrement payée. Bon voyage !'
}

Cordialement,
L'équipe DNC Group
      `;
      smsMessage = `DNC Group: Paiement de ${payment.amount} ${payment.currency} reçu pour ${payment.booking.destination.name}. ${remainingAmount > 0 ? `Reste: ${remainingAmount} ${payment.currency}` : 'Entièrement payé!'}`;
      break;

    case 'payment_reminder':
      emailSubject = 'Rappel de paiement - DNC Group';
      emailBody = `
Bonjour ${client.prenom} ${client.nom},

Nous vous rappelons qu'il reste ${remainingAmount} ${payment.currency} à régler pour votre réservation.

Détails:
- Destination: ${payment.booking.destination.name}
- Date de départ: ${payment.booking.dateDepart.toLocaleDateString('fr-FR')}
- Montant restant: ${remainingAmount} ${payment.currency}

Merci de procéder au paiement avant votre départ.

Cordialement,
L'équipe DNC Group
      `;
      smsMessage = `DNC Group: Rappel - Il reste ${remainingAmount} ${payment.currency} à régler pour ${payment.booking.destination.name}. Départ: ${payment.booking.dateDepart.toLocaleDateString('fr-FR')}`;
      break;
  }

  await sendEmailNotification({
    to: client.email,
    subject: emailSubject,
    body: emailBody,
    type,
    clientId: client.id
  });

  if (client.phone) {
    await sendSmsNotification({
      to: client.phone,
      message: smsMessage,
      type,
      clientId: client.id
    });
  }
}

// --- GET PAYMENTS ---
export async function getPayments(params: PaymentSearchDto) {
  const { search, page, limit, status, type, method, dateFrom, dateTo, bookingId } = params;
  
  const where: any = {};

  if (search) {
    where.OR = [
      { reference: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { booking: { destination: { name: { contains: search, mode: 'insensitive' } } } },
      { booking: { client: { nom: { contains: search, mode: 'insensitive' } } } }
    ];
  }

  if (status) where.status = status;
  if (type) where.type = type;
  if (method) where.method = method;
  if (bookingId) where.bookingId = bookingId;
  
  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      include: {
        booking: {
          include: {
            client: { select: { nom: true, prenom: true, email: true } },
            destination: true
          }
        },
        invoice: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.payment.count({ where })
  ]);

  return {
    payments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

// --- UPDATE PAYMENT ---
export async function updatePayment(id: string, data: UpdatePaymentDto, updatedBy?: string) {
  const payment = await prisma.payment.update({
    where: { id },
    data: {
      ...data,
      ...(data.paidAt && { paidAt: new Date(data.paidAt) })
    },
    include: {
      booking: {
        include: { client: true, destination: true }
      }
    }
  });

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'payment_updated',
      entity: 'payment',
      entityId: payment.id,
      details: { changes: data }
    }
  });

  return payment;
}

// --- GET PAYMENT BY ID ---
export async function getPaymentById(id: string) {
  return prisma.payment.findUnique({
    where: { id },
    include: {
      booking: {
        include: { client: true, destination: true }
      },
      invoice: true
    }
  });
}

// --- SEND PAYMENT REMINDERS ---
export async function sendPaymentReminders() {
  const unpaidBookings = await prisma.booking.findMany({
    where: {
      montantPaye: { lt: prisma.booking.fields.montantTotal },
      status: { in: ['pending', 'confirmed'] },
      dateDepart: {
        gte: new Date(),
        lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    },
    include: {
      client: true,
      destination: true,
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    }
  });

  for (const booking of unpaidBookings) {
    if (booking.payments.length > 0) {
      await sendPaymentNotification(booking.payments[0], 'payment_reminder');
    }
  }
}
