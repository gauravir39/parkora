import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { X, Calendar, Clock, Car, ShieldAlert, CheckCircle, IndianRupee } from 'lucide-react';

export default function BookingModal({ space, isOpen, onClose }) {
  const { user, isAuthenticated } = useAuth();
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

  // Initialize with tomorrow's date by default
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    setStartDate(dateStr);

    if (user) {
      setFullName(user.full_name || '');
      setContactNumber(user.phone || '');
    }
  }, [user]);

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

  // Compute end date/time string
  const computeEndDateTime = () => {
    if (!startDate) return '';
    const start = new Date(`${startDate}T${startTime}:00`);
    const val = parseInt(durationValue, 10) || 1;

    if (durationType === 'hourly') {
      start.setHours(start.getHours() + val);
    } else if (durationType === 'daily') {
      start.setDate(start.getDate() + val);
    } else if (durationType === 'weekly') {
      start.setDate(start.getDate() + val * 7);
    } else if (durationType === 'monthly') {
      start.setMonth(start.getMonth() + val);
    }
    return start.toISOString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isAuthenticated) {
      navigate('/login?redirect=find-parking');
      return;
    }

    setSubmitting(true);

    try {
      const startDateTime = new Date(`${startDate}T${startTime}:00`).toISOString();
      const endDateTime = computeEndDateTime();

      const payload = {
        parking_space_id: space.id,
        car_reg_number: carRegNumber,
        car_model: carModel,
        driving_license_ref: drivingLicenseRef,
        start_time: startDateTime,
        end_time: endDateTime,
        duration_type: durationType,
        duration_value: parseInt(durationValue, 10) || 1,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white border border-amber-300 rounded-3xl shadow-2xl overflow-hidden my-8 text-black">
        {/* Header */}
        <div className="px-6 py-5 border-b border-amber-200 flex items-center justify-between bg-amber-50/80">
          <div>
            <span className="text-[10px] font-mono text-amber-900 uppercase tracking-widest font-semibold">
              BOOKING REQUEST
            </span>
            <h3 className="font-heading text-xl font-bold text-black">
              {space.title}
            </h3>
            <p className="text-xs text-stone-600">{space.locality}, {space.city}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl border border-amber-200 text-stone-600 hover:text-black hover:bg-amber-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
          {successData ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 border border-emerald-300 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="font-heading text-2xl font-bold text-black">
                Request Sent to Owner!
              </h4>
              <p className="mt-2 text-sm text-stone-700 max-w-md mx-auto">
                Booking reference <span className="font-mono text-black font-bold">#{successData.bookingRef}</span> has been dispatched to {space.owner_name || 'the apartment owner'}.
              </p>
              <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 max-w-md mx-auto text-xs text-stone-700 leading-relaxed">
                As per Parkora security protocol, payment is requested only after the apartment owner approves your slot. You will receive a live notification.
              </div>

              <div className="mt-8 flex justify-center space-x-4">
                <button
                  onClick={() => {
                    onClose();
                    navigate('/dashboard/car-owner');
                  }}
                  className="px-6 py-3 rounded-xl bg-black text-white font-heading font-semibold text-sm hover:bg-stone-800 transition-all shadow-md"
                >
                  View in My Dashboard
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl border border-stone-300 text-black font-heading font-medium text-sm hover:bg-stone-100 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMessage && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Fictional Identity Reminder */}
              <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-stone-700 flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 flex-shrink-0" />
                <span>
                  Demo Project Notice: Use fictional identity and vehicle details. Real documents are not collected.
                </span>
              </div>

              {/* Driver & Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Arjun Verma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Vehicle & Licence Reference */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Car Reg Number
                  </label>
                  <input
                    type="text"
                    required
                    value={carRegNumber}
                    onChange={(e) => setCarRegNumber(e.target.value)}
                    placeholder="KA-01-MJ-4491"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm uppercase focus:border-amber-400 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Car Model
                  </label>
                  <input
                    type="text"
                    required
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="BMW 3 Series (Silver)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Fictional Licence Ref
                  </label>
                  <input
                    type="text"
                    required
                    value={drivingLicenseRef}
                    onChange={(e) => setDrivingLicenseRef(e.target.value)}
                    placeholder="DL-0420110055231"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm uppercase focus:border-amber-400 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Duration Type Selection */}
              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                  Select Duration Type
                </label>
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
                          ? 'bg-black border-black text-white shadow-sm'
                          : 'bg-amber-50/50 border border-stone-200 text-stone-700 hover:text-black hover:bg-amber-100/60'
                      }`}
                    >
                      <div className="text-xs font-semibold">{dur.label}</div>
                      <div className={`text-[10px] mt-0.5 ${durationType === dur.id ? 'text-amber-200' : 'text-stone-500'}`}>{dur.rate}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Date, Time & Quantity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                    Duration ({durationType === 'hourly' ? 'Hours' : durationType === 'daily' ? 'Days' : durationType === 'weekly' ? 'Weeks' : 'Months'})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={durationValue}
                    onChange={(e) => setDurationValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-xs font-mono uppercase text-stone-600 mb-1.5 font-medium">
                  Additional Instructions
                </label>
                <textarea
                  rows="2"
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  placeholder="e.g. Arriving in low-clearance sedan, requiring EV wallbox access..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-amber-50/40 border border-stone-200 text-black text-sm placeholder-stone-400 focus:border-amber-400 focus:outline-none resize-none"
                />
              </div>

              {/* Dynamic Price Calculation Summary */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono text-stone-600 uppercase font-medium">Calculated Total</span>
                  <div className="text-xs text-stone-600">
                    {durationValue} × {durationType} @ {space.locality}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-heading text-2xl font-bold text-black">
                    ₹{totalAmount.toFixed(2)}
                  </span>
                  <span className="block text-[10px] text-emerald-700 font-mono font-medium">
                    Pay after owner approval
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-xl border border-stone-300 text-stone-700 hover:text-black hover:bg-stone-100 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-semibold text-sm transition-all shadow-md disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Booking Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
