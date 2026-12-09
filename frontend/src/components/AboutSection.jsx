import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { RealBuildingIcon, RealUserApproveIcon, RealPassIcon } from './RealIcons';

export default function AboutSection() {
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);

  const pillars = [
    {
      title: 'Gated apartment bays',
      subtitle: 'Park securely inside gated residential towers.',
      icon: RealBuildingIcon
    },
    {
      title: 'Owner-approved entry',
      subtitle: 'Host verification for every vehicle.',
      icon: RealUserApproveIcon
    },
    {
      title: 'Quick digital gate pass',
      subtitle: 'Instant digital pass on payment.',
      icon: RealPassIcon
    }
  ];

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean);
    if (!cards.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasPlayed = sessionStorage.getItem('parkora_about_cards_played');
    if (prefersReducedMotion || hasPlayed) {
      gsap.set(cards, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    gsap.set(cards, { opacity: 0, y: 32, scale: 0.98 });

    let hasAnimated = false;
    const animateIn = () => {
      if (hasAnimated) return;
      hasAnimated = true;
      sessionStorage.setItem('parkora_about_cards_played', 'true');

      gsap.to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        stagger: 0.2,
        ease: 'power3.out',
        clearProps: 'transform'
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          animateIn();
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleSpotlightMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section
      id="about-section"
      ref={sectionRef}
      className="relative w-full min-h-screen flex items-center py-28 lg:py-32 bg-[#FAF9F5] dark:bg-[#09090B] overflow-hidden transition-colors duration-300"
    >
      {/* Soft centered ambient warm-gold light pool — fades smoothly before section edges */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_620px_420px_at_75%_50%,rgba(245,158,11,0.08),transparent_72%)] dark:bg-[radial-gradient(ellipse_620px_420px_at_75%_50%,rgba(250,204,21,0.06),transparent_72%)]" />

      <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Eyebrow, Headline & 3 Pillar Cards */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-nav text-xs font-semibold tracking-wider uppercase mb-5">
              <span>WHY PARKORA</span>
            </div>

            <h2 className="font-heading text-4xl sm:text-5xl lg:text-[3.75rem] font-bold text-[#111113] dark:text-white tracking-tight leading-[1.08] mb-9">
              <span>Empty spaces.</span>
              <br />
              <span className="text-[#D97706] dark:text-[#FACC15]">Endless possibilities.</span>
            </h2>

            <div className="flex flex-col gap-4 max-w-xl">
              {pillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    onMouseMove={handleSpotlightMove}
                    className="spotlight-card p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/50 shadow-[0_6px_24px_rgba(17,17,19,0.05)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)] hover:shadow-[0_16px_36px_rgba(245,158,11,0.12)] dark:hover:shadow-[0_18px_40px_rgba(250,204,21,0.10)] hover:-translate-y-0.5 transition-all duration-300 group flex items-center space-x-4"
                  >
                    <div className="relative z-10 w-13 h-13 p-3 flex-shrink-0 rounded-xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/25 flex items-center justify-center group-hover:scale-105 group-hover:bg-[#FEF3C7] dark:group-hover:bg-[#FACC15]/15 group-hover:border-[#F59E0B]/60 dark:group-hover:border-[#FACC15]/50 transition-all duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="relative z-10 min-w-0">
                      <h3 className="font-section text-lg sm:text-xl font-bold text-[#111113] dark:text-white group-hover:text-[#B45309] dark:group-hover:text-[#FACC15] transition-colors leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-sm sm:text-base text-[#57534E] dark:text-zinc-400 font-sans leading-snug">
                        {pillar.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Large Framed Architectural Parking Showcase */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#E7E5E0] dark:border-white/[0.10] bg-white dark:bg-[#121216] shadow-[0_24px_60px_rgba(17,17,19,0.10)] dark:shadow-[0_32px_80px_rgba(0,0,0,0.65)] h-[360px] sm:h-[440px] lg:h-[520px] w-full group">
              <img
                src="/images/about-residential-parking.jpg"
                alt="Covered residential apartment parking bays"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111113]/60 dark:from-[#09090B]/85 via-transparent dark:via-[#09090B]/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                <span className="px-4 py-1.5 rounded-full bg-white/95 dark:bg-[#09090B]/85 backdrop-blur-md border border-[#E7E5E0] dark:border-white/15 text-xs font-mono font-semibold text-[#111113] dark:text-zinc-100 shadow-lg">
                  VERIFIED RESIDENTIAL BAYS
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] shadow-[0_0_14px_rgba(250,204,21,0.95)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
