import React from 'react';
import {
  RealSearchIcon,
  RealCalendarIcon,
  RealVerifiedSealIcon,
  RealCreditCardIcon
} from './RealIcons';

export default function HowItWorksSection() {
  const steps = [
    {
      num: '01',
      title: 'Find a parking space',
      description: 'Search available residential spots by locality, city, duration, and amenities like EV charging or basement coverage.',
      icon: RealSearchIcon
    },
    {
      num: '02',
      title: 'Choose your duration',
      description: 'Select start and end dates and times. View clear upfront rates with no hidden fees or surge pricing.',
      icon: RealCalendarIcon
    },
    {
      num: '03',
      title: 'Receive owner approval',
      description: 'The apartment owner reviews your vehicle details and booking schedule. You receive real-time notification on approval.',
      icon: RealVerifiedSealIcon
    },
    {
      num: '04',
      title: 'Complete payment and park',
      description: 'Pay securely via Demo UPI, Card, or Net Banking. Generate your printable digital gate pass and park with ease.',
      icon: RealCreditCardIcon
    }
  ];

  return (
    <section id="how-it-works" className="py-28 bg-gradient-to-b from-[#F0F7FD]/80 via-white to-[#EBF5FB]/70 relative overflow-hidden">
      {/* Minimal sky blue ambient lighting */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] bg-[#BAE6FD]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[#E0F2FE]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#5550E9]/30 bg-[#5550E9]/10 text-[#5550E9] font-nav text-xs font-semibold tracking-wider uppercase mb-4">
            <span>THE PARKORA WORKFLOW</span>
          </div>
          {/* Main Heading: Space Grotesk (700) */}
          <h2 className="font-heading text-4xl sm:text-5xl font-bold text-[#080808] tracking-tight">
            How it works
          </h2>
          {/* Body: Manrope */}
          <p className="mt-4 text-base text-[#272A32] font-sans">
            A frictionless, four-step journey designed for maximum security and peace of mind.
          </p>
        </div>

        {/* 4 Steps Timeline Grid - Uber High-Contrast Step Architecture */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative p-7 rounded-2xl bg-white border border-[#D0E7F9]/80 hover:border-[#0284C7]/50 shadow-[0_4px_20px_rgba(8,8,8,0.03)] hover:shadow-[0_16px_32px_rgba(8,8,8,0.08)] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    {/* Main Heading Font for Big Numerals */}
                    <span className="font-heading text-3xl font-extrabold text-[#BAE6FD] group-hover:text-[#0284C7] transition-colors duration-300">
                      {step.num}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-[#F0F7FD] border border-[#BAE6FD]/70 group-hover:bg-[#E0F2FE] group-hover:border-[#38BDF8]/60 flex items-center justify-center transition-colors shadow-xs">
                      <Icon className="w-7 h-7" />
                    </div>
                  </div>
                  {/* Section Headings: Manrope */}
                  <h3 className="font-section text-lg font-bold text-[#080808]">{step.title}</h3>
                  {/* Body: Manrope */}
                  <p className="mt-3 text-sm text-[#272A32] leading-relaxed font-sans">
                    {step.description}
                  </p>
                </div>

                {/* Navigation and Buttons Font for Step Tracker */}
                <div className="mt-6 pt-4 border-t border-[#D0E7F9]/60 flex items-center text-[11px] font-nav font-semibold tracking-wider text-[#272A32]/70 group-hover:text-[#0284C7] transition-colors">
                  <span>STEP {idx + 1} OF 4</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
