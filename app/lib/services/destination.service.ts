import { prisma } from '@/src/lib/prisma';
import { CreateDestinationDto, UpdateDestinationDto, DestinationSearchDto } from '@/app/lib/dto/destination.dto';

// ✅ Créer une destination
export async function createDestination(data: CreateDestinationDto, createdBy: string) {
  const destination = await prisma.destination.create({
    data: {
      ...data,
      createdBy,
    },
  });

  // Log activité
  await prisma.activityLog.create({
    data: {
      userId: createdBy,
      action: 'destination_created',
      entity: 'destination',
      entityId: destination.id,
      details: {
        destinationName: destination.name,
        country: destination.country,
        price: destination.price,
      },
    },
  });

  return destination;
}

// ✅ Mettre à jour une destination
export async function updateDestination(id: string, data: UpdateDestinationDto, updatedBy?: string) {
  const destination = await prisma.destination.update({
    where: { id },
    data,
  });

  await prisma.activityLog.create({
    data: {
      userId: updatedBy,
      action: 'destination_updated',
      entity: 'destination',
      entityId: destination.id,
      details: { changes: data },
    },
  });

  return destination;
}

// ✅ Supprimer (soft delete) une destination
export async function deleteDestination(id: string, deletedBy?: string) {
  const destination = await prisma.destination.update({
    where: { id },
    data: { isActive: false },
  });

  await prisma.activityLog.create({
    data: {
      userId: deletedBy,
      action: 'destination_deleted',
      entity: 'destination',
      entityId: destination.id,
      details: {
        destinationName: destination.name,
      },
    },
  });

  return destination;
}

// ✅ Récupérer une destination par ID
export async function getDestinationById(id: string) {
  return prisma.destination.findUnique({
    where: { id },
    include: {
      creator: { select: { nom: true, email: true } },
      _count: { select: { bookings: true } },
    },
  });
}

// ✅ Rechercher / lister des destinations
export async function getDestinations(params: DestinationSearchDto) {
  const { search, page, limit, category, continent, featured, isActive, sortBy, sortOrder } = params;

  const where: any = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { country: { contains: search, mode: 'insensitive' } },
      { continent: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (category) where.category = category;
  if (continent) where.continent = continent;
  if (typeof featured === 'boolean') where.featured = featured;
  if (typeof isActive === 'boolean') where.isActive = isActive;

  const orderBy: any = {};
  if (sortBy) {
    orderBy[sortBy] = sortOrder;
  } else {
    orderBy.createdAt = 'desc';
  }

  const [destinations, total] = await Promise.all([
    prisma.destination.findMany({
      where,
      include: {
        creator: { select: { nom: true, email: true } },
        _count: { select: { bookings: true } },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.destination.count({ where }),
  ]);

  return {
    destinations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// ✅ Destinations populaires
export async function getPopularDestinations(limit = 10) {
  return prisma.destination.findMany({
    where: { isActive: true },
    include: {
      _count: { select: { bookings: true } },
    },
    orderBy: {
      bookings: { _count: 'desc' },
    },
    take: limit,
  });
}
