'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { SparklesCore } from '../components/ui/sparkles';

interface Testimonial {
  id: number;
  name: string;
  location: string;
  trip: string;
  image: string;
  rating: number;
  quote: string;
  highlights: string[];
  date: string;
}

interface FloatingBubble {
  id: number;
  delay: number;
  name: string;
  text: string;
  position: {
    top: string;
    left?: string;
    right?: string;
  };
}

const TestimonialsSection: React.FC = () => {
  const [currentTestimonial, setCurrentTestimonial] = useState<number>(0);
  const [floatingTestimonials, setFloatingTestimonials] = useState<FloatingBubble[]>([]);

  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: "Sarah Mitchell",
      location: "Ottawa, Canada",
      trip: "Forfait aventure à Bali",
      image: "https://randomuser.me/api/portraits/women/32.jpg",
      rating: 5,
      quote: `DNC Group a fait de notre lune de miel de rêve une réalité ! La réservation en 3 clics a été incroyablement simple et chaque détail était parfait. Notre guide local à Bali nous a fait découvrir des cascades cachées et des restaurants authentiques qu'aucun touriste ne voit jamais. L'assistance 24 h/24 et 7 j/7 a été formidable lorsque nous avons dû prolonger notre séjour.`,
      highlights: ["Planification parfaite d'une lune de miel", "Trésors locaux cachés", "Excellente prise en charge"],
      date: "2 weeks ago"
    },
    {
      id: 2,
      name: "Michael Rodriguez",
      location: "Los Angeles, USA",
      trip: "Aventure européenne",
      image: "https://randomuser.me/api/portraits/men/45.jpg",
      rating: 5,
      quote: `En tant que cadre très occupé, je n'ai pas le temps de planifier des voyages complexes. Le processus simplifié de DNC Group m'a permis d'économiser plus de 40 heures de recherche. Les options de personnalisation étaient incroyables : ils ont tout adapté à mes préférences et à mon emploi du temps. Ça vaut vraiment le coup !`,
      highlights: ["Processus permettant de gagner du temps", "Personnalisation parfaite", "Adapté aux entreprises"],
      date: "1 month ago"
    },
    {
      id: 3,
      name: "Emma Chen",
      location: "San Francisco, USA",
      trip: "Visite culturelle du Japon",
      image: "https://randomuser.me/api/portraits/women/28.jpg",
      rating: 5,
      quote: `L'attention portée aux détails était extraordinaire ! Ils ont respecté mes restrictions alimentaires, organisé des expériences culturelles privées et même m'ont aidée à surmonter la barrière de la langue. Lorsque mon vol a été retardé, ils ont tout réorganisé sans problème. C'est comme ça que les voyages devraient être !`,
      highlights: ["Adaptations diététiques", "Immersion culturelle", "Résolution de problèmes"],
      date: "3 weeks ago"
    },
    {
      id: 4,
      name: "David Thompson",
      location: "Chicago, USA",
      trip: "Aventure au Costa Rica",
      image: "https://randomuser.me/api/portraits/men/38.jpg",
      rating: 5,
      quote: `Notre famille de six personnes a vécu une aventure incroyable ! La réduction de groupe nous a permis d'économiser des milliers de dollars, et les activités étaient parfaitement adaptées à tous les âges. Les enfants parlent encore de la tyrolienne et des rencontres avec la faune. Nous planifions déjà notre prochain voyage !`,
      highlights: ["Idéal pour les familles", "Des économies importantes", "Activités adaptées à l'âge"],
      date: "1 week ago"
    },
    {
      id: 5,
      name: "Lisa Park",
      location: "Seattle, USA",
      trip: "Luxe des Alpes Suisses",
      image: "https://randomuser.me/api/portraits/women/42.jpg",
      rating: 5,
      quote: `L'expérience luxueuse a dépassé toutes nos attentes ! Des transferts privés aux suites avec vue sur la montagne, chaque instant a été magique. L'expertise locale a été précieuse : notre guide connaissait les meilleurs spots photo et les sentiers cachés. Absolument inoubliable !`,
      highlights: ["Luxury experience", "Expertise locale", "Des moments inoubliables"],
      date: "2 months ago"
    }
  ];

  const floatingBubbles: Omit<FloatingBubble, "id" | "delay">[] = [
    { name: "Alex K.", text: "Le meilleur voyage de ma vie !", position: { top: "20%", left: "10%" } },
    { name: "Maria S.", text: "Un service incroyable!", position: { top: "60%", right: "15%" } },
    { name: "John D.", text: "Je le recommande vivement !", position: { top: "40%", left: "5%" } },
    { name: "Sophie L.", text: "Expérience incroyable!", position: { top: "80%", right: "10%" } },
    { name: "Ryan M.", text: "Planification parfaite !", position: { top: "30%", right: "5%" } }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  useEffect(() => {
    const showFloatingTestimonials = () => {
      const now = performance.now();
      const randomBubbles: FloatingBubble[] = [...floatingBubbles]
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map((bubble, index) => ({
          ...bubble,
          id: index, // ID stable
          delay: index * 2000
        }));

      setFloatingTestimonials(randomBubbles);

      setTimeout(() => {
        setFloatingTestimonials([]);
      }, 6000);
    };

    const interval = setInterval(showFloatingTestimonials, 10000);
    showFloatingTestimonials();

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-20 bg-gradient-to-r from-gray-50 to-blue-50 relative overflow-hidden">
      {/* Floating Testimonial Bubbles */}
               <SparklesCore
                  id="tsparticles"
                  background="transparent"
                  minSize={0.6}
                  maxSize={1.4}
                  particleDensity={100}
                  className="w-full h-full"
                  particleColor="#FFFFFF"
                />
      <AnimatePresence>
        {floatingTestimonials.map((bubble) => (
          <motion.div
            key={bubble.id}
            initial={{ opacity: 0, scale: 0, ...bubble.position }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0, transition: { duration: 0.3 } }}
            transition={{
              duration: 0.5,
              delay: bubble.delay / 1000,
            }}
            className="absolute z-10 bg-secondary/90 text-gray-900 px-4 py-2 rounded-full text-sm font-semibold shadow-lg"
            style={bubble.position}
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center text-xs text-white">
                {bubble.name.charAt(0)}
              </div>
              {bubble.text}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <div className="container mx-auto px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-black mb-6">
            Ce que disent <span className="text-blue-800">nos voyageurs</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Rejoignez des milliers de voyageurs satisfaits qui ont découvert la joie de planifier des vacances et des etudes sans stress.
          </p>
        </motion.div>

        {/* Main Testimonial Carousel */}
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTestimonial}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className=" bg-green-600 shadow-green-800 rounded-3xl p-8 lg:p-12 border border-green-600 shadow-2xl"
            >
              <div className="flex flex-col lg:flex-row items-center gap-8">
                {/* Testimonial Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-4">
                    {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                      <Star key={i} size={24} className="text-yellow-400 fill-current" />
                    ))}
                    <span className="text-gray-400 ml-2">{testimonials[currentTestimonial].date}</span>
                  </div>

                  <blockquote className="text-lg lg:text-xl text-gray-200 mb-6 leading-relaxed">
                    "{testimonials[currentTestimonial].quote}"
                  </blockquote>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {testimonials[currentTestimonial].highlights.map((highlight, index) => (
                      <span
                        key={index}
                        className="bg-secondary/20 text-secondary px-3 py-1 rounded-full text-sm font-semibold"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4">
                    <Image
                      src={testimonials[currentTestimonial].image}
                      alt={testimonials[currentTestimonial].name}
                      width={64}
                      height={64}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-white font-bold text-lg">
                        {testimonials[currentTestimonial].name}
                      </div>
                      <div className="text-gray-400">
                        {testimonials[currentTestimonial].location}
                      </div>
                      <div className="text-secondary text-sm font-semibold">
                        {testimonials[currentTestimonial].trip}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trip Image */}
                <div className="lg:w-80">
                  <div className="relative">
                    <Image
                      src={`https://images.pexels.com/photos/${1000000 + currentTestimonial}/pexels-photo-${1000000 + currentTestimonial}.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop`}
                      alt={testimonials[currentTestimonial].trip}
                      width={400}
                      height={300}
                      className="w-full h-64 object-cover rounded-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-2xl"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="text-sm font-semibold">{testimonials[currentTestimonial].trip}</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Dots */}
          <div className="flex justify-center gap-3 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentTestimonial(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  currentTestimonial === index
                    ? 'bg-secondary scale-125' :'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
        >
          <div className="p-6 bg-gradient-to-r from-green-600 to-blue-800 shadow shadow-gray-700 rounded-2xl border border-gray-700">
            <div className="text-4xl font-bold text-secondary mb-2">98%</div>
            <div className="text-gray-300">Taux de satisfaction</div>
          </div>
          <div className="p-6 bg-gradient-to-r from-green-600 to-blue-800 shadow shadow-gray-700 rounded-2xl border border-gray-700">
            <div className="text-4xl font-bold text-secondary mb-2">15,247</div>
            <div className="text-gray-300">Heureux voyageurs</div>
          </div>
          <div className="p-6 bg-gradient-to-r from-green-600 to-blue-800 shadow shadow-gray-700 rounded-2xl border border-gray-700">
            <div className="text-4xl font-bold text-secondary mb-2">4.9</div>
            <div className="text-gray-300">Note moyenne</div>
          </div>
          <div className="p-6 bg-gradient-to-r from-green-600 to-blue-800 shadow shadow-gray-700 rounded-2xl border border-gray-700">
            <div className="text-4xl font-bold text-secondary mb-2">120+</div>
            <div className="text-gray-300">Destinations</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
