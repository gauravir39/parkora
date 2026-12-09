import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Building,
  MapPin,
  Sliders,
  ShieldCheck,
  ArrowRight,
  CheckSquare,
  Square,
  Image as ImageIcon
} from 'lucide-react';

function resolveCoordinates(city, locality) {
  const loc = (locality || '').toLowerCase();
  const c = (city || '').toLowerCase();

  if (loc.includes('whitefield')) return { latitude: 12.9698, longitude: 77.7499 };
  if (loc.includes('indiranagar')) return { latitude: 12.9784, longitude: 77.6408 };
  if (loc.includes('koramangala')) return { latitude: 12.9345, longitude: 77.6265 };
  if (loc.includes('hsr')) return { latitude: 12.9116, longitude: 77.6389 };
  if (loc.includes('bandra') && !loc.includes('bkc')) return { latitude: 19.0596, longitude: 72.8295 };
  if (loc.includes('bkc') || loc.includes('kurla')) return { latitude: 19.0667, longitude: 72.8683 };
  if (loc.includes('andheri')) return { latitude: 19.1136, longitude: 72.8697 };
  if (loc.includes('gurugram') || loc.includes('gurgaon')) return { latitude: 28.4595, longitude: 77.0266 };
  if (loc.includes('noida')) return { latitude: 28.5355, longitude: 77.3910 };

  if (c.includes('mumbai')) return { latitude: 19.0760, longitude: 72.8777 };
  if (c.includes('delhi')) return { latitude: 28.6139, longitude: 77.2090 };
  if (c.includes('hyderabad')) return { latitude: 17.3850, longitude: 78.4867 };
  if (c.includes('pune')) return { latitude: 18.5204, longitude: 73.8567 };
  if (c.includes('chennai')) return { latitude: 13.0827, longitude: 80.2707 };

  return { latitude: 12.9716, longitude: 77.5946 };
}

