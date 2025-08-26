'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  Users, 
  Plus, 
  UserCheck,
  Star,
  MapPin,
  Calendar,
  Mail,
  MessageSquare,
  Phone
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Client {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  phone: string;
  whatsapp?: string;
  ville?: string;
  pays?: string;
  isActive: boolean;
  isVip: boolean;
  createdAt: string;
  creator: {
    nom: string;
    email: string;
  };
  _count: {
    bookings: number;
  };
}

export default function ClientsPage() {
  const { hasPermission } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    vip: 0,
    newThisMonth: 0
  });

  useEffect(() => {
    fetchClients();
    fetchStats();
  }, []);
  const router = useRouter();

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/clients', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setClients(data.data.clients);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les clients',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/clients/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDeleteClient = async (client: Client) => {
    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer le client ${client.prenom} ${client.nom} ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler'
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/admin/clients/delete/${client.id}`, {
          method: 'DELETE',
          credentials: 'include' 
        });

        const data = await response.json();

        if (data.success) {
          Swal.fire('Supprimé!', 'Le client a été supprimé.', 'success');
          fetchClients();
          fetchStats();
        } else {
          throw new Error(data.message);
        }
      } catch (error) {
        if (error instanceof Error) {
            Swal.fire('Erreur', error.message, 'error');
        } else {
            Swal.fire('Erreur', 'Erreur lors de la suppression', 'error');
        }
      }
    }
  };

  const clientColumns: TableColumn[] = [
    {
      key: 'nom',
      label: 'Client',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
            {row.prenom.charAt(0).toUpperCase()}{value.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.prenom} {value}</div>
            <div className="text-sm text-gray-500 flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {row.email}
            </div>
            {row.whatsapp && (
              <div className="text-xs text-gray-400 flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                {row.whatsapp}
              </div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'phone',
      label: 'Contact',
      render: (value, row) => (
        <div className="space-y-1">
          <div className="text-sm text-gray-900 flex items-center gap-1">
            <Phone className="w-3 h-3" />
            {value}
          </div>
          {row.ville && (
            <div className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {row.ville}, {row.pays}
            </div>
          )}
        </div>
      )
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (value, row) => (
        <div className="flex flex-col gap-1">
          <Badge variant={value ? 'default' : 'destructive'}>
            {value ? 'Actif' : 'Inactif'}
          </Badge>
          {row.isVip && (
            <Badge className="bg-yellow-100 text-yellow-800">
              <Star className="w-3 h-3 mr-1" />
              VIP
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
      label: 'Inscription',
      sortable: true,
      render: (value) => (
        <div className="text-sm text-gray-600 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(value).toLocaleDateString('fr-FR')}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des clients</h1>
          <p className="text-gray-600 mt-1">Gérez vos clients voyageurs et leurs informations</p>
        </div>
        {hasPermission('clients.create') && (
          <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
            <Link href='/admin/dashboard/clients/create'>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau client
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
                <p className="text-sm font-medium text-gray-600">Total clients</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Clients actifs</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Clients VIP</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.vip}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Nouveaux ce mois</p>
                <p className="text-2xl font-bold text-purple-600">{stats.newThisMonth}</p>
              </div>
              <Calendar className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des clients</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={clients}
            columns={clientColumns}
            loading={loading}
            searchPlaceholder="Rechercher par nom, email ou téléphone..."

            onEdit={
              hasPermission('clients.update') ? 
              (client) => router.push(`/admin/dashboard/clients/edit/${client}`) 
              : undefined
            }
            onDelete={hasPermission('clients.delete') ? handleDeleteClient : undefined}
            onView={(client) => router.push(`/admin/dashboard/clients/${client}`)}
            emptyMessage="Aucun client trouvé"
            customActions={[
              {
                label: "Voir réservations",
                icon: <Calendar className="w-4 h-4" />,
                onClick: (client) => console.log('View bookings:', client)
              },
              {
                label: "Envoyer message",
                icon: <Mail className="w-4 h-4" />,
                onClick: (client) => console.log('Send message:', client)
              }
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}