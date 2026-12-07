import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import {
  Printer,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  Car,
  MapPin,
  Calendar,
  Clock,
  Building2,
  Download
} from 'lucide-react';

export default function ReceiptPage() {
  const { txnRef } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReceipt() {
      try {
        setLoading(true);
        const res = await api.getReceipt(txnRef);
        setReceipt(res.data);
      } catch (err) {
        setError(err.message || 'Receipt could not be loaded.');
      } finally {
        setLoading(false);
      }
    }
    if (txnRef) {
      loadReceipt();
    }
  }, [txnRef]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 text-center text-stone-600">
        <div className="w-8 h-8 border-2 border-stone-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="font-mono text-sm">Generating receipt...</p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 px-6">
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-white/90 border border-amber-200 text-center shadow-lg">
          <p className="text-sm text-stone-600 mb-4">{error || 'Receipt not found.'}</p>
          <Link
            to="/dashboard/car-owner"
            className="px-5 py-2.5 rounded-xl bg-black text-white font-bold text-xs hover:bg-stone-800 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 print:p-0 print:bg-white print:text-black text-black">
      <div className="max-w-3xl mx-auto px-6 sm:px-8">
        {/* Navigation & Actions Top Strip (Hidden on Print) */}
        <div className="flex items-center justify-between mb-8 print:hidden">
          <Link
            to="/dashboard/car-owner"
            className="inline-flex items-center space-x-2 text-xs font-mono text-stone-600 hover:text-black font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO MY DASHBOARD</span>
          </Link>

          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-black text-white font-heading font-bold text-xs hover:bg-stone-800 transition-all shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="bg-white/98 border border-amber-300 rounded-3xl p-8 sm:p-12 shadow-2xl print:border-none print:shadow-none print:bg-white print:p-6 print:text-black text-black">
          {/* Receipt Brand Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-amber-200 print:border-gray-300 pb-8 gap-4">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="font-heading font-extrabold text-2xl tracking-[0.2em] text-black">
                  PARKORA
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                  PAID & CONFIRMED
                </span>
              </div>
              <p className="font-mono text-xs text-amber-800 font-semibold uppercase tracking-widest">
                Park smarter. Live freely.
              </p>
            </div>

            <div className="sm:text-right font-mono text-xs text-stone-600 print:text-gray-600">
              <span className="block text-black font-bold">PARKING PASS & RECEIPT</span>
              <span>Txn: {receipt.transaction_ref}</span>
              <span className="block">{new Date(receipt.created_at).toLocaleString()}</span>
            </div>
          </div>

          {/* Permit Clearance Badge */}
          <div className="mt-8 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 print:bg-gray-50 print:border-gray-300 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <div>
                <span className="font-heading font-bold text-sm text-black block">
                  Official Residential Gate Access Authorization
                </span>
                <span className="text-xs text-stone-600">
                  Present this digital clearance voucher to security personnel at the apartment gate.
                </span>
              </div>
            </div>
            <div className="font-mono text-xs text-emerald-800 font-bold hidden sm:block">
              VERIFIED
            </div>
          </div>

          {/* Details Grid */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
            {/* Bay & Host */}
            <div className="space-y-3">
              <h4 className="font-mono uppercase text-stone-500 tracking-wider font-semibold">
                Parking Bay Details
              </h4>
              <div className="space-y-1 text-stone-700">
                <p className="font-heading font-bold text-base text-black">
                  {receipt.space_title}
                </p>
                <p>{receipt.space_address || receipt.space_locality}</p>
                <p>{receipt.space_locality}, {receipt.space_city} — {receipt.space_postal_code || '560001'}</p>
                <p className="pt-2 text-stone-600">
                  Apartment Host: <strong className="text-black">{receipt.owner_name}</strong> ({receipt.owner_phone})
                </p>
              </div>
            </div>

            {/* Vehicle & Driver */}
            <div className="space-y-3">
              <h4 className="font-mono uppercase text-stone-500 tracking-wider font-semibold">
                Vehicle & Driver Profile
              </h4>
              <div className="space-y-1 text-stone-700">
                <p className="font-heading font-bold text-base text-black">
                  {receipt.car_model}
                </p>
                <p className="font-mono text-stone-700">Reg: {receipt.car_reg_number}</p>
                <p className="font-mono text-stone-700">Fictional DL: {receipt.driving_license_ref}</p>
                <p className="pt-2 text-stone-600">
                  Car Owner: <strong className="text-black">{receipt.car_owner_name}</strong> ({receipt.car_owner_phone})
                </p>
              </div>
            </div>
          </div>

          {/* Schedule Breakdown */}
          <div className="mt-8 pt-6 border-t border-amber-200 print:border-gray-300 grid grid-cols-3 gap-4 text-xs font-mono text-center">
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="text-stone-500 block text-[10px]">RESERVATION START</span>
              <span className="text-black font-bold block mt-1">
                {new Date(receipt.start_time).toLocaleDateString()}
              </span>
              <span className="text-stone-600 text-[11px]">
                {new Date(receipt.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="text-stone-500 block text-[10px]">RESERVATION END</span>
              <span className="text-black font-bold block mt-1">
                {new Date(receipt.end_time).toLocaleDateString()}
              </span>
              <span className="text-stone-600 text-[11px]">
                {new Date(receipt.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
              <span className="text-stone-500 block text-[10px]">DURATION BILLED</span>
              <span className="text-black font-bold block mt-1">
                {receipt.duration_value} {receipt.duration_type.toUpperCase()}
              </span>
              <span className="text-stone-600 text-[11px]">Guaranteed Slot</span>
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="mt-8 pt-6 border-t border-amber-200 print:border-gray-300">
            <h4 className="font-mono uppercase text-stone-500 tracking-wider text-xs mb-3 font-semibold">
              Payment Summary
            </h4>
            <div className="space-y-2 text-xs text-stone-700">
              <div className="flex justify-between">
                <span>Parking Bay Rental Charge:</span>
                <span className="font-mono text-black font-medium">
                  ₹{parseFloat(receipt.amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Platform Facilitation:</span>
                <span className="font-mono text-emerald-700 font-medium">₹0.00 (Demo Free)</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-mono uppercase text-black font-medium">
                  {receipt.payment_method.replace('_', ' ')}
                </span>
              </div>
              <div className="pt-3 border-t border-amber-200 print:border-gray-300 flex justify-between items-center text-sm font-bold text-black">
                <span className="font-heading">Total Paid (INR):</span>
                <span className="font-heading text-2xl">
                  ₹{parseFloat(receipt.amount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Watermark */}
          <div className="mt-10 pt-6 border-t border-amber-200 print:border-gray-300 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-500 font-mono">
            <span>Security Signature: PK-HASH-{receipt.transaction_ref.slice(-8)}</span>
            <span className="mt-2 sm:mt-0">Parkora Technologies • College Project Edition</span>
          </div>
        </div>
      </div>
    </div>
  );
}
