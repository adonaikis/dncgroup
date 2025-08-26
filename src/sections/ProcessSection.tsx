"use client";

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/src/components/ui/button';
import { 
  Search, 
  Target, 
  Rocket, 
  ArrowRight,
  Play
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const ProcessSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement[]>([]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animation du titre
      gsap.from(titleRef.current, {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: titleRef.current,
          start: "top 80%",
          toggleActions: "play none none reverse"
        }
      });

      // Animation des étapes
      stepsRef.current.forEach((step, index) => {
        if (step) {
          gsap.from(step, {
            opacity: 0,
            y: 60,
            duration: 0.8,
            delay: index * 0.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: step,
              start: "top 85%",
              toggleActions: "play none none reverse"
            }
          });
        }
      });

      // Animation du bouton
      gsap.from(buttonRef.current, {
        opacity: 0,
        scale: 0.8,
        duration: 0.6,
        delay: 0.8,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: buttonRef.current,
          start: "top 90%",
          toggleActions: "play none none reverse"
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const steps = [
    {
      number: "1",
      icon: <Search className="w-8 h-8" />,
      title: "Analysez vos besoins",
      description: "Identifiez précisément vos objectifs et contraintes pour une solution sur mesure. Votre voyage c'est notre assurance.",
      color: "from-green-700 to-green-600"
    },
    {
      number: "2", 
      icon: <Target className="w-8 h-8" />,
      title: "Trouvez la solution",
      description: "Notre algorithme intelligent vous propose les meilleures options adaptées à votre contexte.",
      color: "from-green-700 to-green-600"
    },
    {
      number: "3",
      icon: <Rocket className="w-8 h-8" />,
      title: "Lancez votre projet",
      description: "Implémentez rapidement avec notre accompagnement personnalisé et nos outils intégrés.",
      color: "from-green-700 to-green-600"
    }
  ];

  return (
    <section ref={sectionRef} className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-gradient-to-br from-orange-200/30 to-yellow-200/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header */}
        <div ref={titleRef} className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Play className="w-4 h-4" />
            Processus simplifié
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Comment ça marche ?
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Un processus simple et efficace en trois étapes pour connecter vos besoins avec 
            les bonnes solutions
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {steps.map((step, index) => (
            <div
              key={index}
              ref={el => { stepsRef.current[index] = el as HTMLDivElement }}
              className="relative group"
            >
              {/* Connection line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-gray-300 to-transparent z-0"></div>
              )}
              
              <div className="relative text-center bg-blue-100 hover:bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 group-hover:-translate-y-2 border border-gray-100">
                {/* Step number */}
                <div className="absolute -top-4 left-8">
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                    {step.number}
                  </div>
                </div>

                {/* Icon */}
                <div className='flex items-center justify-center'>
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-r bg-white hover:bg-gray-300 flex items-center justify-center text-neutral-800 mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    {step.icon}
                    </div>
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  {step.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {step.description}
                </p>

                {/* Demo link */}
                <div className='flex items-center justify-center'>
                    <Button variant='ghost' className="flex items-center gap-2 text-black font-medium group/link">
                    <Play className="w-4 h-4" />
                    Voir la démonstration
                    <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                    </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <Button
            ref={buttonRef}
            size="lg"
            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-800 hover:to-green-800 text-white px-8 py-4 text-sm font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group"
          >
            Commencer maintenant
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;