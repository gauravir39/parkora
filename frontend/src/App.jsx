import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Lenis from 'lenis';

import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider } from './context/ThemeContext';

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

    let rafId = null;
    let destroyed = false;

    function raf(time) {
      if (destroyed) return;
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (window.lenis === lenis) delete window.lenis;
      lenis.destroy();
    };
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowForceIntro(false);
  }, []);

  const handleReplayIntro = () => {
    sessionStorage.removeItem('parkora_intro_played');
    setShowForceIntro(true);
    setReplayIntroKey((prev) => prev + 1);
  };

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <ScrollToTop />

            {/* Opening Particle Monogram Intro Animation */}
            <ParticleIntro
              key={replayIntroKey}
              forcePlay={showForceIntro}
              onComplete={handleIntroComplete}
            />

            {/* Fixed Ambient Background: Warm Alabaster in Light Mode, Deep Obsidian in Dark Mode */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#FAF9F5] dark:bg-[#09090B] transition-colors duration-300">
              <div className="absolute -top-32 -left-32 w-[700px] h-[700px] rounded-full bg-[#FEF3C7]/45 dark:bg-[#FACC15]/[0.04] blur-3xl" />
              <div className="absolute top-1/4 -right-32 w-[650px] h-[650px] rounded-full bg-[#F3EFE6]/70 dark:bg-[#F59E0B]/[0.03] blur-3xl" />
              <div className="absolute bottom-10 right-10 w-[700px] h-[700px] rounded-full bg-[#FDE68A]/25 dark:bg-[#FACC15]/[0.03] blur-3xl" />
            </div>

            <div className="relative z-10 flex flex-col min-h-screen bg-transparent text-[#111113] dark:text-white selection:bg-[#F59E0B] selection:text-[#111113]">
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
                  <Route
                    path="*"
                    element={
                      <div className="w-full min-h-[70vh] flex items-center justify-center px-6 pt-28 pb-20">
                        <div className="max-w-md w-full bg-white/95 dark:bg-[#121216] border border-[#E7E5E0] dark:border-white/[0.08] rounded-3xl p-8 text-center shadow-lg">
                          <span className="inline-block px-3 py-1 rounded-full bg-[#FFFBEB] dark:bg-[#FACC15]/10 border border-[#FDE68A] dark:border-[#FACC15]/30 text-xs font-mono text-[#B45309] dark:text-[#FACC15] font-semibold mb-3">
                            404 • PAGE NOT FOUND
                          </span>
                          <h1 className="font-heading text-2xl font-bold text-[#111113] dark:text-white">
                            Parking bay not found
                          </h1>
                          <p className="mt-2 text-sm text-[#57534E] dark:text-zinc-400">
                            This page doesn&apos;t exist or has moved.
                          </p>
                          <div className="mt-6 flex items-center justify-center gap-3">
                            <Link
                              to="/"
                              className="btn-sweep px-5 py-2.5 rounded-full bg-[#111113] dark:bg-[#FACC15] text-[#FACC15] dark:text-[#111113] text-xs font-btn font-semibold hover:bg-[#27272A] dark:hover:bg-[#FDE047] transition-colors"
                            >
                              Back Home
                            </Link>
                            <Link
                              to="/find-parking"
                              className="px-5 py-2.5 rounded-full border border-[#E7E5E0] dark:border-white/15 bg-[#FAF9F5] dark:bg-white/[0.06] text-[#111113] dark:text-white text-xs font-btn font-semibold hover:bg-[#FFFBEB] dark:hover:bg-white/[0.12] hover:border-[#F59E0B]/60 transition-colors"
                            >
                              Find Parking
                            </Link>
                          </div>
                        </div>
                      </div>
                    }
                  />
                </Routes>
              </main>

              <Footer onReplayIntro={handleReplayIntro} />
            </div>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
