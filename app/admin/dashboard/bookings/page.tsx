'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  Plane, 
  Plus, 
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  MessageSquare,
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Booking {
  id: string;
  destination: {
    id: string;
    name: string;
  };
  dateDepart: string;
  dateRetour?: string;
  nombrePersonnes: number;
  typeVoyage: string;
  status: string;
  montantTotal: number;
  montantPaye: number;
  devise: string;
  description?: string;
  createdAt: string;
  client: {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    phone: string;
  };
  creator: {
    nom: string;
    email: string;
  };
}

export default function BookingsPage() {
  const { hasPermission } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    confirmed: 0,
    pending: 0,
    revenue: 0
  });
  const [isBooking, setIsBooking] = useState(false);
  
    
  const formatDate = (date: string) => format(new Date(date), 'dd/MM/yyyy', { locale: fr });
  const router = useRouter();

  useEffect(() => {
      setIsBooking(true)
  }, []);

  useEffect(() => {
    fetchBookings();
    fetchStats();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/bookings', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setBookings(data.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les réservations',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/bookings/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDeleteBooking = async (booking: Booking) => {
    const result = await Swal.fire({
      title: 'Confirmer l\'annulation',
      text: `Êtes-vous sûr de vouloir annuler la réservation pour ${booking?.destination?.name} ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Annuler la réservation',
      cancelButtonText: 'Retour'
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/admin/bookings/${booking.id}`, {
          method: 'DELETE',
          credentials: 'include'
        });

        const data = await response.json();

        if (data.success) {
          Swal.fire('Annulée!', 'La réservation a été annulée.', 'success');
          fetchBookings();
          fetchStats();
        } else {
          throw new Error(data.message);
        }
      } catch (error) {
        console.error('Error fetching clients:', error);
        Swal.fire({
            title: 'Erreur',
            text: 'Erreur lors de l\'annulation',
            icon: 'error'
        });
        
      }
    }
  };

  const bookingColumns: TableColumn[] = [
    {
      key: 'destination',
      label: 'Réservation',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center text-white">
            <Plane className="w-5 h-5" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{value?.name}</div>
            <div className="text-sm text-gray-500">{row.typeVoyage}</div>
          </div>
        </div>
      )
    },
    {
      key: 'client',
      label: 'Client',
      render: (value) => (
        <div>
          <div className="font-medium text-gray-900">{value.prenom} {value.nom}</div>
          <div className="text-sm text-gray-500">{value.email}</div>
        </div>
      )
    },
    {
      key: 'dateDepart',
      label: 'Dates',
      sortable: true,
      render: (value, row) => (
        <div className="text-sm">
          {isBooking && (
            <>
              <div className="text-gray-900">Départ: {formatDate(value)}</div>
              {row.dateRetour && (
                <div className="text-gray-500">Retour: {formatDate(row.dateRetour)}</div>
              )}
            </>
          )}
        </div>
      )
    },
    {
      key: 'nombrePersonnes',
      label: 'Voyageurs',
      render: (value) => (
        <div className="text-center">
          <span className="text-lg font-semibold text-blue-600">{value}</span>
          <div className="text-xs text-gray-500">personne{value > 1 ? 's' : ''}</div>
        </div>
      )
    },
    {
      key: 'montantTotal',
      label: 'Montant',
      render: (value, row) => (
        <div className="text-right">
          <div className="font-semibold text-gray-900">{value.toLocaleString()} {row.devise}</div>
          <div className="text-sm text-gray-500">Payé: {row.montantPaye.toLocaleString()}</div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value: 'pending' | 'confirmed' | 'cancelled' | 'completed') => {
        const colors: Record<'pending' | 'confirmed' | 'cancelled' | 'completed', string> = {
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
      key: 'createdAt',
      label: 'Créée le',
      sortable: true,
      render: (value) => isBooking ? formatDate(value) : ''
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des réservations</h1>
          <p className="text-gray-600 mt-1">Gérez toutes les réservations de voyage</p>
        </div>
        {hasPermission('bookings.create') && (
          <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
            <Link href='/admin/dashboard/bookings/create'>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle réservation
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
                <p className="text-sm font-medium text-gray-600">Total réservations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Plane className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Confirmées</p>
                <p className="text-2xl font-bold text-green-600">{stats.confirmed}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenus</p>
                <p className="text-2xl font-bold text-purple-600">${stats.revenue.toLocaleString()}</p>
              </div>
              <DollarSign className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des réservations</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={bookings}
            columns={bookingColumns}
            loading={loading}
            searchPlaceholder="Rechercher par destination, client..."
            onEdit={
              hasPermission('bookings.update') ? 
              (booking) => router.push(`/admin/dashboard/bookings/edit/${booking}`) 
              : undefined
            }
            onDelete={hasPermission('bookings.delete') ? handleDeleteBooking : undefined}
            onView={(booking) => router.push(`/admin/dashboard/bookings/${booking}`)}
            emptyMessage="Aucune réservation trouvée"
            customActions={[
              {
                label: "Voir client",
                icon: <Users className="w-4 h-4" />,
                onClick: (booking) => console.log('View client:', booking.client)
              },
              {
                label: "Envoyer message",
                icon: <MessageSquare className="w-4 h-4" />,
                onClick: (booking) => console.log('Send message:', booking)
              }
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}