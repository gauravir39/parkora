import React from 'react';
import HeroSection from '../components/HeroSection';
import AboutSection from '../components/AboutSection';
import ForCarOwnersSection from '../components/ForCarOwnersSection';
import ExplorePreviewSection from '../components/ExplorePreviewSection';
import HowItWorksSection from '../components/HowItWorksSection';
import ContactSection from '../components/ContactSection';

export default function HomePage() {
  return (
    <div className="w-full min-h-screen bg-transparent">
      <HeroSection />
      <AboutSection />
      <ForCarOwnersSection />
      <ExplorePreviewSection />
      <HowItWorksSection />
      <ContactSection />
    </div>
  );
}
