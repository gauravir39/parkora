import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const GUIDELINE_DOCS = {
  privacy: {
    title: 'Privacy Policy',
    body: 'Parkora is an academic marketplace demonstration. Registration, vehicle details, and booking records are stored locally in the project database solely to simulate peer-to-peer residential parking reservations. Do not enter sensitive personal IDs or real payment credentials.'
  },
  terms: {
    title: 'Terms of Service',
    body: 'Car owners must provide accurate fictional vehicle details and respect approved check-in and check-out windows. Apartment owners retain full approval authority before any reservation becomes eligible for simulated checkout.'
  },
  society: {
    title: 'Society Compliance',
    body: 'Every residential bay listing requires an explicit Owner Declaration confirming authorization under local housing society / RWA bylaws, along with clear gate access instructions for verified entry.'
  },
  payments: {
    title: 'Simulated Payment Terms',
    body: 'All UPI, Card, and Net Banking flows in Parkora are 100% simulated for evaluation purposes. No real money is debited, and generated digital permits & receipts represent demo booking confirmations.'
  }
};

export default function Footer({ onReplayIntro }) {
  const { isDark } = useTheme();
  const [activeDocKey, setActiveDocKey] = useState(null);
  const activeDoc = activeDocKey ? GUIDELINE_DOCS[activeDocKey] : null;

  useEffect(() => {
    if (!activeDocKey) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveDocKey(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDocKey]);

  return (
    <footer className="bg-[#FAF9F5] dark:bg-[#09090B] pt-16 pb-12 relative overflow-hidden text-[#111113] dark:text-white border-t border-[#E7E5E0] dark:border-white/[0.06] transition-colors duration-300">
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <img
                src={isDark ? '/images/parkora-logo-light.png' : '/images/parkora-logo.png'}
                alt="Parkora"
                className="h-9 w-auto object-contain"
              />
            </div>
            <p className="font-nav text-xs text-[#B45309] dark:text-[#FACC15] font-semibold tracking-wider uppercase mb-3">
              Park smarter. Live freely.
            </p>
            <p className="text-xs text-[#57534E] dark:text-zinc-400 leading-relaxed font-sans max-w-[230px]">
              Peer-to-peer residential parking, verified and seamless.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-xs uppercase tracking-wider text-[#111113] dark:text-white font-bold mb-4">Marketplace</h4>
            <ul className="space-y-2.5 text-sm text-[#57534E] dark:text-zinc-400 font-nav">
              <li>
                <Link to="/find-parking" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">Find Parking</Link>
              </li>
              <li>
                <Link to="/list-space" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">List Your Space</Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">How It Works</Link>
              </li>
              <li>
                <Link to="/#about-section" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">About Parkora</Link>
              </li>
            </ul>
          </div>

          {/* Dashboards & Portals */}
          <div>
            <h4 className="font-heading text-xs uppercase tracking-wider text-[#111113] dark:text-white font-bold mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm text-[#57534E] dark:text-zinc-400 font-nav">
              <li>
                <Link to="/dashboard/car-owner" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">Car Owner Dashboard</Link>
              </li>
              <li>
                <Link to="/dashboard/owner" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">Apartment Owner Dashboard</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">Sign In</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors">Register Account</Link>
              </li>
            </ul>
          </div>

          {/* Legal & Standards */}
          <div>
            <h4 className="font-heading text-xs uppercase tracking-wider text-[#111113] dark:text-white font-bold mb-4">Guidelines</h4>
            <ul className="space-y-2.5 text-sm text-[#57534E] dark:text-zinc-400 font-nav">
              <li>
                <button type="button" onClick={() => setActiveDocKey('privacy')} className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors text-left">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveDocKey('terms')} className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors text-left">
                  Terms of Service
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveDocKey('society')} className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors text-left">
                  Society Compliance
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveDocKey('payments')} className="hover:text-[#B45309] dark:hover:text-[#FACC15] transition-colors text-left">
                  Simulated Payment Terms
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-[#E7E5E0] dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs text-[#57534E] dark:text-zinc-500 font-sans gap-3">
          <p>© {new Date().getFullYear()} Parkora Technologies Inc.</p>
          <div className="flex items-center gap-4">
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center space-x-1.5 text-xs font-nav font-medium text-[#B45309] dark:text-[#FACC15] hover:text-[#92400E] dark:hover:text-[#FDE047] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {activeDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setActiveDocKey(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="footer-policy-title"
            className="modal-spring w-full max-w-md bg-white dark:bg-[#141418] border border-[#E7E5E0] dark:border-white/[0.10] rounded-3xl p-6 sm:p-7 shadow-2xl text-[#111113] dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#E7E5E0] dark:border-white/[0.08]">
              <h3 id="footer-policy-title" className="font-heading text-lg font-bold text-[#111113] dark:text-white">{activeDoc.title}</h3>
              <button
                type="button"
                aria-label="Close policy dialog"
                onClick={() => setActiveDocKey(null)}
                className="p-1.5 rounded-full border border-[#E7E5E0] dark:border-white/10 text-[#57534E] dark:text-zinc-400 hover:text-[#111113] dark:hover:text-white hover:bg-[#FFFBEB] dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-4 text-sm text-[#57534E] dark:text-zinc-300 leading-relaxed font-sans">{activeDoc.body}</p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveDocKey(null)}
                className="btn-sweep px-5 py-2 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] text-xs font-btn font-semibold hover:bg-[#27272A] dark:hover:bg-[#FDE047] transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
