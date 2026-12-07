import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';

const SPACE_CHARS = 'the space.'.split('');
const INITIAL_CHAR_STYLE = { opacity: 0 };
let hasPlayedSpaceReveal = false;

export default function HeroSection() {
  const videoRef = useRef(null);
  const spaceLineRef = useRef(null);
  const [shouldAnimateSpace, setShouldAnimateSpace] = useState(
    () =>
      typeof window !== 'undefined' &&
      !hasPlayedSpaceReveal &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Run video only once when user opens website for 1st time (1 loop)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const hasPlayed = sessionStorage.getItem('parkora_hero_car_played');

    if (hasPlayed) {
      // If already played once in this session, keep car in final parked position
      const setFinalFrame = () => {
        if (video.duration && !isNaN(video.duration)) {
          video.currentTime = Math.max(0, video.duration - 0.05);
        }
        video.pause();
      };

      if (video.readyState >= 1) {
        setFinalFrame();
      } else {
        video.addEventListener('loadedmetadata', setFinalFrame, { once: true });
      }
    } else {
      // 1st time visit: play through once
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Background video autoplay notification:', err);
        });
      }
    }
  }, []);

  const handleVideoEnded = () => {
    sessionStorage.setItem('parkora_hero_car_played', 'true');
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  // Reveal "the space." slowly one character at a time, once, then stay still
  useEffect(() => {
    if (!shouldAnimateSpace) return;
    const container = spaceLineRef.current;
    if (!container) return;

    const chars = container.querySelectorAll('.hero-space-char');
    if (!chars.length) return;

    let pollId = null;
    let ctx = null;
    let started = false;
    let completed = false;

    const cleanupListeners = () => {
      if (pollId !== null) {
        window.clearInterval(pollId);
        pollId = null;
      }
      document.removeEventListener('visibilitychange', tryStart);
    };

    const runAnimation = () => {
      if (started) return;
      started = true;
      cleanupListeners();

      ctx = gsap.context(() => {
        gsap.fromTo(
          chars,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.32,
            delay: 0.3,
            stagger: 0.24,
            ease: 'power2.out',
            clearProps: 'opacity',
            onComplete: () => {
              completed = true;
              hasPlayedSpaceReveal = true;
              setShouldAnimateSpace(false);
            },
          }
        );
      }, container);
    };

    function tryStart() {
      if (document.hidden) return;
      if (sessionStorage.getItem('parkora_intro_played')) {
        runAnimation();
      }
    }

    tryStart();
    if (!started) {
      document.addEventListener('visibilitychange', tryStart);
      pollId = window.setInterval(tryStart, 100);
    }

    return () => {
      cleanupListeners();
      if (ctx && !completed) ctx.revert();
    };
  }, []);

  return (
    <section className="relative w-full min-h-screen flex items-center justify-between overflow-hidden bg-transparent">
      {/* 
        CINEMATIC HERO BACKGROUND MEDIA
        Uses the approved reference video:
        - Autoplays once on 1st website visit (1 loop) without repeating
        - Color of car made highly visible with full opacity, crisp contrast and vivid saturation
        - Left backdrop ensures stationary text readability while keeping car unobstructed
      */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-transparent">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          onEnded={handleVideoEnded}
          poster="/hero-garage-clean.png"
          style={{
            filter: 'contrast(1.15) brightness(1.02) saturate(1.15)'
          }}
          className="w-full h-full object-cover object-right pointer-events-none opacity-100"
        >
          <source src="/Parkora_Cinematic.mp4" type="video/mp4" />
          <source src="/Parkora_Cinematic.webm" type="video/webm" />
          {/* Static fallback */}
          <img
            src="/hero-garage-clean.png"
            alt="Parkora Underground Garage B2"
            style={{
              filter: 'contrast(1.15) brightness(1.02) saturate(1.15)'
            }}
            className="w-full h-full object-cover object-right"
          />
        </video>

        {/* Clean left text backdrop: ensures stationary text readability while keeping the car completely unobstructed */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-[48%] bg-gradient-to-r from-white from-0% via-white via-55% via-white/80 via-75% to-transparent pointer-events-none z-[1]" />

        {/* Subtle automotive showcase spotlight */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_520px_280px_at_65%_63%,rgba(255,255,255,0.25)_0%,rgba(186,230,253,0.16)_45%,transparent_75%)] pointer-events-none z-[1]" />

        {/* Soft sky blue + white illumination bloom */}
        <div className="absolute top-0 right-0 w-[650px] h-[400px] bg-gradient-to-br from-[#BAE6FD]/30 via-[#E0F2FE]/20 to-transparent rounded-full blur-3xl pointer-events-none z-[1]" />

        {/* Seamless bottom fade into skyblue-white */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#F0F7FD] from-10% via-[#F0F7FD]/90 via-35% via-white/50 via-70% to-transparent pointer-events-none z-[1]" />
      </div>

      {/* Main Hero Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-32 pb-20 flex flex-col justify-center min-h-[88vh]">
        {/* Left Side Content Composition — Matching Approved Parkora Visual Exactly */}
        <div className="max-w-2xl text-left">
          {/* Main Headline - Oversized Heading: Syne (700-800) */}
          <h1 className="font-oversized text-[2.5rem] sm:text-5xl md:text-[3.4rem] lg:text-[4rem] tracking-[-0.03em] leading-[1.08] select-none">
            <span className="block font-bold text-[#272A32] mb-1.5 sm:mb-2">
              You drive.
            </span>
            <span className="block font-extrabold text-[#080808]">
              We&apos;ve got
            </span>
            <span
              ref={spaceLineRef}
              aria-label="the space."
              className="block font-extrabold text-[#FF5915]"
            >
              {SPACE_CHARS.map((char, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  style={shouldAnimateSpace ? INITIAL_CHAR_STYLE : undefined}
                  className="hero-space-char"
                >
                  {char}
                </span>
              ))}
            </span>
          </h1>

          {/* Primary CTA Buttons - Navigation and Buttons: Inter */}
          <div className="mt-16 flex flex-wrap items-center gap-4 sm:gap-5 font-btn">
            <Link
              to="/find-parking"
              className="group inline-flex items-center justify-center space-x-2.5 px-8 py-3.5 rounded-full bg-[#080808] text-white font-btn font-semibold text-base transition-all duration-300 hover:bg-[#272A32] hover:shadow-lg hover:-translate-y-0.5"
            >
              <span>Find Parking</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              to="/list-space"
              className="inline-flex items-center justify-center space-x-2 px-8 py-3.5 rounded-full border border-[#BAE6FD]/80 bg-white/90 hover:bg-white text-[#080808] font-btn font-semibold text-base backdrop-blur-md transition-all duration-300 hover:border-[#38BDF8] hover:-translate-y-0.5 shadow-sm"
            >
              <span>List Your Space</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
