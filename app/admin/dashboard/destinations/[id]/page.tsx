'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { 
  ArrowLeft, 
  Edit, 
  MapPin, 
  DollarSign, 
  Star,
  Calendar,
  Users,
  Camera,
  Globe,
  Loader2,
  Eye,
  Plane
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import ResponsiveTable, { TableColumn } from '../../../components/TableResponsive';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DestinationDetail {
  id: string;
  name: string;
  country: string;
  continent: string;
  description?: string;
  image?: string;
  gallery: string[];
  price: number;
  currency: string;
  duration?: string;
  category: string;
  highlights: string[];
  bestTime?: string;
  activities: string[];
  featured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  creator: {
    nom: string;
    email: string;
  };
  bookings: Array<{
    id: string;
    client: {
      nom: string;
      prenom: string;
      email: string;
    };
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

export default function DestinationDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [destination, setDestination] = useState<DestinationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDestination, setIsDestination] = useState(false);

  const formatDate = (date: string) => format(new Date(date), 'dd/MM/yyyy', { locale: fr });

  useEffect(() => {
        setIsDestination(true)
        if (destination?.createdAt) {
          formatDate(destination.createdAt)
        }
   }, [destination?.createdAt]);

  useEffect(() => {
    if (params.id) {
      fetchDestination(params.id as string);
    }
  }, [params.id]);

  const fetchDestination = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/destinations/${id}`);
      const data = await response.json();

      if (data.success) {
        setDestination(data.data.destination);
      } else {
        Swal.fire({
          title: 'Erreur',
          text: data.message,
          icon: 'error'
        }).then(() => {
          router.push('/admin/destinations');
        });
      }
    } catch (error) {
      console.error('Error fetching destination:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les détails de la destination',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'beach': return '🏖️';
      case 'mountain': return '🏔️';
      case 'city': return '🏙️';
      case 'adventure': return '🏕️';
      case 'cultural': return '🏛️';
      default: return '🌍';
    }
  };

  const bookingColumns: TableColumn[] = [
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
      render: (value, row) => (
        <div className="text-sm">
          <div className="text-gray-900">Départ: {isDestination ? formatDate(value) : ''}</div>
          {row.dateRetour && (
            <div className="text-gray-500">Retour: {isDestination ? formatDate(row.dateRetour) : ''}</div>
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
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Chargement des détails...</p>
        </div>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Destination non trouvée</h2>
          <p className="text-gray-600 mb-4">La destination demandée n'existe pas ou a été supprimée.</p>
          <Button onClick={() => router.push('/admin/destinations')}>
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
            <h1 className="text-2xl font-bold text-gray-900">{destination.name}</h1>
            <p className="text-gray-600">{destination.country}, {destination.continent}</p>
          </div>
        </div>
        {hasPermission('destinations.update') && (
          <Button 
            onClick={() => router.push(`/admin/dashboard/destinations/edit/${destination.id}`)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Edit className="w-4 h-4 mr-2" />
            Modifier
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                Informations générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Image principale */}
              {destination.image && (
                <div className="relative h-64 rounded-lg overflow-hidden">
                  <img 
                    src={destination.image} 
                    alt={destination.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-black/50 text-white">
                      {getCategoryIcon(destination.category)} {destination.category}
                    </Badge>
                  </div>
                  {destination.featured && (
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-yellow-500 text-white">
                        <Star className="w-3 h-3 mr-1" />
                        Vedette
                      </Badge>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nom</label>
                    <p className="text-lg font-semibold text-gray-900">{destination.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Localisation</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Globe className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{destination.country}, {destination.continent}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Catégorie</label>
                    <p className="text-gray-900 capitalize">{destination.category}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Prix</label>
                    <div className="flex items-center gap-2 mt-1">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <p className="text-lg font-semibold text-gray-900">
                        {destination.price} {destination.currency}
                      </p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Durée</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{destination.duration || 'Non spécifiée'}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Meilleure période</label>
                    <p className="text-gray-900">{destination.bestTime || 'Toute l\'année'}</p>
                  </div>
                </div>
              </div>
              
              {destination.description && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-gray-900 mt-1">{destination.description}</p>
                </div>
              )}

              {/* Points forts */}
              {destination.highlights.length > 0 && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Points forts</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {destination.highlights.map((highlight, index) => (
                      <Badge key={index} variant="outline" className="text-sm">
                        {highlight}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Activités */}
              {destination.activities.length > 0 && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Activités</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {destination.activities.map((activity, index) => (
                      <Badge key={index} variant="secondary" className="text-sm">
                        {activity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Réservations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="w-5 h-5 text-green-600" />
                Réservations ({destination._count.bookings})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveTable
                data={destination.bookings}
                columns={bookingColumns}
                rowsPerPage={5}
                searchPlaceholder="Rechercher une réservation..."
                onView={(booking) => router.push(`/admin/bookings/${booking.id}`)}
                onEdit={hasPermission('bookings.update') ? (booking) => router.push(`/admin/bookings/${booking.id}/edit`) : undefined}
                emptyMessage="Aucune réservation pour cette destination"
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
                Statut
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Statut</span>
                <Badge variant={destination.isActive ? 'default' : 'destructive'}>
                  {destination.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Vedette</span>
                <Badge variant={destination.featured ? 'default' : 'secondary'} className={destination.featured ? 'bg-yellow-100 text-yellow-800' : ''}>
                  {destination.featured ? (
                    <>
                      <Star className="w-3 h-3 mr-1" />
                      Oui
                    </>
                  ) : (
                    'Non'
                  )}
                </Badge>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Créé par</span>
                <p className="text-sm text-gray-900 mt-1">{destination.creator.nom}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Date de création</span>
                <p className="text-sm text-gray-900 mt-1">
                    { isDestination ? formatDate(destination.createdAt) : '' }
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
                <span className="text-lg font-semibold text-blue-600">{destination._count.bookings}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Réservations confirmées</span>
                <span className="text-lg font-semibold text-green-600">
                  {destination.bookings.filter(b => b.status === 'confirmed').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Revenus générés</span>
                <span className="text-lg font-semibold text-purple-600">
                  {destination.bookings.reduce((sum, b) => sum + b.montantTotal, 0).toLocaleString()} {destination.currency}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Galerie */}
          {destination.gallery.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-purple-600" />
                  Galerie
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {destination.gallery.slice(0, 4).map((image, index) => (
                    <div key={index} className="aspect-square rounded-lg overflow-hidden">
                      <img 
                        src={image} 
                        alt={`${destination.name} ${index + 1}`}
                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
                {destination.gallery.length > 4 && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    +{destination.gallery.length - 4} autres photos
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasPermission('destinations.update') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/destinations/edit/${destination.id}`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier la destination
                </Button>
              )}
              {hasPermission('bookings.create') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/bookings/create?destinationId=${destination.id}`)}
                  variant="outline"
                  className="w-full"
                >
                  <Plane className="w-4 h-4 mr-2" />
                  Nouvelle réservation
                </Button>
              )}
              <Button 
                variant="outline"
                onClick={() => window.open(`/admin/dashboard/destinations/${destination.id}`, '_blank')}
                className="w-full"
              >
                <Eye className="w-4 h-4 mr-2" />
                Voir côté public
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}