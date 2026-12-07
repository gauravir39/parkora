import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import ParkingMap from '../components/ParkingMap';
import BookingModal from '../components/BookingModal';
import { RealMapPinIcon } from '../components/RealIcons';
import {
  Search,
  SlidersHorizontal,
  Car,
  ShieldCheck,
  Zap,
  ChevronRight,
  Filter,
  ExternalLink
} from 'lucide-react';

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
  const [maxPrice, setMaxPrice] = useState(1000);

  // Modal state
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [modalSpace, setModalSpace] = useState(null);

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
  }, [searchQuery, selectedCity, selectedType, durationType, maxPrice, spaces]);

  const handleOpenBooking = (space) => {
    setModalSpace(space);
    setBookingModalOpen(true);
  };

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-black">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        {/* Header Title */}
        <div className="mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-amber-300 bg-amber-100/90 text-amber-900 text-xs font-mono tracking-widest uppercase mb-3">
            <span>MARKETPLACE DIRECTORY</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-black tracking-tight">
            Find your reserved spot
          </h1>
          <p className="mt-2 text-sm sm:text-base text-stone-700">
            Browse verified residential parking with 24/7 security, EV charging, and guaranteed availability.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white/95 border border-amber-200/80 mb-8 backdrop-blur-md shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Locality, landmark, society..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-amber-50/50 border border-stone-200 text-black placeholder-stone-400 text-xs focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* City Selector */}
            <div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/50 border border-stone-200 text-black text-xs focus:border-amber-400 focus:outline-none"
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
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/50 border border-stone-200 text-black text-xs focus:border-amber-400 focus:outline-none"
              >
                <option value="all">All Bay Types</option>
                <option value="basement">Basement</option>
                <option value="covered">Covered / Stilt</option>
                <option value="open">Open Driveway</option>
              </select>
            </div>

            {/* Duration Type */}
            <div>
              <select
                value={durationType}
                onChange={(e) => setDurationType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/50 border border-stone-200 text-black text-xs focus:border-amber-400 focus:outline-none"
              >
                <option value="hourly">Hourly Rate</option>
                <option value="daily">Daily Rate</option>
                <option value="weekly">Weekly Rate</option>
                <option value="monthly">Monthly Rate</option>
              </select>
            </div>

            {/* Price Range Slider */}
            <div className="flex flex-col justify-center px-2">
              <div className="flex justify-between text-[11px] font-mono text-stone-600 mb-1 font-medium">
                <span>Max: ₹{maxPrice}</span>
                <span>(₹0 - ₹1000)</span>
              </div>
              <input
                type="range"
                min="30"
                max="1000"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Content Layout: Left Listing Cards, Right Interactive Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Listings */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between text-xs font-mono text-stone-500 pb-2">
              <span>SHOWING {filteredSpaces.length} AVAILABLE SPOTS</span>
              <span>LIVE SYSTEM AVAILABILITY</span>
            </div>

            {loading ? (
              <div className="py-20 text-center text-stone-500">
                <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm font-mono">Loading parking spots...</p>
              </div>
            ) : filteredSpaces.length === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-white/90 border border-amber-200 shadow-sm">
                <Car className="w-10 h-10 text-stone-400 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-black text-lg">No parking spots match your filter</h3>
                <p className="mt-1 text-sm text-stone-600">Try adjusting your price range, city, or space type filters.</p>
              </div>
            ) : (
              filteredSpaces.map((space) => {
                const isSelected = selectedSpace?.id === space.id;
                const images = space.image_urls || [];
                const primaryImg = images[0] || '/images/parking/bkc_signature_covered.jpg';
                const facilities = space.facilities || [];

                return (
                  <div
                    key={space.id}
                    onClick={() => setSelectedSpace(space)}
                    className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col sm:flex-row gap-5 ${isSelected
                      ? 'bg-white border-2 border-amber-500 shadow-lg'
                      : 'bg-white/95 border border-amber-200/80 hover:border-amber-400 hover:shadow-md shadow-sm'
                      }`}
                  >
                    {/* Thumbnail Image */}
                    <div className="relative w-full sm:w-48 h-40 sm:h-auto rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
                      <img
                        src={primaryImg}
                        alt={space.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[10px] font-mono text-white uppercase">
                        {space.space_type}
                      </div>
                    </div>

                    {/* Details Column */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center space-x-1.5 text-xs text-stone-500 mb-1">
                          <RealMapPinIcon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="font-medium">{space.locality}, {space.city}</span>
                        </div>
                        <h3 className="font-heading font-bold text-lg text-black">
                          {space.title}
                        </h3>
                        <p className="mt-1 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {space.description}
                        </p>

                        {/* Facilities */}
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {facilities.map((fac, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-900 border border-amber-200"
                            >
                              {fac}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Rates Strip and Book Button */}
                      <div className="mt-5 pt-3 border-t border-amber-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-stone-500 uppercase">
                            {durationType.toUpperCase()} RATE
                          </span>
                          <div className="font-heading text-lg font-bold text-black">
                            ₹{durationType === 'daily'
                              ? space.daily_rate
                              : durationType === 'weekly'
                                ? space.weekly_rate
                                : durationType === 'monthly'
                                  ? space.monthly_rate
                                  : space.hourly_rate}
                            <span className="text-xs font-normal text-stone-500 ml-1">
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
                            className="px-5 py-2.5 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-semibold text-xs transition-all shadow-md hover:scale-105"
                          >
                            Book Spot
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Sticky Interactive Leaflet Map */}
          <div className="lg:col-span-5 sticky top-28 h-[540px]">
            <ParkingMap
              spaces={filteredSpaces}
              selectedSpace={selectedSpace}
              onSelectSpace={(space) => setSelectedSpace(space)}
            />
            {selectedSpace && (
              <div className="mt-3 p-3.5 rounded-xl bg-white/95 border border-amber-300 backdrop-blur-md flex items-center justify-between shadow-lg">
                <div className="truncate mr-3">
                  <span className="text-[10px] font-mono text-stone-500 uppercase">Selected Map Bay</span>
                  <div className="font-heading text-xs font-bold text-black truncate">
                    {selectedSpace.title}
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedSpace.latitude},${selectedSpace.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-stone-700 hover:text-black transition-colors flex items-center space-x-1"
                    title="Open Directions in Google Maps"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-700" />
                  </a>
                  <button
                    onClick={() => handleOpenBooking(selectedSpace)}
                    className="px-4 py-2 rounded-lg bg-black hover:bg-stone-800 text-white text-xs font-heading font-bold whitespace-nowrap shadow-md transition-all hover:scale-105"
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
