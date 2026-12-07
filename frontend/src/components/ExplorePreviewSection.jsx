import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RealMapPinIcon } from './RealIcons';
import { api } from '../services/api';

export default function ExplorePreviewSection() {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpace, setSelectedSpace] = useState(null);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const res = await api.getSpaces();
        setSpaces(res.data.slice(0, 4));
        if (res.data.length > 0) {
          setSelectedSpace(res.data[0]);
        }
      } catch (err) {
        console.error('Failed to load explore preview spaces:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSpaces();
  }, []);

  return (
    <section className="py-28 bg-gradient-to-b from-white via-[#F0F7FD]/80 to-white relative overflow-hidden">
      {/* Minimal sky blue ambient lighting */}
      <div className="absolute top-1/3 -right-20 w-[500px] h-[500px] bg-[#BAE6FD]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-[#E0F2FE]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
          <div>
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FFD044]/80 bg-[#FFD044]/20 text-[#080808] font-nav text-xs font-semibold tracking-wider uppercase mb-4">
              <span>EXPLORE PARKING SPACES</span>
            </div>
            {/* Main Heading: Space Grotesk (700) */}
            <h2 className="font-heading text-4xl sm:text-5xl font-bold text-[#080808] tracking-tight">
              Featured residential bays
            </h2>
            {/* Body: Manrope */}
            <p className="mt-4 text-base text-[#272A32] max-w-xl font-sans">
              Discover verified underground, covered, and gated residential spots available for reservation right now.
            </p>
          </div>

          {/* Navigation and Buttons: Inter */}
          <Link
            to="/find-parking"
            className="mt-6 md:mt-0 inline-flex items-center space-x-2 text-[#080808] hover:text-[#5550E9] font-btn font-semibold text-sm group transition-colors"
          >
            <span>View All Listings on Live Map</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
          </Link>
        </div>

        {/* Listings Grid - Uber & Ola Elevated Mobility Card Architecture */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {spaces.map((space) => {
            const images = space.image_urls || [];
            const primaryImg = images[0] || '/images/parking/bkc_signature_covered.jpg';
            const facilities = space.facilities || [];

            return (
              <div
                key={space.id}
                className="w-full bg-white rounded-2xl border border-[#D0E7F9]/80 hover:border-[#0284C7]/50 overflow-hidden flex flex-col group hover:-translate-y-1.5 transition-all duration-300 shadow-[0_4px_20px_rgba(8,8,8,0.04)] hover:shadow-[0_16px_36px_rgba(8,8,8,0.08)]"
              >
                {/* Photo Preview with Clean Mobility Badges */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0F7FD]">
                  <img
                    src={primaryImg}
                    alt={space.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Space Type Floating Pill - Navigation and Buttons: Inter */}
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#BAE6FD]/70 text-[11px] font-nav font-semibold text-[#080808] uppercase tracking-wider shadow-sm">
                    {space.space_type}
                  </div>
                  {/* Hourly Rate Pill Badge - Navigation and Buttons: Inter */}
                  <div className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-[#080808] text-white text-xs font-nav font-bold shadow-lg">
                    ₹{space.hourly_rate}/hr
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5 text-xs font-medium text-[#272A32]/70 mb-2 font-sans">
                      <RealMapPinIcon className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{space.locality}, {space.city}</span>
                    </div>
                    {/* Section Headings: Manrope */}
                    <h3 className="font-section font-bold text-base text-[#080808] group-hover:text-[#5550E9] line-clamp-1 transition-colors">
                      {space.title}
                    </h3>
                    {/* Body: Manrope */}
                    <p className="mt-2 text-xs text-[#272A32]/80 line-clamp-2 leading-relaxed font-sans">
                      {space.description}
                    </p>

                    {/* Ola-style Refined Facilities Tag Pills - Minimal Sky Blue + White */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {facilities.slice(0, 2).map((fac, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-full text-[11px] font-nav font-medium bg-[#F0F7FD] text-[#0369A1] border border-[#BAE6FD]/70"
                        >
                          {fac}
                        </span>
                      ))}
                      {facilities.length > 2 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-nav font-semibold text-[#0369A1]/80 bg-[#F0F7FD] border border-[#BAE6FD]/50">
                          +{facilities.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="mt-6 pt-4 border-t border-[#D0E7F9]/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#272A32]/60 uppercase font-bold tracking-wider font-sans">Daily</span>
                      <p className="font-section text-sm font-bold text-[#080808]">₹{space.daily_rate}/day</p>
                    </div>

                    {/* Navigation and Buttons: Inter */}
                    <Link
                      to={`/find-parking?spaceId=${space.id}`}
                      className="px-4 py-2 rounded-full bg-[#080808] hover:bg-[#272A32] text-white font-btn font-semibold text-xs shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
