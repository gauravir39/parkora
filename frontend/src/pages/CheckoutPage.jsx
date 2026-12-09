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
  const [upiVpa, setUpiVpa] = useState('driver@okaxis');
  const [cardNumber, setCardNumber] = useState('4532 8190 2819 8821');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('321');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  useEffect(() => {
    if (user?.email) {
      setUpiVpa(`${user.email.split('@')[0]}@okaxis`);
    }
  }, [user?.email]);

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
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 text-center text-[#475569]">
        <div className="w-8 h-8 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="font-mono text-sm">Preparing checkout session...</p>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 px-6">
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-center shadow-lg">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h2 className="font-heading text-lg font-bold text-[#111113] dark:text-white">Booking Unavailable</h2>
          <p className="mt-2 text-xs text-[#57534E] dark:text-zinc-400">{error}</p>
          <Link
            to="/dashboard/car-owner"
            className="btn-sweep mt-6 inline-block px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#27272A] transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 text-[#111113] dark:text-white">
      <div className="max-w-5xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full border border-[#FDE68A] dark:border-[#FACC15]/30 bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] text-xs font-nav font-semibold tracking-wider uppercase mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SECURE DEMO CHECKOUT</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#111113] dark:text-white tracking-tight">
            Confirm your reservation
          </h1>
          <p className="mt-1 text-sm text-[#57534E] dark:text-zinc-400 font-sans">
            Host approved. Complete demo payment to generate your digital gate pass.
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
          <div className="lg:col-span-7 bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] p-6 sm:p-8 rounded-3xl shadow-[0_8px_30px_rgba(17,17,19,0.04)]">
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
                    className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${paymentMethod === opt.id
                      ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 border-[#111113] text-[#FACC15] shadow-md'
                      : 'bg-[#FAF9F5] dark:bg-[#09090B] border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
                      }`}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-xs font-btn font-semibold">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handlePay} className="space-y-5">
              {/* Option 1: Demo UPI */}
              {paymentMethod === 'demo_upi' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 text-center">
                    <div className="w-36 h-36 bg-white p-3 rounded-xl mx-auto mb-3 shadow-md flex items-center justify-center border border-[#E7E5E0]">
                      <div className="w-full h-full border-4 border-[#111113] border-dashed flex flex-col items-center justify-center text-[#111113] font-mono text-[9px] font-bold text-center">
                        <QrCode className="w-12 h-12 text-[#111113] mb-1" />
                        <span>PARKORA-PAY</span>
                        <span>₹{parseFloat(booking.total_amount).toFixed(0)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">Scan with any demo UPI app or enter VPA</p>
                  </div>

                  <div>
                    <label htmlFor="checkout-upi-vpa" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                      Virtual Payment Address (VPA)
                    </label>
                    <input
                      id="checkout-upi-vpa"
                      name="upi_vpa"
                      type="text"
                      required
                      value={upiVpa}
                      onChange={(e) => setUpiVpa(e.target.value)}
                      placeholder="driver@okhdfcbank"
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder:text-[#A8A29E] text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Option 2: Demo Card */}
              {paymentMethod === 'demo_card' && (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="checkout-card-number" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                      Demo Card Number
                    </label>
                    <input
                      id="checkout-card-number"
                      name="card_number"
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder:text-[#A8A29E] text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="checkout-card-expiry" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                        Expiry Date
                      </label>
                      <input
                        id="checkout-card-expiry"
                        name="card_expiry"
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder:text-[#A8A29E] text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="checkout-card-cvv" className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-1.5">
                        Security Code (CVV)
                      </label>
                      <input
                        id="checkout-card-cvv"
                        name="card_cvv"
                        type="password"
                        required
                        maxLength="4"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="•••"
                        className="w-full px-4 py-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08] text-[#111113] dark:text-white placeholder:text-[#A8A29E] text-sm focus:bg-white dark:focus:bg-[#09090B] focus:border-[#F59E0B] focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Option 3: Demo Net Banking */}
              {paymentMethod === 'demo_netbanking' && (
                <div>
                  <span className="block text-xs font-nav font-semibold uppercase tracking-wider text-[#57534E] dark:text-zinc-400 mb-2">
                    Select Demonstration Bank
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map((b) => (
                      <button
                        type="button"
                        key={b}
                        onClick={() => setSelectedBank(b)}
                        className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${selectedBank === b
                          ? 'bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 border-[#111113] text-[#FACC15]'
                          : 'bg-[#FAF9F5] dark:bg-[#09090B] border-[#E7E5E0] dark:border-white/[0.08] text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/[0.06]'
                          }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* SIMULATED FAILURE SCENARIO TOGGLE */}
              <div className="pt-4 border-t border-[#E7E5E0] dark:border-white/[0.08]">
                <label htmlFor="checkout-simulate-failure" className="flex items-center space-x-3 cursor-pointer p-3 rounded-xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08]">
                  <input
                    id="checkout-simulate-failure"
                    name="simulate_failure"
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="w-4 h-4 accent-[#F59E0B] rounded cursor-pointer"
                  />
                  <span className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">
                    Simulate Bank Decline (test mode)
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-sweep w-full py-4 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] hover:bg-[#27272A] font-btn font-semibold text-sm transition-all shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <span>
                  {submitting
                    ? 'Processing payment...'
                    : `Authorize ₹${parseFloat(booking.total_amount).toFixed(2)} Payment`}
                </span>
                <ArrowRight className="w-4 h-4 text-[#FACC15]" />
              </button>
            </form>
          </div>

          {/* Right Column: Booking Summary Card */}
          <div className="lg:col-span-5 bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] p-6 sm:p-8 rounded-3xl shadow-[0_8px_30px_rgba(17,17,19,0.04)] space-y-6">
            <div>
              <span className="text-[10px] font-nav text-[#B45309] dark:text-[#FACC15] uppercase tracking-widest font-semibold block">
                BOOKING SUMMARY
              </span>
              <h3 className="font-heading text-xl font-bold text-[#111113] dark:text-white mt-1">
                {booking.space_title}
              </h3>
              <p className="text-xs text-[#57534E] dark:text-zinc-400 mt-0.5 font-sans">
                {booking.space_address || booking.space_locality}, {booking.space_city}
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-[#E7E5E0] dark:border-white/[0.08] text-xs">
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-zinc-400">Booking Reference:</span>
                <span className="font-mono font-bold text-[#111113] dark:text-white">#{booking.booking_ref}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-zinc-400">Vehicle:</span>
                <span className="text-[#111113] dark:text-white font-medium">{booking.car_model} ({booking.car_reg_number})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-zinc-400">Schedule:</span>
                <span className="text-[#111113] dark:text-white font-medium">{new Date(booking.start_time).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-zinc-400">Duration:</span>
                <span className="text-[#111113] dark:text-white font-medium">{booking.duration_value} {booking.duration_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-zinc-400">Apartment Host:</span>
                <span className="text-[#111113] dark:text-white font-medium">{booking.owner_name}</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="pt-4 border-t border-[#E7E5E0] dark:border-white/[0.08] space-y-2 text-xs">
              <div className="flex justify-between text-[#57534E] dark:text-zinc-400">
                <span>Base Parking Rent:</span>
                <span className="text-[#111113] dark:text-white font-mono font-medium">₹{parseFloat(booking.total_amount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#57534E] dark:text-zinc-400">
                <span>Platform Convenience Fee:</span>
                <span className="text-[#B45309] dark:text-[#FACC15] font-semibold">₹0.00 (Free Demo)</span>
              </div>
              <div className="flex justify-between text-[#57534E] dark:text-zinc-400">
                <span>GST / Society Taxes:</span>
                <span className="text-[#B45309] dark:text-[#FACC15] font-semibold">₹0.00 (Simulated)</span>
              </div>

              <div className="pt-3 border-t border-[#E7E5E0] dark:border-white/[0.08] flex justify-between items-center">
                <span className="font-heading font-bold text-sm text-[#111113] dark:text-white">Total Amount (INR):</span>
                <span className="font-mono text-2xl font-bold text-[#111113] dark:text-white">
                  ₹{parseFloat(booking.total_amount).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 text-[11px] text-[#B45309] dark:text-[#FACC15] leading-relaxed font-sans">
              A printable digital gate pass &amp; receipt is generated immediately upon payment.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
