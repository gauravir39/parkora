import { useState, useEffect } from 'react';

/**
 * Smoothly animates a numeric KPI value from 0 to targetValue.
 */
export function useCountUp(targetValue, duration = 700) {
  const numericTarget = Number(targetValue) || 0;
  const [displayValue, setDisplayValue] = useState(numericTarget);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(numericTarget);
      return;
    }

    if (numericTarget === 0) {
      setDisplayValue(0);
      return;
    }

    let frameId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(numericTarget * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(numericTarget);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [numericTarget, duration]);

  return displayValue;
}
