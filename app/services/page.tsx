'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Plane, 
  MapPin, 
  Calendar, 
  Shield, 
  Headphones, 
  Camera,
  Hotel,
  Car,
  Utensils,
  Compass,
  Globe,
  Star,
  ArrowRight,
  CheckCircle,
  Clock,
  Users,
  Heart,
  Zap,
  Award
} from 'lucide-react';
import Header from '@/src/sections/Header';
import Footer from '@/src/sections/Footer';


const ServicesPage = () => {
  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const featuresRef = useRef(null);
  const processRef = useRef(null);
  const ctaRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);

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
        .fromTo('.hero-cards .service-card',
          { opacity: 0, y: 80, scale: 0.8 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.1, ease: 'back.out(1.7)' },
          '-=0.4'
        );

      // Services grid animation
      gsap.fromTo('.service-item',
        { y: 100, opacity: 0, scale: 0.8 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: servicesRef.current,
            start: 'top 70%',
          }
        }
      );

      // Features animation
      gsap.fromTo('.feature-card',
        { x: -100, opacity: 0, rotationY: 45 },
        {
          x: 0,
          opacity: 1,
          rotationY: 0,
          duration: 1,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: featuresRef.current,
            start: 'top 70%',
          }
        }
      );

      // Process steps animation
      gsap.fromTo('.process-step',
        { y: 80, opacity: 0, scale: 0.8 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: processRef.current,
            start: 'top 70%',
          }
        }
      );

      // CTA section reveal
      gsap.fromTo('.cta-content',
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: ctaRef.current,
            start: 'top 80%',
          }
        }
      );

    }, [heroRef, servicesRef, featuresRef, processRef, ctaRef]);

    return () => ctx.revert();
  }, []);

  const mainServices = [
    {
      icon: Plane,
      title: 'Vols & Réservations',
      description: 'Billets d\'avion aux meilleurs prix avec nos partenaires aériens premium',
      features: ['Comparaison en temps réel', 'Annulation gratuite', 'Support 24h/24'],
      color: 'from-blue-400 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      icon: Hotel,
      title: 'Hébergements',
      description: 'Hôtels, resorts et logements uniques sélectionnés avec soin',
      features: ['Hôtels 3 à 5 étoiles', 'Locations privées', 'Petit-déjeuner inclus'],
      color: 'from-green-400 to-green-600',
      bgColor: 'bg-green-50'
    },
    {
      icon: Car,
      title: 'Transport Local',
      description: 'Location de voitures, transferts et transport sur mesure',
      features: ['Véhicules récents', 'Chauffeur privé', 'GPS inclus'],
      color: 'from-purple-400 to-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      icon: Camera,
      title: 'Excursions & Tours',
      description: 'Visites guidées et expériences authentiques locales',
      features: ['Guides experts', 'Groupes réduits', 'Accès privilégiés'],
      color: 'from-orange-400 to-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      icon: Shield,
      title: 'Assurances Voyage',
      description: 'Protection complète pour voyager en toute sérénité',
      features: ['Couverture médicale', 'Annulation voyage', 'Bagages protégés'],
      color: 'from-red-400 to-red-600',
      bgColor: 'bg-red-50'
    },
    {
      icon: Headphones,
      title: 'Support Premium',
      description: 'Assistance personnalisée avant, pendant et après votre voyage',
      features: ['Disponible 24h/24', 'Conseiller dédié', 'Urgences couvertes'],
      color: 'from-indigo-400 to-indigo-600',
      bgColor: 'bg-indigo-50'
    }
  ];

  const quickServices = [
    { icon: MapPin, title: 'Visa & Documents', count: '50+' },
    { icon: Utensils, title: 'Restaurants', count: '200+' },
    { icon: Compass, title: 'Activités', count: '500+' },
    { icon: Globe, title: 'Destinations', count: '120+' }
  ];

  const features = [
    {
      icon: Zap,
      title: 'Réservation Instantanée',
      description: 'Confirmez votre voyage en quelques clics avec notre système de réservation ultra-rapide.'
    },
    {
      icon: Award,
      title: 'Qualité Garantie',
      description: 'Tous nos partenaires sont certifiés et régulièrement audités pour votre satisfaction.'
    },
    {
      icon: Heart,
      title: 'Service Personnalisé',
      description: 'Chaque voyage est unique. Nos experts créent des expériences sur mesure pour vous.'
    },
    {
      icon: Clock,
      title: 'Support 24h/24',
      description: 'Notre équipe est disponible à tout moment pour vous accompagner pendant votre voyage.'
    }
  ];

  const processSteps = [
    {
      number: '01',
      title: 'Consultation',
      description: 'Échangez avec nos experts pour définir vos envies et votre budget',
      icon: Users
    },
    {
      number: '02',
      title: 'Personnalisation',
      description: 'Nous créons un itinéraire sur mesure adapté à vos préférences',
      icon: Star
    },
    {
      number: '03',
      title: 'Réservation',
      description: 'Validation et réservation de tous les éléments de votre voyage',
      icon: CheckCircle
    },
    {
      number: '04',
      title: 'Accompagnement',
      description: 'Support continu avant, pendant et après votre voyage',
      icon: Headphones
    }
  ];

  return (
    <div className="min-h-scree">
      <Header />
      
      {/* Hero Section */}
      <section ref={heroRef} className="relative bg-gradient-to-r from-green-600 to-blue-800 pt-24 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(34,197,94,0.1),transparent_50%)]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
          <div className="text-center space-y-8 mb-16">
            <motion.div
              style={{ y }}
              className="hero-title"
            >
              <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight">
                Nos{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
                  Services
                </span>
              </h1>
            </motion.div>

            <div className="hero-subtitle">
              <p className="text-2xl lg:text-3xl text-white font-light max-w-4xl mx-auto">
                Des solutions complètes pour des voyages extraordinaires
              </p>
            </div>
          </div>

          {/* Quick Services Cards */}
          <div className="hero-cards grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {quickServices.map((service, index) => (
              <motion.div
                key={index}
                className="service-card bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-6 text-center hover:bg-white/20 transition-all duration-300"
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <service.icon className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                <div className="text-3xl font-bold text-white mb-2">{service.count}</div>
                <div className="text-blue-200 text-sm">{service.title}</div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Main Services Section */}
      <section ref={servicesRef} className="py-24 bg-blue-100">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Star className="h-4 w-4" />
              <span>Services Premium</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Tout ce dont vous avez besoin pour voyager
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              De la planification à votre retour, nous nous occupons de chaque détail pour que vous profitiez pleinement de votre voyage
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mainServices.map((service, index) => (
              <div key={index} className="service-item">
                <motion.div
                  className={`${service.bgColor} rounded-3xl p-8 h-full hover:shadow-2xl transition-all duration-500 border border-gray-100 group`}
                  whileHover={{ y: -10, scale: 1.02 }}
                >
                  <div className={`w-16 h-16 bg-gradient-to-r ${service.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <service.icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{service.title}</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">{service.description}</p>
                  
                  <div className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-gray-600">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <motion.div
                    className="mt-6 flex items-center text-[#003366] opacity-0 group-hover:opacity-100 transition-opacity"
                    initial={{ x: -10 }}
                    whileHover={{ x: 0 }}
                  >
                    <span className="text-sm font-medium mr-2">En savoir plus</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.div>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Award className="h-4 w-4" />
              <span>Nos Avantages</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Pourquoi choisir DNC Group ?
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white">
                <motion.div
                  className="text-center space-y-4"
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="bg-[#003366] p-6 rounded-full w-fit mx-auto">
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section ref={processRef} className="py-24 bg-gradient-to-r from-green-700 to-blue-700">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-white/10 text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Compass className="h-4 w-4" />
              <span>Notre Processus</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              Comment nous travaillons
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Un processus simple et transparent pour créer votre voyage parfait
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((step, index) => (
              <div key={index} className="process-step">
                <motion.div
                  className="bg-white/10 backdrop-blur border border-white/20 rounded-3xl p-8 text-center hover:bg-white/20 transition-all duration-300"
                  whileHover={{ y: -10 }}
                >
                  <div className="text-6xl font-bold text-white/20 mb-4">{step.number}</div>
                  <div className="bg-white p-4 rounded-full w-fit mx-auto mb-6">
                    <step.icon className="h-8 w-8 text-[#003366]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">{step.title}</h3>
                  <p className="text-blue-100 leading-relaxed">{step.description}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section ref={ctaRef} className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="cta-content space-y-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                Prêt à partir à l'aventure ?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Contactez nos experts dès aujourd'hui pour planifier votre prochain voyage
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  className="bg-[#003366] text-white px-8 py-4 rounded-full font-semibold text-lg flex items-center justify-center space-x-2 hover:bg-[#002244] transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span>Demander un devis</span>
                  <ArrowRight className="h-5 w-5" />
                </motion.button>
                
                <motion.button
                  className="border-2 border-[#003366] text-[#003366] px-8 py-4 rounded-full font-semibold text-lg hover:bg-[#003366] hover:text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Voir nos destinations
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ServicesPage;