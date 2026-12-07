import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-white via-[#F0F7FD] to-[#E0F2FE]/50 pt-16 pb-12 relative overflow-hidden text-[#080808] border-t border-[#BAE6FD]/60">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12">
          {/* Brand Column */}
          <div className="md:col-span-1">
            <div className="mb-4">
              <img
                src="/images/parkora-logo.png"
                alt="Parkora"
                className="h-9 w-auto object-contain"
              />
            </div>
            {/* Navigation and Buttons: Inter */}
            <p className="font-nav text-sm text-[#FF5915] font-semibold tracking-wider uppercase mb-4">
              Park smarter. Live freely.
            </p>
            {/* Body: Manrope */}
            <p className="text-xs text-[#272A32] leading-relaxed font-sans">
              Reimagining urban parking through peer-to-peer residential connectivity.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-xs uppercase tracking-wider text-[#080808] font-bold mb-4">Marketplace</h4>
            <ul className="space-y-2.5 text-sm text-[#272A32] font-nav">
              <li>
                <Link to="/find-parking" className="hover:text-[#0284C7] transition-colors">Find Parking</Link>
              </li>
              <li>
                <Link to="/list-space" className="hover:text-[#0284C7] transition-colors">List Your Space</Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-[#0284C7] transition-colors">How It Works</Link>
              </li>
              <li>
                <Link to="/#about-section" className="hover:text-[#0284C7] transition-colors">About Parkora</Link>
              </li>
            </ul>
          </div>

          {/* Dashboards & Portals */}
          <div>
            <h4 className="font-heading text-xs uppercase tracking-wider text-[#080808] font-bold mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm text-[#272A32] font-nav">
              <li>
                <Link to="/dashboard/car-owner" className="hover:text-[#0284C7] transition-colors">Car Owner Dashboard</Link>
              </li>
              <li>
                <Link to="/dashboard/owner" className="hover:text-[#0284C7] transition-colors">Apartment Owner Dashboard</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#0284C7] transition-colors">Sign In</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#0284C7] transition-colors">Register Account</Link>
              </li>
            </ul>
          </div>

          {/* Legal & Standards */}
          <div>
            <h4 className="font-heading text-xs uppercase tracking-wider text-[#080808] font-bold mb-4">Guidelines</h4>
            <ul className="space-y-2.5 text-sm text-[#272A32] font-nav">
              <li>
                <a href="#about-section" className="hover:text-[#0284C7] transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="#about-section" className="hover:text-[#0284C7] transition-colors">Terms of Service</a>
              </li>
              <li>
                <a href="#about-section" className="hover:text-[#0284C7] transition-colors">Society Compliance</a>
              </li>
              <li>
                <a href="#about-section" className="hover:text-[#0284C7] transition-colors">Simulated Payment Terms</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-[#BAE6FD]/40 flex flex-col sm:flex-row items-center justify-between text-xs text-[#272A32]/70 font-sans">
          <p>© {new Date().getFullYear()} Parkora Technologies Inc. All rights reserved.</p>
          <p className="mt-4 sm:mt-0 font-medium">
            College Project Edition • Designed with Automotive Precision
          </p>
        </div>
      </div>
    </footer>
  );
}
