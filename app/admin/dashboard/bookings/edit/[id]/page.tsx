'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Textarea } from '@/src/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  Plane, 
  Calendar, 
  DollarSign
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import { UpdateBookingSchema } from '@/app/lib/dto/booking.dto';
import Select from 'react-select';

interface Destination {
  id: string;
  name: string;
}

type UpdateBookingFormData = z.infer<typeof UpdateBookingSchema>;

export default function EditBookingPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);

  const form = useForm<UpdateBookingFormData>({
    resolver: zodResolver(UpdateBookingSchema),
  });

  useEffect(() => {
    if (params.id) {
      fetchBooking(params.id as string);
    }
  }, [params.id]);

  const fetchDestinations = async () => {
    try {
      setLoadingDestinations(true);
      const response = await fetch('/api/admin/destinations?limit=10', { credentials: 'include' });
      const data = await response.json();
      if (data.success) setDestinations(data.data.destinations);
    } catch (error) {
      console.error('Erreur destinations:', error);
    } finally {
      setLoadingDestinations(false);
    }
  };

  const fetchBooking = async (id: string) => {
    try {
      setIsLoadingData(true);
      const response = await fetch(`/api/admin/bookings/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        const booking = data.data.booking;
        form.reset({
          destinationId: booking.destination?.id || '',
          dateDepart: booking.dateDepart.split('T')[0],
          dateRetour: booking.dateRetour ? booking.dateRetour.split('T')[0] : '',
          nombrePersonnes: booking.nombrePersonnes,
          typeVoyage: booking.typeVoyage,
          status: booking.status,
          montantTotal: booking.montantTotal,
          montantPaye: booking.montantPaye,
          devise: booking.devise,
          description: booking.description || '',
          notes: booking.notes || '',
        });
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
        text: 'Impossible de charger les données de la réservation',
        icon: 'error'
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  if (!hasPermission('bookings.update')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Plane className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour modifier des réservations.</p>
        </div>
      </div>
    );
  }

  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: UpdateBookingFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/admin/bookings/edit/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Réservation mise à jour avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => {
          router.push(`/admin/dashboard/bookings/${params.id}`);
        });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      Swal.fire({
        title: 'Erreur',
        text: error instanceof Error ? error.message : 'Une erreur est survenue',
        icon: 'error',
        confirmButtonColor: '#EF4444'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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
          <h1 className="text-2xl font-bold text-gray-900">Modifier la réservation</h1>
          <p className="text-gray-600">Modifiez les détails de la réservation</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="destination">Destination *</Label>
                      <Select
                        id="destinationId"
                        isLoading={loadingDestinations}
                        options={destinations.map(d => ({ value: d.id, label: d.name }))}
                        value={
                          destinations.find(d => d.id === form.getValues('destinationId'))
                            ? { value: form.getValues('destinationId'), label: destinations.find(d => d.id === form.getValues('destinationId'))?.name }
                            : null
                        }
                        onChange={option => form.setValue('destinationId', option?.value || '')}
                        isClearable
                      />
                      {form.formState.errors.destinationId && (
                        <p className="text-red-500 text-sm mt-1">{form.formState.errors.destinationId.message}</p>
                      )}

                  </div>

                  <div>
                    <Label htmlFor="typeVoyage">Type de voyage *</Label>
                    <select
                      id="typeVoyage"
                      {...form.register('typeVoyage')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="leisure">Loisirs</option>
                      <option value="business">Affaires</option>
                      <option value="family">Famille</option>
                      <option value="group">Groupe</option>
                      <option value="honeymoon">Lune de miel</option>
                      <option value="adventure">Aventure</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="nombrePersonnes">Nombre de personnes *</Label>
                    <Input
                      id="nombrePersonnes"
                      type="number"
                      min="1"
                      max="50"
                      {...form.register('nombrePersonnes', { valueAsNumber: true })}
                      className="mt-1"
                    />
                    {form.formState.errors.nombrePersonnes && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.nombrePersonnes.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="status">Statut *</Label>
                    <select
                      id="status"
                      {...form.register('status')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="pending">En attente</option>
                      <option value="confirmed">Confirmé</option>
                      <option value="completed">Terminé</option>
                      <option value="cancelled">Annulé</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-green-600" />
                  Dates et tarification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dateDepart">Date de départ *</Label>
                    <Input
                      id="dateDepart"
                      type="date"
                      {...form.register('dateDepart')}
                      className="mt-1"
                    />
                    {form.formState.errors.dateDepart && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.dateDepart.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="dateRetour">Date de retour</Label>
                    <Input
                      id="dateRetour"
                      type="date"
                      {...form.register('dateRetour')}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="montantTotal">Montant total *</Label>
                    <Input
                      id="montantTotal"
                      type="number"
                      step="0.01"
                      {...form.register('montantTotal', { valueAsNumber: true })}
                      placeholder="1500.00"
                      className="mt-1"
                    />
                    {form.formState.errors.montantTotal && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.montantTotal.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="montantPaye">Montant payé</Label>
                    <Input
                      id="montantPaye"
                      type="number"
                      step="0.01"
                      {...form.register('montantPaye', { valueAsNumber: true })}
                      placeholder="0.00"
                      className="mt-1"
                    />
                    {form.formState.errors.montantPaye && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.montantPaye.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="devise">Devise</Label>
                  <select
                    id="devise"
                    {...form.register('devise')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="CDF">CDF</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Détails supplémentaires</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="description">Description du voyage</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    placeholder="Décrivez les détails du voyage..."
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes internes</Label>
                  <Textarea
                    id="notes"
                    {...form.register('notes')}
                    placeholder="Notes pour l'équipe..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar d'actions */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-yellow-600" />
                  Récapitulatif
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Destination</span>
                    <span className="text-sm font-medium">
                      {form.watch('destinationId') || 'Non définie'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Voyageurs</span>
                    <span className="text-sm font-medium">
                      {(form.watch('nombrePersonnes') ?? 0)} personne {(form.watch('nombrePersonnes') ?? 0) > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Statut</span>
                    <span className="text-sm font-medium capitalize">
                      {form.watch('status')}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-3">
                    <span className="text-sm font-medium text-gray-900">Total</span>
                    <span className="text-lg font-bold text-blue-600">
                      {form.watch('montantTotal') || 0} {form.watch('devise')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Payé</span>
                    <span className="text-sm font-medium text-green-600">
                      {form.watch('montantPaye') || 0} {form.watch('devise')}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-3">
                    <span className="text-sm font-medium text-gray-900">Restant</span>
                    <span className="text-lg font-bold text-red-600">
                      {((form.watch('montantTotal') || 0) - (form.watch('montantPaye') || 0))} {form.watch('devise')}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="mt-6">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="w-full"
                  >
                    Annuler
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}