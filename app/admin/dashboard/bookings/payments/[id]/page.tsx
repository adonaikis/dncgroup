'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Textarea } from '@/src/components/ui/textarea';
import { 
  ArrowLeft, 
  Plus, 
  CreditCard, 
  DollarSign,
  Receipt,
  Send,
  Loader2,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import ResponsiveTable, { TableColumn } from '../../../../components/TableResponsive';
import Swal from 'sweetalert2';

interface BookingDetail {
  id: string;
  destination: string;
  montantTotal: number;
  montantPaye: number;
  devise: string;
  client: {
    nom: string;
    prenom: string;
    email: string;
    phone: string;
  };
}

interface Payment {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  type: string;
  method: string;
  status: string;
  paidAt?: string;
  createdAt: string;
  invoice?: {
    invoiceNumber: string;
    status: string;
  };
}

export default function BookingPaymentsPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    type: 'advance',
    method: 'cash',
    description: ''
  });

  useEffect(() => {
    if (params.id) {
      fetchBookingDetails(params.id as string);
      fetchPayments(params.id as string);
    }
  }, [params.id]);

  const fetchBookingDetails = async (bookingId: string) => {
    try {
      const response = await fetch(`/api/admin/bookings/${bookingId}`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setBooking(data.data.booking);
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
    }
  };

  const fetchPayments = async (bookingId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/payments?bookingId=${bookingId}`, { credentials: 'include' });
      const data = await response.json();
      if (data.success) {
        setPayments(data.data.payments);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPayment = async () => {
    if (!booking) return;

    const amount = parseFloat(paymentForm.amount);
    if (isNaN(amount) || amount <= 0) {
      Swal.fire('Erreur', 'Montant invalide', 'error');
      return;
    }

    const remainingAmount = booking.montantTotal - booking.montantPaye;
    if (amount > remainingAmount) {
      Swal.fire('Erreur', 'Le montant dépasse le solde restant', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admin/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          amount,
          type: paymentForm.type,
          method: paymentForm.method,
          description: paymentForm.description
        })
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire('Succès!', 'Paiement enregistré et facture générée', 'success');
        setShowAddPayment(false);
        setPaymentForm({ amount: '', type: 'advance', method: 'cash', description: '' });
        fetchBookingDetails(booking.id);
        fetchPayments(booking.id);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      Swal.fire('Erreur', error instanceof Error ? error.message : 'Une erreur est survenue', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const paymentColumns: TableColumn[] = [
    {
      key: 'reference',
      label: 'Référence',
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.description}</div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Montant',
      render: (value, row) => (
        <div className="text-right">
          <div className="font-semibold text-gray-900">{value.toLocaleString()} {row.currency}</div>
          <div className="text-sm text-gray-500">{row.method}</div>
        </div>
      )
    },
    {
      key: 'type',
      label: 'Type',
      render: (value: 'advance' | 'partial' | 'final') => {
        const colors = {
          advance: 'bg-blue-100 text-blue-800',
          partial: 'bg-yellow-100 text-yellow-800',
          final: 'bg-green-100 text-green-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value === 'advance' ? 'Avance' : value === 'partial' ? 'Partiel' : 'Final'}
          </Badge>
        );
      }
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value: 'pending' | 'completed' | 'failed' ) => {
        const colors = {
          pending: 'bg-yellow-100 text-yellow-800',
          completed: 'bg-green-100 text-green-800',
          failed: 'bg-red-100 text-red-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value === 'completed' ? 'Payé' : value === 'pending' ? 'En attente' : value}
          </Badge>
        );
      }
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  if (!booking) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const remainingAmount = booking.montantTotal - booking.montantPaye;
  const paymentProgress = (booking.montantPaye / booking.montantTotal) * 100;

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
          <h1 className="text-2xl font-bold text-gray-900">Paiements - {booking.destination}</h1>
          <p className="text-gray-600">Client: {booking.client.prenom} {booking.client.nom}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Résumé des paiements */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progression */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Progression des paiements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{booking.montantTotal.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Total</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-600">{booking.montantPaye.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Payé</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-600">{remainingAmount.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">Restant</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progression</span>
                  <span>{paymentProgress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${paymentProgress}%` }}
                  />
                </div>
              </div>

              {remainingAmount > 0 && (
                <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <span className="text-sm text-yellow-800">
                    Il reste {remainingAmount.toLocaleString()} {booking.devise} à encaisser
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Liste des paiements */}
          <Card>
            <CardHeader>
              <CardTitle>Historique des paiements</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveTable
                data={payments}
                columns={paymentColumns}
                loading={loading}
                searchPlaceholder="Rechercher un paiement..."
                emptyMessage="Aucun paiement enregistré"
                customActions={[
                  {
                    label: "Voir facture",
                    icon: <Receipt className="w-4 h-4" />,
                    onClick: (payment) => console.log('View invoice:', payment)
                  }
                ]}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Ajouter un paiement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                Nouveau paiement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!showAddPayment ? (
                <Button 
                  onClick={() => setShowAddPayment(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={remainingAmount <= 0}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Enregistrer un paiement
                </Button>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Montant *</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      max={remainingAmount}
                      placeholder={`Max: ${remainingAmount}`}
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="type">Type de paiement</Label>
                    <select
                      id="type"
                      value={paymentForm.type}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, type: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                    >
                      <option value="advance">Avance</option>
                      <option value="partial">Paiement partiel</option>
                      <option value="final">Solde final</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="method">Méthode</Label>
                    <select
                      id="method"
                      value={paymentForm.method}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, method: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                    >
                      <option value="cash">Espèces</option>
                      <option value="card">Carte bancaire</option>
                      <option value="transfer">Virement</option>
                      <option value="mobile_money">Mobile Money</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Description du paiement..."
                      value={paymentForm.description}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, description: e.target.value }))}
                      className="mt-1"
                      rows={2}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleAddPayment}
                      disabled={isSubmitting || !paymentForm.amount}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Enregistrer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowAddPayment(false)}
                    >
                      Annuler
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle>Informations client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Nom</p>
                <p className="text-gray-900">{booking.client.prenom} {booking.client.nom}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="text-gray-900">{booking.client.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Téléphone</p>
                <p className="text-gray-900">{booking.client.phone}</p>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => {
                  // Envoyer rappel de paiement
                  Swal.fire({
                    title: 'Envoyer un rappel?',
                    text: 'Un email et SMS seront envoyés au client',
                    icon: 'question',
                    showCancelButton: true,
                    confirmButtonText: 'Envoyer',
                    cancelButtonText: 'Annuler'
                  }).then((result) => {
                    if (result.isConfirmed) {
                      // API call pour envoyer rappel
                      Swal.fire('Envoyé!', 'Rappel envoyé au client', 'success');
                    }
                  });
                }}
              >
                <Send className="w-4 h-4 mr-2" />
                Rappel de paiement
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}