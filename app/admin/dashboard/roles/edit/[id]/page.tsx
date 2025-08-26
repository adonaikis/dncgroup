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
import { Badge } from '@/src/components/ui/badge';
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  Shield, 
  Key,
  Users,
  Settings,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';

const updateRoleSchema = z.object({
  name: z.string().min(2, 'Le nom du rôle doit contenir au moins 2 caractères'),
  description: z.string().optional(),
  isActive: z.boolean(),
});

type UpdateRoleFormData = z.infer<typeof updateRoleSchema>;

interface Permission {
  id: string;
  name: string;
  description?: string;
  category?: string;
}

export default function EditRolePage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const form = useForm<UpdateRoleFormData>({
    resolver: zodResolver(updateRoleSchema),
  });

  useEffect(() => {
    if (params.id) {
      fetchRole(params.id as string);
      fetchPermissions();
    }
  }, [params.id]);

  const fetchRole = async (id: string) => {
    try {
      setIsLoadingData(true);
      const response = await fetch(`/api/admin/roles/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        const role = data.data.role;
        form.reset({
          name: role.name,
          description: role.description || '',
          isActive: role.isActive,
        });
        setSelectedPermissions(role.rolePermissions.map((rp: any) => rp.permission.name));
      } else {
        Swal.fire({
          title: 'Erreur',
          text: data.message,
          icon: 'error'
        }).then(() => {
          router.push('/admin/roles');
        });
      }
    } catch (error) {
      console.error('Error fetching role:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les données du rôle',
        icon: 'error'
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await fetch('/api/admin/permissions', { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setPermissions(data.data.permissions);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
    }
  };

  if (!hasPermission('roles.update')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour modifier des rôles.</p>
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

  const togglePermission = (permissionName: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionName)
        ? prev.filter(p => p !== permissionName)
        : [...prev, permissionName]
    );
  };

  const onSubmit = async (data: UpdateRoleFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/admin/roles/edit/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          permissions: selectedPermissions
        })
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Rôle mis à jour avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => {
          router.push(`/admin/roles/${params.id}`);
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

  // Grouper les permissions par catégorie
  const permissionsByCategory = permissions.reduce((acc, permission) => {
    const category = permission.category || 'Autres';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(permission);
    return acc;
  }, {} as Record<string, Permission[]>);

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'users': return <Users className="w-4 h-4" />;
      case 'clients': return <Users className="w-4 h-4" />;
      case 'bookings': return <Calendar className="w-4 h-4" />;
      case 'system': return <Settings className="w-4 h-4" />;
      default: return <Key className="w-4 h-4" />;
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
          <h1 className="text-2xl font-bold text-gray-900">Modifier le rôle</h1>
          <p className="text-gray-600">Modifiez les informations et permissions du rôle</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations du rôle */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  Informations du rôle
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Nom du rôle *</Label>
                  <Input
                    id="name"
                    {...form.register('name')}
                    placeholder="MANAGER"
                    className="mt-1"
                  />
                  {form.formState.errors.name && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    placeholder="Description du rôle..."
                    className="mt-1"
                    rows={4}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive" className="text-sm font-medium">
                    Rôle actif
                  </Label>
                  <input
                    type="checkbox"
                    id="isActive"
                    {...form.register('isActive')}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Permissions sélectionnées</span>
                    <Badge variant="outline">{selectedPermissions.length}</Badge>
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {selectedPermissions.map(permission => (
                      <Badge key={permission} variant="secondary" className="mr-1 mb-1">
                        {permission}
                      </Badge>
                    ))}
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
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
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

          {/* Permissions */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-indigo-600" />
                  Permissions disponibles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6 max-h-96 overflow-y-auto">
                  {Object.entries(permissionsByCategory).map(([category, categoryPermissions]) => (
                    <div key={category} className="space-y-3">
                      <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                        {getCategoryIcon(category)}
                        <h3 className="font-semibold text-gray-900 capitalize">{category}</h3>
                        <Badge variant="outline">{categoryPermissions.length}</Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {categoryPermissions.map(permission => (
                          <div
                            key={permission.id}
                            className={`p-3 border rounded-lg cursor-pointer transition-all ${
                              selectedPermissions.includes(permission.name)
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => togglePermission(permission.name)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {permission.name}
                                </p>
                                {permission.description && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    {permission.description}
                                  </p>
                                )}
                              </div>
                              <div className={`w-4 h-4 rounded border-2 ${
                                selectedPermissions.includes(permission.name)
                                  ? 'bg-blue-600 border-blue-600'
                                  : 'border-gray-300'
                              }`}>
                                {selectedPermissions.includes(permission.name) && (
                                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}