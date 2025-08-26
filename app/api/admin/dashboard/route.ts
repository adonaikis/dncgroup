import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: Request) {
  try {
    await requirePermission(request, 'analytics.read');

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '7d'; // 7d, 30d, 90d

    let dateFilter: Date;
    switch (period) {
      case '30d':
        dateFilter = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        dateFilter = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }

    // Statistiques générales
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

    // Top destinations (groupBy sur la FK, puis jointure)
    const topByDest = await prisma.booking.groupBy({
      by: ['destinationId'],
      _count: { destinationId: true },
      _sum: { montantTotal: true },
      orderBy: { _count: { destinationId: 'desc' } },
      take: 5
    });

    const destIds = topByDest.map(d => d.destinationId);
    const dests = await prisma.destination.findMany({
      where: { id: { in: destIds } },
      select: { id: true, name: true }
    });
    const destMap = new Map(dests.map(d => [d.id, d.name]));

    const topDestinations = topByDest.map(d => ({
      destinationId: d.destinationId,
      destination: destMap.get(d.destinationId) ?? 'Inconnue',
      bookings: d._count?.destinationId ?? 0,
      revenue: d._sum.montantTotal ?? 0
    }));

    // Évolution des réservations par jour (reduce côté JS)
    const bookingsSince = await prisma.booking.findMany({
      where: { createdAt: { gte: dateFilter } },
      select: { createdAt: true, montantTotal: true }
    });

    const trendMap = new Map<string, { count: number; revenue: number }>();
    for (const b of bookingsSince) {
      const key = b.createdAt.toISOString().slice(0, 10); // YYYY-MM-DD
      const prev = trendMap.get(key) ?? { count: 0, revenue: 0 };
      trendMap.set(key, {
        count: prev.count + 1,
        revenue: prev.revenue + (b.montantTotal ?? 0)
      });
    }
    const bookingTrends = Array.from(trendMap.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, v]) => ({ date, count: v.count, revenue: v.revenue }));

    // Statistiques par type de voyage
    const travelTypesAgg = await prisma.booking.groupBy({
      by: ['typeVoyage'],
      _count: { _all: true },
      _sum: { montantTotal: true }
    });
    const travelTypes = travelTypesAgg.map(t => ({
      type: t.typeVoyage,
      count: t._count._all,
      revenue: t._sum.montantTotal ?? 0
    }));

    // Clients récents
    const recentClients = await prisma.client.findMany({
      where: { createdAt: { gte: dateFilter } },
      include: {
        creator: { select: { nom: true } },
        _count: { select: { bookings: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    // Réservations récentes (avec la destination liée)
    const recentBookings = await prisma.booking.findMany({
      include: {
        client: { select: { nom: true, prenom: true, email: true } },
        destination: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    // Taux de conversion (simple métrique)
    const conversionRate =
      totalClients > 0 ? Number(((confirmedBookings / totalClients) * 100).toFixed(2)) : 0;

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          newUsers,
          totalClients,
          newClients,
          totalBookings,
          confirmedBookings,
          pendingBookings,
          revenue,
          conversionRate
        },
        topDestinations,
        charts: {
          bookingTrends,
          travelTypes
        },
        recent: {
          clients: recentClients,
          bookings: recentBookings
        }
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    );
  }
}
