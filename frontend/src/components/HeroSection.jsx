import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Play, Pause, RotateCcw } from 'lucide-react';
import gsap from 'gsap';
import { useTheme } from '../context/ThemeContext';

let hasPlayedSpaceReveal = false;
let hasPlayedHeroVideoThisLoad = false;

export default function HeroSection() {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const spaceLineRef = useRef(null);
  const contentRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const isInViewRef = useRef(true);
  const hasEndedRef = useRef(false);
  const userPausedRef = useRef(false);
  const introDoneRef = useRef(
    typeof window !== 'undefined' && Boolean(sessionStorage.getItem('parkora_intro_played'))
  );

  const [shouldAnimateSpace, setShouldAnimateSpace] = useState(
    () =>
      typeof window !== 'undefined' &&
      !hasPlayedSpaceReveal &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const attemptPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!introDoneRef.current || !isInViewRef.current || hasEndedRef.current || userPausedRef.current) {
      return;
    }
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, []);

  // Coordinate video readiness, intro completion, and viewport visibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const parkOnFinalFrame = () => {
      if (video.duration && !Number.isNaN(video.duration)) {
        video.currentTime = Math.max(0, video.duration - 0.08);
      }
      video.pause();
      hasEndedRef.current = true;
      setHasEnded(true);
      setIsPlaying(false);
      setIsReady(true);
    };

    if (prefersReducedMotion || hasPlayedHeroVideoThisLoad) {
      if (video.readyState >= 1) {
        parkOnFinalFrame();
      } else {
        video.addEventListener('loadedmetadata', parkOnFinalFrame, { once: true });
      }
    } else {
      const handleCanPlay = () => {
        setIsReady(true);
        attemptPlay();
      };

      if (video.readyState >= 3) {
        handleCanPlay();
      } else {
        video.addEventListener('canplaythrough', handleCanPlay, { once: true });
        video.addEventListener('loadeddata', handleCanPlay, { once: true });
      }
    }

    // Poll briefly until ParticleIntro marks completion so video starts right as hero appears
    let introPoll = null;
    if (!introDoneRef.current) {
      introPoll = window.setInterval(() => {
        if (sessionStorage.getItem('parkora_intro_played')) {
          introDoneRef.current = true;
          window.clearInterval(introPoll);
          if (!hasEndedRef.current) {
            attemptPlay();
          }
        }
      }, 120);
    }

    // Pause video decoding when scrolled out of Hero viewport to prevent scroll lag
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          if (!video.paused) {
            video.pause();
            setIsPlaying(false);
          }
        } else if (!hasEndedRef.current && !userPausedRef.current) {
          attemptPlay();
        }
      },
      { threshold: 0.25 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (introPoll) window.clearInterval(introPoll);
      observer.disconnect();
    };
  }, [attemptPlay]);

  const handleVideoEnded = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
    }
    hasPlayedHeroVideoThisLoad = true;
    hasEndedRef.current = true;
    setHasEnded(true);
    setIsPlaying(false);
  };

  const handlePlaybackToggle = () => {
    const video = videoRef.current;
    if (!video) return;

    if (hasEndedRef.current) {
      // Replay smoothly from the beginning
      hasEndedRef.current = false;
      userPausedRef.current = false;
      setHasEnded(false);
      video.currentTime = 0;
      const p = video.play();
      if (p !== undefined) {
        p.then(() => setIsPlaying(true)).catch(() => {});
      }
      return;
    }

    if (video.paused) {
      userPausedRef.current = false;
      const p = video.play();
      if (p !== undefined) {
        p.then(() => setIsPlaying(true)).catch(() => {});
      }
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  };

  // Smooth word/phrase reveal on "the space." without splitting characters (preserves crisp kerning)
  useEffect(() => {
    if (!shouldAnimateSpace) return;
    const el = spaceLineRef.current;
    if (!el) return;

    let pollId = null;
    let ctx = null;
    let started = false;
    let completed = false;

    const cleanup = () => {
      if (pollId !== null) {
        window.clearInterval(pollId);
        pollId = null;
      }
      document.removeEventListener('visibilitychange', tryStart);
    };

    const runAnimation = () => {
      if (started) return;
      started = true;
      cleanup();

      ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            delay: 0.2,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            onComplete: () => {
              completed = true;
              hasPlayedSpaceReveal = true;
              setShouldAnimateSpace(false);
            },
          }
        );
      }, el);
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
      pollId = window.setInterval(tryStart, 120);
    }

    return () => {
      cleanup();
      if (ctx && !completed) ctx.revert();
    };
  }, [shouldAnimateSpace]);

  // RAF-throttled subtle hero parallax (only while Hero is visible)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = null;
    const updateParallax = () => {
      rafId = null;
      if (!contentRef.current) return;
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      const clamped = Math.min(y, 480);
      contentRef.current.style.transform = `translate3d(0, ${clamped * 0.12}px, 0)`;
      contentRef.current.style.opacity = `${Math.max(0.25, 1 - clamped / 560)}`;
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`relative w-full h-screen min-h-[700px] overflow-hidden transition-colors duration-300 ${
        isDark
          ? 'flex items-center bg-[#09090B]'
          : 'flex flex-col bg-[#FAF9F5] pt-20 pb-5 px-4 sm:px-6 lg:px-8'
      }`}
    >
      {/* Inner Cinema Stage: full-bleed in Dark Mode, cleanly framed architectural stage in Light Mode */}
      <div
        className={`relative w-full flex items-center overflow-hidden bg-[#09090B] ${
          isDark
            ? 'h-full'
            : 'flex-1 max-w-[1440px] mx-auto rounded-[2rem] border border-[#E7E5E0] shadow-[0_24px_64px_rgba(17,17,19,0.14)]'
        }`}
      >
        {/* Hardware-accelerated garage video (zero runtime CSS filter lag, zero yellow haze) */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#09090B]">
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={handleVideoEnded}
            poster="/hero-garage-clean.png"
            style={{
              transform: 'translateZ(0)',
              backfaceVisibility: 'hidden',
            }}
            className={`w-full h-full object-cover object-center lg:object-right pointer-events-none transition-opacity duration-500 ${
              isReady ? 'opacity-100' : 'opacity-90'
            }`}
          >
            <source src="/Parkora_Cinematic.mp4" type="video/mp4" />
            <source src="/Parkora_Cinematic.webm" type="video/webm" />
          </video>

          {/* Left-only directional dark gradient: keeps headline sharp while leaving the car 100% clear */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] from-0% via-[#09090B]/80 via-38% to-transparent to-72% pointer-events-none z-[1]" />

          {/* Subtle top scrim */}
          {isDark && (
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#09090B]/70 to-transparent pointer-events-none z-[1]" />
          )}

          {/* Bottom dark melt in Dark Mode (clean crisp frame edge in Light Mode) */}
          <div
            className={`absolute bottom-0 left-0 right-0 pointer-events-none z-[1] ${
              isDark
                ? 'h-36 bg-gradient-to-t from-[#09090B] via-[#09090B]/65 to-transparent'
                : 'h-24 bg-gradient-to-t from-[#09090B]/65 to-transparent'
            }`}
          />
        </div>

        {/* Spacious Left Hero Typography & CTAs */}
        <div
          className={`relative z-10 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 flex flex-col justify-center ${
            isDark ? 'pt-24 pb-16' : 'py-12'
          }`}
        >
          <div ref={contentRef} className="max-w-2xl text-left will-change-transform">
            <h1 className="font-oversized text-[3rem] sm:text-[4rem] md:text-[4.5rem] lg:text-[5rem] xl:text-[5.35rem] tracking-[-0.03em] leading-[1.08] select-none space-y-2 sm:space-y-3">
              <span className="block font-semibold text-white/75">
                You drive.
              </span>
              <span className="block font-extrabold text-white">
                We&apos;ve got
              </span>
              <span
                ref={spaceLineRef}
                style={shouldAnimateSpace ? { opacity: 0 } : undefined}
                className="block font-extrabold text-[#FACC15]"
              >
                the space.
              </span>
            </h1>

            <p className="mt-7 sm:mt-8 text-lg sm:text-xl text-zinc-300 font-sans max-w-lg font-normal leading-relaxed">
              Private residential bays. Booked in seconds.
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-11 sm:mt-12 flex flex-wrap items-center gap-4 sm:gap-5 font-btn">
              <Link
                to="/find-parking"
                className="btn-sweep group inline-flex items-center justify-center space-x-2.5 px-9 py-4 rounded-full bg-[#FACC15] text-[#111113] font-btn font-semibold text-base transition-all duration-300 hover:bg-[#FDE047] hover:shadow-[0_14px_36px_rgba(250,204,21,0.32)] hover:-translate-y-0.5"
              >
                <span>Find Parking</span>
                <ArrowUpRight className="w-4 h-4 text-[#111113] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                to="/list-space"
                className="inline-flex items-center justify-center space-x-2 px-9 py-4 rounded-full border border-white/20 bg-white/[0.07] hover:bg-white/[0.14] text-white font-btn font-semibold text-base backdrop-blur-md transition-all duration-300 hover:border-[#FACC15]/60 hover:-translate-y-0.5"
              >
                <span>List Your Space</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Discrete Video Playback Control (Pause / Play / Replay) */}
        <button
          type="button"
          onClick={handlePlaybackToggle}
          aria-label={hasEnded ? 'Replay hero video' : isPlaying ? 'Pause hero video' : 'Play hero video'}
          className="absolute bottom-6 sm:bottom-8 right-6 sm:right-10 z-20 inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#141417]/80 hover:bg-[#1C1C21] border border-white/[0.12] hover:border-[#FACC15]/50 text-xs font-nav font-medium text-zinc-300 hover:text-white backdrop-blur-md transition-all duration-200 shadow-lg"
        >
          {hasEnded ? (
            <>
              <RotateCcw className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>Replay</span>
            </>
          ) : isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>Play</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
