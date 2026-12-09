import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import ParkingMap from '../components/ParkingMap';
import BookingModal from '../components/BookingModal';
import SpotlightCard from '../components/SpotlightCard';
import { RealMapPinIcon } from '../components/RealIcons';
import {
  Search,
  Car,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

const PRICE_RANGES = {
  hourly: { min: 20, max: 300, step: 10 },
  daily: { min: 100, max: 2000, step: 50 },
  weekly: { min: 500, max: 10000, step: 250 },
  monthly: { min: 2000, max: 30000, step: 500 },
};

export default function FindParkingPage() {
  const [searchParams] = useSearchParams();
  const initialSpaceId = searchParams.get('spaceId');

  const [spaces, setSpaces] = useState([]);
  const [filteredSpaces, setFilteredSpaces] = useState([]);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [durationType, setDurationType] = useState('hourly');
  const [maxPrice, setMaxPrice] = useState(PRICE_RANGES.hourly.max);

  const activePriceRange = PRICE_RANGES[durationType] || PRICE_RANGES.hourly;

  const handleDurationChange = (nextDuration) => {
    setDurationType(nextDuration);
    const nextRange = PRICE_RANGES[nextDuration] || PRICE_RANGES.hourly;
    setMaxPrice(nextRange.max);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedType('all');
    setDurationType('hourly');
    setMaxPrice(PRICE_RANGES.hourly.max);
  };

  // Modal & hover sync state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [modalSpace, setModalSpace] = useState(null);
  const [hoveredSpaceId, setHoveredSpaceId] = useState(null);

  useEffect(() => {
    async function fetchSpaces() {
      try {
        setLoading(true);
        const res = await api.getSpaces();
        setSpaces(res.data);
        setFilteredSpaces(res.data);

        if (initialSpaceId) {
          const match = res.data.find((s) => s.id === parseInt(initialSpaceId, 10));
          if (match) {
            setSelectedSpace(match);
          }
        } else if (res.data.length > 0) {
          setSelectedSpace(res.data[0]);
        }
      } catch (err) {
        console.error('Failed to fetch spaces:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchSpaces();
  }, [initialSpaceId]);

  // Apply filters
  useEffect(() => {
    let result = [...spaces];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.locality.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q)
      );
    }

    if (selectedCity) {
      result = result.filter((s) => s.city.toLowerCase() === selectedCity.toLowerCase());
    }

    if (selectedType !== 'all') {
      result = result.filter((s) => s.space_type === selectedType);
    }

    // Filter by max price
    result = result.filter((s) => {
      const rate =
        durationType === 'daily'
          ? s.daily_rate
          : durationType === 'weekly'
            ? s.weekly_rate
            : durationType === 'monthly'
              ? s.monthly_rate
              : s.hourly_rate;
      return parseFloat(rate) <= parseFloat(maxPrice);
    });

    setFilteredSpaces(result);
    setSelectedSpace((prev) => {
      if (result.length === 0) return null;
      if (prev && result.some((s) => s.id === prev.id)) return prev;
      return result[0];
    });
  }, [searchQuery, selectedCity, selectedType, durationType, maxPrice, spaces]);

  const handleOpenBooking = (space) => {
    setModalSpace(space);
    setBookingModalOpen(true);
  };

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-[#111113] dark:text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header Title */}
        <div className="mb-8">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] text-xs font-nav font-semibold tracking-wider uppercase mb-3">
            <span>MARKETPLACE DIRECTORY</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-[#111113] dark:text-white tracking-tight">
            Find your reserved spot
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-zinc-400 font-sans">
            Verified residential bays with instant host approval and live map availability.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] mb-8 backdrop-blur-md shadow-[0_8px_28px_rgba(17,17,19,0.04)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.4)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#A8A29E] dark:text-zinc-500 absolute left-3.5 top-3" aria-hidden="true" />
              <input
                id="filter-search"
                name="search"
                type="text"
                aria-label="Search parking by locality, landmark, or society"
                placeholder="Locality, landmark, society..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-xs focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none font-sans transition-all"
              />
            </div>

            {/* City Selector */}
            <div>
              <select
                id="filter-city"
                name="city"
                aria-label="Filter by city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-xs focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none font-sans"
              >
                <option value="">All Cities</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi NCR">Delhi NCR</option>
              </select>
            </div>

            {/* Parking Type */}
            <div>
              <select
                id="filter-type"
                name="space_type"
                aria-label="Filter by parking bay type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-xs focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none font-sans"
              >
                <option value="all">All Bay Types</option>
                <option value="basement">Basement</option>
                <option value="covered">Covered</option>
                <option value="stilt">Stilt</option>
                <option value="open">Open Driveway</option>
              </select>
            </div>

            {/* Duration Type */}
            <div>
              <select
                id="filter-duration"
                name="duration_type"
                aria-label="Select rate duration"
                value={durationType}
                onChange={(e) => handleDurationChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-xs focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none font-sans"
              >
                <option value="hourly">Hourly Rate</option>
                <option value="daily">Daily Rate</option>
                <option value="weekly">Weekly Rate</option>
                <option value="monthly">Monthly Rate</option>
              </select>
            </div>

            {/* Price Range Slider */}
            <div className="flex flex-col justify-center px-2">
              <div className="flex justify-between text-[11px] font-mono text-[#57534E] dark:text-zinc-400 mb-1 font-medium">
                <label htmlFor="filter-max-price">Max: ₹{maxPrice}</label>
                <span>(₹{activePriceRange.min} - ₹{activePriceRange.max})</span>
              </div>
              <input
                id="filter-max-price"
                name="max_price"
                type="range"
                aria-label="Maximum rate"
                min={activePriceRange.min}
                max={activePriceRange.max}
                step={activePriceRange.step}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#F59E0B] dark:accent-[#FACC15] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Content Layout: Left Listing Cards, Right Interactive Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Listings */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between text-xs font-mono text-[#57534E] dark:text-zinc-400 pb-2">
              <span>SHOWING {filteredSpaces.length} SPOTS</span>
              <span className="inline-flex items-center gap-1.5 text-[#B45309] dark:text-[#FACC15] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] dark:bg-[#FACC15] animate-pulse" />
                LIVE AVAILABILITY
              </span>
            </div>

            {loading ? (
              <div className="py-20 text-center text-[#57534E] dark:text-zinc-400">
                <div className="w-8 h-8 border-2 border-[#F59E0B] dark:border-[#FACC15] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm font-mono">Loading parking spots...</p>
              </div>
            ) : filteredSpaces.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] shadow-sm">
                <Car className="w-10 h-10 text-[#D97706]/80 dark:text-[#FACC15]/80 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-[#111113] dark:text-white text-lg">No matching parking spots</h3>
                <p className="mt-1 text-sm text-[#57534E] dark:text-zinc-400 font-sans">Try widening your price ceiling or clearing filters.</p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="btn-sweep mt-4 px-5 py-2.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] text-xs font-btn font-semibold hover:bg-[#27272A] dark:hover:bg-[#FDE047] transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredSpaces.map((space) => {
                const isSelected = selectedSpace?.id === space.id;
                const images = space.image_urls || [];
                const primaryImg = images[0] || '/images/parking/bkc_signature_covered.jpg';
                const facilities = space.facilities || [];

                return (
                  <SpotlightCard
                    key={space.id}
                    onClick={() => setSelectedSpace(space)}
                    onMouseEnter={() => setHoveredSpaceId(space.id)}
                    onMouseLeave={() => setHoveredSpaceId(null)}
                    className={`group p-5 rounded-2xl border cursor-pointer flex flex-col sm:flex-row gap-5 hover:-translate-y-0.5 ${isSelected
                      ? 'bg-white dark:bg-[#16161C] border-2 border-[#F59E0B] dark:border-[#FACC15] shadow-[0_14px_34px_rgba(245,158,11,0.16)] dark:shadow-[0_14px_34px_rgba(250,204,21,0.14)]'
                      : 'bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] hover:border-[#F59E0B]/60 dark:hover:border-[#FACC15]/50 hover:shadow-[0_12px_28px_rgba(17,17,19,0.08)] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.45)] shadow-sm'
                      }`}
                  >
                    {/* Thumbnail Image */}
                    <div className="relative z-10 w-full sm:w-48 h-40 sm:h-auto rounded-xl overflow-hidden bg-[#F3EFE6] dark:bg-[#18181D] flex-shrink-0">
                      <img
                        src={primaryImg}
                        alt={space.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111113]/30 dark:from-[#09090B]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-[#09090B]/85 backdrop-blur-md border border-[#E7E5E0] dark:border-white/15 text-[10px] font-nav font-semibold text-[#111113] dark:text-zinc-100 uppercase tracking-wider">
                        {space.space_type}
                      </div>
                    </div>

                    {/* Details Column */}
                    <div className="relative z-10 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center space-x-1.5 text-xs text-[#57534E] dark:text-zinc-400 mb-1 font-sans">
                          <RealMapPinIcon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="font-medium">{space.locality}, {space.city}</span>
                        </div>
                        <h3 className="font-section font-bold text-lg text-[#111113] dark:text-white group-hover:text-[#B45309] dark:group-hover:text-[#FACC15] transition-colors">
                          {space.title}
                        </h3>

                        {/* Facilities */}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {facilities.slice(0, 3).map((fac, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-nav font-medium bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] border border-[#FDE68A]/80 dark:border-[#FACC15]/25"
                            >
                              {fac}
                            </span>
                          ))}
                          {facilities.length > 3 && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-nav font-medium text-[#57534E] dark:text-zinc-400 bg-[#FAF9F5] dark:bg-white/[0.05] border border-[#E7E5E0] dark:border-white/[0.08]">
                              +{facilities.length - 3}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Rates Strip and Book Button */}
                      <div className="mt-5 pt-3 border-t border-[#E7E5E0] dark:border-white/[0.08] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-[#57534E] dark:text-zinc-500 uppercase">
                            {durationType.toUpperCase()} RATE
                          </span>
                          <div className="font-mono text-lg font-bold text-[#111113] dark:text-white">
                            ₹{durationType === 'daily'
                              ? space.daily_rate
                              : durationType === 'weekly'
                                ? space.weekly_rate
                                : durationType === 'monthly'
                                  ? space.monthly_rate
                                  : space.hourly_rate}
                            <span className="text-xs font-normal text-[#57534E] dark:text-zinc-400 ml-1">
                              /{durationType === 'hourly' ? 'hr' : durationType === 'daily' ? 'day' : durationType === 'weekly' ? 'wk' : 'mo'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenBooking(space);
                            }}
                            className="btn-sweep inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] group-hover:bg-[#FACC15] dark:group-hover:bg-[#FDE047] group-hover:text-[#111113] font-btn font-semibold text-xs transition-all duration-300 shadow-md hover:scale-[1.03]"
                          >
                            <span>Book Spot</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })
            )}
          </div>

          {/* Right Column: Sticky Interactive Leaflet Map */}
          <div className="lg:col-span-5 sticky top-28 h-[540px]">
            <ParkingMap
              spaces={filteredSpaces}
              selectedSpace={selectedSpace}
              hoveredSpaceId={hoveredSpaceId}
              onSelectSpace={(space) => setSelectedSpace(space)}
            />
            {selectedSpace && (
              <div className="mt-3 p-3.5 rounded-2xl bg-white/95 dark:bg-[#121216]/95 border border-[#E7E5E0] dark:border-white/[0.08] backdrop-blur-md flex items-center justify-between shadow-lg">
                <div className="truncate mr-3">
                  <span className="text-[10px] font-mono text-[#B45309] dark:text-[#FACC15] uppercase font-semibold">Selected Map Bay</span>
                  <div className="font-section text-xs font-bold text-[#111113] dark:text-white truncate">
                    {selectedSpace.title}
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedSpace.latitude},${selectedSpace.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-[#FFFBEB] dark:bg-[#FACC15]/10 hover:bg-[#FEF3C7] dark:hover:bg-[#FACC15]/20 border border-[#FDE68A] dark:border-[#FACC15]/30 text-[#B45309] dark:text-[#FACC15] transition-colors flex items-center space-x-1"
                    title="Open Directions in Google Maps"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleOpenBooking(selectedSpace)}
                    className="btn-sweep px-4 py-2 rounded-full bg-[#111113] dark:bg-[#FACC15] hover:bg-[#FACC15] dark:hover:bg-[#FDE047] text-[#FACC15] dark:text-[#111113] hover:text-[#111113] text-xs font-btn font-semibold whitespace-nowrap shadow-md transition-all hover:scale-[1.03]"
                  >
                    Reserve Bay
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      <BookingModal
        space={modalSpace}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
      />
    </div>
  );
}
