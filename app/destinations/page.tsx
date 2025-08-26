'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Badge } from '@/src/components/ui/badge';
import {
  Search,
  MapPin,
  Star,
  Calendar,
  Users,
  Camera,
  Plane,
  Heart,
  ArrowRight,
  Clock,
  DollarSign,
  Globe,
  Mountain,
  Waves,
  Building,
  TreePine
} from 'lucide-react';
import Header from '@/src/sections/Header';
import Footer from '@/src/sections/Footer';

gsap.registerPlugin(ScrollTrigger);

interface Destination {
  id: string;
  name: string;
  country: string;
  continent: string;
  image: string;
  gallery: string[];
  price: number;
  currency: string;
  duration: string;
  rating: number;
  reviews: number;
  category: 'beach' | 'mountain' | 'city' | 'adventure' | 'cultural';
  highlights: string[];
  description: string;
  bestTime: string;
  activities: string[];
  featured: boolean;
}

const destinations: Destination[] = [
  {
    id: '1',
    name: 'Santorini',
    country: 'Grèce',
    continent: 'Europe',
    image: 'https://images.pexels.com/photos/161815/santorini-oia-greece-water-161815.jpeg',
    gallery: [
      'https://images.pexels.com/photos/161815/santorini-oia-greece-water-161815.jpeg',
      'https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg'
    ],
    price: 1299,
    currency: 'EUR',
    duration: '7 jours',
    rating: 4.9,
    reviews: 2847,
    category: 'beach',
    highlights: ['Couchers de soleil', 'Architecture cyclades', 'Plages volcaniques'],
    description: 'Découvrez la magie de Santorini avec ses villages blancs perchés sur les falaises et ses couchers de soleil légendaires.',
    bestTime: 'Avril - Octobre',
    activities: ['Visite d\'Oia', 'Dégustation de vins', 'Croisière au coucher du soleil'],
    featured: true
  },
  {
    id: '2',
    name: 'Kyoto',
    country: 'Japon',
    continent: 'Asie',
    image: 'https://images.pexels.com/photos/2070033/pexels-photo-2070033.jpeg',
    gallery: [
      'https://images.pexels.com/photos/2070033/pexels-photo-2070033.jpeg',
      'https://images.pexels.com/photos/1440476/pexels-photo-1440476.jpeg'
    ],
    price: 1899,
    currency: 'EUR',
    duration: '10 jours',
    rating: 4.8,
    reviews: 1923,
    category: 'cultural',
    highlights: ['Temples historiques', 'Jardins zen', 'Culture traditionnelle'],
    description: 'Plongez dans l\'ancienne capitale du Japon, entre temples millénaires et traditions préservées.',
    bestTime: 'Mars - Mai, Septembre - Novembre',
    activities: ['Visite des temples', 'Cérémonie du thé', 'Quartier des geishas'],
    featured: true
  },
  {
    id: '3',
    name: 'Bali',
    country: 'Indonésie',
    continent: 'Asie',
    image: 'https://images.pexels.com/photos/2474690/pexels-photo-2474690.jpeg',
    gallery: [
      'https://images.pexels.com/photos/2474690/pexels-photo-2474690.jpeg',
      'https://images.pexels.com/photos/1320684/pexels-photo-1320684.jpeg'
    ],
    price: 999,
    currency: 'EUR',
    duration: '8 jours',
    rating: 4.7,
    reviews: 3421,
    category: 'beach',
    highlights: ['Rizières en terrasses', 'Temples hindous', 'Plages paradisiaques'],
    description: 'L\'île des dieux vous attend avec ses paysages tropicaux, sa spiritualité unique et ses plages de rêve.',
    bestTime: 'Avril - Octobre',
    activities: ['Surf à Uluwatu', 'Visite d\'Ubud', 'Temples de Tanah Lot'],
    featured: false
  },
  {
    id: '4',
    name: 'Patagonie',
    country: 'Argentine/Chili',
    continent: 'Amérique du Sud',
    image: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg',
    gallery: [
      'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg',
      'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg'
    ],
    price: 2299,
    currency: 'EUR',
    duration: '12 jours',
    rating: 4.9,
    reviews: 856,
    category: 'adventure',
    highlights: ['Glaciers millénaires', 'Faune sauvage', 'Paysages grandioses'],
    description: 'Explorez l\'une des dernières frontières sauvages de la planète, entre glaciers et montagnes majestueuses.',
    bestTime: 'Novembre - Mars',
    activities: ['Trekking Torres del Paine', 'Observation des baleines', 'Glacier Perito Moreno'],
    featured: true
  },
  {
    id: '5',
    name: 'Marrakech',
    country: 'Maroc',
    continent: 'Afrique',
    image: 'https://images.pexels.com/photos/739407/pexels-photo-739407.jpeg',
    gallery: [
      'https://images.pexels.com/photos/739407/pexels-photo-739407.jpeg',
      'https://images.pexels.com/photos/2373201/pexels-photo-2373201.jpeg'
    ],
    price: 699,
    currency: 'EUR',
    duration: '5 jours',
    rating: 4.6,
    reviews: 2156,
    category: 'cultural',
    highlights: ['Médina historique', 'Palais somptueux', 'Souks authentiques'],
    description: 'Laissez-vous envoûter par la ville rouge, ses palais fastueux et l\'effervescence de ses souks colorés.',
    bestTime: 'Octobre - Avril',
    activities: ['Visite de la Médina', 'Palais de la Bahia', 'Jardin Majorelle'],
    featured: false
  },
  {
    id: '6',
    name: 'Islande',
    country: 'Islande',
    continent: 'Europe',
    image: 'https://images.pexels.com/photos/1433052/pexels-photo-1433052.jpeg',
    gallery: [
      'https://images.pexels.com/photos/1433052/pexels-photo-1433052.jpeg',
      'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg'
    ],
    price: 1599,
    currency: 'EUR',
    duration: '9 jours',
    rating: 4.8,
    reviews: 1234,
    category: 'adventure',
    highlights: ['Aurores boréales', 'Geysers', 'Cascades spectaculaires'],
    description: 'Terre de feu et de glace, l\'Islande vous offre des paysages à couper le souffle et des phénomènes naturels uniques.',
    bestTime: 'Juin - Septembre',
    activities: ['Route du Cercle d\'Or', 'Blue Lagoon', 'Chasse aux aurores'],
    featured: true
  }
];

