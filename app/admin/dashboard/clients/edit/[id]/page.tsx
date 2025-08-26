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
  User, 
  Phone, 
  MapPin,
  Star,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';

const updateClientSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  prenom: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  phone: z.string().min(8, 'Numéro de téléphone invalide'),
  whatsapp: z.string().optional(),
  dateNaissance: z.string().optional(),
  adresse: z.string().optional(),
  ville: z.string().optional(),
  pays: z.string().optional(),
  codePostal: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean(),
  isVip: z.boolean(),
});

type UpdateClientFormData = z.infer<typeof updateClientSchema>;

export default function EditClientPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const form = useForm<UpdateClientFormData>({
    resolver: zodResolver(updateClientSchema),
  });

  useEffect(() => {
    if (params.id) {
      fetchClient(params.id as string);
    }
  }, [params.id]);

  const fetchClient = async (id: string) => {
    try {
      setIsLoadingData(true);
      const response = await fetch(`/api/admin/clients/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        const client = data.data.client;
        form.reset({
          nom: client.nom,
          prenom: client.prenom,
          email: client.email,
          phone: client.phone,
          whatsapp: client.whatsapp || '',
          dateNaissance: client.dateNaissance ? client.dateNaissance.split('T')[0] : '',
          adresse: client.adresse || '',
          ville: client.ville || '',
          pays: client.pays || '',
          codePostal: client.codePostal || '',
          notes: client.notes || '',
          isActive: client.isActive,
          isVip: client.isVip,
        });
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
        text: 'Impossible de charger les données du client',
        icon: 'error'
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  if (!hasPermission('clients.update')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour modifier des clients.</p>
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

  const onSubmit = async (data: UpdateClientFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/admin/clients/edit/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Client mis à jour avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => {
          router.push(`/admin/dashboard/clients`);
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
          <h1 className="text-2xl font-bold text-gray-900">Modifier le client</h1>
          <p className="text-gray-600">Modifiez les informations du client voyageur</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations personnelles */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="prenom">Prénom *</Label>
                    <Input
                      id="prenom"
                      {...form.register('prenom')}
                      placeholder="Jean"
                      className="mt-1"
                    />
                    {form.formState.errors.prenom && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.prenom.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="nom">Nom *</Label>
                    <Input
                      id="nom"
                      {...form.register('nom')}
                      placeholder="Dupont"
                      className="mt-1"
                    />
                    {form.formState.errors.nom && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.nom.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register('email')}
                      placeholder="jean@exemple.com"
                      className="mt-1"
                    />
                    {form.formState.errors.email && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="dateNaissance">Date de naissance</Label>
                    <Input
                      id="dateNaissance"
                      type="date"
                      {...form.register('dateNaissance')}
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-green-600" />
                  Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Téléphone *</Label>
                    <Input
                      id="phone"
                      {...form.register('phone')}
                      placeholder="+243891234567"
                      className="mt-1"
                    />
                    {form.formState.errors.phone && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="whatsapp">WhatsApp</Label>
                    <Input
                      id="whatsapp"
                      {...form.register('whatsapp')}
                      placeholder="+243891234567"
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-600" />
                  Adresse
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="adresse">Adresse complète</Label>
                  <Textarea
                    id="adresse"
                    {...form.register('adresse')}
                    placeholder="123 Rue de la Paix..."
                    className="mt-1"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="ville">Ville</Label>
                    <Input
                      id="ville"
                      {...form.register('ville')}
                      placeholder="Kinshasa"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pays">Pays</Label>
                    <Input
                      id="pays"
                      {...form.register('pays')}
                      placeholder="République Démocratique du Congo"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="codePostal">Code postal</Label>
                    <Input
                      id="codePostal"
                      {...form.register('codePostal')}
                      placeholder="12345"
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Paramètres */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-600" />
                  Paramètres
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive" className="text-sm font-medium">
                    Client actif
                  </Label>
                  <input
                    type="checkbox"
                    id="isActive"
                    {...form.register('isActive')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="isVip" className="text-sm font-medium">
                    Client VIP
                  </Label>
                  <input
                    type="checkbox"
                    id="isVip"
                    {...form.register('isVip')}
                    className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes internes</Label>
                  <Textarea
                    id="notes"
                    {...form.register('notes')}
                    placeholder="Notes sur le client..."
                    className="mt-1"
                    rows={4}
                  />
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