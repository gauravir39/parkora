import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';

export default function ForCarOwnersSection() {
  const phoneFloatRef = useRef(null);
  const phoneRef = useRef(null);
  const phoneAreaRef = useRef(null);

  const features = [
    {
      title: 'Precision Locality Search',
      iconSrc: '/images/precision-locality-icon.png'
    },
    {
      title: 'Flexible Durations',
      iconSrc: '/images/flexible-durations-icon.png'
    },
    {
      title: 'EV Charging & Covered Bays',
      iconSrc: '/images/ev-charging-icon.png'
    },
    {
      title: 'Zero Overlap Guarantee',
      iconSrc: '/images/zero-overlap-icon.png'
    }
  ];

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      if (phoneRef.current) {
        gsap.set(phoneRef.current, { rotateZ: -6, transformPerspective: 1100 });
      }
      return;
    }

    // Subtle ambient float + resting 3D tilt on the phone
    let floatTween;
    if (phoneFloatRef.current && phoneRef.current) {
      gsap.set(phoneRef.current, {
        rotateZ: -6,
        rotateY: -6,
        rotateX: 3,
        transformPerspective: 1100
      });
      floatTween = gsap.to(phoneFloatRef.current, {
        y: -10,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    return () => {
      if (floatTween) floatTween.kill();
    };
  }, []);

  const handlePhoneMove = (e) => {
    if (!phoneAreaRef.current || !phoneRef.current) return;
    const rect = phoneAreaRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

    gsap.to(phoneRef.current, {
      rotateY: nx * 20,
      rotateX: -ny * 16,
      rotateZ: -6 + nx * 10,
      scale: 1.03,
      transformPerspective: 1100,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  };

  const resetPhoneTilt = () => {
    if (!phoneRef.current) return;
    gsap.to(phoneRef.current, {
      rotateZ: -6,
      rotateY: -6,
      rotateX: 3,
      scale: 1,
      transformPerspective: 1100,
      duration: 0.65,
      ease: 'power3.out',
      overwrite: 'auto'
    });
  };

  return (
    <section className="py-28 bg-gradient-to-b from-white via-[#F0F7FD]/80 to-white relative overflow-hidden">
      {/* Minimal sky blue ambient lighting */}
      <div className="absolute top-1/3 -right-20 w-[500px] h-[500px] bg-[#BAE6FD]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-[#E0F2FE]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
          {/* Left-Aligned Single Column Flow: Heading -> 4 Vertical Cards -> Button */}
          <div className="w-full max-w-lg text-left">
            {/* Main Heading: Space Grotesk (700) */}
            <h2 className="font-heading text-4xl sm:text-5xl font-bold text-[#080808] tracking-tight leading-tight">
              Find your
              <br />
              <span className="text-[#FF5915]">perfect spot.</span>
            </h2>

            {/* 4 Cards Stacked Vertically Under the Heading (Static, No Effects) */}
            <div className="mt-8 flex flex-col gap-3.5">
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-[#D0E7F9]/80 shadow-[0_2px_10px_rgba(8,8,8,0.02)] flex items-center space-x-4"
                >
                  <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-[#F0F7FD] border border-[#BAE6FD]/70 flex items-center justify-center shadow-xs">
                    <img
                      src={feat.iconSrc}
                      alt={feat.title}
                      className="w-7 h-7 object-contain"
                    />
                  </div>
                  {/* Section Headings: Manrope */}
                  <h3 className="font-section font-bold text-lg text-[#080808]">{feat.title}</h3>
                </div>
              ))}
            </div>

            {/* Primary CTA Button Placed Cleanly Lower After the 4 Cards */}
            <div className="mt-14">
              <Link
                to="/find-parking"
                className="group inline-flex items-center space-x-3 px-8 py-3.5 rounded-full bg-[#080808] text-white font-btn font-semibold text-sm hover:bg-[#272A32] transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Search Nearby Parking</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>

          {/* Right Side: Interactive Floating Tilted Phone Video */}
          <div className="w-full lg:w-[52%] flex justify-center lg:justify-end lg:pr-8">
            <div
              ref={phoneAreaRef}
              onPointerEnter={handlePhoneMove}
              onPointerMove={handlePhoneMove}
              onPointerDown={handlePhoneMove}
              onPointerLeave={resetPhoneTilt}
              onPointerUp={resetPhoneTilt}
              onTouchStart={handlePhoneMove}
              onTouchMove={handlePhoneMove}
              onTouchEnd={resetPhoneTilt}
              className="p-6 cursor-grab active:cursor-grabbing select-none"
              style={{ perspective: '1100px', touchAction: 'pan-y' }}
            >
              <div ref={phoneFloatRef} className="will-change-transform">
                {/* Realistic Titanium Smartphone Chassis */}
                <div
                  ref={phoneRef}
                  className="relative w-[268px] sm:w-[296px] p-[3px] sm:p-[3.5px] rounded-[2.82rem] bg-gradient-to-br from-[#474C59] via-[#1E2028] to-[#0B0C10] shadow-[0_32px_68px_-12px_rgba(8,8,8,0.42),0_12px_28px_-8px_rgba(2,132,199,0.18),inset_0_1px_1px_rgba(255,255,255,0.42),inset_0_-1px_2px_rgba(0,0,0,0.85)] ring-1 ring-black/40 will-change-transform"
                >
                  {/* Outer Metallic Edge Highlight & Antenna Bands */}
                  <div className="pointer-events-none absolute inset-[1px] rounded-[2.76rem] border border-white/[0.16]" />
                  <span className="pointer-events-none absolute top-[11%] left-0 w-[2px] h-[3px] bg-black/55" />
                  <span className="pointer-events-none absolute top-[11%] right-0 w-[2px] h-[3px] bg-black/55" />
                  <span className="pointer-events-none absolute bottom-[11%] left-0 w-[2px] h-[3px] bg-black/55" />
                  <span className="pointer-events-none absolute bottom-[11%] right-0 w-[2px] h-[3px] bg-black/55" />

                  {/* Left Hardware Buttons: Action + Volume Up/Down */}
                  <span className="pointer-events-none absolute top-[15%] -left-[3px] w-[3px] h-[20px] rounded-l-[2px] bg-gradient-to-b from-[#555B6A] via-[#2A2D36] to-[#14161B] shadow-[-1px_0_2px_rgba(0,0,0,0.45)]" />
                  <span className="pointer-events-none absolute top-[22%] -left-[3px] w-[3px] h-[38px] rounded-l-[2px] bg-gradient-to-b from-[#555B6A] via-[#2A2D36] to-[#14161B] shadow-[-1px_0_2px_rgba(0,0,0,0.45)]" />
                  <span className="pointer-events-none absolute top-[30.5%] -left-[3px] w-[3px] h-[38px] rounded-l-[2px] bg-gradient-to-b from-[#555B6A] via-[#2A2D36] to-[#14161B] shadow-[-1px_0_2px_rgba(0,0,0,0.45)]" />

                  {/* Right Hardware Button: Side Power */}
                  <span className="pointer-events-none absolute top-[24.5%] -right-[3px] w-[3px] h-[58px] rounded-r-[2px] bg-gradient-to-b from-[#555B6A] via-[#2A2D36] to-[#14161B] shadow-[1px_0_2px_rgba(0,0,0,0.45)]" />

                  {/* Inner Uniform Black Glass Bezel */}
                  <div className="relative rounded-[2.6rem] p-[3px] sm:p-[3.5px] bg-[#060709] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
                    {/* Recessed Top Earpiece Speaker Grille */}
                    <div className="pointer-events-none absolute top-[1.5px] left-1/2 -translate-x-1/2 z-20 w-10 h-[2px] rounded-full bg-[#191B22] border border-white/[0.06]" />

                    {/* OLED Display Viewport (Cropped cleanly to inner screen 444x916) */}
                    <div className="relative w-full aspect-[444/916] rounded-[2.38rem] overflow-hidden bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)]">
                      <video
                        src="/Parkora_Vertical_Phone.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute max-w-none pointer-events-none"
                        style={{
                          width: '162.16%',
                          height: '109.17%',
                          left: '-31.08%',
                          top: '-4.59%'
                        }}
                      />

                      {/* Realistic Status Bar flanking Dynamic Island */}
                      <div className="pointer-events-none absolute top-[1.1%] inset-x-[6.5%] z-10 flex items-center justify-between text-[9px] font-sans font-bold tracking-tight text-[#080808]/90">
                        <span>9:41</span>
                        <div className="flex items-center gap-1">
                          <span className="flex items-end gap-[1.5px] h-[7px]">
                            <span className="w-[1.5px] h-[2.5px] rounded-[0.5px] bg-[#080808]/85" />
                            <span className="w-[1.5px] h-[4px] rounded-[0.5px] bg-[#080808]/85" />
                            <span className="w-[1.5px] h-[5.5px] rounded-[0.5px] bg-[#080808]/85" />
                            <span className="w-[1.5px] h-[7px] rounded-[0.5px] bg-[#080808]/85" />
                          </span>
                          <span className="inline-flex items-center w-[15px] h-[8px] rounded-[2.5px] border border-[#080808]/75 p-[1px]">
                            <span className="w-full h-full rounded-[1px] bg-[#080808]/90" />
                          </span>
                        </div>
                      </div>

                      {/* Dynamic Island Hardware Pill with Camera Lens */}
                      <div className="pointer-events-none absolute top-[0.75%] left-1/2 -translate-x-1/2 z-20 w-[28%] h-[3.1%] rounded-full bg-[#090A0E] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.25)] flex items-center justify-end pr-[7%]">
                        <span className="w-[8px] h-[8px] sm:w-[9px] sm:h-[9px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3B82F6_0%,#1E293B_45%,#05070A_100%)] ring-1 ring-white/15" />
                      </div>

                      {/* Subtle Laminated Glass Reflection */}
                      <div className="pointer-events-none absolute inset-0 z-30 rounded-[2.38rem] bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.15] shadow-[inset_0_0_1px_rgba(255,255,255,0.45)]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
