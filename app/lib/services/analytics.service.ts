import { prisma } from '@/src/lib/prisma';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';

export type Period = '7d' | '30d' | '90d';

export async function getDashboardAnalytics(period: Period = '30d') {
  let dateFilter: Date;
  switch (period) {
    case '7d':
      dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      dateFilter = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
      break;
    default:
      dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  }

  const [
    totalUsers,
    newUsers,
    totalClients,
    newClients,
    totalBookings,
    confirmedBookings,
    revenueAgg,
    pendingBookings
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: dateFilter } } }),
    prisma.client.count(),
    prisma.client.count({ where: { createdAt: { gte: dateFilter } } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'confirmed' } }),
    prisma.booking.aggregate({
      where: { status: { in: ['confirmed', 'completed'] } },
      _sum: { montantPaye: true }
    }),
    prisma.booking.count({ where: { status: 'pending' } })
  ]);

  const revenue = revenueAgg._sum.montantPaye ?? 0;

  return {
    overview: {
      totalUsers,
      newUsers,
      totalClients,
      newClients,
      totalBookings,
      confirmedBookings,
      pendingBookings,
      revenue,
      conversionRate: totalClients > 0 ? (confirmedBookings / totalClients) * 100 : 0
    }
  };
}

export async function getBookingTrends(months: number = 6) {
  const trends: Array<{ month: string; bookings: number; revenue: number }> = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const startDate = startOfMonth(date);
    const endDate = endOfMonth(date);

    const [bookings, revenueAgg] = await Promise.all([
      prisma.booking.count({
        where: { createdAt: { gte: startDate, lte: endDate } }
      }),
      prisma.booking.aggregate({
        where: {
          createdAt: { gte: startDate, lte: endDate },
          status: { in: ['confirmed', 'completed'] }
        },
        _sum: { montantPaye: true }
      })
    ]);

    trends.push({
      month: format(date, 'MMM yyyy'),
      bookings,
      revenue: revenueAgg._sum.montantPaye ?? 0
    });
  }

  return trends;
}

export async function getTopDestinations(limit: number = 10) {
  const grouped = await prisma.booking.groupBy({
    by: ['destinationId'],
    _count: { _all: true },
    orderBy: { _count: { destinationId: 'desc' } },
    take: limit
  });

  const ids = grouped.map(g => g.destinationId);
  const destinations = await prisma.destination.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, country: true, continent: true, price: true, currency: true }
  });
  const dict = new Map(destinations.map(d => [d.id, d]));

  return grouped.map(g => ({
    destinationId: g.destinationId,
    destination: dict.get(g.destinationId)?.name ?? '(inconnue)',
    country: dict.get(g.destinationId)?.country,
    continent: dict.get(g.destinationId)?.continent,
    price: dict.get(g.destinationId)?.price,
    currency: dict.get(g.destinationId)?.currency,
    _count: {
      bookings: g._count._all
    }
  }));
}

export async function getRevenueByDestination() {
  const rows = await prisma.booking.groupBy({
    by: ['destinationId'],
    where: { status: { in: ['confirmed', 'completed'] } },
    _sum: { montantPaye: true },
    _count: { _all: true },
    orderBy: { _sum: { montantPaye: 'desc' } },
    take: 10
  });

  const ids = rows.map(r => r.destinationId);
  const destinations = await prisma.destination.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, country: true }
  });
  const dict = new Map(destinations.map(d => [d.id, d]));

  return rows.map(r => ({
    destinationId: r.destinationId,
    destination: dict.get(r.destinationId)?.name ?? '(inconnue)',
    country: dict.get(r.destinationId)?.country,
    revenue: r._sum.montantPaye ?? 0,
    bookings: r._count._all
  }));
}

export async function getUserGrowth(months: number = 12) {
  const growth: Array<{ month: string; users: number }> = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const startDate = startOfMonth(date);
    const endDate = endOfMonth(date);

    const users = await prisma.user.count({
      where: { createdAt: { gte: startDate, lte: endDate } }
    });

    growth.push({ month: format(date, 'MMM yyyy'), users });
  }

  return growth;
}
