'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock,
  Send,
  MessageCircle,
  Calendar,
  Globe,
  Headphones,
  CheckCircle,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
} from 'lucide-react';
import Header from '@/src/sections/Header';
import Footer from '@/src/sections/Footer';
import { useSnackbar } from 'notistack';


const ContactPage = () => {
  const heroRef = useRef(null);
  const formRef = useRef(null);
  const infoRef = useRef(null);
  const mapRef = useRef(null);

  const { enqueueSnackbar } = useSnackbar();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    destination: '',
    budget: '',
    travelers: '',
    dates: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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
        .fromTo('.hero-cards .contact-card',
          { opacity: 0, y: 80, scale: 0.8 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.1, ease: 'back.out(1.7)' },
          '-=0.4'
        );

      // Form animation
      gsap.fromTo('.form-container',
        { x: -100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: formRef.current,
            start: 'top 70%',
          }
        }
      );

      // Info cards animation
      gsap.fromTo('.info-card',
        { y: 80, opacity: 0, scale: 0.8 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'back.out(1.7)',
          scrollTrigger: {
            trigger: infoRef.current,
            start: 'top 70%',
          }
        }
      );

      // Map animation
      gsap.fromTo('.map-container',
        { x: 100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          scrollTrigger: {
            trigger: mapRef.current,
            start: 'top 70%',
          }
        }
      );

    }, [heroRef, formRef, infoRef, mapRef]);

    return () => ctx.revert();
  }, []);

  const contactInfo = [
    {
      icon: Phone,
      title: 'Téléphone',
      info: '+33 1 23 45 67 89',
      description: 'Lun-Ven: 9h-18h',
      color: 'from-blue-400 to-blue-600'
    },
    {
      icon: Mail,
      title: 'Email',
      info: 'contact@dnctravel.com',
      description: 'Réponse sous 24h',
      color: 'from-green-400 to-green-600'
    },
    {
      icon: MapPin,
      title: 'Adresse',
      info: '123 Avenue des Voyages',
      description: 'Paris 75001, France',
      color: 'from-purple-400 to-purple-600'
    },
    {
      icon: Clock,
      title: 'Horaires',
      info: 'Lun-Ven: 9h-18h',
      description: 'Sam: 10h-16h',
      color: 'from-orange-400 to-orange-600'
    }
  ];

  const quickContacts = [
    { icon: MessageCircle, label: 'Chat en direct', count: '24h/24' },
    { icon: Calendar, label: 'Rendez-vous', count: 'Gratuit' },
    { icon: Headphones, label: 'Support', count: 'Premium' },
    { icon: Globe, label: 'Destinations', count: '120+' }
  ];

  const socialLinks = [
    { icon: Facebook, href: '#', color: 'hover:bg-blue-600', label: 'Facebook' },
    { icon: Instagram, href: '#', color: 'hover:bg-pink-500', label: 'Instagram' },
    { icon: Twitter, href: '#', color: 'hover:bg-blue-400', label: 'Twitter' },
    { icon: Linkedin, href: '#', color: 'hover:bg-blue-700', label: 'LinkedIn' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


 const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setIsSubmitting(true);
     
      try {
     const response = await fetch('/api/contact', {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setIsSubmitted(true);
        
        // Reset form after 3 seconds
        setTimeout(() => {
          setIsSubmitted(false);
          setFormData({
            name: '',
            email: '',
            phone: '',
            destination: '',
            budget: '',
            travelers: '',
            dates: '',
            message: ''
          });
        }, 3000);
        enqueueSnackbar(result.message || 'Envoyez avec succès', { variant: 'success' });
      } else {
        enqueueSnackbar(result.message || 'Une erreur est survenue', { variant: 'warning' });
      }
    } catch (error) {
      console.error('Erreur envoi formulaire:', error);
      enqueueSnackbar(`Erreur envoi formulaire: ${error}`, { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
    
   }

  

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
          <div className="text-center space-y-8 mb-16">
            <motion.div className="hero-title">
              <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight">
                Contactez{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
                  Nous
                </span>
              </h1>
            </motion.div>

            <div className="hero-subtitle">
              <p className="text-2xl lg:text-3xl text-blue-200 font-light max-w-4xl mx-auto">
                Prêt à partir à l'aventure ? Parlons de votre prochain voyage
              </p>
            </div>
          </div>

          {/* Quick Contact Cards */}
          <div className="hero-cards grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {quickContacts.map((contact, index) => (
              <motion.div
                key={index}
                className="contact-card bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-6 text-center hover:bg-white/20 transition-all duration-300"
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <contact.icon className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                <div className="text-lg font-semibold text-white mb-2">{contact.count}</div>
                <div className="text-blue-200 text-sm">{contact.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Info Section */}
      <section className="py-24 bg-blue-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <div ref={formRef} className="form-container">
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="bg-white rounded-3xl p-8 shadow-2xl"
              >
                <div className="mb-8">
                  <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
                    <Send className="h-4 w-4" />
                    <span>Demande de devis</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    Planifions votre voyage ensemble
                  </h2>
                  <p className="text-gray-600">
                    Remplissez ce formulaire et nos experts vous contacteront sous 24h avec une proposition personnalisée.
                  </p>
                </div>

                {isSubmitted ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-12"
                  >
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Merci !</h3>
                    <p className="text-gray-600">Votre demande a été envoyée. Nous vous contacterons bientôt.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nom complet *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Votre nom"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="votre@email.com"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Téléphone
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="+33 1 23 45 67 89"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Destination souhaitée
                        </label>
                        <select
                          name="destination"
                          value={formData.destination}
                          onChange={handleInputChange}
                          className="w-full text-gray-600 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        >
                          <option value="">Choisir une destination</option>
                          <option value="europe">Europe</option>
                          <option value="asie">Asie</option>
                          <option value="amerique">Amérique</option>
                          <option value="afrique">Afrique</option>
                          <option value="oceanie">Océanie</option>
                          <option value="autre">Autre / Je ne sais pas</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Budget approximatif
                        </label>
                        <select
                          name="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          className="w-full text-gray-600 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        >
                          <option value="">Sélectionner</option>
                          <option value="500-1000">500€ - 1000€</option>
                          <option value="1000-2500">1000€ - 2500€</option>
                          <option value="2500-5000">2500€ - 5000€</option>
                          <option value="5000+">5000€+</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Nombre de voyageurs
                        </label>
                        <select
                          name="travelers"
                          value={formData.travelers}
                          onChange={handleInputChange}
                          className="w-full text-gray-600 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        >
                          <option value="">Sélectionner</option>
                          <option value="1">1 personne</option>
                          <option value="2">2 personnes</option>
                          <option value="3-4">3-4 personnes</option>
                          <option value="5+">5+ personnes</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Dates souhaitées
                        </label>
                        <input
                          type="text"
                          name="dates"
                          value={formData.dates}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          placeholder="Ex: Juillet 2025"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message / Demandes spéciales
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                        placeholder="Décrivez vos envies, vos attentes, ou toute demande particulière..."
                      />
                    </div>

                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#003366] text-white px-8 py-4 rounded-xl font-semibold text-lg flex items-center justify-center space-x-2 hover:bg-[#002244] transition-colors disabled:opacity-50"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>Envoi en cours...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5" />
                          <span>Envoyer ma demande</span>
                        </>
                      )}
                    </motion.button>
                  </form>
                )}
              </motion.div>
            </div>

            {/* Contact Info & Map */}
            <div className="space-y-8">
              {/* Contact Info Cards */}
              <div ref={infoRef} className="grid gap-6">
                {contactInfo.map((info, index) => (
                  <div key={index} className="info-card">
                    <motion.div
                      className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
                      whileHover={{ y: -5, scale: 1.02 }}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 bg-gradient-to-r ${info.color} rounded-xl flex items-center justify-center`}>
                          <info.icon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{info.title}</h3>
                          <p className="text-[#003366] font-medium">{info.info}</p>
                          <p className="text-sm text-gray-600">{info.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                ))}
              </div>

              {/* Social Links */}
              <motion.div
                className="bg-white rounded-2xl p-6 shadow-lg"
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
              >
                <h3 className="text-xl font-bold text-gray-900 mb-4">Suivez-nous</h3>
                <div className="flex space-x-4">
                  {socialLinks.map((social, index) => (
                    <motion.a
                      key={index}
                      href={social.href}
                      className={`bg-gray-100 p-3 rounded-full transition-all duration-300 ${social.color} hover:scale-110`}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.95 }}
                      title={social.label}
                    >
                      <social.icon className="h-5 w-5 text-gray-600 hover:text-white transition-colors" />
                    </motion.a>
                  ))}
                </div>
              </motion.div>

              {/* Map Placeholder */}
              <div ref={mapRef} className="map-container">
                <motion.div
                  className="bg-gray-200 rounded-2xl h-64 flex items-center justify-center"
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  viewport={{ once: true }}
                >
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600">Carte interactive</p>
                    <p className="text-sm text-gray-500">123 Avenue des Voyages, Paris</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-600 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <MessageCircle className="h-4 w-4" />
              <span>Questions fréquentes</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Vous avez des questions ?
            </h2>
            <p className="text-xl text-gray-600">
              Voici les réponses aux questions les plus courantes
            </p>
          </motion.div>

          <div className="space-y-6">
            {[
              {
                question: "Combien de temps à l'avance dois-je réserver ?",
                answer: "Nous recommandons de réserver au moins 2-3 mois à l'avance pour les destinations populaires, et 6 mois pour les voyages pendant les périodes de pointe."
              },
              {
                question: "Proposez-vous des assurances voyage ?",
                answer: "Oui, nous proposons plusieurs formules d'assurance voyage adaptées à vos besoins : annulation, assistance médicale, bagages, etc."
              },
              {
                question: "Puis-je modifier ma réservation ?",
                answer: "Les modifications sont possibles selon les conditions de nos partenaires. Des frais peuvent s'appliquer selon le type de modification et le délai."
              },
              {
                question: "Organisez-vous des voyages sur mesure ?",
                answer: "Absolument ! C'est notre spécialité. Nous créons des itinéraires personnalisés selon vos envies, votre budget et vos contraintes."
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                className="bg-gray-50 rounded-2xl p-6 hover:bg-gray-100 transition-colors"
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{faq.question}</h3>
                <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-100 to-blue-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            className="space-y-8"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-black mb-6">
              Une question urgente ?
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Notre équipe est disponible 24h/24 pour vous accompagner
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                className="bg-blue-800 text-white px-8 py-4 rounded-full font-semibold text-lg flex items-center justify-center space-x-2 hover:bg-blue-600 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Phone className="h-5 w-5" />
                <span>Appeler maintenant</span>
              </motion.button>
              
              <motion.button
                className="border-2 border-green-900 text-green-800 px-8 py-4 rounded-full font-semibold text-lg hover:bg-green-600 hover:text-white transition-colors flex items-center justify-center space-x-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <MessageCircle className="h-5 w-5" />
                <span>Whatsapp</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ContactPage;