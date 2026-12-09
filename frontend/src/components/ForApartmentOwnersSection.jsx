import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { RealGoldCoinIcon, RealSlidersIcon, RealVerifiedSealIcon, RealKeyFobIcon } from './RealIcons';
import SpotlightCard from './SpotlightCard';

export default function ForApartmentOwnersSection() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  const ownerBenefits = [
    {
      title: 'Monetise Vacant Capacity',
      description: 'Earn up to ₹15,000+ monthly from idle bays.',
      icon: RealGoldCoinIcon
    },
    {
      title: 'Set Your Custom Rates',
      description: 'Hourly, daily, weekly, or monthly pricing under your rules.',
      icon: RealSlidersIcon
    },
    {
      title: 'Full Approval Authority',
      description: 'Review vehicle model and plate before granting gate access.',
      icon: RealVerifiedSealIcon
    },
    {
      title: 'Verified Drivers Only',
      description: 'ID-checked drivers who agree to society entry guidelines.',
      icon: RealKeyFobIcon
    }
  ];

  useEffect(() => {
    const container = gridRef.current;
    if (!container) return;
    const cards = container.querySelectorAll('.owner-benefit-card');
    if (!cards.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(cards, { opacity: 1, y: 0 });
      return;
    }

    gsap.set(cards, { opacity: 0, y: 24 });
    let animated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!animated && entries.some((entry) => entry.isIntersecting)) {
          animated = true;
          gsap.to(cards, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.12,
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
    <section ref={sectionRef} className="w-full min-h-screen flex items-center py-28 lg:py-32 bg-[#FAF9F5] dark:bg-[#09090B] text-[#111113] dark:text-white relative overflow-hidden transition-colors duration-300">
      {/* Centered soft warm-gold ambient pool — zero seam at edges */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_640px_420px_at_70%_50%,rgba(245,158,11,0.08),transparent_72%)] dark:bg-[radial-gradient(ellipse_640px_420px_at_70%_50%,rgba(250,204,21,0.06),transparent_72%)]" />

      <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Benefits Grid */}
          <div ref={gridRef} className="lg:col-span-7 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {ownerBenefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <SpotlightCard
                  key={idx}
                  className="owner-benefit-card p-7 rounded-2xl bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/55 hover:shadow-[0_14px_34px_rgba(245,158,11,0.12)] dark:hover:shadow-[0_16px_38px_rgba(250,204,21,0.10)] group hover:-translate-y-1 shadow-[0_4px_18px_rgba(17,17,19,0.04)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
                >
                  <div className="relative z-10 w-12 h-12 rounded-xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/25 group-hover:bg-[#FEF3C7] dark:group-hover:bg-[#FACC15]/15 group-hover:border-[#F59E0B]/60 dark:group-hover:border-[#FACC15]/50 group-hover:scale-105 flex items-center justify-center transition-all duration-300 mb-5 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="relative z-10 font-section font-bold text-lg text-[#111113] dark:text-white group-hover:text-[#B45309] dark:group-hover:text-[#FACC15] transition-colors">{b.title}</h3>
                  <p className="relative z-10 mt-2.5 text-sm text-[#57534E] dark:text-zinc-400 leading-relaxed font-sans">{b.description}</p>
                </SpotlightCard>
              );
            })}
          </div>

          {/* Right Column: Heading & CTA */}
          <div className="lg:col-span-5 order-1 lg:order-2">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-nav text-xs font-semibold tracking-wider uppercase mb-5">
              <span>FOR APARTMENT OWNERS</span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#111113] dark:text-white tracking-tight leading-[1.08]">
              Make space for
              <br />
              <span className="text-[#D97706] dark:text-[#FACC15]">opportunity.</span>
            </h2>
            <p className="mt-6 text-base sm:text-lg text-[#57534E] dark:text-zinc-400 font-sans leading-relaxed max-w-md">
              List your unused residential bay in minutes, approve verified drivers, and earn effortlessly.
            </p>
            <div className="mt-10">
              <Link
                to="/list-space"
                className="btn-sweep group inline-flex items-center space-x-3 px-8 py-4 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] font-btn font-semibold text-sm sm:text-base hover:bg-[#27272A] dark:hover:bg-[#FDE047] transition-all duration-300 shadow-md hover:shadow-[0_14px_32px_rgba(17,17,19,0.22)] dark:hover:shadow-[0_14px_32px_rgba(250,204,21,0.28)] hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>List Your Space Now</span>
                <ArrowRight className="w-4 h-4 text-[#FACC15] dark:text-[#111113] group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
