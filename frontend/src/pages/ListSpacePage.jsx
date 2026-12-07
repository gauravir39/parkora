import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function ListSpacePage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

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
      const payload = {
        title,
        description,
        address,
        locality,
        city,
        postal_code: postalCode,
        latitude: 12.9716, // Default city coordinates
        longitude: 77.5946,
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

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-black">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-amber-300 bg-amber-100/90 text-amber-900 text-xs font-mono tracking-widest uppercase mb-3">
            <span>RESIDENTIAL HOSTING</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-black tracking-tight">
            List your parking space
          </h1>
          <p className="mt-2 text-sm text-stone-700">
            Monetise your unused residential driveway or basement slot with verified car owners.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8 bg-white/95 border border-amber-300 p-8 sm:p-10 rounded-3xl backdrop-blur-md shadow-xl">
          {/* Section 1: Space Overview */}
          <div>
            <h2 className="font-heading text-lg font-bold text-black mb-4 flex items-center space-x-2">
              <Building className="w-4 h-4 text-amber-700" />
              <span>1. Space Overview</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                  Listing Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Prestige Ozone Underground Bay B-12"
                  className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                  Detailed Description
                </label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe access instructions, keycard entry, gate clearances..."
                  className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Space Type
                  </label>
                  <select
                    value={spaceType}
                    onChange={(e) => setSpaceType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  >
                    <option value="covered">Covered Stilt Bay</option>
                    <option value="basement">Basement Underground</option>
                    <option value="open">Open Private Driveway</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Vehicle Size Clearance
                  </label>
                  <select
                    value={carSizeSuitability}
                    onChange={(e) => setCarSizeSuitability(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  >
                    <option value="all">Suitable for All (Hatchback, Sedan & SUV)</option>
                    <option value="sedan">Sedan & Compact SUV</option>
                    <option value="hatchback">Hatchback / Small Cars Only</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Location Details */}
          <div className="pt-6 border-t border-amber-200">
            <h2 className="font-heading text-lg font-bold text-black mb-4 flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-amber-700" />
              <span>2. Location & Address</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                  Complete Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Tower 3, Bay 14, Sobha Quartz, Outer Ring Road"
                  className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Locality / Area
                  </label>
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g. Indiranagar, Bandra"
                    className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru, Mumbai"
                    className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="560038"
                    className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Facilities Checklist */}
          <div className="pt-6 border-t border-amber-200">
            <h2 className="font-heading text-lg font-bold text-black mb-4">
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
                      ? 'bg-black border-black text-white shadow-sm'
                      : 'bg-amber-50/50 border border-stone-200 text-stone-700 hover:text-black hover:bg-amber-100/60'
                      }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-stone-400 flex-shrink-0" />
                    )}
                    <span className="truncate">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Flexible Rates */}
          <div className="pt-6 border-t border-amber-200">
            <h2 className="font-heading text-lg font-bold text-black mb-4 flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-amber-700" />
              <span>4. Rental Rates (INR)</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">Hourly Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-stone-400 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="10"
                    required
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm font-mono focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">Daily Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-stone-400 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="50"
                    required
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm font-mono focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">Weekly Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-stone-400 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="200"
                    required
                    value={weeklyRate}
                    onChange={(e) => setWeeklyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm font-mono focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">Monthly Rate</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-stone-400 text-sm font-medium">₹</span>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={monthlyRate}
                    onChange={(e) => setMonthlyRate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm font-mono focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Photograph URL */}
          <div className="pt-6 border-t border-amber-200">
            <h2 className="font-heading text-lg font-bold text-black mb-2 flex items-center space-x-2">
              <ImageIcon className="w-4 h-4 text-amber-700" />
              <span>5. Parking Photograph</span>
            </h2>
            <p className="text-xs text-stone-600 mb-3">Provide a direct high-resolution image URL showing your parking slot clearly.</p>

            <input
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-stone-200 text-black placeholder-stone-400 text-sm focus:border-amber-400 focus:outline-none font-mono"
            />
          </div>

          {/* Section 6: CRITICAL REQUIREMENT - Permission Declaration */}
          <div className="pt-6 border-t border-amber-200 p-5 rounded-2xl bg-amber-50 border border-amber-200">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={permissionDeclared}
                onChange={(e) => setPermissionDeclared(e.target.checked)}
                className="mt-1 w-4 h-4 rounded text-amber-600 accent-amber-600 focus:ring-0 cursor-pointer"
              />
              <span className="text-xs text-stone-700 leading-relaxed font-sans">
                <strong>Owner Declaration:</strong> I hereby declare that I am the legal owner or authorized resident of this residential parking space and possess full rights to offer it for temporary booking under society/RWA bylaws.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-bold text-sm transition-all duration-300 shadow-xl flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <span>{submitting ? 'Publishing Bay Listing...' : 'Publish Parking Listing'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
