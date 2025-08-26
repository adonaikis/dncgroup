'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Textarea } from '@/src/components/ui/textarea';
import { 
  MessageSquare, 
  Plus, 
  Send,
  Mail,
  Smartphone,
  Calendar,
  Edit,
  Clock
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';


interface Message {
  id: string;
  subject: string;
  content: string;
  type: string;
  status: string;
  priority: string;
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
  creator: {
    nom: string;
    email: string;
  };
  _count: {
    recipients: number;
  };
}

export default function MessagesPage() {
  const { hasPermission } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    sent: 0,
    scheduled: 0,
    draft: 0
  });

  const [formData, setFormData] = useState({
    subject: '',
    content: '',
    type: 'email',
    recipients: [],
    recipientType: 'clients'
  });

  useEffect(() => {
    fetchMessages();
    fetchStats();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/messages', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setMessages(data.data.messages);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/messages/stats', { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'sms': return <Smartphone className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const messageColumns: TableColumn[] = [
    {
      key: 'subject',
      label: 'Message',
      sortable: true,
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500 flex items-center gap-1">
            {getTypeIcon(row.type)}
            {row.type.toUpperCase()} • {row._count.recipients} destinataires
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value: 'draft' | 'scheduled' | 'sent' | 'failed') => {
        const colors: Record<'draft' | 'scheduled' | 'sent' | 'failed', string> = {
          draft: 'bg-gray-100 text-gray-800',
          scheduled: 'bg-blue-100 text-blue-800',
          sent: 'bg-green-100 text-green-800',
          failed: 'bg-red-100 text-red-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value}
          </Badge>
        );
      }
    },
    {
      key: 'priority',
      label: 'Priorité',
      render: (value: 'low' | 'normal' | 'high') => {
        const colors: Record<'low' | 'normal' | 'high', string> = {
          low: 'bg-gray-100 text-gray-800',
          normal: 'bg-blue-100 text-blue-800',
          high: 'bg-red-100 text-red-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value}
          </Badge>
        );
      }
    },
    {
      key: 'scheduledAt',
      label: 'Programmé',
      render: (value) => value ? (
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Clock className="w-3 h-3" />
          {new Date(value).toLocaleDateString('fr-FR')}
        </div>
      ) : '-'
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des messages</h1>
          <p className="text-gray-600 mt-1">Communiquez avec vos clients et équipe</p>
        </div>
        {hasPermission('messages.create') && (
          <Button 
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau message
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total messages</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Envoyés</p>
                <p className="text-2xl font-bold text-green-600">{stats.sent}</p>
              </div>
              <Send className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Programmés</p>
                <p className="text-2xl font-bold text-blue-600">{stats.scheduled}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Brouillons</p>
                <p className="text-2xl font-bold text-gray-600">{stats.draft}</p>
              </div>
              <Edit className="w-8 h-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Message Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Nouveau message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="subject">Sujet</Label>
                <Input
                  id="subject"
                  placeholder="Sujet du message..."
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                >
                  <option value="email">Email</option>
                  <option value="sms">SMS</option>
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="content">Contenu</Label>
              <Textarea
                id="content"
                placeholder="Votre message..."
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                className="mt-1"
                rows={6}
              />
            </div>

            <div className="flex gap-2">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Send className="w-4 h-4 mr-2" />
                Envoyer maintenant
              </Button>
              <Button variant="outline">
                <Calendar className="w-4 h-4 mr-2" />
                Programmer
              </Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Annuler
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Messages Table */}
      <Card>
        <CardHeader>
          <CardTitle>Historique des messages</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={messages}
            columns={messageColumns}
            loading={loading}
            searchPlaceholder="Rechercher par sujet ou contenu..."
            onEdit={hasPermission('messages.update') ? (message) => console.log('Edit message:', message) : undefined}
            onDelete={hasPermission('messages.delete') ? (message) => console.log('Delete message:', message) : undefined}
            onView={(message) => console.log('View message:', message)}
            emptyMessage="Aucun message trouvé"
          />
        </CardContent>
      </Card>
    </div>
  );
}