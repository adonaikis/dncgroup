'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  CreditCard, 
  Plus, 
  TrendingUp,
  Clock,
  CheckCircle,
  Eye,
  Receipt
} from 'lucide-react';
import ResponsiveTable, { TableColumn } from '../../components/TableResponsive';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';

interface Payment {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  type: string;
  method: string;
  status: string;
  paidAt?: string;
  description?: string;
  createdAt: string;
  booking: {
    destination: string;
    client: {
      nom: string;
      prenom: string;
      email: string;
    };
  };
  invoice?: {
    invoiceNumber: string;
    status: string;
  };
}

export default function PaymentsPage() {
  const { hasPermission } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPayments: 0,
    completedPayments: 0,
    pendingPayments: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    fetchPayments();
    fetchStats();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/payments');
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

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/payments/stats');
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'advance': return 'bg-blue-100 text-blue-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'final': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'card': return '💳';
      case 'cash': return '💵';
      case 'transfer': return '🏦';
      case 'mobile_money': return '📱';
      default: return '💰';
    }
  };

  const paymentColumns: TableColumn[] = [
    {
      key: 'reference',
      label: 'Paiement',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center text-white">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{value}</div>
            <div className="text-sm text-gray-500">{row.booking.destination}</div>
          </div>
        </div>
      )
    },
    {
      key: 'booking',
      label: 'Client',
      render: (value) => (
        <div>
          <div className="font-medium text-gray-900">{value.client.prenom} {value.client.nom}</div>
          <div className="text-sm text-gray-500">{value.client.email}</div>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Montant',
      sortable: true,
      render: (value, row) => (
        <div className="text-right">
          <div className="font-semibold text-gray-900">{value.toLocaleString()} {row.currency}</div>
          <div className="text-sm text-gray-500 flex items-center justify-end gap-1">
            <span>{getMethodIcon(row.method)}</span>
            {row.method}
          </div>
        </div>
      )
    },
    {
      key: 'type',
      label: 'Type',
      render: (value) => (
        <Badge className={getTypeColor(value)}>
          {value === 'advance' ? 'Avance' : value === 'partial' ? 'Partiel' : 'Final'}
        </Badge>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value: 'pending' | 'completed' | 'failed' | 'cancelled') => {
        const colors = {
          pending: 'bg-yellow-100 text-yellow-800',
          completed: 'bg-green-100 text-green-800',
          failed: 'bg-red-100 text-red-800',
          cancelled: 'bg-gray-100 text-gray-800'
        };
        return (
          <Badge className={colors[value] || 'bg-gray-100 text-gray-800'}>
            {value === 'completed' ? 'Payé' : value === 'pending' ? 'En attente' : value}
          </Badge>
        );
      }
    },
    {
      key: 'invoice',
      label: 'Facture',
      render: (value) => value ? (
        <div className="text-center">
          <Badge variant="outline" className="text-xs">
            {value.invoiceNumber}
          </Badge>
        </div>
      ) : (
        <span className="text-gray-400">-</span>
      )
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString('fr-FR')
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des paiements</h1>
          <p className="text-gray-600 mt-1">Suivez tous les paiements et générez des factures</p>
        </div>
        {hasPermission('bookings.update') && (
          <Button className="bg-green-600 hover:bg-green-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Nouveau paiement
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total paiements</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPayments}</p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Paiements confirmés</p>
                <p className="text-2xl font-bold text-green-600">{stats.completedPayments}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingPayments}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenus totaux</p>
                <p className="text-2xl font-bold text-purple-600">${stats.totalRevenue.toLocaleString()}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Historique des paiements</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveTable
            data={payments}
            columns={paymentColumns}
            loading={loading}
            searchPlaceholder="Rechercher par référence, client ou destination..."
            onEdit={hasPermission('bookings.update') ? (payment) => console.log('Edit payment:', payment) : undefined}
            onView={(payment) => console.log('View payment:', payment)}
            emptyMessage="Aucun paiement trouvé"
            customActions={[
              {
                label: "Voir facture",
                icon: <Receipt className="w-4 h-4" />,
                onClick: (payment) => console.log('View invoice:', payment)
              },
              {
                label: "Voir réservation",
                icon: <Eye className="w-4 h-4" />,
                onClick: (payment) => console.log('View booking:', payment)
              }
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}