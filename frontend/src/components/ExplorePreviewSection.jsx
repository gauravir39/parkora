import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { RealMapPinIcon } from './RealIcons';
import { api } from '../services/api';
import SpotlightCard from './SpotlightCard';

export default function ExplorePreviewSection() {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const res = await api.getSpaces();
        setSpaces((res.data || []).slice(0, 4));
      } catch (err) {
        console.error('Failed to load explore preview spaces:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSpaces();
  }, []);

  useEffect(() => {
    if (loading || !spaces.length || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.explore-preview-card');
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
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform'
          });
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [loading, spaces.length]);

  return (
    <section ref={sectionRef} className="w-full min-h-screen flex items-center py-28 lg:py-32 bg-[#FAF9F5] dark:bg-[#09090B] relative overflow-hidden transition-colors duration-300">
      {/* Centered soft warm-gold ambient pool */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_680px_420px_at_50%_50%,rgba(245,158,11,0.07),transparent_72%)] dark:bg-[radial-gradient(ellipse_680px_420px_at_50%_50%,rgba(245,158,11,0.05),transparent_72%)]" />

      <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 lg:px-14 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14">
          <div>
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-nav text-xs font-semibold tracking-wider uppercase mb-5">
              <span>EXPLORE PARKING SPACES</span>
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-[3.25rem] font-bold text-[#111113] dark:text-white tracking-tight">
              Featured residential bays
            </h2>
            <p className="mt-3.5 text-base text-[#57534E] dark:text-zinc-400 max-w-lg font-sans">
              Verified underground, covered, and gated bays ready to book.
            </p>
          </div>

          <Link
            to="/find-parking"
            className="mt-6 md:mt-0 inline-flex items-center space-x-2 text-[#111113] dark:text-zinc-200 hover:text-[#B45309] dark:hover:text-[#FACC15] font-btn font-semibold text-sm group transition-colors"
          >
            <span>View All on Live Map</span>
            <ArrowRight className="w-4 h-4 text-[#D97706] dark:text-[#FACC15] group-hover:translate-x-1.5 transition-transform duration-300" />
          </Link>
        </div>

        {/* Listings Grid */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-full bg-white dark:bg-[#121216] rounded-2xl border border-[#E7E5E0] dark:border-white/[0.08] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] w-full bg-[#E7E5E0]/60 dark:bg-white/[0.05]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-[#E7E5E0] dark:bg-white/[0.08] rounded-full" />
                  <div className="h-4 w-3/4 bg-[#E7E5E0] dark:bg-white/[0.08] rounded-full" />
                  <div className="h-8 w-full bg-[#F3EFE6] dark:bg-white/[0.05] rounded-full mt-4" />
                </div>
              </div>
            ))
          ) : (
            spaces.map((space) => {
              const images = space.image_urls || [];
              const primaryImg = images[0] || '/images/parking/bkc_signature_covered.jpg';
              const facilities = space.facilities || [];

              return (
                <SpotlightCard
                  key={space.id}
                  className="explore-preview-card w-full bg-white dark:bg-[#121216] rounded-2xl border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/55 overflow-hidden flex flex-col group hover:-translate-y-1.5 shadow-[0_6px_22px_rgba(17,17,19,0.05)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)] hover:shadow-[0_18px_38px_rgba(245,158,11,0.14)] dark:hover:shadow-[0_20px_44px_rgba(250,204,21,0.12)]"
                >
                  {/* Photo Preview with Clean Badges */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EFE6] dark:bg-[#18181D]">
                    <img
                      src={primaryImg}
                      alt={space.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111113]/45 dark:from-[#09090B]/70 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 dark:bg-[#09090B]/85 backdrop-blur-md border border-[#E7E5E0] dark:border-white/15 text-[11px] font-nav font-semibold text-[#111113] dark:text-zinc-100 uppercase tracking-wider shadow-sm">
                      {space.space_type}
                    </div>
                    <div className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] text-xs font-mono font-bold shadow-lg">
                      ₹{space.hourly_rate}/hr
                    </div>
                  </div>

                  {/* Details */}
                  <div className="relative z-10 p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-1.5 text-xs font-medium text-[#57534E] dark:text-zinc-400 mb-2 font-sans">
                        <RealMapPinIcon className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{space.locality}, {space.city}</span>
                      </div>
                      <h3 className="font-section font-bold text-base text-[#111113] dark:text-white group-hover:text-[#B45309] dark:group-hover:text-[#FACC15] line-clamp-1 transition-colors">
                        {space.title}
                      </h3>

                      {/* Refined Facilities Tag Pills */}
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {facilities.slice(0, 2).map((fac, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-nav font-medium bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] border border-[#FDE68A]/80 dark:border-[#FACC15]/25"
                          >
                            {fac}
                          </span>
                        ))}
                        {facilities.length > 2 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-nav font-semibold text-[#57534E] dark:text-zinc-400 bg-[#FAF9F5] dark:bg-white/[0.05] border border-[#E7E5E0] dark:border-white/[0.08]">
                            +{facilities.length - 2}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="mt-5 pt-4 border-t border-[#E7E5E0] dark:border-white/[0.08] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#57534E] dark:text-zinc-500 uppercase font-bold tracking-wider font-sans">Daily</span>
                        <p className="font-mono text-sm font-bold text-[#111113] dark:text-white">₹{space.daily_rate}/day</p>
                      </div>

                      <Link
                        to={`/find-parking?spaceId=${space.id}`}
                        className="btn-sweep inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#111113] dark:bg-white/[0.08] border border-[#111113] dark:border-white/15 group-hover:bg-[#FACC15] group-hover:border-[#FACC15] text-[#FACC15] dark:text-white group-hover:text-[#111113] font-btn font-semibold text-xs shadow-sm transition-all duration-300"
                      >
                        <span>View Bay</span>
                        <ArrowRight className="w-3.5 h-3.5 -ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
