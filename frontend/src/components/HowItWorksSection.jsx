import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  RealSearchIcon,
  RealCalendarIcon,
  RealVerifiedSealIcon,
  RealCreditCardIcon
} from './RealIcons';
import SpotlightCard from './SpotlightCard';

export default function HowItWorksSection() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const [lineFilled, setLineFilled] = useState(false);

  const steps = [
    {
      num: '01',
      title: 'Find a parking space',
      description: 'Search residential bays by area, duration, and EV amenities.',
      icon: RealSearchIcon
    },
    {
      num: '02',
      title: 'Choose your duration',
      description: 'Pick entry and exit times with transparent upfront rates.',
      icon: RealCalendarIcon
    },
    {
      num: '03',
      title: 'Receive owner approval',
      description: 'Host reviews your vehicle and confirms gate access.',
      icon: RealVerifiedSealIcon
    },
    {
      num: '04',
      title: 'Complete payment and park',
      description: 'Pay online, download your digital gate pass, and park.',
      icon: RealCreditCardIcon
    }
  ];

  useEffect(() => {
    const container = gridRef.current;
    if (!container) return;
    const cards = container.querySelectorAll('.workflow-step-card');
    if (!cards.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(cards, { opacity: 1, y: 0 });
      setLineFilled(true);
      return;
    }

    gsap.set(cards, { opacity: 0, y: 26 });
    let animated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!animated && entries.some((entry) => entry.isIntersecting)) {
          animated = true;
          setLineFilled(true);
          gsap.to(cards, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.14,
            ease: 'power3.out',
            clearProps: 'transform'
          });
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="how-it-works" ref={sectionRef} className="w-full min-h-screen flex items-center py-28 lg:py-32 bg-[#FAF9F5] dark:bg-[#09090B] relative overflow-hidden transition-colors duration-300">
      {/* Centered soft warm-gold ambient pool */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_680px_420px_at_50%_50%,rgba(245,158,11,0.08),transparent_72%)] dark:bg-[radial-gradient(ellipse_680px_420px_at_50%_50%,rgba(250,204,21,0.06),transparent_72%)]" />

      <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-nav text-xs font-semibold tracking-wider uppercase mb-5">
            <span>THE PARKORA WORKFLOW</span>
          </div>
          <h2 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#111113] dark:text-white tracking-tight">
            How it works
          </h2>
          <p className="mt-3.5 text-base text-[#57534E] dark:text-zinc-400 font-sans">
            Four simple steps from search to parked.
          </p>
        </div>

        {/* 4 Steps Timeline Grid with Animated Connector Line */}
        <div className="mt-16 relative">
          {/* Desktop Animated Progress Connector Line */}
          <div className="hidden lg:block absolute top-[4.5rem] left-[12%] right-[12%] h-[2px] bg-[#E7E5E0] dark:bg-white/[0.08] rounded-full overflow-hidden z-0">
            <div
              className={`h-full bg-gradient-to-r from-[#F59E0B] via-[#FACC15] to-[#D97706] dark:to-[#FDE047] transition-all duration-1000 ease-out ${
                lineFilled ? 'w-full' : 'w-0'
              }`}
            />
          </div>

          <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <SpotlightCard
                  key={idx}
                  className="workflow-step-card relative p-7 sm:p-8 rounded-2xl bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/55 shadow-[0_6px_22px_rgba(17,17,19,0.04)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_18px_36px_rgba(245,158,11,0.14)] dark:hover:shadow-[0_20px_44px_rgba(250,204,21,0.12)] flex flex-col justify-between group hover:-translate-y-1.5"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-heading text-3xl font-extrabold text-[#D6D3D1] dark:text-white/20 group-hover:text-[#F59E0B] dark:group-hover:text-[#FACC15] transition-colors duration-300">
                        {step.num}
                      </span>
                      <div className="w-12 h-12 rounded-xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/25 group-hover:bg-[#FEF3C7] dark:group-hover:bg-[#FACC15]/15 group-hover:border-[#F59E0B]/60 dark:group-hover:border-[#FACC15]/50 group-hover:scale-105 flex items-center justify-center transition-all duration-300 shadow-sm">
                        <Icon className="w-6 h-6" />
                      </div>
                    </div>
                    <h3 className="font-section text-lg font-bold text-[#111113] dark:text-white group-hover:text-[#B45309] dark:group-hover:text-[#FACC15] transition-colors">{step.title}</h3>
                    <p className="mt-3 text-sm text-[#57534E] dark:text-zinc-400 leading-relaxed font-sans">
                      {step.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-7 pt-4 border-t border-[#E7E5E0] dark:border-white/[0.08] flex items-center justify-between text-[11px] font-mono font-semibold tracking-wider text-[#57534E] dark:text-zinc-500 group-hover:text-[#B45309] dark:group-hover:text-[#FACC15] transition-colors">
                    <span>STEP {idx + 1} / 4</span>
                    <span className="w-2 h-2 rounded-full bg-[#E7E5E0] dark:bg-white/20 group-hover:bg-[#F59E0B] dark:group-hover:bg-[#FACC15] transition-colors" />
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
