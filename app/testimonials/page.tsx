'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Star, 
  Quote, 
  ChevronLeft, 
  ChevronRight,
  MapPin,
  Calendar,
  Users,
  Heart,
  Camera,
  Plane,
  Globe,
  ArrowRight
} from 'lucide-react';
import Header from '@/src/sections/Header';
import Footer from '@/src/sections/Footer';


const TestimonialsPage = () => {
  const heroRef = useRef(null);
  const testimonialsRef = useRef(null);
  const galleryRef = useRef(null);
  const ctaRef = useRef(null);
  
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero animations
      const heroTl = gsap.timeline();
      heroTl
        .fromTo('.hero-title', 
          { opacity: 0, y: 100, scale: 0.8 },
          { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }
        )
        .fromTo('.hero-subtitle',
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
          '-=0.6'
        )
        .fromTo('.hero-stats .stat-item',
          { opacity: 0, y: 80, scale: 0.8 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.1, ease: 'back.out(1.7)' },
          '-=0.4'
        );


      // Testimonials animation
      gsap.fromTo('.testimonial-card',
        { y: 100, opacity: 0, scale: 0.8 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: testimonialsRef.current,
            start: 'top 70%',
          }
        }
      );

      // Gallery animation
      gsap.fromTo('.gallery-item',
        { y: 80, opacity: 0, scale: 0.8 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: galleryRef.current,
            start: 'top 70%',
          }
        }
      );

    }, [heroRef, testimonialsRef, galleryRef]);

    return () => ctx.revert();
  }, []);

  const testimonials = [
    {
      id: 1,
      name: 'Marie Dubois',
      location: 'Paris, France',
      destination: 'Bali, Indonésie',
      rating: 5,
      date: 'Septembre 2024',
      image: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=400',
      testimonial: 'Un voyage absolument magique ! L\'équipe de DNC Travel a organisé chaque détail à la perfection. De l\'hébergement paradisiaque aux excursions authentiques, tout était parfait. Je recommande vivement !',
      highlights: ['Service exceptionnel', 'Organisation parfaite', 'Expérience inoubliable']
    },
    {
      id: 2,
      name: 'Jean-Pierre Martin',
      location: 'Lyon, France',
      destination: 'Japon',
      rating: 5,
      date: 'Août 2024',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400',
      testimonial: 'Première fois au Japon et quelle découverte ! Grâce à DNC Travel, j\'ai pu vivre une expérience culturelle authentique. Les guides locaux étaient fantastiques et les hébergements de qualité exceptionnelle.',
      highlights: ['Guides experts', 'Culture authentique', 'Hébergements premium']
    },
    {
      id: 3,
      name: 'Sophie Laurent',
      location: 'Marseille, France',
      destination: 'Maldives',
      rating: 5,
      date: 'Juillet 2024',
      image: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=400',
      testimonial: 'Lune de miel de rêve aux Maldives ! DNC Travel a su créer des moments magiques avec des attentions particulières. Le resort était somptueux et le service client irréprochable du début à la fin.',
      highlights: ['Lune de miel parfaite', 'Attentions spéciales', 'Resort de luxe']
    },
    {
      id: 4,
      name: 'Thomas Rousseau',
      location: 'Toulouse, France',
      destination: 'Pérou',
      rating: 5,
      date: 'Juin 2024',
      image: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=400',
      testimonial: 'Aventure extraordinaire au Pérou ! Le trek du Machu Picchu organisé par DNC Travel était parfaitement planifié. Guides professionnels, équipement de qualité, et souvenirs pour la vie !',
      highlights: ['Aventure unique', 'Guides professionnels', 'Organisation parfaite']
    },
    {
      id: 5,
      name: 'Isabelle Moreau',
      location: 'Bordeaux, France',
      destination: 'Thaïlande',
      rating: 5,
      date: 'Mai 2024',
      image: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=400',
      testimonial: 'Voyage en famille réussi en Thaïlande ! DNC Travel a su adapter l\'itinéraire pour nos enfants tout en gardant l\'authenticité. Activités variées, hébergements familiaux parfaits, service client au top !',
      highlights: ['Voyage familial', 'Activités adaptées', 'Service personnalisé']
    },
    {
      id: 6,
      name: 'Alexandre Durand',
      location: 'Nice, France',
      destination: 'Islande',
      rating: 5,
      date: 'Avril 2024',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400',
      testimonial: 'L\'Islande en hiver, un rêve devenu réalité ! DNC Travel a organisé un circuit exceptionnel avec aurores boréales, sources chaudes et paysages à couper le souffle. Une expérience unique !',
      highlights: ['Aurores boréales', 'Paysages uniques', 'Circuit exceptionnel']
    }
  ];

  const galleryImages = [
    { src: 'https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=600', location: 'Bali' },
    { src: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=600', location: 'Japon' },
    { src: 'https://images.pexels.com/photos/3785077/pexels-photo-3785077.jpeg?auto=compress&cs=tinysrgb&w=600', location: 'Maldives' },
    { src: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=600', location: 'Pérou' },
    { src: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=600', location: 'Thaïlande' },
    { src: 'https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=600', location: 'Islande' }
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section ref={heroRef} className="relative bg-gradient-to-r from-green-600 to-blue-800 pt-8 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(34,197,94,0.1),transparent_50%)]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
          <div className="text-center space-y-8 mb-16">
            <motion.div className="hero-title">
              <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight">
                Avis{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
                  Clients
                </span>
              </h1>
            </motion.div>

            <div className="hero-subtitle">
              <p className="text-2xl lg:text-3xl text-blue-200 font-light max-w-4xl mx-auto">
                Découvrez les témoignages de nos voyageurs satisfaits
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Featured Testimonial Carousel */}
      <section className="py-24 bg-blue-100">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-600 e px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Quote className="h-4 w-4" />
              <span>Témoignages</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Ce que disent nos clients
            </h2>
          </motion.div>

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-3xl p-8 lg:p-12 shadow-2xl"
              >
                <div className="grid lg:grid-cols-2 gap-8 items-center">
                  <div className="space-y-6">
                    <div className="flex items-center space-x-1 mb-4">
                      {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                        <Star key={i} className="h-6 w-6 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    
                    <Quote className="h-12 w-12 text-blue-200" />
                    
                    <p className="text-xl text-gray-700 leading-relaxed italic">
                      "{testimonials[currentTestimonial].testimonial}"
                    </p>
                    
                    <div className="flex flex-wrap gap-2">
                      {testimonials[currentTestimonial].highlights.map((highlight, idx) => (
                        <span key={idx} className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm">
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-center lg:text-right">
                    <img
                      src={testimonials[currentTestimonial].image}
                      alt={testimonials[currentTestimonial].name}
                      className="w-32 h-32 rounded-full mx-auto lg:ml-auto lg:mr-0 mb-4 object-cover shadow-lg"
                    />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {testimonials[currentTestimonial].name}
                    </h3>
                    <div className="space-y-2 text-gray-600">
                      <div className="flex items-center justify-center lg:justify-end space-x-2">
                        <MapPin className="h-4 w-4" />
                        <span>{testimonials[currentTestimonial].location}</span>
                      </div>
                      <div className="flex items-center justify-center lg:justify-end space-x-2">
                        <Plane className="h-4 w-4" />
                        <span>{testimonials[currentTestimonial].destination}</span>
                      </div>
                      <div className="flex items-center justify-center lg:justify-end space-x-2">
                        <Calendar className="h-4 w-4" />
                        <span>{testimonials[currentTestimonial].date}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <button
              onClick={prevTestimonial}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
            >
              <ChevronLeft className="h-6 w-6 text-gray-600" />
            </button>
            <button
              onClick={nextTestimonial}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
            >
              <ChevronRight className="h-6 w-6 text-gray-600" />
            </button>

            {/* Dots Indicator */}
            <div className="flex justify-center space-x-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial ? 'bg-blue-600 w-8' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* All Testimonials Grid */}
      <section ref={testimonialsRef} className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Tous nos témoignages
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Découvrez l'ensemble des retours de nos clients satisfaits
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={testimonial.id} className="testimonial-card">
                <motion.div
                  className="bg-gray-50 rounded-3xl p-6 h-full hover:shadow-xl transition-all duration-500 border border-gray-100"
                  whileHover={{ y: -10, scale: 1.02 }}
                >
                  <div className="flex items-center space-x-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  
                  <p className="text-gray-700 mb-6 leading-relaxed">
                    "{testimonial.testimonial.substring(0, 150)}..."
                  </p>
                  
                  <div className="flex items-center space-x-4">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.destination}</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Gallery */}
      <section ref={galleryRef} className="py-24 bg-blue-100">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Camera className="h-4 w-4" />
              <span>Galerie</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Souvenirs de voyages
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Quelques moments magiques capturés par nos clients
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryImages.map((image, index) => (
              <div key={index} className="gallery-item">
                <motion.div
                  className="relative group overflow-hidden rounded-2xl"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  <img
                    src={image.src}
                    alt={image.location}
                    className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-lg font-semibold">{image.location}</h3>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section ref={ctaRef} className="py-24 bg-gradient-to-r from-white to-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            className="space-y-8"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-black mb-6">
              Rejoignez nos clients satisfaits
            </h2>
            <p className="text-xl text-gray-500 mb-8">
              Créez vos propres souvenirs inoubliables avec DNC Travel
            </p>
            
            <motion.button
              className="bg-green-600 text-white px-8 py-4 rounded-full font-semibold text-lg flex items-center justify-center space-x-2 mx-auto hover:bg-green-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Planifier mon voyage</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TestimonialsPage;