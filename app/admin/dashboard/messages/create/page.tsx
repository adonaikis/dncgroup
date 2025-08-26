'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
  Send, 
  Loader2, 
  MessageSquare, 
  Users,
  Mail,
  Smartphone,
  Calendar,
  Plus,
  X
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';
import { CreateMessageSchema } from '@/app/lib/dto/message.dto';


type CreateMessageFormData = z.infer<typeof CreateMessageSchema>;

interface User {
  id: string;
  nom: string;
  email: string;
  role: string;
}

interface Client {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  phone: string;
}

export default function CreateMessagePage() {
  const router = useRouter();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]);
  const [customEmails, setCustomEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState('');

  const form = useForm({
    resolver: zodResolver(CreateMessageSchema),
    defaultValues: {
      subject: '',
      content: '',
      type: 'email',
      recipientType: 'clients',
      recipients: [],
      priority: 'normal'
    }
  });

  const recipientType = form.watch('recipientType');
  const messageType = form.watch('type');

  useEffect(() => {
    if (recipientType === 'users') {
      fetchUsers();
    } else if (recipientType === 'clients') {
      fetchClients();
    }
  }, [recipientType]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users?limit=100', { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setUsers(data.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/admin/clients?limit=100', { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setClients(data.data.clients);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  if (!hasPermission('messages.create')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour créer des messages.</p>
        </div>
      </div>
    );
  }

  const toggleRecipient = (id: string) => {
    setSelectedRecipients(prev => 
      prev.includes(id) 
        ? prev.filter(r => r !== id)
        : [...prev, id]
    );
  };

  const addCustomEmail = () => {
    if (newEmail && !customEmails.includes(newEmail)) {
      setCustomEmails([...customEmails, newEmail]);
      setNewEmail('');
    }
  };

  const removeCustomEmail = (email: string) => {
    setCustomEmails(customEmails.filter(e => e !== email));
  };

  const onSubmit = async (data: CreateMessageFormData) => {
    setIsLoading(true);

    try {
      const payload = {
        ...data,
        recipients: recipientType === 'custom' ? [] : selectedRecipients,
        customRecipients: recipientType === 'custom' ? customEmails : undefined
      };

      const response = await fetch('/api/admin/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Message créé avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => {
          router.push('/admin/messages');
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

  const getRecipientList = () => {
    if (recipientType === 'users') return users;
    if (recipientType === 'clients') return clients;
    return [];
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
          <h1 className="text-2xl font-bold text-gray-900">Nouveau message</h1>
          <p className="text-gray-600">Créez et envoyez un message à vos clients ou équipe</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contenu du message */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  Contenu du message
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Type de message</Label>
                    <select
                      id="type"
                      {...form.register('type')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="email">Email</option>
                      <option value="sms">SMS</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Priorité</Label>
                    <select
                      id="priority"
                      {...form.register('priority')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="low">Basse</option>
                      <option value="normal">Normale</option>
                      <option value="high">Haute</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Sujet *</Label>
                  <Input
                    id="subject"
                    {...form.register('subject')}
                    placeholder="Objet de votre message..."
                    className="mt-1"
                  />
                  {form.formState.errors.subject && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="content">Contenu *</Label>
                  <Textarea
                    id="content"
                    {...form.register('content')}
                    placeholder={messageType === 'sms' ? 'Votre message SMS (max 160 caractères)...' : 'Votre message...'}
                    className="mt-1"
                    rows={messageType === 'sms' ? 4 : 8}
                    maxLength={messageType === 'sms' ? 160 : undefined}
                  />
                  {form.formState.errors.content && (
                    <p className="text-red-500 text-sm mt-1">{form.formState.errors.content.message}</p>
                  )}
                  {messageType === 'sms' && (
                    <p className="text-sm text-gray-500 mt-1">
                      {form.watch('content')?.length || 0}/160 caractères
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="scheduledAt">Programmer l'envoi (optionnel)</Label>
                  <Input
                    id="scheduledAt"
                    type="datetime-local"
                    {...form.register('scheduledAt')}
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Destinataires */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-600" />
                  Destinataires
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="recipientType">Type de destinataires</Label>
                  <select
                    id="recipientType"
                    {...form.register('recipientType')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    onChange={(e) => {
                      setSelectedRecipients([]);
                      setCustomEmails([]);
                    }}
                  >
                    <option value="clients">Clients</option>
                    <option value="users">Utilisateurs</option>
                    <option value="custom">Emails personnalisés</option>
                  </select>
                </div>

                {recipientType === 'custom' ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        type="email"
                        placeholder="email@exemple.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomEmail())}
                      />
                      <Button type="button" onClick={addCustomEmail} variant="outline">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {customEmails.map((email, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">{email}</span>
                          <button
                            type="button"
                            onClick={() => removeCustomEmail(email)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {getRecipientList().map((recipient) => (
                      <div
                        key={recipient.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedRecipients.includes(recipient.id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => toggleRecipient(recipient.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">
                              {recipientType === 'clients' 
                                ? `${(recipient as Client).prenom} ${(recipient as Client).nom}`
                                : (recipient as User).nom
                              }
                            </p>
                            <p className="text-xs text-gray-500">{recipient.email}</p>
                            {recipientType === 'users' && (
                              <Badge variant="outline" className="mt-1 text-xs">
                                {(recipient as User).role}
                              </Badge>
                            )}
                          </div>
                          <div className={`w-4 h-4 rounded border-2 ${
                            selectedRecipients.includes(recipient.id)
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-300'
                          }`}>
                            {selectedRecipients.includes(recipient.id) && (
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Destinataires sélectionnés</span>
                    <Badge variant="outline">
                      {recipientType === 'custom' ? customEmails.length : selectedRecipients.length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button
                    type="submit"
                    disabled={isLoading || (recipientType !== 'custom' && selectedRecipients.length === 0) || (recipientType === 'custom' && customEmails.length === 0)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Envoi...
                      </>
                    ) : form.watch('scheduledAt') ? (
                      <>
                        <Calendar className="w-4 h-4 mr-2" />
                        Programmer
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Envoyer maintenant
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