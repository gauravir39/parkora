import React from 'react';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import ForCarOwnersSection from '../components/ForCarOwnersSection';
import ForApartmentOwnersSection from '../components/ForApartmentOwnersSection';
import ExplorePreviewSection from '../components/ExplorePreviewSection';
import HowItWorksSection from '../components/HowItWorksSection';
import ContactSection from '../components/ContactSection';

export default function HomePage() {
  return (
    <div className="w-full min-h-screen bg-[#FAF9F5] dark:bg-[#09090B] text-[#111113] dark:text-white transition-colors duration-300">
      <HeroSection />
      <AboutSection />
      <ForCarOwnersSection />
      <ForApartmentOwnersSection />
      <ExplorePreviewSection />
      <HowItWorksSection />
      <ContactSection />
    </div>
  );
}
