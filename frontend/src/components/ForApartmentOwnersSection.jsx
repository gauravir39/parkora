import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RealGoldCoinIcon, RealSlidersIcon, RealVerifiedSealIcon, RealKeyFobIcon } from './RealIcons';

export default function ForApartmentOwnersSection() {
  const ownerBenefits = [
    {
      title: 'Monetise Vacant Capacity',
      description: 'Turn your unused parking slot into an effortless passive income stream of up to ₹15,000+ / month.',
      icon: RealGoldCoinIcon
    },
    {
      title: 'Set Your Custom Rates',
      description: 'Configure bespoke hourly, daily, weekly, and monthly rates aligned with your society guidelines.',
      icon: RealSlidersIcon
    },
    {
      title: 'Full Approval Authority',
      description: 'No blind reservations. You review driver details, vehicle model, and registration before giving access.',
      icon: RealVerifiedSealIcon
    },
    {
      title: 'Verified Drivers Only',
      description: 'Every driver enters vehicle details, licence credentials, and acknowledges society gate rules.',
      icon: RealKeyFobIcon
    }
  ];

  return (
    <section className="py-28 bg-gradient-to-b from-white via-[#EBF5FB]/70 to-white relative overflow-hidden">
      {/* Minimal sky blue ambient lighting */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-[#BAE6FD]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[#E0F2FE]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Benefits Grid */}
          <div className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {ownerBenefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white border border-[#D0E7F9]/80 hover:border-[#0284C7]/50 hover:shadow-[0_12px_28px_rgba(8,8,8,0.06)] transition-all duration-300 group hover:-translate-y-1 shadow-[0_2px_10px_rgba(8,8,8,0.02)]"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#F0F7FD] border border-[#BAE6FD]/70 group-hover:bg-[#E0F2FE] group-hover:border-[#38BDF8]/60 flex items-center justify-center transition-colors mb-4 shadow-xs">
                    <Icon className="w-7 h-7" />
                  </div>
                  {/* Section Headings: Manrope */}
                  <h3 className="font-section font-bold text-lg text-[#080808]">{b.title}</h3>
                  {/* Body: Manrope */}
                  <p className="mt-2 text-sm text-[#272A32] leading-relaxed font-sans">{b.description}</p>
                </div>
              );
            })}
          </div>

          {/* Right Column: Heading & CTA */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#5550E9]/30 bg-[#5550E9]/10 text-[#5550E9] font-nav text-xs font-semibold tracking-wider uppercase mb-4">
              <span>FOR APARTMENT OWNERS</span>
            </div>
            {/* Main Heading: Space Grotesk (700) */}
            <h2 className="font-heading text-4xl sm:text-5xl font-bold text-[#080808] tracking-tight leading-tight">
              Make space for
              <br />
              <span className="text-[#5550E9]">opportunity.</span>
            </h2>
            {/* Body: Manrope */}
            <p className="mt-6 text-base sm:text-lg text-[#272A32] font-sans leading-relaxed">
              Have an extra parking space while at work or travelling? List your residential parking spot in minutes, approve trusted car owners, and watch earnings accrue automatically.
            </p>
            {/* Navigation and Buttons: Inter */}
            <div className="mt-8">
              <Link
                to="/list-space"
                className="group inline-flex items-center space-x-3 px-8 py-3.5 rounded-full bg-[#080808] text-white font-btn font-semibold text-sm hover:bg-[#272A32] transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>List Your Space Now</span>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
