import React from 'react';

/**
 * Interactive card surface with 60fps CSS-variable cursor spotlight
 * and tactile hover lift.
 */
export default function SpotlightCard({ children, className = '', onClick, ...props }) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className={`spotlight-card transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
