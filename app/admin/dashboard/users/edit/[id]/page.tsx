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
  Shield,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import { UpdateUserSchema } from '@/app/lib/dto/user.dto';

type UpdateUserFormData = z.infer<typeof UpdateUserSchema>;

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const form = useForm<UpdateUserFormData>({
    resolver: zodResolver(UpdateUserSchema),
  });

  useEffect(() => {
    if (params.id) {
      fetchUser(params.id as string);
    }
  }, [params.id]);

  const fetchUser = async (id: string) => {
    try {
      setIsLoadingData(true);
      const response = await fetch(`/api/admin/users/${id}`);
      const data = await response.json();

      if (data.success) {
        const user = data.data.user;
        form.reset({
          nom: user.nom,
          email: user.email,
          username: user.username || '',
          whatsapp: user.whatsapp || '',
          phone: user.phone || '',
          address: user.address || '',
          bio: user.bio || '',
          role: user.role,
          isActive: user.isActive,
          isVerified: user.isVerified,
        });
      } else {
        Swal.fire({
          title: 'Erreur',
          text: data.message,
          icon: 'error'
        }).then(() => {
          router.push('/admin/dashboard/users');
        });
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les données de l\'utilisateur',
        icon: 'error'
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  if (!hasPermission('users.update')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour modifier des utilisateurs.</p>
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

  const onSubmit = async (data: UpdateUserFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/admin/users/edit/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Utilisateur mis à jour avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => {
          router.push(`/admin/dashboard/users`);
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
          <h1 className="text-2xl font-bold text-gray-900">Modifier l'utilisateur</h1>
          <p className="text-gray-600">Modifiez les informations de l'utilisateur</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  Informations personnelles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="nom">Nom complet *</Label>
                    <Input
                      id="nom"
                      {...form.register('nom')}
                      placeholder="Jean Dupont"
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
                    <Label htmlFor="username">Nom d'utilisateur</Label>
                    <Input
                      id="username"
                      {...form.register('username')}
                      placeholder="jean.dupont"
                      className="mt-1"
                    />
                    {form.formState.errors.username && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.username.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="role">Rôle *</Label>
                    <select
                      id="role"
                      {...form.register('role')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="MEMBRE">Membre</option>
                      <option value="CLIENT">Client</option>
                      <option value="ADMIN">Administrateur</option>
                      <option value="SUPER_ADMIN">Super Administrateur</option>
                    </select>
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

                  <div>
                    <Label htmlFor="phone">Téléphone</Label>
                    <Input
                      id="phone"
                      {...form.register('phone')}
                      placeholder="+243891234567"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Adresse</Label>
                  <Textarea
                    id="address"
                    {...form.register('address')}
                    placeholder="Adresse complète..."
                    className="mt-1"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="bio">Biographie</Label>
                  <Textarea
                    id="bio"
                    {...form.register('bio')}
                    placeholder="Description de l'utilisateur..."
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Paramètres */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-gray-600" />
                  Paramètres
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive" className="text-sm font-medium">
                    Compte actif
                  </Label>
                  <input
                    type="checkbox"
                    id="isActive"
                    {...form.register('isActive')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="isVerified" className="text-sm font-medium">
                    Compte vérifié
                  </Label>
                  <input
                    type="checkbox"
                    id="isVerified"
                    {...form.register('isVerified')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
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