'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Textarea } from '@/src/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  MapPin, 
  DollarSign, 
  Camera,
  Star,
  Plus,
  X
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import Swal from 'sweetalert2';

const updateDestinationSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  country: z.string().min(2, 'Le pays doit contenir au moins 2 caractères'),
  continent: z.string().min(2, 'Le continent doit contenir au moins 2 caractères'),
  description: z.string().optional(),
  image: z.string().url('URL d\'image invalide').optional(),
  price: z.number().positive('Le prix doit être positif'),
  currency: z.string(),
  duration: z.string().optional(),
  category: z.enum(['beach', 'mountain', 'city', 'adventure', 'cultural']),
  bestTime: z.string().optional(),
  featured: z.boolean(),
  isActive: z.boolean(),
});

type UpdateDestinationFormData = z.infer<typeof updateDestinationSchema>;

export default function EditDestinationPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [activities, setActivities] = useState<string[]>([]);
  const [gallery, setGallery] = useState<string[]>([]);
  const [newHighlight, setNewHighlight] = useState('');
  const [newActivity, setNewActivity] = useState('');
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  const form = useForm<UpdateDestinationFormData>({
    resolver: zodResolver(updateDestinationSchema),
  });

  useEffect(() => {
    if (params.id) {
      fetchDestination(params.id as string);
    }
  }, [params.id]);

  const fetchDestination = async (id: string) => {
    try {
      setIsLoadingData(true);
      const response = await fetch(`/api/admin/destinations/${id}`, { credentials: 'include' });
      const data = await response.json();

      if (data.success) {
        const destination = data.data.destination;
        form.reset({
          name: destination.name,
          country: destination.country,
          continent: destination.continent,
          description: destination.description || '',
          image: destination.image || '',
          price: destination.price,
          currency: destination.currency,
          duration: destination.duration || '',
          category: destination.category,
          bestTime: destination.bestTime || '',
          featured: destination.featured,
          isActive: destination.isActive,
        });
        setHighlights(destination.highlights || []);
        setActivities(destination.activities || []);
        setGallery(destination.gallery || []);
      } else {
        Swal.fire({
          title: 'Erreur',
          text: data.message,
          icon: 'error'
        }).then(() => {
          router.push('/admin/dashboard/destinations');
        });
      }
    } catch (error) {
      console.error('Error fetching destination:', error);
      Swal.fire({
        title: 'Erreur',
        text: 'Impossible de charger les données de la destination',
        icon: 'error'
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  if (!hasPermission('destinations.update')) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h2>
          <p className="text-gray-600">Vous n'avez pas les permissions pour modifier des destinations.</p>
        </div>
      </div>
    );
  }

  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  const addHighlight = () => {
    if (newHighlight.trim()) {
      setHighlights([...highlights, newHighlight.trim()]);
      setNewHighlight('');
    }
  };

  const removeHighlight = (index: number) => {
    setHighlights(highlights.filter((_, i) => i !== index));
  };

  const addActivity = () => {
    if (newActivity.trim()) {
      setActivities([...activities, newActivity.trim()]);
      setNewActivity('');
    }
  };

  const removeActivity = (index: number) => {
    setActivities(activities.filter((_, i) => i !== index));
  };

  const addGalleryImage = () => {
    if (newGalleryUrl.trim()) {
      setGallery([...gallery, newGalleryUrl.trim()]);
      setNewGalleryUrl('');
    }
  };

  const removeGalleryImage = (index: number) => {
    setGallery(gallery.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: UpdateDestinationFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/admin/destinations/edit/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          highlights,
          activities,
          gallery
        })
      });

      const result = await response.json();

      if (result.success) {
        Swal.fire({
          title: 'Succès!',
          text: 'Destination mise à jour avec succès',
          icon: 'success',
          confirmButtonColor: '#3B82F6'
        }).then(() => {
          router.push(`/admin/dashboard/destinations/${params.id}`);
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
          <h1 className="text-2xl font-bold text-gray-900">Modifier la destination</h1>
          <p className="text-gray-600">Modifiez les informations de la destination</p>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  Informations générales
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Nom de la destination *</Label>
                    <Input
                      id="name"
                      {...form.register('name')}
                      placeholder="Santorini"
                      className="mt-1"
                    />
                    {form.formState.errors.name && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="country">Pays *</Label>
                    <Input
                      id="country"
                      {...form.register('country')}
                      placeholder="Grèce"
                      className="mt-1"
                    />
                    {form.formState.errors.country && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.country.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="continent">Continent *</Label>
                    <select
                      id="continent"
                      {...form.register('continent')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="">Sélectionner un continent</option>
                      <option value="Europe">Europe</option>
                      <option value="Asie">Asie</option>
                      <option value="Afrique">Afrique</option>
                      <option value="Amérique du Nord">Amérique du Nord</option>
                      <option value="Amérique du Sud">Amérique du Sud</option>
                      <option value="Océanie">Océanie</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="category">Catégorie *</Label>
                    <select
                      id="category"
                      {...form.register('category')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="beach">Plage</option>
                      <option value="mountain">Montagne</option>
                      <option value="city">Ville</option>
                      <option value="adventure">Aventure</option>
                      <option value="cultural">Culturel</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    placeholder="Décrivez cette magnifique destination..."
                    className="mt-1"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="image">Image principale (URL)</Label>
                  <Input
                    id="image"
                    {...form.register('image')}
                    placeholder="https://example.com/image.jpg"
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Tarification et durée
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="price">Prix *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      {...form.register('price', { valueAsNumber: true })}
                      placeholder="1299.00"
                      className="mt-1"
                    />
                    {form.formState.errors.price && (
                      <p className="text-red-500 text-sm mt-1">{form.formState.errors.price.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="currency">Devise</Label>
                    <select
                      id="currency"
                      {...form.register('currency')}
                      className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-blue-500"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="CDF">CDF</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="duration">Durée</Label>
                    <Input
                      id="duration"
                      {...form.register('duration')}
                      placeholder="7 jours"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="bestTime">Meilleure période</Label>
                  <Input
                    id="bestTime"
                    {...form.register('bestTime')}
                    placeholder="Avril - Octobre"
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Points forts */}
            <Card>
              <CardHeader>
                <CardTitle>Points forts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    placeholder="Ajouter un point fort..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())}
                  />
                  <Button type="button" onClick={addHighlight} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {highlights.map((highlight, index) => (
                    <div key={index} className="flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                      <span className="text-sm">{highlight}</span>
                      <button
                        type="button"
                        onClick={() => removeHighlight(index)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Activités */}
            <Card>
              <CardHeader>
                <CardTitle>Activités</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newActivity}
                    onChange={(e) => setNewActivity(e.target.value)}
                    placeholder="Ajouter une activité..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addActivity())}
                  />
                  <Button type="button" onClick={addActivity} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activities.map((activity, index) => (
                    <div key={index} className="flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full">
                      <span className="text-sm">{activity}</span>
                      <button
                        type="button"
                        onClick={() => removeActivity(index)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Paramètres et galerie */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-600" />
                  Paramètres
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive" className="text-sm font-medium">
                    Destination active
                  </Label>
                  <input
                    type="checkbox"
                    id="isActive"
                    {...form.register('isActive')}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="featured" className="text-sm font-medium">
                    Destination vedette
                  </Label>
                  <input
                    type="checkbox"
                    id="featured"
                    {...form.register('featured')}
                    className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Galerie */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-purple-600" />
                  Galerie
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="URL de l'image..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addGalleryImage())}
                  />
                  <Button type="button" onClick={addGalleryImage} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {gallery.map((imageUrl, index) => (
                    <div key={index} className="relative group">
                      <img 
                        src={imageUrl} 
                        alt={`Gallery ${index + 1}`}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="mt-6">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder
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