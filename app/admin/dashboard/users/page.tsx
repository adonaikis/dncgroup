'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  Users, 
  Plus, 
  UserCheck,
  UserX,
  Shield,
  Eye,
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  nom: string;
  email: string;
  username?: string;
  whatsapp?: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  userRoles: Array<{
    role: {
      name: string;
      description?: string;
    };
  }>;
}

type Role = 'SUPER_ADMIN' | 'ADMIN' | 'MEMBRE' | 'CLIENT';

export default function UsersPage() {
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    verified: 0,
    admins: 0
  });
  const router = useRouter();

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  console.log('')

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/users', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setUsers(data.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les utilisateurs',
        icon: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/users/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDeleteUser = async (user: User) => {
    const result = await Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.nom} ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Supprimer',
      cancelButtonText: 'Annuler'
    });

    if (result.isConfirmed) {
      try {
        const response = await fetch(`/api/admin/users/delete/${user.id}`, {
          method: 'DELETE',
          credentials: 'include' 
        });

        const data = await response.json();

        if (data.success) {
          Swal.fire('Supprimé!', 'L\'utilisateur a été supprimé.', 'success');
          fetchUsers();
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

  const userColumns: TableColumn[] = [
    {
      key: 'nom',
      label: 'Utilisateur',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
            {value.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{row.email}</div>
            {row.username && (
              <div className="text-xs text-gray-400">@{row.username}</div>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Rôle',
      render: (value: Role) => {
        const colors = {
          SUPER_ADMIN: 'bg-red-100 text-red-800',
          ADMIN: 'bg-blue-100 text-blue-800',
          MEMBRE: 'bg-green-100 text-green-800',
          CLIENT: 'bg-gray-100 text-gray-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value}
          </Badge>
        );
      }
    },
    {
      key: 'isActive',
      label: 'Statut',
      render: (value, row) => (
        <div className="flex flex-col gap-1">
          <Badge variant={value ? 'default' : 'destructive'}>
            {value ? 'Actif' : 'Inactif'}
          </Badge>
          {row.isVerified && (
            <Badge variant="outline" className="text-xs">
              <UserCheck className="w-3 h-3 mr-1" />
              Vérifié
            </Badge>
          )}
        </div>
      )
    },
    {
      key: 'lastLoginAt',
      label: 'Dernière connexion',
      sortable: true,
      render: (value) => value ? new Date(value).toLocaleDateString('fr-FR') : 'Jamais'
    },
    {
      key: 'createdAt',
      label: 'Inscription',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des utilisateurs</h1>
          <p className="text-gray-600 mt-1">Gérez les comptes utilisateurs et leurs permissions</p>
        </div>
        {hasPermission('users.create') && (
          <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
            <Link href='/admin/dashboard/users/create'>
              <Plus className="w-4 h-4 mr-2" />
              Nouvel utilisateur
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
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Actifs</p>
                <p className="text-2xl font-bold text-green-600">{stats.active}</p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Vérifiés</p>
                <p className="text-2xl font-bold text-blue-600">{stats.verified}</p>
              </div>
              <Shield className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Admins</p>
                <p className="text-2xl font-bold text-purple-600">{stats.admins}</p>
              </div>
              <UserX className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des utilisateurs</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={users}
            columns={userColumns}
            loading={loading}
            searchPlaceholder="Rechercher par nom, email ou username..."
            onEdit={
              hasPermission('users.update') ? 
              (user) => router.push(`/admin/dashboard/users/edit/${user}`)
              : undefined
            }
            onDelete={hasPermission('users.delete') ? handleDeleteUser : undefined}
            onView={(user) => router.push(`/admin/dashboard/users/${user}`)}
            emptyMessage="Aucun utilisateur trouvé"
            customActions={[
              {
                label: "Voir profil",
                icon: <Eye className="w-4 h-4" />,
                onClick: (user) => console.log('View profile:', user)
              },
              {
                label: "Gérer rôles",
                icon: <Shield className="w-4 h-4" />,
                onClick: (user) => console.log('Manage roles:', user)
              }
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}