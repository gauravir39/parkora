import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  CreditCard,
  QrCode,
  Building2,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Calendar,
  Clock,
  Car
} from 'lucide-react';

export default function CheckoutPage() {
  const { bookingId } = useParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Payment Options: 'demo_upi' | 'demo_card' | 'demo_netbanking'
  const [paymentMethod, setPaymentMethod] = useState('demo_upi');

  // Simulated scenarios toggle per Section 15
  const [simulateFailure, setSimulateFailure] = useState(false);

  // Form inputs
  const [upiVpa, setUpiVpa] = useState('arjun@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8190 2819 8821');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('321');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate(`/login?redirect=checkout/${bookingId}`);
    }
  }, [authLoading, isAuthenticated, bookingId, navigate]);

  useEffect(() => {
    async function loadBooking() {
      try {
        setLoading(true);
        const res = await api.getBooking(bookingId);
        setBooking(res.data);
      } catch (err) {
        setError(err.message || 'Failed to retrieve booking information.');
      } finally {
        setLoading(false);
      }
    }
    if (bookingId && isAuthenticated) {
      loadBooking();
    }
  }, [bookingId, isAuthenticated]);

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let details = {};
      if (paymentMethod === 'demo_upi') {
        details = { vpa: upiVpa, provider: 'Simulated UPI Gateway' };
      } else if (paymentMethod === 'demo_card') {
        details = {
          last4: cardNumber.replace(/\s/g, '').slice(-4),
          network: 'Visa Demo',
          expiry: cardExpiry
        };
      } else {
        details = { bank: selectedBank, mode: 'Demo NetBanking Portal' };
      }

      const res = await api.checkout({
        booking_id: bookingId,
        payment_method: paymentMethod,
        simulate_failure: simulateFailure,
        payment_details: details
      });

      // Trigger celebratory confetti on success
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }

      // Navigate to printable receipt
      navigate(`/receipt/${res.transaction_ref}`);
    } catch (err) {
      setError(err.message || 'Payment simulation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 text-center text-stone-600">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="font-mono text-sm">Preparing checkout session...</p>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 px-6">
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-white/95 border border-amber-300 text-center shadow-lg">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h2 className="font-heading text-lg font-bold text-black">Booking Unavailable</h2>
          <p className="mt-2 text-xs text-stone-600">{error}</p>
          <Link
            to="/dashboard/car-owner"
            className="mt-6 inline-block px-5 py-2.5 rounded-xl bg-black text-white font-bold text-xs hover:bg-stone-800 transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-amber-300 bg-amber-50/90 text-stone-800 text-xs font-mono tracking-widest uppercase mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-stone-800" />
            <span>SECURE DEMO CHECKOUT</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-black tracking-tight">
            Confirm your reservation
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Booking approved by apartment host. Complete demo payment to lock your reserved spot.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Payment Options Form */}
          <div className="lg:col-span-7 bg-white/95 border border-amber-300/80 p-6 sm:p-8 rounded-3xl shadow-sm">
            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2.5 mb-6">
              {[
                { id: 'demo_upi', label: 'Demo UPI', icon: QrCode },
                { id: 'demo_card', label: 'Demo Card', icon: CreditCard },
                { id: 'demo_netbanking', label: 'Net Banking', icon: Building2 }
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${paymentMethod === opt.id
                      ? 'bg-black border-black text-white shadow-md'
                      : 'bg-amber-50/50 border-amber-200 text-stone-700 hover:text-black hover:border-amber-400'
                      }`}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-xs font-semibold">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handlePay} className="space-y-5">
              {/* Option 1: Demo UPI */}
              {paymentMethod === 'demo_upi' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 text-center">
                    {/* Simulated QR Code Pattern */}
                    <div className="w-36 h-36 bg-white p-3 rounded-xl mx-auto mb-3 shadow-md flex items-center justify-center border border-amber-200">
                      <div className="w-full h-full border-4 border-black border-dashed flex flex-col items-center justify-center text-black font-mono text-[9px] font-bold text-center">
                        <QrCode className="w-12 h-12 text-black mb-1" />
                        <span>PARKORA-PAY</span>
                        <span>₹{parseFloat(booking.total_amount).toFixed(0)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600">Scan using any demo UPI app or enter VPA below</p>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase text-stone-700 mb-1.5">
                      Virtual Payment Address (VPA)
                    </label>
                    <input
                      type="text"
                      required
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      placeholder="driver@okhdfcbank"
                      className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-amber-300 text-black placeholder:text-stone-400 text-sm focus:border-amber-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Option 2: Demo Card */}
              {paymentMethod === 'demo_card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase text-stone-700 mb-1.5">
                      Demo Card Number
                    </label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-amber-300 text-black placeholder:text-stone-400 text-sm focus:border-amber-500 focus:outline-none font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase text-stone-700 mb-1.5">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-amber-300 text-black placeholder:text-stone-400 text-sm focus:border-amber-500 focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase text-stone-700 mb-1.5">
                        Security Code (CVV)
                      </label>
                      <input
                        type="password"
                        required
                        maxLength="4"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="•••"
                        className="w-full px-4 py-3 rounded-xl bg-amber-50/40 border border-amber-300 text-black placeholder:text-stone-400 text-sm focus:border-amber-500 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Option 3: Demo Net Banking */}
              {paymentMethod === 'demo_netbanking' && (
                <div>
                  <label className="block text-xs font-mono uppercase text-stone-700 mb-2">
                    Select Demonstration Bank
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map((b) => (
                      <button
                        type="button"
                        key={b}
                        onClick={() => setSelectedBank(b)}
                        className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${selectedBank === b
                          ? 'bg-black border-black text-white'
                          : 'bg-amber-50/50 border-amber-200 text-stone-700 hover:text-black hover:border-amber-400'
                          }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* SIMULATED FAILURE SCENARIO TOGGLE (Requested by Section 15) */}
              <div className="pt-4 border-t border-amber-200">
                <label className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                  />
                  <span className="text-xs text-stone-700">
                    Simulate Bank Decline / Failed Payment scenario (for examiner testing)
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-xl bg-black text-white hover:bg-stone-800 font-heading font-bold text-sm transition-all shadow-xl flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>
                  {submitting
                    ? 'Processing simulated payment...'
                    : `Authorize ₹${parseFloat(booking.total_amount).toFixed(2)} Demo Payment`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Right Column: Booking Summary Card */}
          <div className="lg:col-span-5 bg-white/95 border border-amber-300/80 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            <div>
              <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest block">
                BOOKING SUMMARY
              </span>
              <h3 className="font-heading text-xl font-bold text-black mt-1">
                {booking.space_title}
              </h3>
              <p className="text-xs text-stone-600 mt-0.5">
                {booking.space_address || booking.space_locality}, {booking.space_city}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-amber-200 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Booking Reference:</span>
                <span className="font-mono font-bold text-black">#{booking.booking_ref}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Vehicle:</span>
                <span className="text-black font-medium">{booking.car_model} ({booking.car_reg_number})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Schedule:</span>
                <span className="text-black font-medium">{new Date(booking.start_time).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Duration:</span>
                <span className="text-black font-medium">{booking.duration_value} {booking.duration_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Apartment Host:</span>
                <span className="text-black font-medium">{booking.owner_name}</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="pt-4 border-t border-amber-200 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Base Parking Rent:</span>
                <span className="text-black font-medium">₹{parseFloat(booking.total_amount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Platform Convenience Fee:</span>
                <span className="text-emerald-600 font-semibold">₹0.00 (Free Demo)</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>GST / Society Taxes:</span>
                <span className="text-emerald-600 font-semibold">₹0.00 (Simulated)</span>
              </div>

              <div className="pt-3 border-t border-amber-200 flex justify-between items-center">
                <span className="font-heading font-bold text-sm text-black">Total Amount (INR):</span>
                <span className="font-heading text-2xl font-bold text-black">
                  ₹{parseFloat(booking.total_amount).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-stone-700 leading-relaxed">
              Upon successful payment, a unique printable digital parking permit & receipt will be immediately generated for entry clearance.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
