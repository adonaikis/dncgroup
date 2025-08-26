'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { 
  ArrowLeft, 
  Edit, 
  User, 
  Mail, 
  Phone, 
  Calendar,
  MapPin,
  Star,
  Plane,
  MessageSquare,
  Loader2,
  Plus
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import ResponsiveTable, { TableColumn } from '../../../components/TableResponsive';
import Swal from 'sweetalert2';
import { Skeleton } from '@/src/components/ui/skeleton';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ClientDetail {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  phone: string;
  whatsapp?: string;
  dateNaissance?: string;
  adresse?: string;
  ville?: string;
  pays?: string;
  codePostal?: string;
  preferences?: any;
  notes?: string;
  isActive: boolean;
  isVip: boolean;
  createdAt: string;
  updatedAt: string;
  creator: {
    nom: string;
    email: string;
  };
  bookings: Array<{
    id: string;
    destination: string;
    dateDepart: string;
    dateRetour?: string;
    status: string;
    montantTotal: number;
    devise: string;
  }>;
  _count: {
    bookings: number;
  };
}

export default function ClientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  const formatDate = (date: string) => format(new Date(date), 'dd/MM/yyyy', { locale: fr });

    useEffect(() => {
      setIsClient(true)
      if (client?.createdAt) {
        formatDate(client.createdAt)
      }
      else if (client?.dateNaissance){
        formatDate(client.dateNaissance)
      }
    }, [client?.createdAt, client?.dateNaissance]);

  useEffect(() => {
    if (params.id) {
      fetchClient(params.id as string);
    }
  }, [params.id]);

  const fetchClient = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/clients/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setClient(data.data.client ?? []);
      } else {
        Swal.fire({
          title: 'Erreur',
          text: data.message,
          icon: 'error'
        }).then(() => {
          router.push('/admin/dashboard/clients');
        });
      }
    } catch (error) {
      console.error('Error fetching client:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les détails du client',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const bookingColumns: TableColumn[] = [
    {
      key: 'destination',
      label: 'Destination',
      sortable: true,
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.status}</div>
        </div>
      )
    },
    {
      key: 'dateDepart',
      label: 'Dates',
      render: (value, row) => (
        <div className="text-sm">
          <div className="text-gray-900">Départ: {isClient ? formatDate(value) : ''}</div>
          {row.dateRetour && (
            <div className="text-gray-500">Retour: {isClient ? formatDate(row.dateRetour) : ''}</div>
          )}
        </div>
      )
    },
    {
      key: 'montantTotal',
      label: 'Montant',
      render: (value, row) => (
        <div className="text-right">
          <div className="font-semibold text-gray-900">{value} {row.devise}</div>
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
    }
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between">
          <Skeleton className="h-10 w-32" />
          <div className="flex space-x-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-4 w-32" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-64" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-40 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Client non trouvé</h2>
          <p className="text-gray-600 mb-4">Le client demandé n'existe pas ou a été supprimé.</p>
          <Button onClick={() => router.push('/admin/clients')}>
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{client.prenom} {client.nom}</h1>
            <p className="text-gray-600">Profil client voyageur</p>
          </div>
        </div>
        <div className="flex gap-2">
          {hasPermission('bookings.create') && (
            <Button 
              onClick={() => router.push(`/admin/dashboard/bookings/create?clientId=${client.id}`)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle réservation
            </Button>
          )}
          {hasPermission('clients.update') && (
            <Button 
              onClick={() => router.push(`/admin/dashboard/clients/edit/${client.id}`)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Edit className="w-4 h-4 mr-2" />
              Modifier
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Informations personnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nom complet</label>
                    <p className="text-lg font-semibold text-gray-900">{client.prenom} {client.nom}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{client.email}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Téléphone</label>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{client.phone}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  {client.whatsapp && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">WhatsApp</label>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{client.whatsapp}</p>
                      </div>
                    </div>
                  )}
                  {client.dateNaissance && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Date de naissance</label>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{isClient ? formatDate(client.dateNaissance) : ''}</p>
                      </div>
                    </div>
                  )}
                  {(client.ville || client.pays) && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Localisation</label>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{client.ville}, {client.pays}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {client.adresse && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Adresse complète</label>
                  <p className="text-gray-900 mt-1">{client.adresse}</p>
                </div>
              )}
              {client.notes && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Notes</label>
                  <p className="text-gray-900 mt-1">{client.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Réservations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-green-600" />
                Réservations ({client._count?.bookings ?? 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveTable
                data={client.bookings}
                columns={bookingColumns}
                rowsPerPage={5}
                searchPlaceholder="Rechercher une réservation..."
                onView={(booking) => router.push(`/admin/bookings/${booking.id}`)}
                onEdit={hasPermission('bookings.update') ? (booking) => router.push(`/admin/bookings/${booking.id}/edit`) : undefined}
                emptyMessage="Aucune réservation trouvée"
                showActions={hasPermission('bookings.read')}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar droite */}
        <div className="space-y-6">
          {/* Statut */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-600" />
                Statut client
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Statut</span>
                <Badge variant={client.isActive ? 'default' : 'destructive'}>
                  {client.isActive ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Type</span>
                <Badge variant={client.isVip ? 'default' : 'secondary'} className={client.isVip ? 'bg-yellow-100 text-yellow-800' : ''}>
                  {client.isVip ? (
                    <>
                      <Star className="w-3 h-3 mr-1" />
                      VIP
                    </>
                  ) : (
                    'Standard'
                  )}
                </Badge>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Créé par</span>
                <p className="text-sm text-gray-900 mt-1">{client.creator.nom}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Date de création</span>
                <p className="text-sm text-gray-900 mt-1">
                  { isClient ? formatDate(client.createdAt) : '' }
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Statistiques */}
          <Card>
            <CardHeader>
              <CardTitle>Statistiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total réservations</span>
                <span className="text-lg font-semibold text-blue-600">{client._count?.bookings ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Réservations confirmées</span>
                <span className="text-lg font-semibold text-green-600">
                  {client.bookings?.length ? (
                    client.bookings.filter(b => b.status === 'confirmed').length
                  ) : 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Montant total dépensé</span>
                <span className="text-lg font-semibold text-purple-600">
                  {client.bookings.reduce((sum, b) => sum + b.montantTotal, 0).toLocaleString()} USD
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasPermission('clients.update') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/clients/edit/${client.id}/edit`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier le client
                </Button>
              )}
              {hasPermission('bookings.create') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/bookings/create?clientId=${client.id}`)}
                  variant="outline"
                  className="w-full"
                >
                  <Plane className="w-4 h-4 mr-2" />
                  Nouvelle réservation
                </Button>
              )}
              <Button 
                variant="outline"
                onClick={() => {/* Ouvrir modal de message */}}
                className="w-full"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Envoyer un message
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}