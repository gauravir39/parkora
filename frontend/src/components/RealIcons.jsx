import React from 'react';

/**
 * Professional, Precision-Crafted Vector Iconography for Parkora
 * Updated to match the brand palette: Cool grey (#D5DCE2), lavender grey (#C3C5DE),
 * black (#080808), orange (#FF5915), indigo purple (#5550E9), charcoal (#272A32),
 * yellow (#FFD044) and white (#FFFFFF).
 */

// 1. Professional Brand Logo Emblem (Automotive Crest Shield)
export function RealLogoIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Shield Base in Deep Black */}
      <path
        d="M16 2.5L27 6.5V14.5C27 21.8 22.3 27.6 16 29.5C9.7 27.6 5 21.8 5 14.5V6.5L16 2.5Z"
        fill="#080808"
      />
      {/* Inset Orange & Yellow Bevel Contour */}
      <path
        d="M16 4.6L25 7.8V14.5C25 20.6 21.1 25.5 16 27.2C10.9 25.5 7 20.6 7 14.5V7.8L16 4.6Z"
        stroke="#FF5915"
        strokeWidth="1.25"
        fill="none"
      />
      {/* Precision 'P' Monogram in Pure White */}
      <path
        d="M12.5 21V10H16.8C18.8 10 20.2 11.2 20.2 13C20.2 14.8 18.8 16 16.8 16H14.5V21H12.5ZM14.5 14.2H16.6C17.6 14.2 18.2 13.7 18.2 13C18.2 12.3 17.6 11.8 16.6 11.8H14.5V14.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

// 2. Professional Residential Architecture (Unlocking Gated Living)
export function RealBuildingIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {/* Main Residence Tower */}
      <rect x="4" y="2" width="16" height="20" rx="2" className="stroke-[#080808] text-[#5550E9]/15 fill-current" />
      {/* Architectural Facade Windows with Indigo Accents */}
      <path d="M8 6h2M14 6h2M8 10h2M14 10h2M8 14h2M14 14h2" className="stroke-[#5550E9]" />
      {/* Residential Lobby Entryway */}
      <path d="M10 22v-4h4v4" className="stroke-[#080808]" />
    </svg>
  );
}

// 3. Professional Security Shield (Owner Approval Control)
export function RealShieldIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        className="stroke-[#080808] text-[#5550E9]/15 fill-current"
      />
      <path d="m9 12 2 2 4-4" className="stroke-[#5550E9]" strokeWidth="2" />
    </svg>
  );
}

// 4. Professional GPS Location Pin (Precision Locality Search)
export function RealMapPinIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0Z"
        className="stroke-[#080808] text-[#FF5915]/15 fill-current"
      />
      <circle cx="12" cy="10" r="3" className="stroke-[#FF5915] fill-[#FF5915]" />
    </svg>
  );
}

// 5. Professional Chronometer (Flexible Durations)
export function RealClockIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" className="stroke-[#080808] text-[#5550E9]/15 fill-current" />
      <polyline points="12 6 12 12 16 14" className="stroke-[#5550E9]" strokeWidth="2" />
      <circle cx="12" cy="12" r="1" className="stroke-[#080808] fill-[#080808]" />
    </svg>
  );
}

// 6. Professional EV Fast Charger Station (EV Charging & Covered Bays)
export function RealEVChargerIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="10" height="18" rx="2" className="stroke-[#080808] text-[#FFD044]/20 fill-current" />
      <rect x="5.5" y="6" width="5" height="4" rx="0.5" className="stroke-[#080808] fill-white" />
      <path d="M8.5 7L7 9.5h2l-1 2" className="stroke-[#FF5915]" strokeWidth="1.5" />
      <path d="M13 10h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0 2-2V9l-2-2" className="stroke-[#080808]" />
    </svg>
  );
}

// 7. Professional Speedometer / Velocity Meter (Cinematic Seamlessness)
export function RealSpeedometerIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a10 10 0 1 0 10 10" className="stroke-[#080808]" />
      <path d="M12 6v2M6.34 7.34l1.42 1.42M2 12h2M17.66 7.34l-1.42 1.42" className="stroke-[#272A32]/40" />
      <circle cx="12" cy="12" r="2.5" className="stroke-[#080808] fill-[#080808]" />
      <path d="M13.5 10.5L18 6" className="stroke-[#FF5915]" strokeWidth="2" />
      <path d="M4.93 19.07A10 10 0 0 0 12 22" className="stroke-[#FF5915]" />
    </svg>
  );
}

// 8. Professional Monetisation Vault / Currency (Monetise Vacant Capacity)
export function RealGoldCoinIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="3" className="stroke-[#080808] text-[#FFD044]/20 fill-current" />
      <circle cx="12" cy="12" r="4.5" className="stroke-[#FFD044] fill-[#FFD044]/30" />
      <path d="M10 9.5h4M10 11.5h4M10 9.5v5l3 3" className="stroke-[#080808]" strokeWidth="1.5" />
      <path d="M12.5 9.5a1.5 1.5 0 0 1 0 3H10" className="stroke-[#080808]" strokeWidth="1.5" />
    </svg>
  );
}

// 9. Professional Audio / Automotive Equalizer Faders (Set Your Custom Rates)
export function RealSlidersIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="21" x2="4" y2="14" className="stroke-[#080808]" />
      <line x1="4" y1="10" x2="4" y2="3" className="stroke-[#080808]" />
      <circle cx="4" cy="12" r="2.5" className="stroke-[#5550E9] fill-[#5550E9]" />
      <line x1="12" y1="21" x2="12" y2="12" className="stroke-[#080808]" />
      <line x1="12" y1="8" x2="12" y2="3" className="stroke-[#080808]" />
      <circle cx="12" cy="10" r="2.5" className="stroke-[#080808] fill-[#080808]" />
      <line x1="20" y1="21" x2="20" y2="16" className="stroke-[#080808]" />
      <line x1="20" y1="12" x2="20" y2="3" className="stroke-[#080808]" />
      <circle cx="20" cy="14" r="2.5" className="stroke-[#5550E9] fill-[#5550E9]" />
    </svg>
  );
}

// 10. Professional Owner Approval Rosette (Full Approval Authority)
export function RealVerifiedSealIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M12 2l2.4 2.5 3.4-.6 1.4 3.1 3.2 1.3-.4 3.4 2 2.8-2 2.8.4 3.4-3.2 1.3-1.4 3.1-3.4-.6L12 22l-2.4-2.5-3.4.6-1.4-3.1-3.2-1.3.4-3.4-2-2.8 2-2.8-.4-3.4 3.2-1.3 1.4-3.1 3.4.6L12 2z"
        className="stroke-[#080808] text-[#5550E9]/15 fill-current"
      />
      <path d="m9 12 2 2 4-4" className="stroke-[#5550E9]" strokeWidth="2" />
    </svg>
  );
}

// 11. Professional Smart Key Fob (Verified Drivers Only)
export function RealKeyFobIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="5" width="10" height="15" rx="5" className="stroke-[#080808] text-[#FF5915]/15 fill-current" />
      <circle cx="12" cy="3" r="1.5" className="stroke-[#080808]" />
      <circle cx="12" cy="10" r="1.5" className="stroke-[#080808] fill-[#080808]" />
      <path d="M10.5 15h3M12 13.5v3" className="stroke-[#FF5915]" strokeWidth="1.5" />
    </svg>
  );
}

// 12. Professional Precision Search Lens (Step 01 - Find a parking space)
export function RealSearchIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" className="stroke-[#080808] text-[#5550E9]/15 fill-current" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" className="stroke-[#080808]" strokeWidth="2" />
      <path d="M11 8a3 3 0 0 0-3 3" className="stroke-[#5550E9]" strokeWidth="1.5" />
    </svg>
  );
}

// 13. Professional Booking Schedule Calendar (Step 02 - Choose duration)
export function RealCalendarIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="3" className="stroke-[#080808] text-[#FF5915]/15 fill-current" />
      <line x1="16" y1="2" x2="16" y2="6" className="stroke-[#FF5915]" strokeWidth="2" />
      <line x1="8" y1="2" x2="8" y2="6" className="stroke-[#FF5915]" strokeWidth="2" />
      <line x1="3" y1="10" x2="21" y2="10" className="stroke-[#080808]" />
      <circle cx="12" cy="15" r="1.5" className="stroke-[#FF5915] fill-[#FF5915]" />
      <circle cx="8" cy="15" r="1" className="stroke-[#272A32]/40 fill-[#272A32]/40" />
      <circle cx="16" cy="15" r="1" className="stroke-[#272A32]/40 fill-[#272A32]/40" />
    </svg>
  );
}

// 14. Professional Contactless Payment Card (Step 04 - Complete payment & park)
export function RealCreditCardIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="3" className="stroke-[#080808] text-[#5550E9]/15 fill-current" />
      <line x1="2" y1="10" x2="22" y2="10" className="stroke-[#080808]" />
      <rect x="5" y="13" width="3.5" height="2.5" rx="0.5" className="stroke-[#FFD044] fill-[#FFD044]" />
      <path d="M16 14h2M12 14h1" className="stroke-[#272A32]/40" />
    </svg>
  );
}

// 15. Professional Postal Communication Envelope (Contact Section)
export function RealMailIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2.5" className="stroke-[#080808] text-[#5550E9]/15 fill-current" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" className="stroke-[#5550E9]" />
    </svg>
  );
}

// 16. Professional Communication Handset (Contact Section)
export function RealPhoneIcon({ className = "w-6 h-6" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        className="stroke-[#080808] text-[#FF5915]/15 fill-current"
      />
      <path d="M14 2a8 8 0 0 1 8 8M14 6a4 4 0 0 1 4 4" className="stroke-[#FF5915]" />
    </svg>
  );
}
