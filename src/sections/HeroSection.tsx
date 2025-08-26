'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/src/components/ui/button';
import { gsap } from 'gsap';
import Voy1 from '@/src/assets/rbp.png'
import Avion from '@/src/assets/31202-removebg-preview.png'
import { SparklesCore } from '../components/ui/sparkles';
import { FactoryIcon } from 'lucide-react';
import Link from 'next/link';

export default function HeroSection() {
  const heroRef = useRef(null);
  const planeRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(heroRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out' });
    gsap.to(planeRef.current, { y: -10, repeat: -1, yoyo: true, duration: 1.5, ease: 'sine.inOut' });
  }, []);

  return (
    <section className="relative bg-gradient-to-b from-black via-gray-900 to-black text-white py-30 px-6 overflow-hidden">
      <div className="absolute pointer-events-none inset-0 flex items-center justify-center [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]">
          <SparklesCore
            id="tsparticles"
            background="transparent"
            minSize={0.6}
            maxSize={1.2}
            particleDensity={100}
            className="w-full h-full"
            particleColor="#FFFFFF"
          />
          
      </div>
      <div ref={heroRef} className="container mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-10">
        {/* LEFT CONTENT */}
        <div className="flex-1 max-w-lg space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
           <span className='text-green-400'> DNC GROUP </span> votre partenaire de confiance pour <span className="text-blue-400">explorer le monde</span>
          </h1>
          <p className="text-gray-200 text-sm leading-relaxed">
            Bienvenue sur le site officiel de DNC Group, l'agence spécialisée dans l'accompagnement sur mesure pour vos 
            démarches d’études et de tourisme vers le Canada et l’Afrique du Sud.<br/>
            Que vous rêviez d'étudier dans un pays dynamique ou de découvrir de nouveaux horizons culturels, nous mettons à votre disposition notre expertise, notre réseau international, 
            et un accompagnement complet, du premier contact jusqu’à votre arrivée sur place.
          </p>
          <Link href='/contact'>
            <Button
                size="lg"
                className="bg-gradient-to-r cursor-pointer from-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-700 hover:text-neutral-800 w-full sm:w-auto flex items-center justify-center gap-2"
              >
                  <FactoryIcon className="w-5 h-5" />
                  <span>Planifier maintenant</span>
                
            </Button>
          </Link>

          {/* Badge dynamique */}
          <div className="flex items-center gap-4 mt-4">
            <span className="bg-blue-500/20 text-white px-4 py-2 rounded-full text-sm animate-pulse">+10 destinations proposées</span>
            <span className="bg-green-500/20 text-white px-4 py-2 rounded-full text-sm">98% satisfaction client</span>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <div className="relative flex-1 flex justify-center items-center">
          <Image
            src={Voy1}
            alt="Voyageuse avec valise"
            width={600}
            height={600}
            className="rounded-2xl shadow-lg object-cover"
          />
          {/* Plane 3D effect */}
          <Image
            ref={planeRef}
            src={Avion}
            alt="Avion"
            width={200}
            height={200}
            className="absolute top-0 right-10 drop-shadow-xl"
          />
          {/* Price card mockup */}
          <div className="absolute bottom-4 left-4 bg-white text-black rounded-xl shadow-md px-4 py-3 text-sm w-52">
            <p className="font-semibold">Canada – Etudes</p>
            <p className="text-blue-500 font-bold">4000$</p>
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
