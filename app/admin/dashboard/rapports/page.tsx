'use client';

import React, { useState} from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { 
  FileText, 
  Download, 
  Calendar,
  Filter,
  Users,
  Plane,
  DollarSign,
  BarChart3,
  Activity,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';

interface ReportData {
  title: string;
  description: string;
  type: string;
  data: any;
  generatedAt: string;
}

export default function ReportsPage() {
  const { hasPermission } = useAuth();
  const [reports, setReports] = useState<ReportData[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    from: '',
    to: ''
  });

  const reportTypes = [
    {
      id: 'bookings',
      title: 'Rapport des Réservations',
      description: 'Analyse complète des réservations par période',
      icon: Plane,
      color: 'bg-blue-500'
    },
    {
      id: 'revenue',
      title: 'Rapport Financier',
      description: 'Revenus et performances financières',
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      id: 'clients',
      title: 'Rapport Clients',
      description: 'Analyse de la base client et satisfaction',
      icon: Users,
      color: 'bg-purple-500'
    },
    {
      id: 'destinations',
      title: 'Rapport Destinations',
      description: 'Performance des destinations proposées',
      icon: BarChart3,
      color: 'bg-orange-500'
    }
  ];

  const generateReport = async (type: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type,
        ...(dateRange.from && { dateFrom: dateRange.from }),
        ...(dateRange.to && { dateTo: dateRange.to })
      });

      const response = await fetch(`/api/admin/reports?${params}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        Swal.fire({
          title: 'Rapport généré!',
          text: 'Le rapport a été généré avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        });
        
        // Télécharger le rapport
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rapport-${type}-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      Swal.fire('Erreur', 'Erreur lors de la génération du rapport', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!hasPermission('reports.read')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour voir les rapports.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rapports & Analyses</h1>
          <p className="text-gray-600 mt-1">Générez des rapports détaillés sur votre activité</p>
        </div>
        <Button variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualiser
        </Button>
      </div>

      {/* Date Range Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-blue-600" />
            Filtres de période
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="dateFrom">Date de début</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="dateTo">Date de fin</Label>
              <Input
                id="dateTo"
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <Button variant="outline" className="w-full">
                <Filter className="w-4 h-4 mr-2" />
                Appliquer les filtres
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportTypes.map((report) => {
          const Icon = report.icon;
          return (
            <Card key={report.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg ${report.color} flex items-center justify-center text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {report.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {report.description}
                    </p>
                    <Button
                      onClick={() => generateReport(report.id)}
                      disabled={loading}
                      className="bg-gray-900 hover:bg-gray-800 text-white"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Générer le rapport
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Rapports générés</p>
                <p className="text-2xl font-bold text-gray-900">24</p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ce mois</p>
                <p className="text-2xl font-bold text-green-600">8</p>
              </div>
              <Calendar className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Automatiques</p>
                <p className="text-2xl font-bold text-purple-600">12</p>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Taille totale</p>
                <p className="text-2xl font-bold text-orange-600">2.4 GB</p>
              </div>
              <Download className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Rapports récents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'Rapport mensuel - Décembre 2024', type: 'Réservations', date: '2024-12-01', size: '2.1 MB' },
              { name: 'Analyse financière Q4', type: 'Revenus', date: '2024-11-30', size: '1.8 MB' },
              { name: 'Performance destinations', type: 'Destinations', date: '2024-11-28', size: '3.2 MB' },
            ].map((report, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="font-medium text-gray-900">{report.name}</p>
                    <p className="text-sm text-gray-600">{report.type} • {report.date} • {report.size}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}