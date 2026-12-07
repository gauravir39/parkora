/**
 * Parkora Motion and Design Settings
 * Centralized configuration for animations, timing, easing, and brand tokens
 */

export const MOTION = {
  // Brand Color Palette
  colors: {
    coolgrey: '#D5DCE2',
    lavendergrey: '#C3C5DE',
    black: '#080808',
    orange: '#FF5915',
    indigopurple: '#5550E9',
    charcoal: '#272A32',
    yellow: '#FFD044',
    white: '#FFFFFF',
    glow: 'rgba(85, 80, 233, 0.35)',
    glowCyan: 'rgba(255, 89, 21, 0.25)'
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
