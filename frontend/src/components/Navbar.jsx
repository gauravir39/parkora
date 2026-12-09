import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navPillRef = useRef(null);
  const navItemRefs = useRef([]);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const { user, isAuthenticated, logout, isSpaceOwner } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route or hash change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname, location.hash]);

  // Close user dropdown on Escape or outside click
  useEffect(() => {
    if (!userDropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setUserDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [userDropdownOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/#about-section' },
    { name: 'Find Parking', path: '/find-parking' },
    ...(isAuthenticated && isSpaceOwner ? [{ name: 'List Your Space', path: '/list-space' }] : []),
    { name: 'How It Works', path: '/#how-it-works' },
    { name: 'Contact', path: '/#contact-section' },
  ];

  const getActiveNavIndex = () => {
    const hash = window.location.hash || location.hash;
    if (location.pathname === '/' && hash) {
      const hashIndex = navLinks.findIndex(
        item => item.path === `/${hash}` || item.path === hash
      );
      if (hashIndex !== -1) return hashIndex;
    }
    const pathIndex = navLinks.findIndex(item => item.path === location.pathname);
    if (pathIndex !== -1) return pathIndex;
    return 0;
  };

  const [activeNavIndex, setActiveNavIndex] = useState(getActiveNavIndex);

  useEffect(() => {
    setActiveNavIndex(getActiveNavIndex());
  }, [location.pathname, location.hash, isAuthenticated, isSpaceOwner]);

  // Sliding active pill indicator measurement
  useEffect(() => {
    const updatePill = () => {
      const activeEl = navItemRefs.current[activeNavIndex];
      const containerEl = navPillRef.current;
      if (activeEl && containerEl) {
        setPillStyle({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
          opacity: 1,
        });
      }
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeNavIndex, navLinks.length]);

  const handleNavItemClick = (item, index, event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setActiveNavIndex(index);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);

    if (item.path.startsWith('/#') || item.path.startsWith('#')) {
      const hash = item.path.replace('/', '');
      if (location.pathname !== '/') {
        navigate(item.path);
      } else {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        window.history.pushState(null, '', item.path);
      }
    } else {
      navigate(item.path);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? isDark
            ? 'bg-[#09090B]/85 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.45)] py-3.5'
            : 'bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E7E5E0] shadow-sm py-3.5'
          : isDark
            ? 'bg-transparent py-5'
            : 'bg-[#FAF9F5]/90 backdrop-blur-sm py-4'
      }`}
    >
      <div className="w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 flex items-center justify-between">
        {/* Brand Logo — white+gold mark in Dark Mode, black+gold in Light Mode */}
        <Link to="/" className="flex items-center group py-1">
          <img
            src={isDark ? '/images/parkora-logo-light.png' : '/images/parkora-logo.png'}
            alt="Parkora"
            className="h-8 sm:h-9 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Desktop Navigation Links with Sliding Active Pill */}
        <div
          ref={navPillRef}
          className={`relative hidden lg:flex items-center space-x-1 font-nav backdrop-blur-xl px-2 py-1.5 rounded-full border shadow-sm transition-colors duration-300 ${
            isDark
              ? 'bg-[#141418]/85 border-white/[0.10]'
              : 'bg-white/95 border-[#E7E5E0]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-1.5 bottom-1.5 rounded-full transition-all duration-300 ease-out pointer-events-none ${
              isDark ? 'bg-[#FACC15]' : 'bg-[#111113]'
            }`}
            style={{
              left: `${pillStyle.left}px`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.opacity,
            }}
          />
          {navLinks.map((link, idx) => {
            const isActive = activeNavIndex === idx;
            return (
              <Link
                key={link.name}
                ref={(el) => {
                  navItemRefs.current[idx] = el;
                }}
                to={link.path}
                onClick={(e) => handleNavItemClick(link, idx, e)}
                className={`relative z-10 px-4 py-1.5 rounded-full text-sm transition-colors duration-200 ${
                  isActive
                    ? isDark
                      ? 'text-[#111113] font-semibold'
                      : 'text-[#FACC15] font-semibold'
                    : isDark
                      ? 'text-zinc-300 hover:text-white font-medium'
                      : 'text-[#57534E] hover:text-[#111113] font-medium'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Actions / Theme Toggle / Auth */}
        <div className="hidden lg:flex items-center space-x-3.5 font-nav">
          {/* Active Light / Dark Mode Sliding Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onClick={toggleTheme}
            className={`relative inline-flex items-center p-1 rounded-full border transition-all duration-300 shadow-sm ${
              isDark
                ? 'bg-[#141418]/90 border-white/[0.12] hover:border-[#FACC15]/50'
                : 'bg-white border-[#E7E5E0] hover:border-[#F59E0B]/60'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 w-7 rounded-full bg-[#FACC15] shadow-sm transition-transform duration-300 ease-out ${
                isDark ? 'translate-x-7' : 'translate-x-0'
              }`}
            />
            <span
              className={`relative z-10 w-7 h-7 flex items-center justify-center rounded-full transition-colors duration-200 ${
                !isDark ? 'text-[#111113]' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" strokeWidth={2.2} />
            </span>
            <span
              className={`relative z-10 w-7 h-7 flex items-center justify-center rounded-full transition-colors duration-200 ${
                isDark ? 'text-[#111113]' : 'text-[#57534E] hover:text-[#111113]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" strokeWidth={2.2} />
            </span>
          </button>

          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-xl border transition-all text-sm font-medium shadow-sm font-btn ${
                  isDark
                    ? 'border-white/[0.12] bg-[#141418]/90 text-white hover:border-[#FACC15]/50'
                    : 'border-[#E7E5E0] bg-white hover:bg-[#FAF9F5] hover:border-[#F59E0B]/60 text-[#111113]'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-[#FACC15] flex items-center justify-center text-xs font-bold text-[#111113]">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <span className="max-w-[120px] truncate">{user?.full_name}</span>
                <ChevronDown className={`w-3.5 h-3.5 ${isDark ? 'text-zinc-400' : 'text-[#57534E]'} transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {userDropdownOpen && (
                <div className={`modal-spring absolute right-0 mt-2 w-56 rounded-2xl border backdrop-blur-xl shadow-2xl py-2 z-50 text-sm ${
                  isDark
                    ? 'border-white/[0.10] bg-[#141418]/95 text-white'
                    : 'border-[#E7E5E0] bg-white/95 text-[#111113]'
                }`}>
                  <div className={`px-4 py-2 border-b ${isDark ? 'border-white/[0.08]' : 'border-[#E7E5E0]'}`}>
                    <p className={`font-semibold ${isDark ? 'text-white' : 'text-[#111113]'}`}>{user?.full_name}</p>
                    <p className={`text-xs truncate ${isDark ? 'text-zinc-400' : 'text-[#57534E]'}`}>{user?.email}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold border ${
                      isDark
                        ? 'bg-[#FACC15]/10 text-[#FACC15] border-[#FACC15]/30'
                        : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                    }`}>
                      {user?.role === 'space_owner' ? 'Apartment Owner' : 'Car Owner'}
                    </span>
                  </div>

                  <Link
                    to={isSpaceOwner ? '/dashboard/owner' : '/dashboard/car-owner'}
                    className={`flex items-center space-x-2 px-4 py-2.5 transition-colors ${
                      isDark
                        ? 'text-zinc-300 hover:bg-white/[0.06] hover:text-[#FACC15]'
                        : 'text-[#57534E] hover:bg-[#FFFBEB] hover:text-[#B45309]'
                    }`}
                  >
                    <LayoutDashboard className={`w-4 h-4 ${isDark ? 'text-[#FACC15]' : 'text-[#D97706]'}`} />
                    <span>{isSpaceOwner ? 'Owner Dashboard' : 'My Bookings'}</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className={`w-full flex items-center space-x-2 px-4 py-2.5 transition-colors text-left ${
                      isDark ? 'text-rose-400 hover:bg-rose-500/10' : 'text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className={`text-sm font-btn font-semibold px-4 py-2 rounded-full transition-all ${
                  isDark
                    ? 'border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.14] backdrop-blur-md'
                    : 'bg-white border border-[#E7E5E0] text-[#111113] hover:bg-[#F3EFE6] shadow-sm'
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-sweep font-btn px-5 py-2.5 rounded-full bg-[#FACC15] text-[#111113] hover:bg-[#FDE047] text-sm font-semibold shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Theme Switch & Hamburger Button */}
        <div className="lg:hidden flex items-center space-x-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
            className={`p-2 rounded-full border shadow-sm transition-colors ${
              isDark
                ? 'border-white/15 bg-[#141418]/90 text-[#FACC15]'
                : 'border-[#E7E5E0] bg-white text-[#B45309]'
            }`}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg border shadow-sm ${
              isDark
                ? 'border-white/15 bg-[#141418]/90 text-zinc-200 hover:text-white'
                : 'border-[#E7E5E0] text-[#57534E] hover:text-[#111113] bg-white'
            }`}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-b px-6 py-6 backdrop-blur-xl font-nav ${
            isDark
              ? 'bg-[#09090B]/95 border-white/[0.08] text-white'
              : 'bg-white/95 border-[#E7E5E0] text-[#111113]'
          }`}
        >
          <div className="flex flex-col space-y-4">
            {navLinks.map((link, idx) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={(e) => handleNavItemClick(link, idx, e)}
                className={`text-base font-medium py-1 transition-colors ${
                  isDark ? 'text-zinc-300 hover:text-[#FACC15]' : 'text-[#57534E] hover:text-[#111113]'
                }`}
              >
                {link.name}
              </Link>
            ))}

            <div className={`pt-4 border-t flex flex-col space-y-3 ${isDark ? 'border-white/10' : 'border-[#E7E5E0]'}`}>
              {isAuthenticated ? (
                <>
                  <div className={`text-xs ${isDark ? 'text-zinc-400' : 'text-[#57534E]'}`}>
                    Signed in as <span className={`${isDark ? 'text-white' : 'text-[#111113]'} font-medium`}>{user?.full_name}</span>
                  </div>
                  <Link
                    to={isSpaceOwner ? '/dashboard/owner' : '/dashboard/car-owner'}
                    className={`flex items-center space-x-2 font-medium py-2 ${isDark ? 'text-white' : 'text-[#111113]'}`}
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#FACC15]" />
                    <span>{isSpaceOwner ? 'Owner Dashboard' : 'My Bookings'}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-rose-500 py-1 text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/login"
                    className={`w-full text-center py-2.5 rounded-full border font-btn font-medium ${
                      isDark
                        ? 'border-white/15 text-white hover:bg-white/10'
                        : 'border-[#E7E5E0] text-[#111113] hover:bg-[#FAF9F5]'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="w-full text-center py-2.5 rounded-full bg-[#FACC15] text-[#111113] font-btn font-semibold hover:bg-[#FDE047]"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
