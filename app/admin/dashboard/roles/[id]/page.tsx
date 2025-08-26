'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { 
  ArrowLeft, 
  Edit, 
  Shield, 
  Key, 
  Users,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import ResponsiveTable, { TableColumn } from '../../../components/TableResponsive';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface RoleDetail {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  rolePermissions: Array<{
    permission: {
      id: string;
      name: string;
      description?: string;
      category?: string;
    };
  }>;
  userRoles: Array<{
    user: {
      id: string;
      nom: string;
      email: string;
      isActive: boolean;
      lastLoginAt?: string;
    };
    assignedAt: string;
  }>;
  _count: {
    userRoles: number;
    rolePermissions: number;
  };
}

export default function RoleDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [role, setRole] = useState<RoleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRole, setIsRole] = useState(false);
  
  const formatDate = (date: string) => format(new Date(date), 'dd/MM/yyyy', { locale: fr });

  useEffect(() => {
          setIsRole(true)
          if (role?.createdAt) {
            formatDate(role.createdAt)
          }
  }, [role?.createdAt]);

  useEffect(() => {
    if (params.id) {
      fetchRole(params.id as string);
    }
  }, [params.id]);

  const fetchRole = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/roles/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setRole(data.data.role);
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
        text: 'Impossible de charger les détails du rôle',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const userColumns: TableColumn[] = [
    {
      key: 'user',
      label: 'Utilisateur',
      render: (value) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
            {value.nom.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-gray-900">{value.nom}</div>
            <div className="text-sm text-gray-500">{value.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'user',
      label: 'Statut',
      render: (value) => (
        <Badge variant={value.isActive ? 'default' : 'destructive'}>
          {value.isActive ? 'Actif' : 'Inactif'}
        </Badge>
      )
    },
    {
      key: 'assignedAt',
      label: 'Assigné le',
      render: (value) => isRole ? formatDate(value) : ''
    },
    {
      key: 'user',
      label: 'Dernière connexion',
      render: (value) => value.lastLoginAt ? isRole ? formatDate(value.lastLoginAt) : '' : 'Jamais'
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

  if (!role) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Rôle non trouvé</h2>
          <p className="text-gray-600 mb-4">Le rôle demandé n'existe pas ou a été supprimé.</p>
          <Button onClick={() => router.push('/admin/roles')}>
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

  // Grouper les permissions par catégorie
  const permissionsByCategory = role.rolePermissions.reduce((acc, rp) => {
    const category = rp.permission.category || 'Autres';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(rp.permission);
    return acc;
  }, {} as Record<string, any[]>);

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
            <h1 className="text-2xl font-bold text-gray-900">{role.name}</h1>
            <p className="text-gray-600">{role.description || 'Aucune description'}</p>
          </div>
        </div>
        {hasPermission('roles.update') && (
          <Button 
            onClick={() => router.push(`/admin/roles/${role.id}/edit`)}
            className="bg-purple-600 hover:bg-purple-700 text-white"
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
                <Shield className="w-5 h-5 text-purple-600" />
                Informations du rôle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nom du rôle</label>
                    <p className="text-lg font-semibold text-gray-900">{role.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Description</label>
                    <p className="text-gray-900">{role.description || 'Aucune description'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Statut</label>
                    <div className="mt-1">
                      <Badge variant={role.isActive ? 'default' : 'destructive'}>
                        {role.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Date de création</label>
                    <p className="text-gray-900">
                      { isRole ? formatDate(role.createdAt) : '' }
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Permissions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5 text-indigo-600" />
                Permissions ({role._count.rolePermissions})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                  <div key={category} className="space-y-3">
                    <h3 className="font-semibold text-gray-900 capitalize border-b pb-2">
                      {category} ({permissions.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {permissions.map((permission) => (
                        <div key={permission.id} className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-900">{permission.name}</p>
                          {permission.description && (
                            <p className="text-xs text-gray-500 mt-1">{permission.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Utilisateurs avec ce rôle */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                Utilisateurs assignés ({role._count.userRoles})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveTable
                data={role.userRoles}
                columns={userColumns}
                rowsPerPage={5}
                searchPlaceholder="Rechercher un utilisateur..."
                onView={(userRole) => router.push(`/admin/users/${userRole.user.id}`)}
                emptyMessage="Aucun utilisateur assigné à ce rôle"
                showActions={hasPermission('users.read')}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar droite */}
        <div className="space-y-6">
          {/* Statistiques */}
          <Card>
            <CardHeader>
              <CardTitle>Statistiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Utilisateurs assignés</span>
                <span className="text-lg font-semibold text-blue-600">{role._count.userRoles}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Permissions</span>
                <span className="text-lg font-semibold text-purple-600">{role._count.rolePermissions}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Utilisateurs actifs</span>
                <span className="text-lg font-semibold text-green-600">
                  {role.userRoles.filter(ur => ur.user.isActive).length}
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
              {hasPermission('roles.update') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/roles/edit/${role.id}`)}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier le rôle
                </Button>
              )}
              <Button 
                variant="outline"
                onClick={() => router.push(`/admin/dashboard/permissions/${role.id}`)}
                className="w-full"
              >
                <Key className="w-4 h-4 mr-2" />
                Gérer les permissions
              </Button>
              <Button 
                variant="outline"
                onClick={() => router.push(`/admin/dashboard/users/${role.id}`)}
                className="w-full"
              >
                <Users className="w-4 h-4 mr-2" />
                Gérer les utilisateurs
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}