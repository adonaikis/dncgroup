'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Plane, 
  DollarSign,
  Calendar,
  MapPin,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { motion, AnimatePresence } from "framer-motion";

interface AnalyticsData {
  overview: {
    totalUsers: number;
    newUsers: number;
    totalClients: number;
    newClients: number;
    totalBookings: number;
    confirmedBookings: number;
    pendingBookings: number;
    revenue: number;
    conversionRate: number;
  };
  bookingTrends?: Array<{
    month: string;
    bookings: number;
    revenue: number;
  }>;
  topDestinations?: Array<{
    id: string;
    name: string;
    country: string;
    _count: {
        bookings: number;
    };
  }>;
  userGrowth?: Array<{
    month: string;
    users: number;
  }>;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export default function AnalyticsPage() {
  const { hasPermission } = useAuth(); 
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30d');
  const [activeChart, setActiveChart] = useState('bookings');

  

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      const [overview, bookingTrends, topDestinations, userGrowth] = await Promise.all([
        fetch(`/api/admin/analytics?type=overview&period=${period}`, { credentials: 'include' }).then(r => r.json()),
        fetch('/api/admin/analytics?type=booking-trends&months=6', { credentials: 'include' }).then(r => r.json()),
        fetch('/api/admin/analytics?type=top-destinations&limit=10', { credentials: 'include' }).then(r => r.json()),
        fetch('/api/admin/analytics?type=user-growth&months=12', { credentials: 'include' }).then(r => r.json())
      ]);

      setData({
        overview: overview.data.overview,
        bookingTrends: bookingTrends.data.bookingTrends,
        topDestinations: topDestinations.data.bookingTrends,
        userGrowth: userGrowth.data.bookingTrends
      });
      console.log("📊 overview bookingTrends:", bookingTrends.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };
 
  if (!hasPermission('analytics.read')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <BarChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour voir les analytics.</p>
        </div>
      </div>
    );
  }


  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Chargement des analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Rapports</h1>
          <p className="text-gray-600 mt-1">Analysez les performances de votre agence</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="90d">90 derniers jours</option>
          </select>
          <Button variant="outline" onClick={fetchAnalytics}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Utilisateurs Total</p>
                <p className="text-2xl font-bold text-gray-900">{data?.overview?.totalUsers ?? 0}</p>
                <p className="text-sm text-green-600">+{data.overview.newUsers ?? 0} nouveaux</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Clients</p>
                <p className="text-2xl font-bold text-gray-900">{data?.overview?.totalClients ?? 0}</p>
                <p className="text-sm text-green-600">+{data.overview.newClients} ce mois</p>
              </div>
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Réservations</p>
                <p className="text-2xl font-bold text-gray-900">{data.overview.totalBookings}</p>
                <p className="text-sm text-blue-600">{data.overview.confirmedBookings} confirmées</p>
              </div>
              <Plane className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenus</p>
                <p className="text-2xl font-bold text-gray-900">{ data.overview?.revenue?.toLocaleString() ?? 0} $</p>
                <p className="text-sm text-yellow-600">{data?.overview?.conversionRate?.toFixed(1) ?? 0}% conversion</p>
              </div>
              <DollarSign className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart Selection */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeChart === 'bookings' ? 'default' : 'outline'}
          onClick={() => setActiveChart('bookings')}
        >
          Réservations
        </Button>
        <Button
          variant={activeChart === 'revenue' ? 'default' : 'outline'}
          onClick={() => setActiveChart('revenue')}
        >
          Revenus
        </Button>
        <Button
          variant={activeChart === 'users' ? 'default' : 'outline'}
          onClick={() => setActiveChart('users')}
        >
          Utilisateurs
        </Button>
        <Button
          variant={activeChart === 'destinations' ? 'default' : 'outline'}
          onClick={() => setActiveChart('destinations')}
        >
          Destinations
        </Button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {activeChart === 'bookings' && 'Évolution des Réservations'}
              {activeChart === 'revenue' && 'Évolution des Revenus'}
              {activeChart === 'users' && 'Croissance des Utilisateurs'}
              {activeChart === 'destinations' && 'Top Destinations'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AnimatePresence mode="wait">
                  {activeChart === 'bookings' && data.bookingTrends && (
                      data.bookingTrends.every(d => d.bookings === 0) ? (
                        <div className="flex items-center justify-center h-full text-gray-500">
                          Aucune donnée disponible 
                        </div>
                      ) : (
                        <AreaChart data={data.bookingTrends}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis domain={[0, 'dataMax + 2']} allowDecimals={false} />
                          <Tooltip />
                          <Area type="monotone" dataKey="bookings" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
                        </AreaChart>
                      )
                    )}

                  {activeChart === 'revenue' && data.bookingTrends && (
                    <motion.div
                      key="revenue"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full"
                    >
                      <LineChart data={data.bookingTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value: number) => [`$${value}`, 'Revenus']} />
                        <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={3} />
                      </LineChart>
                    </motion.div>
                  )}

                  {activeChart === 'users' && data.userGrowth && (
                    <motion.div
                      key="users"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full"
                    >
                      <BarChart data={data.userGrowth}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="users" fill="#8B5CF6" />
                      </BarChart>
                    </motion.div>
                  )}

                  {activeChart === 'destinations' && data.topDestinations && (
                    <motion.div
                      key="destinations"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-full"
                    >
                      <BarChart
                        data={data.topDestinations.slice(0, 8).map(d => ({
                          ...d,
                          bookingsCount: d._count.bookings ?? 0
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="bookingsCount" fill="#F59E0B" />
                      </BarChart>
                    </motion.div>
                  )}
                </AnimatePresence>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Destinations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              Top Destinations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.topDestinations?.slice(0, 5).map((destination, index) => (
                <div key={destination.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                      index === 0 ? 'bg-yellow-500' :
                      index === 1 ? 'bg-gray-400' :
                      index === 2 ? 'bg-orange-500' :
                      'bg-blue-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{destination.name}</p>
                      <p className="text-sm text-gray-600">{destination.country}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{destination._count.bookings ?? 0} réservations</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Revenue Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              Répartition des Revenus
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.topDestinations?.slice(0, 6).map((dest, index) => ({
                      name: dest.country,
                      value: dest._count.bookings ?? 0,
                      fill: COLORS[index % COLORS.length]
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent ? (percent * 100).toFixed(0) : 0)}%`}
                  >
                    {data.topDestinations?.slice(0, 6).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `${value} Réservations`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}