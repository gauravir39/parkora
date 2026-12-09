/**
 * Parkora Motion and Design Settings
 * Centralized configuration for animations, timing, easing, and brand tokens
 */

export const MOTION = {
  // Brand Color Palette (Warm Champagne Gold & Obsidian)
  colors: {
    coolgrey: '#E7E5E0',
    lavendergrey: '#D6D3CD',
    black: '#111113',
    gold: '#F59E0B',
    goldBright: '#FACC15',
    charcoal: '#57534E',
    amberDark: '#B45309',
    white: '#FFFFFF',
    glow: 'rgba(245, 158, 11, 0.30)',
    glowSubtle: 'rgba(17, 17, 19, 0.14)'
  },

  // Intro Animation Timing (seconds)
  intro: {
    particleCount: 500,
    gatherDuration: 2.2,
    lightSweepDuration: 1.0,
    wordmarkDelay: 2.8,
    taglineDelay: 3.4,
    totalDuration: 4.8,
    fadeOutDuration: 0.8
  },

  // Easing presets for GSAP
  ease: {
    smooth: 'power2.out',
    cinematic: 'power3.inOut',
    elastic: 'elastic.out(1, 0.75)',
    sharp: 'expo.out'
  },

  // Micro-interaction durations
  transitions: {
    fast: 0.2,
    normal: 0.35,
    slow: 0.6
  }
};
