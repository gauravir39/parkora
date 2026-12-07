import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MOTION } from '../animations/motionSettings';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function ParticleIntro({ onComplete, forcePlay = false }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const taglineRef = useRef(null);
  const [skipped, setSkipped] = useState(() => !forcePlay && Boolean(sessionStorage.getItem('parkora_intro_played')));

  useEffect(() => {
    // Respect reduced-motion preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasPlayedThisSession = sessionStorage.getItem('parkora_intro_played');

    if ((hasPlayedThisSession && !forcePlay) || prefersReducedMotion || (window.location.pathname !== '/' && !forcePlay)) {
      setSkipped(true);
      if (onComplete) onComplete();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      buildLogoTargets();
    };
    window.addEventListener('resize', handleResize);

    // Particle storage
    const particles = [];
    const PARTICLE_COUNT = MOTION.intro.particleCount;

    // Generate targets for geometric letter 'P' monogram
    let targets = [];
    function buildLogoTargets() {
      targets = [];
      const centerX = width / 2;
      const centerY = height / 2 - 40;
      const scale = Math.min(width, height) < 640 ? 0.75 : 1.1;

      // 1. Vertical spine of P: x from -55 to -25, y from -110 to 110
      for (let y = -110; y <= 110; y += 7) {
        for (let x = -55; x <= -20; x += 7) {
          targets.push({
            x: centerX + x * scale,
            y: centerY + y * scale,
            color: Math.random() > 0.4 ? '#FFFFFF' : '#FF5915'
          });
        }
      }

      // 2. Top horizontal bar of P: x from -20 to 35, y from -110 to -80
      for (let y = -110; y <= -80; y += 7) {
        for (let x = -20; x <= 35; x += 7) {
          targets.push({
            x: centerX + x * scale,
            y: centerY + y * scale,
            color: '#FFFFFF'
          });
        }
      }

      // 3. Middle horizontal bar of P: x from -20 to 35, y from -15 to 15
      for (let y = -15; y <= 15; y += 7) {
        for (let x = -20; x <= 35; x += 7) {
          targets.push({
            x: centerX + x * scale,
            y: centerY + y * scale,
            color: '#FFFFFF'
          });
        }
      }

      // 4. Curved loop of P (outer half circle): center at (35, -47.5), radius ~ 47.5
      for (let angle = -Math.PI / 2; angle <= Math.PI / 2; angle += 0.12) {
        for (let r = 32; r <= 55; r += 7) {
          const px = 25 + Math.cos(angle) * r;
          const py = -47.5 + Math.sin(angle) * r;
          targets.push({
            x: centerX + px * scale,
            y: centerY + py * scale,
            color: Math.random() > 0.3 ? '#5550E9' : '#FFFFFF'
          });
        }
      }
    }

    buildLogoTargets();

    // Initialize particles floating randomly in 3D-like organic space
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const target = targets[i % targets.length];
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.max(width, height) * 0.7 + 100;

      particles.push({
        x: width / 2 + Math.cos(angle) * dist,
        y: height / 2 + Math.sin(angle) * dist,
        targetX: target.x,
        targetY: target.y,
        baseColor: target.color,
        size: Math.random() * 2.2 + 1.2,
        alpha: Math.random() * 0.8 + 0.2,
        progress: 0,
        driftSpeed: Math.random() * 0.02 + 0.01,
        noiseSeed: Math.random() * 100,
        metallicBoost: 0
      });
    }

    // Animation state variables
    const animState = {
      progress: 0,
      sweepProgress: -1.2, // -1.2 to 1.5
      globalAlpha: 1
    };

    // GSAP Timeline for organic choreography
    const tl = gsap.timeline({
      onComplete: () => {
        handleFinish();
      }
    });

    // Step 1: Particles converge toward geometric monogram
    tl.to(animState, {
      progress: 1,
      duration: MOTION.intro.gatherDuration,
      ease: 'power3.out'
    });

    // Step 2: Metallic specular sweep across the monogram
    tl.to(animState, {
      sweepProgress: 1.5,
      duration: MOTION.intro.lightSweepDuration,
      ease: 'power2.inOut'
    }, '+=0.2');

    // Step 3: Reveal PARKORA wordmark
    tl.to(wordmarkRef.current, {
      opacity: 1,
      y: 0,
      letterSpacing: '0.28em',
      duration: 0.9,
      ease: 'power2.out'
    }, '-=0.5');

    // Step 4: Reveal Tagline
    tl.to(taglineRef.current, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out'
    }, '-=0.3');

    // Pause briefly to let user appreciate the formed logo & brand
    tl.to({}, { duration: 0.8 });

    // Step 5: Smoothly fade out into the cinematic hero
    tl.to(containerRef.current, {
      opacity: 0,
      duration: MOTION.intro.fadeOutDuration,
      ease: 'power2.inOut'
    });

    // Render loop
    let tick = 0;
    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);

      // Atmospheric background in brand palette
      const grad = ctx.createRadialGradient(width / 2, height / 2 - 40, 20, width / 2, height / 2, Math.max(width, height) * 0.7);
      grad.addColorStop(0, '#272A32');
      grad.addColorStop(0.35, '#15171C');
      grad.addColorStop(0.75, '#0E1013');
      grad.addColorStop(1, '#080808');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const pVal = animState.progress;
      const sweepX = (width / 2) + animState.sweepProgress * 150;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Organic float interpolation
        const currentTargetX = p.targetX + Math.sin(tick + p.noiseSeed) * 2;
        const currentTargetY = p.targetY + Math.cos(tick + p.noiseSeed) * 2;

        // Current coordinates based on progress
        const currentX = p.x + (currentTargetX - p.x) * pVal;
        const currentY = p.y + (currentTargetY - p.y) * pVal;

        // Calculate specular metallic sweep effect
        const distToSweep = Math.abs(currentX - sweepX);
        let sweepFactor = 0;
        if (animState.sweepProgress > -1.0 && animState.sweepProgress < 1.4) {
          sweepFactor = Math.max(0, 1 - distToSweep / 60);
        }

        // Particle Glow & Draw
        ctx.save();
        ctx.beginPath();
        ctx.arc(currentX, currentY, p.size * (1 + sweepFactor * 0.8), 0, Math.PI * 2);

        if (sweepFactor > 0.1) {
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, p.alpha + sweepFactor)})`;
          ctx.shadowColor = '#FFFFFF';
          ctx.shadowBlur = 12 * sweepFactor;
        } else {
          ctx.fillStyle = p.baseColor === '#FFFFFF'
            ? `rgba(255, 255, 255, ${p.alpha * pVal * 0.9 + 0.1})`
            : `rgba(85, 80, 233, ${p.alpha * pVal * 0.95 + 0.1})`;
          ctx.shadowColor = '#5550E9';
          ctx.shadowBlur = 4;
        }

        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    function handleFinish() {
      sessionStorage.setItem('parkora_intro_played', 'true');
      setSkipped(true);
      if (onComplete) onComplete();
    }

    // Keyboard support: Escape or Space to skip
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.code === 'Space') {
        tl.kill();
        handleFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      cancelAnimationFrame(animationFrameId);
      tl.kill();
    };
  }, [forcePlay, onComplete]);

  const handleSkip = () => {
    sessionStorage.setItem('parkora_intro_played', 'true');
    setSkipped(true);
    if (onComplete) onComplete();
  };

  if (skipped) return null;

  return (
    <div
      ref={containerRef}
      onClick={handleSkip}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#080808] via-[#272A32] to-[#080808] select-none overflow-hidden cursor-pointer"
      title="Click anywhere to skip intro"
    >
      {/* Background Canvas for Particle Monogram */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Typography Overlay Positioned below Monogram */}
      <div className="relative z-10 flex flex-col items-center text-center mt-36 pointer-events-none px-4">
        {/* PARKORA Wordmark - Main Heading: Space Grotesk */}
        <h1
          ref={wordmarkRef}
          className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-[0.2em] uppercase opacity-0 translate-y-4 transition-all duration-300 drop-shadow-[0_4px_24px_rgba(85,80,233,0.4)]"
          style={{ letterSpacing: '0.15em' }}
        >
          PARKORA
        </h1>

        {/* Tagline - Navigation and Buttons: Inter */}
        <p
          ref={taglineRef}
          className="mt-3 font-nav text-xs sm:text-sm md:text-base font-bold text-[#D5DCE2] uppercase tracking-[0.35em] opacity-0 translate-y-3"
        >
          Park smarter. Live freely.
        </p>
      </div>

      {/* Skip Button - Navigation and Buttons: Inter */}
      <button
        onClick={handleSkip}
        className="absolute top-6 right-6 z-20 flex items-center space-x-2 px-4 py-2 rounded-full border border-[#D5DCE2]/40 bg-white/10 hover:bg-white hover:text-[#080808] text-xs font-nav font-semibold tracking-wider text-white transition-all shadow-md backdrop-blur-md"
      >
        <span>SKIP INTRO</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>

      {/* Visual audio/lighting cue */}
      <div className="absolute bottom-6 left-6 flex items-center space-x-2 text-[11px] text-[#D5DCE2]/80 tracking-wider font-mono">
        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5915] animate-ping" />
        <span>PARKORA CINEMATIC EXPERIENCE</span>
      </div>
    </div>
  );
}
