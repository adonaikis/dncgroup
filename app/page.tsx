

import Header from '@/src/sections/Header';
import HeroSection from '@/src/sections/HeroSection';
import Footer from '@/src/sections/Footer';
import TestimonialsSection from '@/src/sections/Testimonials';
import ProcessSection from '@/src/sections/ProcessSection';
import AboutSection from '@/src/sections/AboutSection';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <ProcessSection />
      <AboutSection />
      <TestimonialsSection />
      <Footer />
    </main>
  );
}