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
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 text-center text-[#57534E] dark:text-zinc-400">
        <div className="w-8 h-8 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="font-mono text-sm">Generating receipt...</p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="w-full min-h-screen bg-transparent pt-36 pb-20 px-6">
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] text-center shadow-lg">
          <p className="text-sm text-[#57534E] dark:text-zinc-400 mb-4">{error || 'Receipt not found.'}</p>
          <Link
            to="/dashboard/car-owner"
            className="btn-sweep inline-block px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#27272A] transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent pt-28 pb-20 print:p-0 print:bg-white print:text-black text-[#111113] dark:text-white">
      <div className="max-w-3xl mx-auto px-6 sm:px-8">
        {/* Navigation & Actions Top Strip (Hidden on Print) */}
        <div className="flex items-center justify-between mb-8 print:hidden">
          <Link
            to="/dashboard/car-owner"
            className="inline-flex items-center space-x-2 text-xs font-mono text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO DASHBOARD</span>
          </Link>

          <button
            type="button"
            onClick={handlePrint}
            className="btn-sweep inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#111113] dark:ring-1 dark:ring-[#FACC15]/40 text-[#FACC15] font-btn font-semibold text-xs hover:bg-[#27272A] transition-all shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        {/* Printable Receipt Paper Container */}
        <div className="bg-white dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] rounded-3xl p-8 sm:p-12 shadow-[0_20px_50px_rgba(17,17,19,0.06)] print:border-none print:shadow-none print:bg-white print:p-6 print:text-black text-[#111113] dark:text-white">
          {/* Receipt Brand Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E7E5E0] dark:border-white/[0.08] print:border-gray-300 pb-8 gap-4">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className="font-heading font-extrabold text-2xl tracking-[0.2em] text-[#111113] dark:text-white">
                  PARKORA
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[#FFFBEB] dark:bg-[#FACC15]/10 text-[#B45309] dark:text-[#FACC15] border border-[#FDE68A] dark:border-[#FACC15]/30 font-bold">
                  PAID &amp; CONFIRMED
                </span>
              </div>
              <p className="font-nav text-xs text-[#B45309] dark:text-[#FACC15] font-semibold uppercase tracking-widest">
                Park smarter. Live freely.
              </p>
            </div>

            <div className="sm:text-right font-mono text-xs text-[#57534E] dark:text-zinc-400 print:text-gray-600">
              <span className="block text-[#111113] dark:text-white font-bold">PARKING PASS &amp; RECEIPT</span>
              <span>Txn: {receipt.transaction_ref}</span>
              <span className="block">{new Date(receipt.created_at).toLocaleString()}</span>
            </div>
          </div>

          {/* Permit Clearance Badge */}
          <div className="mt-8 p-4 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 print:bg-gray-50 print:border-gray-300 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 text-[#D97706] dark:text-[#FACC15] flex-shrink-0" />
              <div>
                <span className="font-heading font-bold text-sm text-[#111113] dark:text-white block">
                  Residential Gate Access Pass
                </span>
                <span className="text-xs text-[#57534E] dark:text-zinc-400 font-sans">
                  Show this digital pass to society security at gate entry.
                </span>
              </div>
            </div>
            <div className="font-mono text-xs text-[#B45309] dark:text-[#FACC15] font-bold hidden sm:block">
              VERIFIED
            </div>
          </div>

          {/* Details Grid */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
            {/* Bay & Host */}
            <div className="space-y-3">
              <h4 className="font-mono uppercase text-[#57534E] dark:text-zinc-400 tracking-wider font-semibold">
                Parking Bay Details
              </h4>
              <div className="space-y-1 text-[#57534E] dark:text-zinc-400 font-sans">
                <p className="font-heading font-bold text-base text-[#111113] dark:text-white">
                  {receipt.space_title}
                </p>
                <p>{receipt.space_address || receipt.space_locality}</p>
                <p>{receipt.space_locality}, {receipt.space_city} — {receipt.space_postal_code || '560001'}</p>
                <p className="pt-2 text-[#57534E] dark:text-zinc-400">
                  Apartment Host: <strong className="text-[#111113] dark:text-white">{receipt.owner_name}</strong> ({receipt.owner_phone})
                </p>
              </div>
            </div>

            {/* Vehicle & Driver */}
            <div className="space-y-3">
              <h4 className="font-mono uppercase text-[#57534E] dark:text-zinc-400 tracking-wider font-semibold">
                Vehicle &amp; Driver Profile
              </h4>
              <div className="space-y-1 text-[#57534E] dark:text-zinc-400 font-sans">
                <p className="font-heading font-bold text-base text-[#111113] dark:text-white">
                  {receipt.car_model}
                </p>
                <p className="font-mono text-[#57534E] dark:text-zinc-400">Reg: {receipt.car_reg_number}</p>
                <p className="font-mono text-[#57534E] dark:text-zinc-400">Fictional DL: {receipt.driving_license_ref}</p>
                <p className="pt-2 text-[#57534E] dark:text-zinc-400">
                  Car Owner: <strong className="text-[#111113] dark:text-white">{receipt.car_owner_name}</strong> ({receipt.car_owner_phone})
                </p>
              </div>
            </div>
          </div>

          {/* Schedule Breakdown */}
          <div className="mt-8 pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08] print:border-gray-300 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono text-center">
            <div className="p-3.5 rounded-2xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08]">
              <span className="text-[#57534E] dark:text-zinc-400 block text-[10px]">RESERVATION START</span>
              <span className="text-[#111113] dark:text-white font-bold block mt-1">
                {new Date(receipt.start_time).toLocaleDateString()}
              </span>
              <span className="text-[#57534E] dark:text-zinc-400 text-[11px]">
                {new Date(receipt.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF9F5] dark:bg-[#09090B] border border-[#E7E5E0] dark:border-white/[0.08]">
              <span className="text-[#57534E] dark:text-zinc-400 block text-[10px]">RESERVATION END</span>
              <span className="text-[#111113] dark:text-white font-bold block mt-1">
                {new Date(receipt.end_time).toLocaleDateString()}
              </span>
              <span className="text-[#57534E] dark:text-zinc-400 text-[11px]">
                {new Date(receipt.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30">
              <span className="text-[#B45309] dark:text-[#FACC15] block text-[10px]">DURATION BILLED</span>
              <span className="text-[#111113] dark:text-white font-bold block mt-1">
                {receipt.duration_value} {receipt.duration_type.toUpperCase()}
              </span>
              <span className="text-[#B45309] dark:text-[#FACC15] text-[11px] font-semibold">Guaranteed Slot</span>
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="mt-8 pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08] print:border-gray-300">
            <h4 className="font-mono uppercase text-[#57534E] dark:text-zinc-400 tracking-wider text-xs mb-3 font-semibold">
              Payment Summary
            </h4>
            <div className="space-y-2 text-xs text-[#57534E] dark:text-zinc-400">
              <div className="flex justify-between">
                <span>Parking Bay Rental Charge:</span>
                <span className="font-mono text-[#111113] dark:text-white font-medium">
                  ₹{parseFloat(receipt.amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Platform Facilitation:</span>
                <span className="font-mono text-[#B45309] dark:text-[#FACC15] font-medium">₹0.00 (Demo Free)</span>
              </div>
              <div className="flex justify-between">
                <span>Payment Method:</span>
                <span className="font-mono uppercase text-[#111113] dark:text-white font-medium">
                  {receipt.payment_method.replace('_', ' ')}
                </span>
              </div>
              <div className="pt-3 border-t border-[#E7E5E0] dark:border-white/[0.08] print:border-gray-300 flex justify-between items-center text-sm font-bold text-[#111113] dark:text-white">
                <span className="font-heading">Total Paid (INR):</span>
                <span className="font-mono text-2xl">
                  ₹{parseFloat(receipt.amount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Watermark */}
          <div className="mt-10 pt-6 border-t border-[#E7E5E0] dark:border-white/[0.08] print:border-gray-300 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#57534E] dark:text-zinc-400 font-mono">
            <span>Security Signature: PK-HASH-{receipt.transaction_ref.slice(-8)}</span>
            <span className="mt-2 sm:mt-0">Parkora Technologies</span>
          </div>
        </div>
      </div>
    </div>
  );
}
