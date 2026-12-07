import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function AboutSection() {
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);

  const pillars = [
    {
      title: 'Gated apartment bays',
      subtitle: 'Park off the street inside verified buildings.',
      iconSrc: '/images/gated-bays-icon.png'
    },
    {
      title: 'Owner-approved entry',
      subtitle: 'Flat owners review vehicles and set rates.',
      iconSrc: '/images/owner-approved-icon.png'
    },
    {
      title: 'Quick digital gate pass',
      subtitle: 'Pick your hours, pay online, and drive in.',
      iconSrc: '/images/digital-pass-icon.png'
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

  return (
    <section
      id="about-section"
      ref={sectionRef}
      className="relative w-full min-h-[75vh] py-24 lg:py-28 flex items-center bg-[#F0F7FD] overflow-hidden"
    >
      {/* Still Background Parking Photo */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/images/about-residential-parking.jpg"
          alt="Covered residential apartment parking bays"
          className="w-full h-full object-cover object-center"
        />

        {/* Left soft skyblue-white readability veil keeping heading sharp & right-side cars clear */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-[62%] bg-gradient-to-r from-[#F0F7FD] from-0% via-[#F0F7FD]/88 via-44% via-[#F0F7FD]/45 via-72% to-transparent pointer-events-none z-10" />

        {/* Seamless top and bottom fades so there is no page break */}
        <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-[#F0F7FD] via-[#F0F7FD]/70 to-transparent pointer-events-none z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-white via-white/75 to-transparent pointer-events-none z-10" />
      </div>

      {/* Foreground Content Layer Sitting On Top of the Still Photo */}
      <div className="max-w-[1400px] w-full mx-auto px-6 sm:px-10 lg:px-14 relative z-20">
        <div className="max-w-3xl">
          {/* Larger Heading */}
          <h2 className="font-heading text-5xl sm:text-6xl lg:text-[4rem] font-bold text-[#080808] tracking-tight leading-[1.08] mb-10">
            <span className="sm:whitespace-nowrap">Empty spaces.</span>
            <br />
            <span className="text-[#5550E9] sm:whitespace-nowrap">Endless possibilities.</span>
          </h2>

          {/* Vertical Staggered Cards Coming In One by One on Top of the Photo */}
          <div className="flex flex-col gap-4 max-w-lg">
            {pillars.map((pillar, idx) => (
              <div
                key={pillar.title}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="p-5 sm:p-6 rounded-2xl bg-white/95 backdrop-blur-md border border-[#D0E7F9]/90 hover:border-[#0284C7]/60 shadow-[0_8px_28px_rgba(8,8,8,0.08)] hover:shadow-[0_16px_36px_rgba(8,8,8,0.12)] hover:-translate-y-0.5 transition-all duration-300 group flex items-center space-x-4"
              >
                <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-[#F0F7FD] border border-[#BAE6FD]/80 flex items-center justify-center group-hover:scale-105 group-hover:bg-[#E0F2FE] group-hover:border-[#38BDF8]/70 transition-all duration-300">
                  <img
                    src={pillar.iconSrc}
                    alt={pillar.title}
                    className="w-7 h-7 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-section text-lg sm:text-xl font-bold text-[#080808] leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 text-sm sm:text-base text-[#272A32]/85 font-sans leading-snug">
                    {pillar.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
