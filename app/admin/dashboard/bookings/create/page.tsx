'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Select from 'react-select';
import Swal from 'sweetalert2';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Textarea } from '@/src/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  ArrowLeft, Save, Loader2, Plane, Calendar, MapPin, User, Plus 
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { CreateBookingSchema } from '@/app/lib/dto/booking.dto';

type CreateBookingFormData = z.infer<typeof CreateBookingSchema>;

interface Client {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  phone: string;
}

interface Destination {
  id: string;
  name: string;
}

export default function CreateBookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [loadingDestinations, setLoadingDestinations] = useState(true);

  const preSelectedClientId = searchParams.get('clientId');

  const form = useForm({
    resolver: zodResolver(CreateBookingSchema),
    defaultValues: {
      clientId: preSelectedClientId || '',
      destinationId: '',
      dateDepart: '',
      dateRetour: '',
      nombrePersonnes: 1,
      typeVoyage: 'leisure',
      montantTotal: 0,
      devise: 'USD',
      description: '',
      notes: '',
    }
  });

  useEffect(() => {
    fetchClients();
    fetchDestinations();
  }, []);

  const fetchClients = async () => {
    try {
      setLoadingClients(true);
      const response = await fetch('/api/admin/clients?limit=100', { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setClients(data.data.clients);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoadingClients(false);
    }
  };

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

  const clientOptions = useMemo(
    () => clients.map(client => ({
      value: client.id,
      label: `${client.prenom} ${client.nom} - ${client.email}`
    })),
    [clients]
  );

  const selectedClientOption = useMemo(
    () => clientOptions.find(option => option.value === form.watch('clientId')) || null,
    [clientOptions, form.watch('clientId')]
  );

  if (!hasPermission('bookings.create')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Plane className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour créer des réservations.</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: CreateBookingFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/bookings/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Réservation créée avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => router.push('/admin/dashboard/bookings'));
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
        <Button variant="outline" onClick={() => router.back()} className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Retour
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nouvelle réservation</h1>
          <p className="text-gray-600">Créez une nouvelle réservation de voyage</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            {/* Carte client & destination */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Client et destination
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientId">Client *</Label>
                    <Select
                      id="clientId"
                      options={clientOptions}
                      value={selectedClientOption}
                      onChange={option => form.setValue('clientId', option?.value || '')}
                      isLoading={loadingClients}
                      placeholder={loadingClients ? 'Chargement...' : 'Sélectionner un client'}
                      isClearable
                    />
                    {form.formState.errors.clientId && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.clientId.message}</p>
                    )}
                    <div className="mt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => router.push('/admin/dashboard/clients/create')}
                        className="text-blue-600 border-blue-200 hover:bg-blue-50"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Nouveau client
                      </Button>
                    </div>
                  </div>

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
                      <div className="mt-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => router.push('/admin/dashboard/destinations/create')}
                          className="text-blue-600 border-blue-200 hover:bg-blue-50"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Nouvelle destinations
                        </Button>
                      </div>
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
                </div>
              </CardContent>
            </Card>

            {/* Carte dates & tarification */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-green-600" />
                  Dates & tarification
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dateDepart">Date de départ *</Label>
                    <Input
                      type="date"
                      id="dateDepart"
                      {...form.register('dateDepart')}
                      className="mt-1"
                    />
                    {form.formState.errors.dateDepart && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.dateDepart.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="dateRetour">Date de retour *</Label>
                    <Input
                      type="date"
                      id="dateRetour"
                      {...form.register('dateRetour')}
                      className="mt-1"
                    />
                    {form.formState.errors.dateRetour && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.dateRetour.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="montantTotal">Montant total *</Label>
                    <Input
                      type="number"
                      id="montantTotal"
                      {...form.register('montantTotal', { valueAsNumber: true })}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="devise">Devise *</Label>
                    <select
                      id="devise"
                      {...form.register('devise')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-green-500 focus:ring-green-500"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Carte détails supplémentaires */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  Détails supplémentaires
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    placeholder="Ex: Options spéciales, préférences, remarques…"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes internes</Label>
                  <Textarea
                    id="notes"
                    {...form.register('notes')}
                    placeholder="Notes internes, à ne pas partager avec le client"
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  type="submit"
                  className="w-full flex justify-center items-center gap-2"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
                  {isLoading ? 'Création...' : 'Créer la réservation'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