const categories = [
  { id: 'all', name: 'Toutes', icon: Globe },
  { id: 'beach', name: 'Plages', icon: Waves },
  { id: 'mountain', name: 'Montagnes', icon: Mountain },
  { id: 'city', name: 'Villes', icon: Building },
  { id: 'adventure', name: 'Aventure', icon: TreePine },
  { id: 'cultural', name: 'Culture', icon: Camera }
];

export default function DestinationsPage() {
  const [filteredDestinations, setFilteredDestinations] = useState<Destination[]>(destinations);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'name'>('rating');
  const [favorites, setFavorites] = useState<string[]>([]);

  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      // Header animation
      gsap.from(headerRef.current, {
        opacity: 0,
        y: -50,
        duration: 1,
        ease: "power3.out"
      });


      // Cards animation
      cardsRef.current.forEach((card, index) => {
        if (card) {
          gsap.from(card, {
            scrollTrigger: {
              trigger: card,
              start: "top bottom-=100",
              toggleActions: "play none none reverse"
            },
            opacity: 0,
            y: 60,
            duration: 0.8,
            delay: index * 0.1,
            ease: "power3.out"
          });
        }
      });

      ScrollTrigger.refresh();
    }, 100);

    return () => clearTimeout(timer);
  }, [filteredDestinations]);

  useEffect(() => {
    let filtered = destinations;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(dest => dest.category === selectedCategory);
    }

    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(dest =>
        dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dest.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dest.continent.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price - b.price;
        case 'rating':
          return b.rating - a.rating;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredDestinations(filtered);
  }, [searchQuery, selectedCategory, sortBy]);

  const toggleFavorite = (destinationId: string) => {
    setFavorites(prev =>
      prev.includes(destinationId)
        ? prev.filter(id => id !== destinationId)
        : [...prev, destinationId]
    );
  };

  const getCategoryIcon = (category: string) => {
    const categoryData = categories.find(cat => cat.id === category);
    return categoryData ? categoryData.icon : Globe;
  };

  const featuredDestinations = destinations.filter(dest => dest.featured);

  return (
    <div>
        <Header />
        <div className="min-h-screen py-10 bg-gradient-to-br from-green-50 to-blue-100">
        {/* Hero Header */}
        <div 
            ref={headerRef}
            className="relative py-20 px-4 md:px-6 lg:px-8 bg-gradient-to-r from-green-600 to-blue-600"
        >
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-full px-4 py-2 mb-6">
                <Plane className="h-5 w-5 text-white" />
                <span className="text-white font-medium">DNC Group</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Explorez le Monde
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
                Découvrez des destinations extraordinaires et créez des souvenirs inoubliables avec nos voyages sur mesure
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-blue-700 hover:bg-blue-600 text-white">
                <Calendar className="mr-2 h-5 w-5" />
                Planifier mon voyage
                </Button>
                <Button size="lg" className="border-green bg-green-800 text-white hover:bg-white hover:text-green-600">
                <Camera className="mr-2 h-5 w-5" />
                Voir la galerie
                </Button>
            </div>
            </div>
        </div>

        {/* Featured Destinations */}
        <div 
            
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10 mb-16"
        >
            <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="flex items-center gap-3 mb-6">
                <Star className="h-6 w-6 text-yellow-500" />
                <h2 className="text-2xl font-bold text-gray-900">Destinations Coup de Cœur</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredDestinations.slice(0, 3).map((destination) => (
                <div
                    key={destination.id}
                    className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 p-1"
                >
                    <div className="relative h-48 bg-white rounded-lg overflow-hidden">
                    <img
                        src={destination.image}
                        alt={destination.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                        <h3 className="text-lg font-bold">{destination.name}</h3>
                        <p className="text-sm opacity-90">{destination.country}</p>
                    </div>
                    <div className="absolute top-4 right-4">
                        <Badge className="bg-green-500 text-white">
                        À partir de {destination.price}€
                        </Badge>
                    </div>
                    </div>
                </div>
                ))}
            </div>
            </div>
        </div>

        {/* Filters and Search */}
        <div 
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12"
        >
            <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex flex-col lg:flex-row gap-6 items-center">
                {/* Search */}
                <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                    type="text"
                    placeholder="Rechercher une destination..."
                    className="pl-10 border-gray-200 focus:border-blue-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                </div>

                {/* Category Filters */}
                <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                    const Icon = category.icon;
                    return (
                    <Button
                        key={category.id}
                        variant={selectedCategory === category.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedCategory(category.id)}
                        className={`${
                        selectedCategory === category.id
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'border-gray-200 text-gray-600 hover:border-blue-500 hover:text-blue-600'
                        }`}
                    >
                        <Icon className="h-4 w-4 mr-2" />
                        {category.name}
                    </Button>
                    );
                })}
                </div>

                {/* Sort */}
                <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="rounded-md border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                <option value="rating">Mieux notées</option>
                <option value="price">Prix croissant</option>
                <option value="name">Nom A-Z</option>
                </select>
            </div>
            </div>
        </div>

        {/* Destinations Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDestinations.map((destination, index) => {
                const CategoryIcon = getCategoryIcon(destination.category);
                const isFavorite = favorites.includes(destination.id);
                
                return (
                <div
                    key={destination.id}
                    ref={el => { cardsRef.current[index] = el as HTMLDivElement }}
                    className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                >
                    {/* Image */}
                    <div className="relative h-64 overflow-hidden">
                    <img
                        src={destination.image}
                        alt={destination.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    
                    {/* Favorite Button */}
                    <button
                        onClick={() => toggleFavorite(destination.id)}
                        className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                    >
                        <Heart className={`h-5 w-5 ${isFavorite ? 'text-red-500 fill-current' : 'text-white'}`} />
                    </button>

                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-full px-3 py-1">
                        <CategoryIcon className="h-4 w-4 text-white" />
                        <span className="text-white text-sm font-medium capitalize">{destination.category}</span>
                        </div>
                    </div>

                    {/* Rating */}
                    <div className="absolute bottom-4 left-4">
                        <div className="flex items-center gap-1 bg-white/20 backdrop-blur-md rounded-full px-3 py-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-white text-sm font-medium">{destination.rating}</span>
                        <span className="text-white/80 text-xs">({destination.reviews})</span>
                        </div>
                    </div>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                        <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{destination.name}</h3>
                        <div className="flex items-center gap-1 text-gray-600">
                            <MapPin className="h-4 w-4" />
                            <span className="text-sm">{destination.country}</span>
                        </div>
                        </div>
                        <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">
                            {destination.price}€
                        </div>
                        <div className="text-sm text-gray-500">{destination.duration}</div>
                        </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {destination.description}
                    </p>

                    {/* Highlights */}
                    <div className="flex flex-wrap gap-2 mb-4">
                        {destination.highlights.slice(0, 2).map((highlight, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                            {highlight}
                        </Badge>
                        ))}
                        {destination.highlights.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                            +{destination.highlights.length - 2}
                        </Badge>
                        )}
                    </div>

                    {/* Best Time */}
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                        <Clock className="h-4 w-4" />
                        <span>Meilleure période: {destination.bestTime}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                        <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                        <ArrowRight className="mr-2 h-4 w-4" />
                        Découvrir
                        </Button>
                        <Button variant="outline" size="icon" className="border-gray-200 hover:border-blue-500">
                        <Users className="h-4 w-4" />
                        </Button>
                    </div>
                    </div>
                </div>
                );
            })}
            </div>

            {/* No Results */}
            {filteredDestinations.length === 0 && (
            <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune destination trouvée</h3>
                <p className="text-gray-600 mb-6">Essayez de modifier vos critères de recherche</p>
                <Button 
                onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                }}
                variant="outline"
                >
                Réinitialiser les filtres
                </Button>
            </div>
            )}
        </div>

        </div>
        {/* CTA Section */}
        <div className="bg-gradient-to-r from-white to-white py-16">
            <div className="max-w-4xl mx-auto text-center px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
                Prêt pour l'aventure ?
            </h2>
            <p className="text-xl text-gray-500 mb-8">
                Nos experts voyage sont là pour créer votre expérience sur mesure
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-green-700 text-white hover:bg-gray-100 hover:text-green-800">
                <Users className="mr-2 h-5 w-5" />
                Parler à un expert
                </Button>
                <Button size="lg" className="border-white bg-blue-700 text-white hover:bg-blue-900">
                <DollarSign className="mr-2 h-5 w-5" />
                Demander un devis
                </Button>
            </div>
            </div>
        </div>
        <Footer />
    </div>
  );
}