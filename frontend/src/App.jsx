import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';

import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import ParticleIntro from './components/ParticleIntro';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import HomePage from './pages/HomePage';
import FindParkingPage from './pages/FindParkingPage';
import ListSpacePage from './pages/ListSpacePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CarOwnerDashboardPage from './pages/CarOwnerDashboardPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import CheckoutPage from './pages/CheckoutPage';
import ReceiptPage from './pages/ReceiptPage';

// Scroll to top helper on route change
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const [replayIntroKey, setReplayIntroKey] = useState(0);
  const [showForceIntro, setShowForceIntro] = useState(false);

  // Initialize Lenis Smooth Scrolling (Prompt Section 2 & 18)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 0.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      wheelMultiplier: 1.8,
      touchMultiplier: 1.5,
      smoothWheel: true,
      syncTouch: false,
    });
    window.lenis = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  const handleReplayIntro = () => {
    sessionStorage.removeItem('parkora_intro_played');
    setShowForceIntro(true);
    setReplayIntroKey((prev) => prev + 1);
  };

  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <ScrollToTop />

          {/* Opening Particle Monogram Intro Animation */}
          <ParticleIntro
            key={replayIntroKey}
            forcePlay={showForceIntro}
            onComplete={() => setShowForceIntro(false)}
          />

          {/* Fixed Ambient Background with minimal skyblue + white atmosphere */}
          <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#FFFFFF]">
            <div className="absolute -top-32 -left-32 w-[700px] h-[700px] rounded-full bg-[#E0F2FE]/60 blur-3xl" />
            <div className="absolute top-1/4 -right-32 w-[650px] h-[650px] rounded-full bg-[#BAE6FD]/35 blur-3xl" />
            <div className="absolute top-2/4 -left-32 w-[650px] h-[650px] rounded-full bg-[#EBF5FB]/80 blur-3xl" />
            <div className="absolute bottom-10 right-10 w-[700px] h-[700px] rounded-full bg-[#E0F2FE]/50 blur-3xl" />
            <div className="absolute top-3/4 left-1/3 w-[500px] h-[500px] rounded-full bg-[#BAE6FD]/25 blur-3xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#F0F7FD]/70 via-white/80 to-[#EBF5FC]/60" />
          </div>

          <div className="relative z-10 flex flex-col min-h-screen bg-transparent text-[#080808] selection:bg-[#5550E9] selection:text-white">
            <Navbar />

            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/find-parking" element={<FindParkingPage />} />
                <Route path="/list-space" element={<ListSpacePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard/car-owner" element={<CarOwnerDashboardPage />} />
                <Route path="/dashboard/owner" element={<OwnerDashboardPage />} />
                <Route path="/checkout/:bookingId" element={<CheckoutPage />} />
                <Route path="/receipt/:txnRef" element={<ReceiptPage />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
