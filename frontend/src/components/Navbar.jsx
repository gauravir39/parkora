import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Car,
  Building2,
  ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const { user, isAuthenticated, logout, isSpaceOwner } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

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

  const handleNavItemClick = (item, index, event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setActiveNavIndex(index);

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
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled
        ? 'bg-white/95 backdrop-blur-md border-b border-[#BAE6FD]/40 shadow-xs py-4'
        : 'bg-transparent py-6'
        }`}
    >
      <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-14 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center group">
          <img
            src="/images/parkora-logo.png"
            alt="Parkora"
            className="h-9 sm:h-10 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {/* Desktop Navigation Links (Clean Static Links, No Gooey Effect) */}
        <div className="hidden lg:flex items-center space-x-1 font-nav bg-white/90 backdrop-blur-md px-2 py-1.5 rounded-full border border-[#D0E7F9]/70 shadow-sm">
          {navLinks.map((link, idx) => {
            const isActive = activeNavIndex === idx;
            return (
              <Link
                key={link.name}
                to={link.path}
                onClick={(e) => handleNavItemClick(link, idx, e)}
                className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
                  isActive
                    ? 'bg-[#080808] text-white font-semibold'
                    : 'text-[#272A32] hover:text-[#080808] font-medium'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Actions / Auth */}
        <div className="hidden lg:flex items-center space-x-5 font-nav">
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-3 px-3.5 py-2 rounded-xl border border-[#BAE6FD]/80 bg-white hover:bg-[#F0F7FD] transition-all text-sm font-medium text-[#080808] shadow-xs font-btn"
              >
                <div className="w-6 h-6 rounded-full bg-[#5550E9] flex items-center justify-center text-xs font-bold text-white">
                  {user?.full_name?.charAt(0) || 'U'}
                </div>
                <span className="max-w-[120px] truncate">{user?.full_name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#272A32]" />
              </button>

              {/* Dropdown Menu */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#BAE6FD]/70 bg-white/98 backdrop-blur-xl shadow-2xl py-2 z-50 text-sm">
                  <div className="px-4 py-2 border-b border-[#BAE6FD]/40">
                    <p className="font-semibold text-[#080808]">{user?.full_name}</p>
                    <p className="text-xs text-[#272A32]/70 truncate">{user?.email}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#5550E9]/10 text-[#5550E9] font-semibold">
                      {user?.role === 'space_owner' ? 'Apartment Owner' : 'Car Owner'}
                    </span>
                  </div>

                  <Link
                    to={isSpaceOwner ? '/dashboard/owner' : '/dashboard/car-owner'}
                    className="flex items-center space-x-2 px-4 py-2.5 text-[#272A32] hover:bg-[#F0F7FD] hover:text-[#080808] transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#5550E9]" />
                    <span>{isSpaceOwner ? 'Owner Dashboard' : 'My Bookings'}</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-2 px-4 py-2.5 text-rose-600 hover:bg-rose-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-sm font-btn font-semibold text-[#272A32] hover:text-[#080808] px-3 py-2 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="font-btn px-5 py-2.5 rounded-full bg-[#080808] text-white hover:bg-[#272A32] text-sm font-semibold shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="lg:hidden flex items-center space-x-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-[#BAE6FD]/80 text-[#272A32] hover:text-[#080808] bg-white shadow-xs"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/98 border-b border-[#BAE6FD]/60 px-6 py-6 backdrop-blur-xl animate-in fade-in duration-200 font-nav">
          <div className="flex flex-col space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-base font-medium text-[#272A32] hover:text-[#080808] py-1 transition-colors"
              >
                {link.name}
              </Link>
            ))}

            <div className="pt-4 border-t border-[#D5DCE2] flex flex-col space-y-3">
              {isAuthenticated ? (
                <>
                  <div className="text-xs text-[#272A32]/70">
                    Signed in as <span className="text-[#080808] font-medium">{user?.full_name}</span>
                  </div>
                  <Link
                    to={isSpaceOwner ? '/dashboard/owner' : '/dashboard/car-owner'}
                    className="flex items-center space-x-2 text-[#080808] font-medium py-2"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#5550E9]" />
                    <span>{isSpaceOwner ? 'Owner Dashboard' : 'My Bookings'}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 text-rose-600 py-1 text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/login"
                    className="w-full text-center py-2.5 rounded-xl border border-[#D5DCE2] text-[#080808] font-btn font-medium hover:bg-[#D5DCE2]/20"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="w-full text-center py-2.5 rounded-xl bg-[#080808] text-white font-btn font-medium hover:bg-[#272A32]"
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
