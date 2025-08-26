'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Logo from '@/src/assets/lokok1.png';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', label: 'Accueil', href: '/' },
    { name: 'About', label: 'À propos', href: '/about' },
    { name: 'Features', label: 'Destinations', href: '/destinations' },
    { name: 'Service', label: 'Services', href: '/services' },
    { name: 'Testimonials', label: 'Avis clients', href: '/testimonials' },
    { name: 'FAQ', label: 'Contact', href: '/contact' }
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-green-600/80 to-blue-800/80 backdrop-blur-md border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href='/'>
            <Image
              src={Logo}
              alt="logo"
              width={75}
              height={50}
              className="cursor-pointer"
            />
          </Link>

          {/* Menu Desktop */}
          <nav className="hidden md:flex items-center bg-gray-900/80 rounded-full px-2 py-2 border border-gray-700">
            {navItems.map((item) => (
              <Link key={item.name} href={item.href}>
                <motion.button
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    pathname === item.href
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {item.label}
                </motion.button>
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <motion.button
            className="hidden md:block bg-white text-black px-6 py-2.5 rounded-full font-medium text-sm hover:shadow-lg hover:shadow-white/20 transition-all duration-300 hover:bg-gray-50"
            whileHover={{
              scale: 1.05,
              boxShadow: "0 0 25px rgba(255,255,255,0.2)"
            }}
            whileTap={{ scale: 0.95 }}
          >
            <Link href='/contact'>Réserver maintenant</Link>
          </motion.button>

          {/* Menu Mobile Button */}
          <div className="md:hidden">
            <motion.button
              className="text-white p-2"
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </motion.button>
          </div>
        </div>

        {/* Menu Mobile Dropdown */}
        {isOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden mt-3 bg-gray-900/90 rounded-lg p-4 space-y-2"
          >
            {navItems.map((item) => (
              <Link key={item.name} href={item.href}>
                <button
                  onClick={() => setIsOpen(false)}
                  className={`w-full text-left px-4 py-2 rounded-md text-sm font-medium ${
                    pathname === item.href
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  {item.label}
                </button>
              </Link>
            ))}

            <Link href='/contact'>
              <button
                onClick={() => setIsOpen(false)}
                className="w-full bg-white text-black px-4 py-2 rounded-md font-medium text-sm mt-2 hover:bg-gray-50"
              >
                Réserver maintenant
              </button>
            </Link>
          </motion.nav>
        )}
      </div>
    </motion.header>
  );
};

export default Header;
