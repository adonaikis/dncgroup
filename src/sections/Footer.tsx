'use client';

import { motion } from 'framer-motion';
import { Facebook, Instagram, Twitter, Send, CheckCircle, Loader2 } from 'lucide-react';
import Logo from '@/src/assets/lokok1.png'
import Image from 'next/image';
import { useState } from 'react';
import { useSnackbar } from 'notistack';

const Footer = () => {

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const { enqueueSnackbar } = useSnackbar();

  const socialLinks = [
    { icon: Facebook, href: '#', color: 'hover:bg-blue-600' },
    { icon: Instagram, href: '#', color: 'hover:bg-pink-500' },
    { icon: Twitter, href: '#', color: 'hover:bg-blue-400' },
  ];

  const quickLinks = [
    'Accueil',
    'Destinations', 
    'Réservations',
    'À propos',
    'Contact'
  ];

   const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (result.success) {
        setIsSubmitted(true);
        setEmail('');
        enqueueSnackbar(result.message || 'Envoyez avec succès', { variant: 'success' });
        // Reset success state after 5 seconds
        setTimeout(() => {
          setIsSubmitted(false);
        }, 5000);

      } else {
        enqueueSnackbar(result.message || 'Une erreur est survenue', { variant: 'warning' });
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      enqueueSnackbar(`Erreur de connexion. Veuillez réessayer: ${error}`, { variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-gradient-to-r from-green-800 to-blue-800 text-white">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-12">
          {/* Left - Brand */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Image 
                src={Logo}
                alt="logo" 
                width={75}
                height={50}
              />
            </div>

            {/* Slogan */}
            <p className="text-gray-300 leading-relaxed">
              Explorez le monde avec nous, vos voyages simplifiés et mémorables.
            </p>

            {/* Social Links */}
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  className={`bg-gray-800 p-3 rounded-full transition-all duration-300 ${social.color} hover:scale-110`}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Center - Quick Links */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-white border-b-2 border-[#003366] pb-2 inline-block">
              Liens utiles
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <motion.li key={index}>
                  <a
                    href="#"
                    className="text-gray-300 hover:text-white hover:translate-x-2 transition-all duration-300 inline-block"
                  >
                    {link}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Right - Newsletter */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <motion.div
              className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-6 space-y-4"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <h3 className="text-xl font-bold text-white border-b-2 border-white/20 pb-2 inline-block">
                Abonnez-vous
              </h3>
              <p className="text-blue-100 text-sm">
                Restez informé ! Recevez des alertes, offres spéciales, conseils et mises à jour directement dans votre boîte mail.
              </p>
              
              {isSubmitted ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-4"
                >
                  <CheckCircle className="h-8 w-8 text-white mx-auto mb-2" />
                  <p className="text-white font-medium">Merci pour votre abonnement !</p>
                  <p className="text-blue-100 text-sm">Vous recevrez bientôt nos meilleures offres.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Votre adresse email"
                    required
                    disabled={isSubmitting}
                    className="w-full px-4 py-3 rounded-full bg-white/10 backdrop-blur border border-white/20 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all disabled:opacity-50"
                  />
                  
                  {error && (
                    <p className="text-red-200 text-sm">{error}</p>
                  )}
                  
                  <motion.button
                    type="submit"
                    disabled={isSubmitting || !email}
                    className="w-full bg-white text-[#003366] px-6 py-3 rounded-full font-semibold flex items-center justify-center space-x-2 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: isSubmitting ? 1 : 1.05 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Inscription...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>S'abonner</span>
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
          className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0"
        >
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} DNC Group. Tous droits réservés.
          </p>
          <div className="flex space-x-6 text-sm">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Politique de confidentialité
            </a>
            <span className="text-gray-600">|</span>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Conditions d'utilisation
            </a>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;