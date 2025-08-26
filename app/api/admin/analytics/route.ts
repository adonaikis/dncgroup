import { NextRequest, NextResponse } from 'next/server';
import { getBookingTrends, getDashboardAnalytics, getRevenueByDestination, getTopDestinations, getUserGrowth, Period } from '@/app/lib/services/analytics.service';
import { requirePermission } from '@/src/lib/auth';

export async function GET(request: NextRequest) {
  try {
    await requirePermission(request, 'analytics.read');

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'overview';
    const periodParam = searchParams.get('period');
    const period: Period = periodParam === '7d' || periodParam === '30d' || periodParam === '90d'
    ? periodParam
    : '30d';


    let data;

    switch (type) {
      case 'overview':
        data = await getDashboardAnalytics(period);
        break;
      case 'booking-trends':
        const months = Number(searchParams.get('months')) || 6;
        data = await getBookingTrends(months);
        break;
      case 'top-destinations':
        const limit = Number(searchParams.get('limit')) || 10;
        data = await getTopDestinations(limit);
        break;
      case 'revenue-by-destination':
        data = await getRevenueByDestination();
        break;
      case 'user-growth':
        const userMonths = Number(searchParams.get('months')) || 12;
        data = await getUserGrowth(userMonths);
        break;
      default:
        data = await getDashboardAnalytics(period);
    }

    return NextResponse.json({
      success: true,
      data
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    const err = error as Error;
    return NextResponse.json({
      success: false,
      message: error instanceof Error ? error.message : "Erreur interne du serveur"
    }, { status: err.message?.includes('Permission') ? 403 : 500 });
  }
}