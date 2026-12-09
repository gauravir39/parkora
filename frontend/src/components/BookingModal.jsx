import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { X, ShieldAlert, CheckCircle } from 'lucide-react';

export default function BookingModal({ space, isOpen, onClose }) {
  const { user, isAuthenticated, isSpaceOwner } = useAuth();
  const navigate = useNavigate();

  // Booking fields per requirements
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [carRegNumber, setCarRegNumber] = useState('KA-01-MJ-4491');
  const [carModel, setCarModel] = useState('BMW 3 Series (Metallic Silver)');
  const [drivingLicenseRef, setDrivingLicenseRef] = useState('DL-0420110055231');
  const [durationType, setDurationType] = useState('hourly'); // 'hourly' | 'daily' | 'weekly' | 'monthly'
  const [durationValue, setDurationValue] = useState(4);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState(null);

  // Reset modal state whenever opened or switched to a different space
  useEffect(() => {
    if (!isOpen) return;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    setStartDate(dateStr);
    setStartTime('10:00');
    setDurationType('hourly');
    setDurationValue(4);
    setAdditionalInstructions('');
    setErrorMessage('');
    setSuccessData(null);
    setSubmitting(false);

    if (user) {
      setFullName(user.full_name || '');
      setContactNumber(user.phone || '');
    }
  }, [isOpen, space?.id, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !space) return null;

  // Auto-calculate total price
  const calculateTotal = () => {
    const val = parseInt(durationValue, 10) || 1;
    switch (durationType) {
      case 'daily':
        return val * (parseFloat(space.daily_rate) || 350);
      case 'weekly':
        return val * (parseFloat(space.weekly_rate) || 2000);
      case 'monthly':
        return val * (parseFloat(space.monthly_rate) || 7500);
      case 'hourly':
      default:
        return val * (parseFloat(space.hourly_rate) || 50);
    }
  };

  const totalAmount = calculateTotal();

  // Compute start & end ISO strings safely
  const getScheduleDates = () => {
    if (!startDate || !startTime) return null;
    const start = new Date(`${startDate}T${startTime}:00`);
    if (Number.isNaN(start.getTime())) return null;

    const end = new Date(start.getTime());
    const val = Math.max(1, parseInt(durationValue, 10) || 1);

    if (durationType === 'hourly') {
      end.setHours(end.getHours() + val);
    } else if (durationType === 'daily') {
      end.setDate(end.getDate() + val);
    } else if (durationType === 'weekly') {
      end.setDate(end.getDate() + val * 7);
    } else if (durationType === 'monthly') {
      end.setMonth(end.getMonth() + val);
    }

    return {
      startIso: start.toISOString(),
      endIso: end.toISOString(),
      durationVal: val,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isAuthenticated) {
      navigate('/login?redirect=find-parking');
      return;
    }

    if (isSpaceOwner) {
      setErrorMessage('Apartment owner accounts cannot book parking spots. Please sign in with a Car Owner account.');
      return;
    }

    const schedule = getScheduleDates();
    if (!schedule) {
      setErrorMessage('Please select a valid start date and time.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        parking_space_id: space.id,
        car_reg_number: carRegNumber,
        car_model: carModel,
        driving_license_ref: drivingLicenseRef,
        start_time: schedule.startIso,
        end_time: schedule.endIso,
        duration_type: durationType,
        duration_value: schedule.durationVal,
        additional_instructions: additionalInstructions
      };

      const res = await api.createBooking(payload);
      setSuccessData(res);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="modal-spring relative w-full max-w-2xl bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.10] rounded-3xl shadow-2xl overflow-hidden my-8 text-[#111113] dark:text-white"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E7E5E0] dark:border-white/[0.08] flex items-center justify-between bg-[#FAF9F5] dark:bg-[#09090B]">
          <div>
            <span className="text-[10px] font-nav text-[#B45309] dark:text-[#FACC15] uppercase tracking-widest font-semibold">
              BOOKING REQUEST
            </span>
            <h3 id="booking-modal-title" className="font-heading text-xl font-bold text-[#111113] dark:text-white">
              {space.title}
            </h3>
            <p className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">{space.locality}, {space.city}</p>
          </div>
          <button
            type="button"
            aria-label="Close booking modal"
            onClick={onClose}
            className="p-2 rounded-full border border-[#E7E5E0] dark:border-white/10 bg-white dark:bg-[#18181D] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
          {successData ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#D97706] dark:text-[#FACC15] border border-[#FDE68A] dark:border-[#FACC15]/30 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="font-heading text-2xl font-bold text-[#111113] dark:text-white">
                Request Sent to Owner
              </h4>
              <p className="mt-2 text-sm text-[#57534E] dark:text-zinc-400 max-w-md mx-auto font-sans">
                Ref <span className="font-mono text-[#111113] dark:text-[#FACC15] font-bold">#{successData.bookingRef}</span> sent to {space.owner_name || 'host'}. Payment unlocks after owner approval.
              </p>

              <div className="mt-8 flex justify-center space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/dashboard/car-owner');
                  }}
                  className="btn-sweep px-6 py-3 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] font-btn font-semibold text-sm hover:bg-[#27272A] dark:hover:bg-[#FDE047] transition-all shadow-md"
                >
                  View in My Dashboard
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-full border border-[#E7E5E0] dark:border-white/15 text-[#111113] dark:text-white font-btn font-medium text-sm hover:bg-[#FAF9F5] dark:hover:bg-white/10 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isAuthenticated && (
                <div className="p-3.5 rounded-xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 text-xs text-[#111113] dark:text-zinc-200 flex items-center justify-between gap-3">
                  <span>Sign in as a Car Owner to book this bay.</span>
                  <Link
                    to="/login?redirect=find-parking"
                    onClick={onClose}
                    className="btn-sweep px-3.5 py-1.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] font-semibold whitespace-nowrap hover:bg-[#27272A] dark:hover:bg-[#FDE047]"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              {isAuthenticated && isSpaceOwner && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-800 dark:text-rose-300">
                  Signed in as an Apartment Owner. Switch to a Car Owner account to book.
                </div>
              )}

              {errorMessage && (
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-xs text-[#57534E] dark:text-zinc-400 flex items-center space-x-2 font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] dark:bg-[#FACC15] flex-shrink-0" />
                <span>Demo only: enter fictional vehicle details.</span>
              </div>

              {/* Driver & Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="booking-fullname" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="booking-fullname"
                    name="full_name"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Arjun Verma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none font-sans"
                  />
                </div>
                <div>
                  <label htmlFor="booking-phone" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Contact Phone
                  </label>
                  <input
                    id="booking-phone"
                    name="contact_number"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none font-sans"
                  />
                </div>
              </div>

              {/* Vehicle & Licence Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="booking-car-reg" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Car Reg Number
                  </label>
                  <input
                    id="booking-car-reg"
                    name="car_reg_number"
                    type="text"
                    required
                    value={carRegNumber}
                    onChange={(e) => setCarRegNumber(e.target.value)}
                    placeholder="KA-01-MJ-4491"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm uppercase focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="booking-car-model" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Car Model
                  </label>
                  <input
                    id="booking-car-model"
                    name="car_model"
                    type="text"
                    required
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="BMW 3 Series (Silver)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none font-sans"
                  />
                </div>
                <div>
                  <label htmlFor="booking-dl-ref" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Fictional Licence Ref
                  </label>
                  <input
                    id="booking-dl-ref"
                    name="driving_license_ref"
                    type="text"
                    required
                    value={drivingLicenseRef}
                    onChange={(e) => setDrivingLicenseRef(e.target.value)}
                    placeholder="DL-0420110055231"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm uppercase focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:ring-1 focus:ring-[#F59E0B] dark:focus:ring-[#FACC15] focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Duration Type Selection */}
              <div>
                <span className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                  Select Duration Type
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'hourly', label: 'Hourly', rate: `₹${space.hourly_rate}/hr` },
                    { id: 'daily', label: 'Daily', rate: `₹${space.daily_rate}/day` },
                    { id: 'weekly', label: 'Weekly', rate: `₹${space.weekly_rate}/wk` },
                    { id: 'monthly', label: 'Monthly', rate: `₹${space.monthly_rate}/mo` }
                  ].map((dur) => (
                    <button
                      type="button"
                      key={dur.id}
                      onClick={() => setDurationType(dur.id)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        durationType === dur.id
                          ? 'bg-[#111113] dark:bg-[#FACC15] border-[#111113] dark:border-[#FACC15] text-[#FACC15] dark:text-[#111113] shadow-sm'
                          : 'bg-[#FAF9F5] dark:bg-[#09090B] border-[#E7E5E0] dark:border-white/[0.10] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{dur.label}</div>
                      <div className={`text-[10px] mt-0.5 font-mono ${durationType === dur.id ? 'text-[#FDE68A] dark:text-[#111113]/80' : 'text-[#57534E] dark:text-zinc-500'}`}>{dur.rate}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Date, Time & Quantity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="booking-start-date" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Start Date
                  </label>
                  <input
                    id="booking-start-date"
                    name="start_date"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="booking-start-time" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Start Time
                  </label>
                  <input
                    id="booking-start-time"
                    name="start_time"
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="booking-duration" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                    Duration ({durationType === 'hourly' ? 'Hours' : durationType === 'daily' ? 'Days' : durationType === 'weekly' ? 'Weeks' : 'Months'})
                  </label>
                  <input
                    id="booking-duration"
                    name="duration_value"
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={durationValue}
                    onChange={(e) => setDurationValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label htmlFor="booking-instructions" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                  Additional Instructions
                </label>
                <textarea
                  id="booking-instructions"
                  name="additional_instructions"
                  rows="2"
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  placeholder="e.g. Low-clearance sedan, need EV charger access..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.10] text-[#111113] dark:text-white text-sm placeholder-[#A8A29E] dark:placeholder-zinc-500 focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] dark:focus:border-[#FACC15] focus:outline-none resize-none font-sans"
                />
              </div>

              {/* Dynamic Price Calculation Summary */}
              <div className="p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-[#B45309] dark:text-[#FACC15] uppercase font-semibold">Calculated Total</span>
                  <div className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">
                    {durationValue} × {durationType} @ {space.locality}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono text-2xl font-bold text-[#111113] dark:text-white">
                    ₹{totalAmount.toFixed(2)}
                  </span>
                  <span className="block text-[10px] text-[#B45309] dark:text-[#FACC15] font-mono font-semibold">
                    Pay after owner approval
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full border border-[#E7E5E0] dark:border-white/15 text-[#57534E] dark:text-zinc-300 hover:text-[#111113] dark:hover:text-white hover:bg-[#FAF9F5] dark:hover:bg-white/10 text-sm font-btn font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-sweep px-7 py-2.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] hover:bg-[#27272A] dark:hover:bg-[#FDE047] font-btn font-semibold text-sm transition-all shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
