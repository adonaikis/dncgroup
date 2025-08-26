'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { 
  ArrowLeft, 
  Edit, 
  Plane, 
  Calendar, 
  Users, 
  DollarSign,
  MapPin,
  User,
  Mail,
  Phone,
  FileText,
  Loader2,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface BookingDetail {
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
  notes?: string;
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    phone: string;
    whatsapp?: string;
    ville?: string;
    pays?: string;
  };
}

export default function BookingDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBookings, setIsBookings] = useState(false);
  
  const formatDate = (date: string) => format(new Date(date), 'dd/MM/yyyy', { locale: fr });

  useEffect(() => {
        setIsBookings(true)
        if (booking?.createdAt) {
          formatDate(booking.createdAt)
        }
        else if (booking?.updatedAt){
          formatDate(booking.updatedAt)
        }
        else if (booking?.dateDepart){
          formatDate(booking.dateDepart)
        }
        else if (booking?.dateRetour){
          formatDate(booking.dateRetour)
        }
 }, [booking?.createdAt, booking?.updatedAt, booking?.dateDepart, booking?.dateRetour]);

  useEffect(() => {
    if (params.id) {
      fetchBooking(params.id as string);
    }
  }, [params.id]);

  const fetchBooking = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/bookings/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setBooking(data.data.booking);
      } else {
        Swal.fire({
          title: 'Erreur',
          text: data.message,
          icon: 'error'
        }).then(() => {
          router.push('/admin/dashboard/bookings');
        });
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les détails de la réservation',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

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

  if (!booking) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Plane className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Réservation non trouvée</h2>
          <p className="text-gray-600 mb-4">La réservation demandée n'existe pas ou a été supprimée.</p>
          <Button onClick={() => router.push('/admin/bookings')}>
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
            <h1 className="text-2xl font-bold text-gray-900">Réservation #{booking.id.slice(-8)}</h1>
            <p className="text-gray-600">{booking.destination?.name}</p>
          </div>
        </div>
        {hasPermission('bookings.update') && (
          <Button 
            onClick={() => router.push(`/admin/dashboard/bookings/edit/${booking.id}`)}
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
                <Plane className="w-5 h-5 text-blue-600" />
                Détails du voyage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Destination</label>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <p className="text-lg font-semibold text-gray-900">{booking.destination?.name}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Type de voyage</label>
                    <p className="text-gray-900 mt-1 capitalize">{booking.typeVoyage}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nombre de voyageurs</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{booking.nombrePersonnes} personne{booking.nombrePersonnes > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Date de départ</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{isBookings ? formatDate(booking.dateDepart) : ''}</p>
                    </div>
                  </div>
                  {booking.dateRetour && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Date de retour</label>
                      <div className="flex items-center gap-2 mt-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{isBookings ? formatDate(booking.dateRetour) : ''}</p>
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-500">Montant total</label>
                    <div className="flex items-center gap-2 mt-1">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <p className="text-lg font-semibold text-gray-900">
                        {booking.montantTotal.toLocaleString()} {booking.devise}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {booking.description && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-gray-900 mt-1">{booking.description}</p>
                </div>
              )}
              
              {booking.notes && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Notes internes</label>
                  <p className="text-gray-900 mt-1">{booking.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                Informations client
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nom complet</label>
                    <p className="text-lg font-semibold text-gray-900">
                      {booking.client.prenom} {booking.client.nom}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{booking.client.email}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Téléphone</label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{booking.client.phone}</p>
                    </div>
                  </div>
                  {(booking.client.ville || booking.client.pays) && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Localisation</label>
                      <div className="flex items-center gap-2 mt-1">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{booking.client.ville}, {booking.client.pays}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/admin/clients/${booking.client.id}`)}
                  className="w-full"
                >
                  <User className="w-4 h-4 mr-2" />
                  Voir le profil client
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar droite */}
        <div className="space-y-6">
          {/* Statut */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getStatusIcon(booking.status)}
                Statut de la réservation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <Badge className={`${getStatusColor(booking.status)} text-lg px-4 py-2`}>
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Montant total</span>
                  <span className="text-sm font-medium">
                    {booking.montantTotal.toLocaleString()} {booking.devise}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Montant payé</span>
                  <span className="text-sm font-medium text-green-600">
                    {booking.montantPaye.toLocaleString()} {booking.devise}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-3">
                  <span className="text-sm font-medium text-gray-900">Solde restant</span>
                  <span className="text-lg font-bold text-red-600">
                    {(booking.montantTotal - booking.montantPaye).toLocaleString()} {booking.devise}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dates importantes */}
          <Card>
            <CardHeader>
              <CardTitle>Chronologie</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium text-gray-500">Créée le</span>
                <p className="text-sm text-gray-900 mt-1">{isBookings ? formatDate(booking.createdAt) : ''}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">Dernière modification</span>
                <p className="text-sm text-gray-900 mt-1">{isBookings ? formatDate(booking.updatedAt) : ''}</p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasPermission('bookings.update') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/bookings/edit/${booking.id}`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier la réservation
                </Button>
              )}
              <Button 
                variant="outline"
                onClick={() => router.push(`/admin/dashboard/clients/${booking.client.id}`)}
                className="w-full"
              >
                <User className="w-4 h-4 mr-2" />
                Voir le client
              </Button>
              <Button 
                variant="outline"
                onClick={() => {/* Ouvrir modal de message */}}
                className="w-full"
              >
                <Mail className="w-4 h-4 mr-2" />
                Contacter le client
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}