export default function ListSpacePage() {
  const { user, isAuthenticated, isSpaceOwner, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login?redirect=list-space');
    }
  }, [authLoading, isAuthenticated, navigate]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [locality, setLocality] = useState('Indiranagar');
  const [city, setCity] = useState('Bengaluru');
  const [postalCode, setPostalCode] = useState('560038');
  const [spaceType, setSpaceType] = useState('covered');
  const [carSizeSuitability, setCarSizeSuitability] = useState('all');

  // Facilities checklist
  const [facilities, setFacilities] = useState([
    '24/7 Security',
    'CCTV Surveillance',
    'Automated Boom Barrier',
    'Covered'
  ]);

  // Rates
  const [hourlyRate, setHourlyRate] = useState(60);
  const [dailyRate, setDailyRate] = useState(400);
  const [weeklyRate, setWeeklyRate] = useState(2200);
  const [monthlyRate, setMonthlyRate] = useState(7500);

  // Photos
  const [imageUrl, setImageUrl] = useState(
    '/images/parking/bkc_signature_covered.jpg'
  );

  // Mandatory Permission Declaration
  const [permissionDeclared, setPermissionDeclared] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const facilityOptions = [
    '24/7 Security',
    'CCTV Surveillance',
    'Automated Boom Barrier',
    'Covered',
    'EV Fast Charging',
    'Biometric Access',
    'Wheelchair Accessible',
    'Valet Assist'
  ];

  const toggleFacility = (item) => {
    if (facilities.includes(item)) {
      setFacilities(facilities.filter((f) => f !== item));
    } else {
      setFacilities([...facilities, item]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!permissionDeclared) {
      setError('You must confirm the owner permission declaration to list your parking space.');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login?redirect=list-space');
      return;
    }

    setSubmitting(true);

    try {
      const coords = resolveCoordinates(city, locality);
      const payload = {
        title,
        description,
        address,
        locality,
        city,
        postal_code: postalCode,
        latitude: coords.latitude,
        longitude: coords.longitude,
        space_type: spaceType,
        car_size_suitability: carSizeSuitability,
        facilities,
        image_urls: [imageUrl],
        hourly_rate: parseFloat(hourlyRate),
        daily_rate: parseFloat(dailyRate),
        weekly_rate: parseFloat(weeklyRate),
        monthly_rate: parseFloat(monthlyRate),
        permission_declared: true
      };

      await api.createSpace(payload);
      navigate('/dashboard/owner');
    } catch (err) {
      setError(err.message || 'Failed to list parking space.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 text-center text-[#57534E] dark:text-zinc-400">
        <div className="w-8 h-8 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="font-mono text-sm">Verifying host session...</p>
      </div>
    );
  }

  if (isAuthenticated && !isSpaceOwner) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 px-6">
        <div className="max-w-lg mx-auto p-8 rounded-3xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-center shadow-xl">
          <ShieldCheck className="w-10 h-10 text-[#D97706] dark:text-[#FACC15] mx-auto mb-3" />
          <h1 className="font-heading text-2xl font-bold text-[#111113] dark:text-white">Apartment Owner Account Required</h1>
          <p className="mt-2 text-sm text-[#57534E] dark:text-zinc-400 font-sans">
            Signed in as a Car Owner ({user?.email}). Use an Apartment Owner account to list a bay.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard/car-owner"
              className="btn-sweep px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#27272A] transition-colors"
            >
              Go to My Bookings
            </Link>
            <Link
              to="/register?role=space_owner"
              className="px-5 py-2.5 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#FEF3C7] dark:hover:bg-[#FACC15]/20 transition-colors"
            >
              Register as Host
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const presetPhotos = [
    { label: 'Covered Bay', url: '/images/parking/bkc_signature_covered.jpg' },
    { label: 'Basement Bay', url: '/images/parking/bandra_west_basement.jpg' },
    { label: 'Stilt Slot', url: '/images/parking/koramangala_stilt.jpg' },
    { label: 'Open Driveway', url: '/images/parking/hsr_layout_open.jpg' },
  ];

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-[#111113] dark:text-white">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] text-xs font-nav font-semibold tracking-wider uppercase mb-3">
            <span>RESIDENTIAL HOSTING</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#111113] dark:text-white tracking-tight">
            List your parking space
          </h1>
          <p className="mt-2 text-sm text-[#57534E] dark:text-zinc-400 font-sans">
            Turn your idle residential bay into steady income.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-sans">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8 bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] p-8 sm:p-10 rounded-3xl backdrop-blur-md shadow-[0_16px_44px_rgba(17,17,19,0.06)]">
          {/* Section 1: Space Overview */}
          <div>
            <h2 className="font-heading text-lg font-bold text-[#111113] dark:text-white mb-4 flex items-center space-x-2">
              <Building className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
              <span>1. Space Overview</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="space-title" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                  Listing Title
                </label>
                <input
                  id="space-title"
                  name="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Prestige Ozone Underground Bay B-12"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-none font-sans"
                />
              </div>

              <div>
                <label htmlFor="space-description" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                  Detailed Description
                </label>
                <textarea
                  id="space-description"
                  name="description"
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Gate access instructions, keycard entry, clearance..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-none resize-none font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="space-type" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Space Type
                  </label>
                  <select
                    id="space-type"
                    name="space_type"
                    value={spaceType}
                    onChange={(e) => setSpaceType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-sans"
                  >
                    <option value="covered">Covered Bay</option>
                    <option value="stilt">Stilt Covered Bay</option>
                    <option value="basement">Basement Underground</option>
                    <option value="open">Open Private Driveway</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="space-car-size" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Vehicle Size Clearance
                  </label>
                  <select
                    id="space-car-size"
                    name="car_size_suitability"
                    value={carSizeSuitability}
                    onChange={(e) => setCarSizeSuitability(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-sans"
                  >
                    <option value="all">Suitable for All (Hatchback, Sedan & SUV)</option>
                    <option value="suv">SUV & Large Vehicles</option>
                    <option value="sedan">Sedan & Compact SUV</option>
                    <option value="hatchback">Hatchback / Small Cars Only</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Location Details */}
          <div className="pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08]">
            <h2 className="font-heading text-lg font-bold text-[#111113] dark:text-white mb-4 flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
              <span>2. Location & Address</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="space-address" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                  Complete Address
                </label>
                <input
                  id="space-address"
                  name="address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Tower 3, Bay 14, Sobha Quartz, Outer Ring Road"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:ring-1 focus:ring-[#F59E0B] focus:outline-none font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="space-locality" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Locality / Area
                  </label>
                  <input
                    id="space-locality"
                    name="locality"
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Indiranagar, Bandra"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-sans"
                  />
                </div>

                <div>
                  <label htmlFor="space-city" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    City
                  </label>
                  <input
                    id="space-city"
                    name="city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru, Mumbai"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-sans"
                  />
                </div>

                <div>
                  <label htmlFor="space-postal" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Postal Code
                  </label>
                  <input
                    id="space-postal"
                    name="postal_code"
                    type="text"
                    autoComplete="postal-code"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="560038"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Facilities Checklist */}
          <div className="pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08]">
            <h2 className="font-heading text-lg font-bold text-[#111113] dark:text-white mb-4">
              3. Available Facilities & Amenities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {facilityOptions.map((opt) => {
                const isChecked = facilities.includes(opt);
                return (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => toggleFacility(opt)}
                    className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center space-x-2 ${isChecked
                      ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 border-[#111113] text-[#FACC15] shadow-sm'
                      : 'bg-[#FAF9F5] dark:bg-[#09090B] border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
                      }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#FACC15] flex-shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#A8A29E] flex-shrink-0" />
                    )}
                    <span className="truncate">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Flexible Rates */}
          <div className="pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08]">
            <h2 className="font-heading text-lg font-bold text-[#111113] dark:text-white mb-4 flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
              <span>4. Rental Rates (INR)</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label htmlFor="rate-hourly" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">Hourly Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-[#57534E] dark:text-zinc-400 text-sm font-medium">₹</span>
                  <input
                    id="rate-hourly"
                    name="hourly_rate"
                    type="number"
                    min="10"
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm font-mono focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rate-daily" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">Daily Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-[#57534E] dark:text-zinc-400 text-sm font-medium">₹</span>
                  <input
                    id="rate-daily"
                    name="daily_rate"
                    type="number"
                    min="50"
                    required
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm font-mono focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rate-weekly" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">Weekly Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-[#57534E] dark:text-zinc-400 text-sm font-medium">₹</span>
                  <input
                    id="rate-weekly"
                    name="weekly_rate"
                    type="number"
                    min="200"
                    required
                    value={weeklyRate}
                    onChange={(e) => setWeeklyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm font-mono focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rate-monthly" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">Monthly Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-[#57534E] dark:text-zinc-400 text-sm font-medium">₹</span>
                  <input
                    id="rate-monthly"
                    name="monthly_rate"
                    type="number"
                    min="1000"
                    required
                    value={monthlyRate}
                    onChange={(e) => setMonthlyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white text-sm font-mono focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Photograph URL */}
          <div className="pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08]">
            <h2 className="font-heading text-lg font-bold text-[#111113] dark:text-white mb-2 flex items-center space-x-2">
              <ImageIcon className="w-4 h-4 text-[#D97706] dark:text-[#FACC15]" />
              <span>5. Parking Photograph</span>
            </h2>
            <p className="text-xs text-[#57534E] dark:text-zinc-400 mb-3 font-sans">Pick a preset bay photo or paste an image URL.</p>

            <div className="flex flex-wrap gap-2 mb-3">
              {presetPhotos.map((preset) => (
                <button
                  type="button"
                  key={preset.url}
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-3 py-1.5 rounded-full text-xs font-btn font-medium border transition-colors ${
                    imageUrl === preset.url
                      ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] border-[#111113]'
                      : 'bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] border-[#FDE68A] dark:border-[#FACC15]/30 hover:bg-[#FEF3C7] dark:hover:bg-[#FACC15]/20'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <input
              id="space-image-url"
              name="image_url"
              type="text"
              aria-label="Parking photograph URL"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/parking/... or https://..."
              className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder-[#A8A29E] dark:placeholder-zinc-500 text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-mono"
            />

            {imageUrl && (
              <div className="mt-3 w-48 h-28 rounded-xl overflow-hidden border border-[#E7E5E0] dark:border-white/[0.08] bg-[#F3EFE6] dark:bg-[#09090B]">
                <img src={imageUrl} alt="Parking bay preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Section 6: CRITICAL REQUIREMENT - Permission Declaration */}
          <div className="p-5 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30">
            <label htmlFor="space-permission" className="flex items-start space-x-3 cursor-pointer">
              <input
                id="space-permission"
                name="permission_declared"
                type="checkbox"
                checked={permissionDeclared}
                onChange={(e) => setPermissionDeclared(e.target.checked)}
                className="mt-1 w-4 h-4 rounded text-[#F59E0B] accent-[#F59E0B] focus:ring-0 cursor-pointer"
              />
              <span className="text-xs text-[#57534E] dark:text-zinc-400 leading-relaxed font-sans">
                <strong className="text-[#111113] dark:text-white">Owner Declaration:</strong> I confirm authorization to list this residential bay under society/RWA bylaws.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-sweep w-full py-4 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] hover:bg-[#27272A] font-btn font-semibold text-sm transition-all duration-300 shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Publishing Listing...' : 'Publish Parking Listing'}</span>
            <ArrowRight className="w-4 h-4 text-[#FACC15]" />
          </button>
        </form>
      </div>
    </div>
  );
}
