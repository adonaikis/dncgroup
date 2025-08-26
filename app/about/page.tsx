'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Plane, 
  Globe, 
  Users, 
  Award, 
  Heart, 
  Eye,
  Hand,
  Headphones,
  ArrowRight,
  FastForward,
  Quote
} from 'lucide-react';
import Header from '@/src/sections/Header';
import Footer from '@/src/sections/Footer';
import Student from '@/src/assets/jddm.png'
import Image from 'next/image';
import Link from 'next/link';


const AboutPage = () => {
  const heroRef = useRef(null);
  const storyRef = useRef(null);
  const valuesRef = useRef(null);
  const missionRef = useRef(null);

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
        .fromTo('.hero-description',
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.4'
        );


      // Story section parallax
      gsap.fromTo('.story-image',
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: storyRef.current,
            start: 'top 70%',
          }
        }
      );

      // Values cards stagger
      gsap.fromTo('.value-card',
        { y: 80, opacity: 0, scale: 0.8 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: valuesRef.current,
            start: 'top 70%',
          }
        }
      );


      // Mission section reveal
      gsap.fromTo('.mission-content',
        { x: -100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: missionRef.current,
            start: 'top 70%',
          }
        }
      );

    }, [heroRef, storyRef, valuesRef, missionRef]);

    return () => ctx.revert();
  }, []);

  const values = [
    {
      icon: Eye,
      title: 'Transparence',
      description: 'Nous vous expliquons chaque étape du processus avec clarté. Pas de fausses promesses, pas de frais cachés. Votre confiance est précieuse, nous la méritons.',
      color: 'from-red-400 to-pink-500'
    },
    {
      icon: Hand,
      title: 'Professionnalisme',
      description: 'Nous travaillons avec méthode, sérieux et rigueur. Chaque dossier est traité avec attention, et chaque client bénéficie d’un accompagnement personnalisé. Nous sommes certifiés, formés et entourés de partenaires fiable.',
      color: 'from-blue-400 to-blue-600'
    },
    {
      icon: FastForward,
      title: 'Rapidité',
      description: 'Nous savons que les démarches doivent être menées dans des délais précis. C’est pourquoi notre réactivité est l’un de nos principaux atouts. Vous bénéficiez de réponses rapides, d’un suivi en temps réel et de résultats concrets dans les meilleurs délais.',
      color: 'from-green-400 to-emerald-500'
    }
  ];


  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section ref={heroRef} className="relative bg-gradient-to-r from-green-600 to-blue-800 pt-24 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.1),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(34,197,94,0.1),transparent_50%)]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
          <div className="text-center space-y-8">
            <motion.div
              style={{ y }}
              className="hero-title"
            >
              <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight">
                À propos de{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
                  DNC Group
                </span>
              </h1>
            </motion.div>

            <div className="hero-subtitle">
              <p className="text-2xl lg:text-3xl text-white font-light max-w-4xl mx-auto">
                Votre partenaire de confiance pour des voyages extraordinaires
              </p>
            </div>

            <div className="hero-description">
              <p className="text-xl text-gray-100 max-w-3xl mx-auto leading-relaxed">
                Depuis 2025, nous transformons les rêves de voyage en souvenirs inoubliables. 
                Découvrez notre histoire, nos valeurs et l'équipe passionnée qui rend tout cela possible.
              </p>
            </div>

            {/* Floating Elements */}
            <div className="absolute top-20 left-10 animate-bounce">
              <div className="bg-blue-500/20 p-4 rounded-full backdrop-blur">
                <Plane className="h-8 w-8 text-blue-400" />
              </div>
            </div>
            <div className="absolute top-40 right-20 animate-pulse">
              <div className="bg-green-500/20 p-4 rounded-full backdrop-blur">
                <Globe className="h-8 w-8 text-green-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section ref={storyRef} className="py-24 bg-blue-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              className="story-image"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="relative">
                <img
                  src="https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="Notre histoire"
                  className="w-full h-96 object-cover rounded-3xl shadow-2xl"
                />
                <div className="absolute -bottom-6 -right-6 bg-[#003366] p-6 rounded-2xl shadow-xl">
                  <div className="text-white text-center">
                    <div className="text-3xl font-bold">2025</div>
                    <div className="text-sm">Année de création</div>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="space-y-8">
              <motion.div
                initial={{ x: 100, opacity: 0 }}
                whileInView={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <Quote className="h-4 w-4" />
                  <span>Notre histoire</span>
                </div>
                
                <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
                  Une passion devenue{' '}
                  <span className="text-[#003366]">mission</span>
                </h2>
                
                <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                  <p>
                    Tout a commencé par une simple observation : trop de voyageurs renoncent à leurs rêves 
                    par manque d'accompagnement personnalisé. En 2025, nous avons décidé de changer cela.
                  </p>
                  <p>
                    DNC Group est né de la volonté de démocratiser le voyage de qualité. Nous croyons que 
                    chaque personne mérite de vivre des expériences extraordinaires, peu importe son budget 
                    ou ses contraintes.
                  </p>
                  <p>
                    Aujourd'hui, avec plus de 100 clients satisfaits et 03 destinations à notre actif, 
                    nous continuons d'innover pour vous offrir le meilleur du voyage.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section ref={valuesRef} className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Heart className="h-4 w-4" />
              <span>Nos valeurs</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Nos valeurs, notre ADN
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Chez DNC Group, notre manière de travailler repose sur des 
              valeurs solides et non négociables, qui font toute la différence
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <motion.div
                  className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 h-full"
                  whileHover={{ y: -10, scale: 1.02 }}
                >
                  <div className={`w-16 h-16 bg-gradient-to-r ${value.color} rounded-2xl flex items-center justify-center mb-6`}>
                    <value.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </motion.div>
              </div> 
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section ref={missionRef} className="py-24 bg-gradient-to-r from-green-700 to-blue-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="mission-content space-y-8">
              <div className="inline-flex items-center space-x-2 bg-white/10 text-white px-4 py-2 rounded-full text-sm font-medium">
                <Award className="h-4 w-4" />
                <span>Notre mission</span>
              </div>
              
              <h2 className="text-4xl lg:text-5xl font-bold text-white">
                Rendre le voyage accessible à tous
              </h2>
              
              <p className="text-xl text-blue-100 leading-relaxed">
                Dans un monde où les démarches d’immigration, d’admission ou de visa sont souvent complexes, 
                notre rôle est de vous simplifier la vie, avec un service de qualité fondé sur la transparence, 
                le professionnalisme et la rapidité.
              </p>

              <div className="space-y-4">
                {[
                  'Informer avec clarté et honnêteté',
                  'Accompagner avec rigueur et engagement',
                  'Agir avec réactivité et efficacité',
                  'Favoriser l’accès à des opportunités internationales'
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center space-x-3"
                    initial={{ x: -50, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <div className="bg-green-400 p-1 rounded-full">
                      <ArrowRight className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-blue-100">{item}</span>
                  </motion.div>
                ))}
              </div>

              <motion.button
                className="bg-white text-[#003366] px-8 py-4 rounded-full font-semibold text-lg flex items-center space-x-2 hover:bg-gray-100 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link href='/contact' >
                  <span>Rejoignez l'aventure</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </motion.button>
            </div>

            <motion.div
              className="relative"
              initial={{ x: 100, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ duration: 1 }}
              viewport={{ once: true }}
            >
              <Image
                src={Student}
                alt="Notre mission"
                className="w-full h-96 object-cover rounded-3xl shadow-2xl"
              />
              <div className="absolute -top-6 -left-6 bg-green-400 p-4 rounded-full shadow-xl animate-bounce">
                <Globe className="h-8 w-8 text-white" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutPage;