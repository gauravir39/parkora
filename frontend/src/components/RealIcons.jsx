import React from 'react';
import {
  ShieldCheck,
  Building2,
  UserCheck,
  QrCode,
  MapPin,
  Clock,
  Zap,
  Shield,
  Coins,
  SlidersHorizontal,
  BadgeCheck,
  KeyRound,
  Search,
  CalendarDays,
  CreditCard,
  Mail,
  Phone
} from 'lucide-react';

/**
 * Unified Precision Vector Iconography for Parkora
 * Crisp thin-stroke duotone Lucide icons in Obsidian & Warm Gold.
 */

export function RealLogoIcon({ className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 2.5L27 6.5V14.5C27 21.8 22.3 27.6 16 29.5C9.7 27.6 5 21.8 5 14.5V6.5L16 2.5Z" fill="#111113" />
      <path d="M16 4.6L25 7.8V14.5C25 20.6 21.1 25.5 16 27.2C10.9 25.5 7 20.6 7 14.5V7.8L16 4.6Z" stroke="#FACC15" strokeWidth="1.4" fill="none" />
      <path d="M12.5 21V10H16.8C18.8 10 20.2 11.2 20.2 13C20.2 14.8 18.8 16 16.8 16H14.5V21H12.5ZM14.5 14.2H16.6C17.6 14.2 18.2 13.7 18.2 13C18.2 12.3 17.6 11.8 16.6 11.8H14.5V14.2Z" fill="#FFFFFF" />
    </svg>
  );
}

const withTone = (className, fallback = 'text-[#B45309] dark:text-[#FACC15]') =>
  className.includes('text-') ? className : `${fallback} ${className}`;

export function RealBuildingIcon({ className = 'w-5 h-5' }) {
  return <Building2 className={withTone(className)} strokeWidth={1.7} />;
}

export function RealShieldIcon({ className = 'w-5 h-5' }) {
  return <ShieldCheck className={withTone(className)} strokeWidth={1.7} />;
}

export function RealPassIcon({ className = 'w-5 h-5' }) {
  return <QrCode className={withTone(className)} strokeWidth={1.7} />;
}

export function RealMapPinIcon({ className = 'w-4 h-4' }) {
  return <MapPin className={withTone(className, 'text-[#D97706] dark:text-[#FACC15]')} strokeWidth={1.9} />;
}

export function RealClockIcon({ className = 'w-5 h-5' }) {
  return <Clock className={withTone(className)} strokeWidth={1.7} />;
}

export function RealEVChargerIcon({ className = 'w-5 h-5' }) {
  return <Zap className={withTone(className)} strokeWidth={1.7} />;
}

export function RealZeroOverlapIcon({ className = 'w-5 h-5' }) {
  return <Shield className={withTone(className)} strokeWidth={1.7} />;
}

export function RealGoldCoinIcon({ className = 'w-5 h-5' }) {
  return <Coins className={withTone(className)} strokeWidth={1.7} />;
}

export function RealSlidersIcon({ className = 'w-5 h-5' }) {
  return <SlidersHorizontal className={withTone(className)} strokeWidth={1.7} />;
}

export function RealVerifiedSealIcon({ className = 'w-5 h-5' }) {
  return <BadgeCheck className={withTone(className)} strokeWidth={1.7} />;
}

export function RealKeyFobIcon({ className = 'w-5 h-5' }) {
  return <KeyRound className={withTone(className)} strokeWidth={1.7} />;
}

export function RealUserApproveIcon({ className = 'w-5 h-5' }) {
  return <UserCheck className={withTone(className)} strokeWidth={1.7} />;
}

export function RealSearchIcon({ className = 'w-5 h-5' }) {
  return <Search className={withTone(className)} strokeWidth={1.7} />;
}

export function RealCalendarIcon({ className = 'w-5 h-5' }) {
  return <CalendarDays className={withTone(className)} strokeWidth={1.7} />;
}

export function RealCreditCardIcon({ className = 'w-5 h-5' }) {
  return <CreditCard className={withTone(className)} strokeWidth={1.7} />;
}

export function RealMailIcon({ className = 'w-5 h-5' }) {
  return <Mail className={withTone(className)} strokeWidth={1.7} />;
}

export function RealPhoneIcon({ className = 'w-5 h-5' }) {
  return <Phone className={withTone(className)} strokeWidth={1.7} />;
}
