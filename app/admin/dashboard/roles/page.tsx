'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  Shield, 
  Plus, 
  Users,
  Key,
  Settings,
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import Link from 'next/link';

interface Role {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  rolePermissions: Array<{
    permission: {
      name: string;
      category?: string;
    };
  }>;
  _count: {
    userRoles: number;
  };
}

export default function RolesPage() {
  const { hasPermission } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRoles: 0,
    activeRoles: 0,
    totalPermissions: 0,
    assignedRoles: 0
  });

  useEffect(() => {
    fetchRoles();
    fetchStats();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/roles', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setRoles(data.data.roles);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les rôles',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/roles/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDeleteRole = async (role: Role) => {
    if (role._count.userRoles > 0) {
      Swal.fire({
        title: 'Suppression impossible',
        text: 'Ce rôle est assigné à des utilisateurs. Veuillez d\'abord réassigner ces utilisateurs.',
        icon: 'warning'
      });
      return;
    }

    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer le rôle "${role.name}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler'
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/admin/roles/delete/${role.id}`, {
          method: 'DELETE',
          credentials: 'include' 
        });

        const data = await response.json();

        if (data.success) {
          Swal.fire('Supprimé!', 'Le rôle a été supprimé.', 'success');
          fetchRoles();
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

  const roleColumns: TableColumn[] = [
    {
      key: 'name',
      label: 'Rôle',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">
            <Shield className="w-5 h-5" />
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
      key: 'rolePermissions',
      label: 'Permissions',
      render: (value) => (
        <div className="flex flex-wrap gap-1">
          {value.slice(0, 3).map((rp: any, index: number) => (
            <Badge key={index} variant="outline" className="text-xs">
              {rp.permission.name}
            </Badge>
          ))}
          {value.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{value.length - 3}
            </Badge>
          )}
        </div>
      )
    },
    {
      key: '_count',
      label: 'Utilisateurs',
      render: (value) => (
        <div className="text-center">
          <span className="text-lg font-semibold text-blue-600">{value.userRoles}</span>
          <div className="text-xs text-gray-500">assignés</div>
        </div>
      )
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (value) => (
        <Badge variant={value ? 'default' : 'destructive'}>
          {value ? 'Actif' : 'Inactif'}
        </Badge>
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des rôles</h1>
          <p className="text-gray-600 mt-1">Gérez les rôles et permissions de votre système</p>
        </div>
        {hasPermission('roles.create') && (
          <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
            <Link href='/admin/dashboard/roles/create'>
              <Plus className="w-4 h-4 mr-2" />
                Nouveau rôle 
            </Link>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total rôles</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRoles}</p>
              </div>
              <Shield className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rôles actifs</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeRoles}</p>
              </div>
              <Settings className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Permissions</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalPermissions}</p>
              </div>
              <Key className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Assignations</p>
                <p className="text-2xl font-bold text-orange-600">{stats.assignedRoles}</p>
              </div>
              <Users className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des rôles</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={roles}
            columns={roleColumns}
            loading={loading}
            searchPlaceholder="Rechercher par nom de rôle..."
            onEdit={hasPermission('roles.update') ? (role) => console.log('Edit role:', role) : undefined}
            onDelete={hasPermission('roles.delete') ? handleDeleteRole : undefined}
            onView={(role) => console.log('View role:', role)}
            emptyMessage="Aucun rôle trouvé"
            customActions={[
              {
                label: "Gérer permissions",
                icon: <Key className="w-4 h-4" />,
                onClick: (role) => console.log('Manage permissions:', role)
              },
              {
                label: "Voir utilisateurs",
                icon: <Users className="w-4 h-4" />,
                onClick: (role) => console.log('View users:', role)
              }
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}