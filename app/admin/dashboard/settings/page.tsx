'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Textarea } from '@/src/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  Building, 
  Mail, 
  Shield, 
  Bell, 
  Save, 
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { UpdateCompanySettingsSchema, UpdateNotificationSettingsSchema, UpdateSecuritySettingsSchema } from '@/app/lib/dto/settings.dto';
import Swal from 'sweetalert2';
import { z } from 'zod';

type CompanySettingsFormData = z.infer<typeof UpdateCompanySettingsSchema>;
type NotificationSettingsFormData = z.infer<typeof UpdateNotificationSettingsSchema>;
type SecuritySettingsFormData = z.infer<typeof UpdateSecuritySettingsSchema>;

export default function SettingsPage() {
  const { hasPermission, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('company');
  const [isLoading, setIsLoading] = useState(false);

  const companyForm = useForm({
    resolver: zodResolver(UpdateCompanySettingsSchema),
    defaultValues: {
      companyName: 'DNC Group',
      companyEmail: 'contact@dnctravel.com',
      companyPhone: '+243 891 234 567',
      companyAddress: 'Kinshasa, République Démocratique du Congo',
      companyWebsite: 'https://dnctravel.com',
      timezone: 'Africa/Kinshasa',
      currency: 'USD',
      language: 'fr',
    }
  });

  const notificationForm = useForm({
    resolver: zodResolver(UpdateNotificationSettingsSchema),
    defaultValues: {
      emailEnabled: true,
      smsEnabled: false,
      whatsappEnabled: false,
      loginAlerts: true,
      bookingAlerts: true,
      paymentAlerts: true,
      marketingEmails: false,
    }
  });

  const securityForm = useForm({
    resolver: zodResolver(UpdateSecuritySettingsSchema),
    defaultValues: {
      sessionTimeout: 480,
      maxLoginAttempts: 5,
      passwordMinLength: 8,
      requireSpecialChars: true,
      requireNumbers: true,
      requireUppercase: true,
      twoFactorEnabled: false,
    }
  });

  const onSubmitCompany = async (data: CompanySettingsFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/settings/company', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      if (result.success) {
        Swal.fire('Succès!', 'Paramètres de l\'entreprise mis à jour', 'success');
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Error :', error);
        Swal.fire({
            title: 'Erreur',
            text: 'Impossible de mettre à jout',
            icon: 'error'
        });
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'company', label: 'Entreprise', icon: Building },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Sécurité', icon: Shield },
  ];

  if (!hasPermission('system.settings') && !isSuperAdmin()) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour accéder aux paramètres.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        <p className="text-gray-600 mt-1">Configurez votre agence de voyage</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Company Settings */}
      {activeTab === 'company' && (
        <form onSubmit={companyForm.handleSubmit(onSubmitCompany)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5 text-blue-600" />
                Informations de l'entreprise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Nom de l'entreprise</Label>
                  <Input
                    id="companyName"
                    {...companyForm.register('companyName')}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="companyEmail">Email de l'entreprise</Label>
                  <Input
                    id="companyEmail"
                    type="email"
                    {...companyForm.register('companyEmail')}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="companyPhone">Téléphone</Label>
                  <Input
                    id="companyPhone"
                    {...companyForm.register('companyPhone')}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="companyWebsite">Site web</Label>
                  <Input
                    id="companyWebsite"
                    {...companyForm.register('companyWebsite')}
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="companyAddress">Adresse</Label>
                <Textarea
                  id="companyAddress"
                  {...companyForm.register('companyAddress')}
                  className="mt-1"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="timezone">Fuseau horaire</Label>
                  <select
                    id="timezone"
                    {...companyForm.register('timezone')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="Africa/Kinshasa">Kinshasa (GMT+1)</option>
                    <option value="Europe/Paris">Paris (GMT+1)</option>
                    <option value="America/New_York">New York (GMT-5)</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="currency">Devise par défaut</Label>
                  <select
                    id="currency"
                    {...companyForm.register('currency')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="CDF">CDF</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="language">Langue</Label>
                  <select
                    id="language"
                    {...companyForm.register('language')}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sauvegarde...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Sauvegarder
              </>
            )}
          </Button>
        </form>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-green-600" />
                Paramètres de notification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Notifications par email</Label>
                    <p className="text-sm text-gray-600">Activer les notifications par email</p>
                  </div>
                  <input
                    type="checkbox"
                    {...notificationForm.register('emailEnabled')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Alertes de connexion</Label>
                    <p className="text-sm text-gray-600">Notifier les nouvelles connexions</p>
                  </div>
                  <input
                    type="checkbox"
                    {...notificationForm.register('loginAlerts')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Alertes de réservation</Label>
                    <p className="text-sm text-gray-600">Notifier les nouvelles réservations</p>
                  </div>
                  <input
                    type="checkbox"
                    {...notificationForm.register('bookingAlerts')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-600" />
                Paramètres de sécurité
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sessionTimeout">Timeout de session (minutes)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    {...securityForm.register('sessionTimeout', { valueAsNumber: true })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="maxLoginAttempts">Tentatives de connexion max</Label>
                  <Input
                    id="maxLoginAttempts"
                    type="number"
                    {...securityForm.register('maxLoginAttempts', { valueAsNumber: true })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Caractères spéciaux requis</Label>
                    <p className="text-sm text-gray-600">Exiger des caractères spéciaux dans les mots de passe</p>
                  </div>
                  <input
                    type="checkbox"
                    {...securityForm.register('requireSpecialChars')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base font-medium">Authentification à deux facteurs</Label>
                    <p className="text-sm text-gray-600">Activer 2FA pour plus de sécurité</p>
                  </div>
                  <input
                    type="checkbox"
                    {...securityForm.register('twoFactorEnabled')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}