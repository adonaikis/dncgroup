'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Badge } from '@/src/components/ui/badge';
import {
  Users,
  Plane,
  DollarSign,
  Calendar,
  MapPin,
  BarChart3,
  PieChart,
  Download,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import ResponsiveTable, { TableColumn } from '../components/TableResponsive';

interface DashboardStats {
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
  topDestinations: Array<{
    destination: string;
    bookings: number;
    revenue: number;
  }>;
  charts: {
    bookingTrends: Array<{
      date: string;
      count: number;
      revenue: number;
    }>;
    travelTypes: Array<{
      type: string;
      count: number;
      revenue: number;
    }>;
  };
  recent: {
    clients: Array<{
      id: string;
      nom: string;
      prenom: string;
      email: string;
      createdAt: string;
      creator: { nom: string };
      _count: { bookings: number };
    }>;
    bookings: Array<{
      id: string;
      destination: string;
      status: string;
      montantTotal: number;
      devise: string;
      createdAt: string;
      client: {
        nom: string;
        prenom: string;
        email: string;
      };
    }>;
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [period, setPeriod] = useState('7d');
  const [isLoading, setIsLoading] = useState(true);

  console.log('userss', user)

  useEffect(() => {
    fetchDashboardStats();
  }, [period]);

  const fetchDashboardStats = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/admin/dashboard?period=${period}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    change, 
    trend,
    color = 'blue' 
  }: {
    title: string;
    value: string | number;
    icon: any;
    change?: string;
    trend?: 'up' | 'down';
    color?: string;
  }) => (
    <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300 group">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            {change && (
              <div className={`flex items-center gap-1 text-sm ${
                trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend === 'up' ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
                {change}
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl bg-${color}-100 group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`h-6 w-6 text-${color}-600`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const clientColumns: TableColumn[] = [
    {
      key: 'nom',
      label: 'Client',
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{row.prenom} {value}</div>
          <div className="text-sm text-gray-500">{row.email}</div>
        </div>
      )
    },
    {
      key: '_count',
      label: 'Réservations',
      render: (value) => (
        <Badge variant="outline">{value.bookings}</Badge>
      )
    },
    {
      key: 'createdAt',
      label: 'Inscription',
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  const bookingColumns: TableColumn[] = [
    {
      key: 'destination',
      label: 'Destination',
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.client.prenom} {row.client.nom}</div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value: 'pending' | 'confirmed' | 'cancelled' | 'completed') => {
        const colors: Record<'pending' | 'confirmed' | 'cancelled' | 'completed', string> =  {
          pending: 'bg-yellow-100 text-yellow-800',
          confirmed: 'bg-green-100 text-green-800',
          cancelled: 'bg-red-100 text-red-800',
          completed: 'bg-blue-100 text-blue-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value}
          </Badge>
        );
      }
    },
    {
      key: 'montantTotal',
      label: 'Montant',
      render: (value, row) => `${value} ${row.devise}`
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Erreur lors du chargement des données</p>
          <Button onClick={fetchDashboardStats} className="mt-4">
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour {user?.nom} 👋
          </h1>
          <p className="text-gray-600">Voici un aperçu de votre agence de voyage</p>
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
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Utilisateurs Total"
          value={stats.overview.totalUsers.toLocaleString()}
          icon={Users}
          change={`+${stats.overview.newUsers} nouveaux`}
          trend="up"
          color="blue"
        />
        <StatCard
          title="Clients"
          value={stats.overview.totalClients.toLocaleString()}
          icon={Users}
          change={`+${stats.overview.newClients} ce mois`}
          trend="up"
          color="green"
        />
        <StatCard
          title="Réservations"
          value={stats.overview.totalBookings.toLocaleString()}
          icon={Plane}
          change={`${stats.overview.confirmedBookings} confirmées`}
          trend="up"
          color="purple"
        />
        <StatCard
          title="Revenus"
          value={formatCurrency(stats.overview.revenue)}
          icon={DollarSign}
          change={`${stats.overview.conversionRate}% conversion`}
          trend="up"
          color="yellow"
        />
      </div>

      {/* Charts and Tables */}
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
              {stats.topDestinations.slice(0, 5).map((destination, index) => (
                <div key={destination.destination} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
                      <p className="font-medium text-gray-900">{destination.destination}</p>
                      <p className="text-sm text-gray-600">{destination.bookings} réservations</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(destination.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Types de voyage */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-purple-600" />
              Types de Voyage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.charts.travelTypes.map((type, index) => (
                <div key={type.type} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      index % 4 === 0 ? 'bg-blue-500' :
                      index % 4 === 1 ? 'bg-green-500' :
                      index % 4 === 2 ? 'bg-yellow-500' :
                      'bg-purple-500'
                    }`}></div>
                    <span className="capitalize text-gray-700">{type.type}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium text-gray-900">{type.count}</span>
                    <p className="text-xs text-gray-500">{formatCurrency(type.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Clients récents */}
        <Card>
          <CardHeader>
            <CardTitle>Clients Récents</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveTable
              data={stats.recent.clients}
              columns={clientColumns}
              rowsPerPage={5}
              showActions={false}
              searchPlaceholder="Rechercher un client..."
              emptyMessage="Aucun client récent"
            />
          </CardContent>
        </Card>

        {/* Réservations récentes */}
        <Card>
          <CardHeader>
            <CardTitle>Réservations Récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveTable
              data={stats.recent.bookings}
              columns={bookingColumns}
              rowsPerPage={5}
              showActions={false}
              searchPlaceholder="Rechercher une réservation..."
              emptyMessage="Aucune réservation récente"
            />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="justify-start h-auto p-4 bg-green-600 hover:bg-neutral-500">
              <div className="flex flex-col items-start gap-2">
                <Users className="h-5 w-5 text-white" />
                <span className="font-medium text-white">Nouveau Client</span>
                <span className="text-xs text-gray-200">Ajouter un voyageur</span>
              </div>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="flex flex-col items-start gap-2">
                <Plane className="h-5 w-5 text-green-600" />
                <span className="font-medium">Nouvelle Réservation</span>
                <span className="text-xs text-gray-500">Créer un voyage</span>
              </div>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-4 bg-blue-600 hover:bg-neutral-500">
              <div className="flex flex-col items-start gap-2">
                <BarChart3 className="h-5 w-5 text-white" />
                <span className="font-medium text-white">Rapports</span>
                <span className="text-xs text-gray-200">Voir les analytics</span>
              </div>
            </Button>
            <Button variant="outline" className="justify-start h-auto p-4">
              <div className="flex flex-col items-start gap-2">
                <Calendar className="h-5 w-5 text-orange-600" />
                <span className="font-medium">Planning</span>
                <span className="text-xs text-gray-500">Gérer le calendrier</span>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}