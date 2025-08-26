'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  Key, 
  Plus, 
  Shield,
  Users,
  Tag
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';

interface Permission {
  id: string;
  name: string;
  description?: string;
  category?: string;
  createdAt: string;
  _count: {
    rolePermissions: number;
    userPermissions: number;
  };
}

type Category = 'users' | 'clients' | 'bookings' | 'system' | 'reports';

export default function PermissionsPage() {
  const { hasPermission } = useAuth();
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPermissions: 0,
    categories: 0,
    assignedToRoles: 0,
    assignedToUsers: 0
  });

  useEffect(() => {
    fetchPermissions();
    fetchStats();
  }, []);

  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/permissions', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setPermissions(data.data.permissions);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les permissions',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/permissions/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDeletePermission = async (permission: Permission) => {
    if (permission._count.rolePermissions > 0 || permission._count.userPermissions > 0) {
      Swal.fire({
        title: 'Suppression impossible',
        text: 'Cette permission est assignée à des rôles ou utilisateurs.',
        icon: 'warning'
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer la permission "${permission.name}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler'
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/admin/permissions/delete/${permission.id}`, {
          method: 'DELETE',
          credentials: 'include'
        });

        const data = await response.json();

        if (data.success) {
          Swal.fire('Supprimé!', 'La permission a été supprimée.', 'success');
          fetchPermissions();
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

  const getCategoryColor = (category?: Category) => {
    const colors: Record<Category, string> = {
        users: 'bg-blue-100 text-blue-800',
        clients: 'bg-green-100 text-green-800',
        bookings: 'bg-purple-100 text-purple-800',
        system: 'bg-red-100 text-red-800',
        reports: 'bg-yellow-100 text-yellow-800'
    };

    return category && colors[category] ? colors[category] : 'bg-gray-100 text-gray-800';
    };

  const permissionColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Permission',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{value}</div>
            {row.description && (
              <div className="text-sm text-gray-500">{row.description}</div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Catégorie',
      render: (value) => value ? (
        <Badge className={getCategoryColor(value)}>
          <Tag className="w-3 h-3 mr-1" />
          {value}
        </Badge>
      ) : (
        <span className="text-gray-400">-</span>
      )
    },
    {
      key: '_count',
      label: 'Assignations',
      render: (value) => (
        <div className="space-y-1">
          <div className="text-sm text-gray-600">
            <span className="font-medium text-blue-600">{value.rolePermissions}</span> rôles
          </div>
          <div className="text-sm text-gray-600">
            <span className="font-medium text-green-600">{value.userPermissions}</span> utilisateurs
          </div>
        </div>
      )
    },
    {
      key: 'createdAt',
      label: 'Créé le',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des permissions</h1>
          <p className="text-gray-600 mt-1">Gérez les permissions et contrôlez l'accès aux fonctionnalités</p>
        </div>
        {hasPermission('permissions.create') && (
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle permission
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total permissions</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPermissions}</p>
              </div>
              <Key className="w-8 h-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Catégories</p>
                <p className="text-2xl font-bold text-purple-600">{stats.categories}</p>
              </div>
              <Tag className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assignées aux rôles</p>
                <p className="text-2xl font-bold text-blue-600">{stats.assignedToRoles}</p>
              </div>
              <Shield className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assignées aux utilisateurs</p>
                <p className="text-2xl font-bold text-green-600">{stats.assignedToUsers}</p>
              </div>
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={permissions}
            columns={permissionColumns}
            loading={loading}
            searchPlaceholder="Rechercher par nom de permission..."
            onEdit={hasPermission('permissions.update') ? (permission) => console.log('Edit permission:', permission) : undefined}
            onDelete={hasPermission('permissions.delete') ? handleDeletePermission : undefined}
            onView={(permission) => console.log('View permission:', permission)}
            emptyMessage="Aucune permission trouvée"
            customActions={[
              {
                label: "Voir rôles assignés",
                icon: <Shield className="w-4 h-4" />,
                onClick: (permission) => console.log('View assigned roles:', permission)
              }
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}