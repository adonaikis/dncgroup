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
  Mail, 
  Phone, 
  Calendar,
  MapPin,
  User,
  Activity,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface UserDetail {
  id: string;
  nom: string;
  email: string;
  username?: string;
  whatsapp?: string;
  phone?: string;
  address?: string;
  bio?: string;
  avatar?: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  userRoles: Array<{
    role: {
      name: string;
      description?: string;
    };
  }>;
  sessions: Array<{
    id: string;
    ipAddress?: string;
    userAgent?: string;
    createdAt: string;
    isActive: boolean;
  }>;
  _count: {
    clients: number;
    sessions: number;
  };
}

export default function UserDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUser, setIsUser] = useState(false);

  useEffect(() => {
      setIsUser(true)
      if (user?.createdAt) {
          formatDate(user.createdAt)
        } 
      else if (user?.lastLoginAt){
          formatDate(user.lastLoginAt)
      }
  }, [user?.createdAt, user?.lastLoginAt]);

  useEffect(() => {
    if (params.id) {
      fetchUser(params.id as string);
    }
  }, [params.id]);

  const formatDate = (date: string) => format(new Date(date), 'dd/MM/yyyy', { locale: fr });

  const fetchUser = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/users/${id}`);
      const data = await response.json();

      if (data.success) {
        setUser(data.data.user);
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
        text: 'Impossible de charger les détails de l\'utilisateur',
        icon: 'error'
      });
    } finally {
      setLoading(false);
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

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Utilisateur non trouvé</h2>
          <p className="text-gray-600 mb-4">L'utilisateur demandé n'existe pas ou a été supprimé.</p>
          <Button onClick={() => router.push('/admin/users')}>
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
            <h1 className="text-2xl font-bold text-gray-900">{user.nom}</h1>
            <p className="text-gray-600">Détails de l'utilisateur</p>
          </div>
        </div>
        {hasPermission('users.update') && (
          <Button 
            onClick={() => router.push(`/admin/dashboard/users/edit/${user.id}`)}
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
                <User className="w-5 h-5 text-blue-600" />
                Informations personnelles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nom complet</label>
                    <p className="text-lg font-semibold text-gray-900">{user.nom}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{user.email}</p>
                    </div>
                  </div>
                  {user.username && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Nom d'utilisateur</label>
                      <p className="text-gray-900">@{user.username}</p>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  {user.phone && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Téléphone</label>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{user.phone}</p>
                      </div>
                    </div>
                  )}
                  {user.address && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Adresse</label>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">{user.address}</p>
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray-500">Inscription</label>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <p className="text-gray-900">{isUser ? formatDate(user.createdAt) : ''}</p>
                    </div>
                  </div>
                </div>
              </div>
              {user.bio && (
                <div className="pt-4 border-t">
                  <label className="text-sm font-medium text-gray-500">Biographie</label>
                  <p className="text-gray-900 mt-1">{user.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sessions actives */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-green-600" />
                Sessions récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {user.sessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {session.ipAddress || 'IP inconnue'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {isUser ? formatDate(session.createdAt) : ''}
                      </p>
                    </div>
                    <Badge variant={session.isActive ? 'default' : 'secondary'}>
                      {session.isActive ? 'Active' : 'Expirée'}
                    </Badge>
                  </div>
                ))}
                {user.sessions.length === 0 && (
                  <p className="text-gray-500 text-center py-4">Aucune session trouvée</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar droite */}
        <div className="space-y-6">
          {/* Statut et rôle */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                Statut et rôle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Statut</span>
                <Badge variant={user.isActive ? 'default' : 'destructive'}>
                  {user.isActive ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Vérifié</span>
                <Badge variant={user.isVerified ? 'default' : 'secondary'}>
                  {user.isVerified ? 'Vérifié' : 'Non vérifié'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">Rôle principal</span>
                <Badge className="bg-purple-100 text-purple-800">
                  {user.role}
                </Badge>
              </div>
              {user.userRoles.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Rôles assignés</label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {user.userRoles.map((userRole, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {userRole.role.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Statistiques */}
          <Card>
            <CardHeader>
              <CardTitle>Statistiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Clients gérés</span>
                <span className="text-lg font-semibold text-blue-600">{user._count.clients}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Sessions totales</span>
                <span className="text-lg font-semibold text-green-600">{user._count.sessions}</span>
              </div>
              {user.lastLoginAt && (
                <div>
                  <span className="text-sm text-gray-600">Dernière connexion</span>
                  <p className="text-sm font-medium text-gray-900">
                    {isUser ? formatDate(user.lastLoginAt) : ''}
                  </p>
                </div>
              )}
            </CardContent>
          </Card> 

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hasPermission('users.update') && (
                <Button 
                  onClick={() => router.push(`/admin/dashboard/users/edit/${user.id}`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Modifier l'utilisateur
                </Button>
              )}
              <Button 
                variant="outline"
                onClick={() => router.push(`/admin/dashboard/users/permissions/${user.id}`)}
                className="w-full"
              >
                <Shield className="w-4 h-4 mr-2" />
                Gérer les permissions
              </Button>
              <Button 
                variant="outline"
                onClick={() => router.push(`/admin/dashboard/users/sessions/${user.id}`)}
                className="w-full"
              >
                <Activity className="w-4 h-4 mr-2" />
                Voir toutes les sessions
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}