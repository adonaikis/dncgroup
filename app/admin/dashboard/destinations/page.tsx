'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  MapPin, 
  Plus, 
  Star,
  Globe,
  Mountain,
  Waves,
  Building,
  TreePine,
  Camera,
  Plane,
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import Link from 'next/link';

interface Destination {
  id: string;
  name: string;
  country: string;
  continent: string;
  description?: string;
  image?: string;
  price: number;
  currency: string;
  duration?: string;
  category: string;
  featured: boolean;
  isActive: boolean;
  createdAt: string;
  creator: {
    nom: string;
    email: string;
  };
  _count: {
    bookings: number;
  };
}

export default function DestinationsPage() {
  const { hasPermission } = useAuth();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    featured: 0,
    totalBookings: 0
  });

  useEffect(() => {
    fetchDestinations();
    fetchStats();
  }, []);

  const fetchDestinations = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/destinations', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setDestinations(data.data.destinations);
      }
    } catch (error) {
      console.error('Error fetching destinations:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les destinations',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/destinations/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'beach': return <Waves className="w-4 h-4" />;
      case 'mountain': return <Mountain className="w-4 h-4" />;
      case 'city': return <Building className="w-4 h-4" />;
      case 'adventure': return <TreePine className="w-4 h-4" />;
      case 'cultural': return <Camera className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  const destinationColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Destination',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg overflow-hidden">
            {row.image ? (
              <img src={row.image} alt={value} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white">
                <MapPin className="w-6 h-6" />
              </div>
            )}
          </div>
          <div>
            <div className="font-medium text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{row.country}, {row.continent}</div>
          </div>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Catégorie',
      render: (value) => (
        <div className="flex items-center gap-2">
          {getCategoryIcon(value)}
          <span className="capitalize">{value}</span>
        </div>
      )
    },
    {
      key: 'price',
      label: 'Prix',
      sortable: true,
      render: (value, row) => (
        <div className="text-right">
          <div className="font-semibold text-gray-900">{value} {row.currency}</div>
          <div className="text-sm text-gray-500">{row.duration}</div>
        </div>
      )
    },
    {
      key: 'featured',
      label: 'Statut',
      render: (value, row) => (
        <div className="flex flex-col gap-1">
          <Badge variant={row.isActive ? 'default' : 'destructive'}>
            {row.isActive ? 'Active' : 'Inactive'}
          </Badge>
          {value && (
            <Badge className="bg-yellow-100 text-yellow-800">
              <Star className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          )}
        </div>
      )
    },
    {
      key: '_count',
      label: 'Réservations',
      render: (value) => (
        <div className="text-center">
          <span className="text-lg font-semibold text-blue-600">{value.bookings}</span>
          <div className="text-xs text-gray-500">voyages</div>
        </div>
      )
    },
    {
      key: 'createdAt',
      label: 'Créé le',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des destinations</h1>
          <p className="text-gray-600 mt-1">Gérez votre catalogue de destinations de voyage</p>
        </div>
        {hasPermission('destinations.create') && (
          <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
            <Link href='/admin/dashboard/destinations/create'>
              <Plus className="w-4 h-4 mr-2" />
                Nouvelle destination
            </Link>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total destinations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <MapPin className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Destinations actives</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <Globe className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Destinations vedettes</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.featured}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total réservations</p>
                <p className="text-2xl font-bold text-purple-600">{stats.totalBookings}</p>
              </div>
              <Plane className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des destinations</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={destinations}
            columns={destinationColumns}
            loading={loading}
            searchPlaceholder="Rechercher par nom, pays ou continent..."
            onEdit={hasPermission('destinations.update') ? (destination) => console.log('Edit destination:', destination) : undefined}
            onDelete={hasPermission('destinations.delete') ? (destination) => console.log('Delete destination:', destination) : undefined}
            onView={(destination) => console.log('View destination:', destination)}
            emptyMessage="Aucune destination trouvée"
          />
        </CardContent>
      </Card>
    </div>
  );
}