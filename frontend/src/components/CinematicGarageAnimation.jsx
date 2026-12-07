import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

export default function CinematicGarageAnimation() {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Load the clean approved garage background plate
    const bgImage = new Image();
    bgImage.src = '/hero-garage-clean.png';
    let bgLoaded = false;
    bgImage.onload = () => {
      bgLoaded = true;
    };

    // Animation progress (0 to 1 over ~12 seconds)
    let startTime = performance.now();
    const CYCLE_DURATION = 12000; // 12 seconds loop

    const render = (currentTime) => {
      if (!isPlaying) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const elapsed = (currentTime - startTime) % CYCLE_DURATION;
      const progress = elapsed / CYCLE_DURATION; // 0.0 to 1.0

      ctx.clearRect(0, 0, width, height);

      // 1. Draw approved background plate
      if (bgLoaded) {
        // Draw background maintaining aspect ratio cover
        const bgRatio = bgImage.width / bgImage.height;
        const canvasRatio = width / height;
        let drawW, drawH, drawX, drawY;

        if (canvasRatio > bgRatio) {
          drawW = width;
          drawH = width / bgRatio;
          drawX = 0;
          drawY = (height - drawH) / 2;
        } else {
          drawH = height;
          drawW = height * bgRatio;
          drawX = (width - drawW) / 2;
          drawY = 0;
        }
        ctx.drawImage(bgImage, drawX, drawY, drawW, drawH);
      } else {
        // Fallback dark midnight gradient
        const bgGrad = ctx.createLinearGradient(0, 0, width, height);
        bgGrad.addColorStop(0, '#081426');
        bgGrad.addColorStop(0.7, '#0b192e');
        bgGrad.addColorStop(1, '#050c18');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Dynamic garage overhead lighting flicker
      const flicker = Math.sin(currentTime * 0.005) * 0.04 + 0.96;
      ctx.save();
      const ceilLightGrad = ctx.createRadialGradient(
        width * 0.65, height * 0.15, 10,
        width * 0.65, height * 0.35, width * 0.4
      );
      ceilLightGrad.addColorStop(0, `rgba(255, 255, 255, ${0.12 * flicker})`);
      ceilLightGrad.addColorStop(0.5, `rgba(133, 159, 194, ${0.06 * flicker})`);
      ceilLightGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ceilLightGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Target Bay B2 Coordinates (Right side of garage)
      const bayCenterX = width * 0.68;
      const bayCenterY = height * 0.72;

      // 2. Compute Car Motion & Parking Path
      // Trajectory: Enters from far right, moves along driveway, steers smoothly, and parks in Bay B2.
      let carX, carY, carAngle, carSpeed, steerAngle, headlightIntensity, taillightIntensity;

      if (progress < 0.30) {
        // Stage 1: Cruising along driveway from right towards center (0.0 to 0.30)
        const p1 = progress / 0.30;
        const easeP1 = Math.pow(p1, 0.9);
        carX = width * 1.15 - easeP1 * (width * 0.38); // from 1.15 to 0.77
        carY = height * 0.82;
        carAngle = Math.PI; // pointing left
        steerAngle = 0;
        headlightIntensity = 1.0;
        taillightIntensity = 0.3;
      } else if (progress < 0.60) {
        // Stage 2: Steering curve into Bay B2 (0.30 to 0.60)
        const p2 = (progress - 0.30) / 0.30;
        const smoothP2 = p2 * p2 * (3 - 2 * p2); // smoothstep
        // Arc from (width * 0.77, height * 0.82) to (bayCenterX, bayCenterY)
        const startX = width * 0.77;
        const startY = height * 0.82;
        carX = startX + (bayCenterX - startX) * smoothP2;
        carY = startY + (bayCenterY - startY) * smoothP2;
        // Turn from Math.PI (180deg) to parking heading (~215deg / 3.75 rad)
        carAngle = Math.PI + smoothP2 * 0.55;
        steerAngle = Math.sin(smoothP2 * Math.PI) * 0.35;
        headlightIntensity = 1.0;
        taillightIntensity = 0.4 + Math.sin(p2 * Math.PI) * 0.4; // subtle braking
      } else if (progress < 0.85) {
        // Stage 3: Perfectly parked in Bay B2, resting smoothly (0.60 to 0.85)
        carX = bayCenterX;
        carY = bayCenterY;
        carAngle = Math.PI + 0.55;
        steerAngle = 0;
        // Headlights dim slightly to park mode
        const p3 = (progress - 0.60) / 0.25;
        headlightIntensity = Math.max(0.4, 1.0 - p3 * 0.6);
        taillightIntensity = 0.2;
      } else {
        // Stage 4: Engine off / parking light pulse, ready for next loop (0.85 to 1.0)
        carX = bayCenterX;
        carY = bayCenterY;
        carAngle = Math.PI + 0.55;
        steerAngle = 0;
        headlightIntensity = 0.35;
        // Subtle hazard pulse
        const pulse = Math.sin((progress - 0.85) * 40) > 0.5 ? 0.9 : 0.1;
        taillightIntensity = 0.2 + pulse * 0.4;
      }

      // Car Dimensions (photorealistic executive sedan scale)
      const carScale = Math.min(width, height) / 900;
      const carLength = 170 * carScale;
      const carWidth = 74 * carScale;

      ctx.save();
      ctx.translate(carX, carY);
      ctx.rotate(carAngle);

      // --- 3. Realistic Headlight Beams & Volumetric Floor Reflections ---
      if (headlightIntensity > 0.05) {
        ctx.save();
        // Left Headlight Beam
        const leftBeamGrad = ctx.createRadialGradient(
          -carLength * 0.48, -carWidth * 0.35, 2,
          -carLength * 1.8, -carWidth * 0.8, carLength * 2.2
        );
        leftBeamGrad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * headlightIntensity})`);
        leftBeamGrad.addColorStop(0.2, `rgba(180, 215, 255, ${0.45 * headlightIntensity})`);
        leftBeamGrad.addColorStop(0.6, `rgba(133, 159, 194, ${0.15 * headlightIntensity})`);
        leftBeamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = leftBeamGrad;
        ctx.beginPath();
        ctx.moveTo(-carLength * 0.48, -carWidth * 0.35);
        ctx.lineTo(-carLength * 2.6, -carWidth * 1.4);
        ctx.lineTo(-carLength * 2.6, carWidth * 0.2);
        ctx.closePath();
        ctx.fill();

        // Right Headlight Beam
        const rightBeamGrad = ctx.createRadialGradient(
          -carLength * 0.48, carWidth * 0.35, 2,
          -carLength * 1.8, carWidth * 0.8, carLength * 2.2
        );
        rightBeamGrad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * headlightIntensity})`);
        rightBeamGrad.addColorStop(0.2, `rgba(180, 215, 255, ${0.45 * headlightIntensity})`);
        rightBeamGrad.addColorStop(0.6, `rgba(133, 159, 194, ${0.15 * headlightIntensity})`);
        rightBeamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = rightBeamGrad;
        ctx.beginPath();
        ctx.moveTo(-carLength * 0.48, carWidth * 0.35);
        ctx.lineTo(-carLength * 2.6, -carWidth * 0.2);
        ctx.lineTo(-carLength * 2.6, carWidth * 1.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // --- 4. Red Taillight Ground Glow ---
      if (taillightIntensity > 0.05) {
        ctx.save();
        const tailGlow = ctx.createRadialGradient(
          carLength * 0.5, 0, 5,
          carLength * 0.8, 0, carLength * 0.9
        );
        tailGlow.addColorStop(0, `rgba(244, 63, 94, ${0.7 * taillightIntensity})`);
        tailGlow.addColorStop(0.4, `rgba(225, 29, 72, ${0.3 * taillightIntensity})`);
        tailGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = tailGlow;
        ctx.fillRect(carLength * 0.4, -carWidth * 1.2, carLength * 1.2, carWidth * 2.4);
        ctx.restore();
      }

      // --- 5. Car Body Shadow on Concrete Floor ---
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 18 * carScale;
      ctx.shadowOffsetY = 6 * carScale;
      ctx.fillStyle = 'rgba(5, 10, 18, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-carLength * 0.52, -carWidth * 0.52, carLength * 1.04, carWidth * 1.04, 16 * carScale);
      ctx.fill();
      ctx.restore();

      // --- 6. Photorealistic Metallic Sedan Body ---
      ctx.save();
      // Metallic Silver/Grey Body Gradient
      const bodyGrad = ctx.createLinearGradient(
        -carLength * 0.5, -carWidth * 0.5,
        carLength * 0.5, carWidth * 0.5
      );
      bodyGrad.addColorStop(0, '#5a6577');
      bodyGrad.addColorStop(0.2, '#8fa0b5'); // Specular highlight line
      bodyGrad.addColorStop(0.5, '#404a58');
      bodyGrad.addColorStop(0.8, '#69778a');
      bodyGrad.addColorStop(1, '#333b47');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      // Aerodynamic sedan silhouette
      ctx.roundRect(-carLength * 0.5, -carWidth * 0.48, carLength, carWidth * 0.96, [22 * carScale, 14 * carScale, 14 * carScale, 22 * carScale]);
      ctx.fill();

      // Roof & Tinted Windshield
      ctx.fillStyle = '#111823'; // Dark tinted glass
      ctx.beginPath();
      ctx.roundRect(-carLength * 0.22, -carWidth * 0.38, carLength * 0.55, carWidth * 0.76, 8 * carScale);
      ctx.fill();

      // Panoramic Glass Highlights
      const glassGrad = ctx.createLinearGradient(-carLength * 0.2, -carWidth * 0.3, carLength * 0.3, carWidth * 0.3);
      glassGrad.addColorStop(0, 'rgba(133, 159, 194, 0.35)');
      glassGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
      glassGrad.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.roundRect(-carLength * 0.18, -carWidth * 0.34, carLength * 0.48, carWidth * 0.68, 6 * carScale);
      ctx.fill();

      // Hood Contours & Creases
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.2 * carScale;
      ctx.beginPath();
      ctx.moveTo(-carLength * 0.48, -carWidth * 0.28);
      ctx.lineTo(-carLength * 0.22, -carWidth * 0.32);
      ctx.moveTo(-carLength * 0.48, carWidth * 0.28);
      ctx.lineTo(-carLength * 0.22, carWidth * 0.32);
      ctx.stroke();

      // LED Headlight Fixtures (Glowing crystal lenses)
      ctx.fillStyle = headlightIntensity > 0.5 ? '#FFFFFF' : 'rgba(180, 215, 255, 0.7)';
      ctx.shadowColor = '#FFFFFF';
      ctx.shadowBlur = 8 * carScale;
      ctx.beginPath();
      ctx.ellipse(-carLength * 0.47, -carWidth * 0.38, 4 * carScale, 9 * carScale, 0.2, 0, Math.PI * 2);
      ctx.ellipse(-carLength * 0.47, carWidth * 0.38, 4 * carScale, 9 * carScale, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Red LED Taillight Fixtures
      ctx.fillStyle = taillightIntensity > 0.3 ? '#ff2b56' : '#991122';
      ctx.shadowColor = '#ff2b56';
      ctx.shadowBlur = 10 * carScale * taillightIntensity;
      ctx.beginPath();
      ctx.rect(carLength * 0.48, -carWidth * 0.42, 3 * carScale, 14 * carScale);
      ctx.rect(carLength * 0.48, carWidth * 0.42 - 14 * carScale, 3 * carScale, 14 * carScale);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Side Mirrors
      ctx.fillStyle = '#404a58';
      ctx.fillRect(-carLength * 0.2, -carWidth * 0.54, 7 * carScale, 5 * carScale);
      ctx.fillRect(-carLength * 0.2, carWidth * 0.54 - 5 * carScale, 7 * carScale, 5 * carScale);

      ctx.restore(); // restore car rotation & translate

      // 7. Subtle Vignette Overlay for Crisp Stationary Text Contrast
      ctx.save();
      const leftVignette = ctx.createLinearGradient(0, 0, width * 0.55, 0);
      leftVignette.addColorStop(0, 'rgba(8, 20, 38, 0.95)');
      leftVignette.addColorStop(0.5, 'rgba(8, 20, 38, 0.75)');
      leftVignette.addColorStop(0.85, 'rgba(8, 20, 38, 0.25)');
      leftVignette.addColorStop(1, 'rgba(8, 20, 38, 0)');
      ctx.fillStyle = leftVignette;
      ctx.fillRect(0, 0, width * 0.6, height);
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying]);

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none">
      {/* 60fps Real-Time Automotive Canvas Animation Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block object-cover" />

      {/* Discrete Live Animation Status Pill */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center space-x-2 px-3 py-1.5 rounded-full border border-amber-300 bg-amber-50/90 backdrop-blur-md text-[11px] font-mono text-stone-800 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-amber-600 animate-ping" />
        <span>CINEMATIC GARAGE SIMULATION • 60 FPS</span>
        <button
          onClick={handleTogglePlay}
          className="ml-2 p-1 rounded-full hover:bg-amber-200/60 text-black transition-colors"
          title={isPlaying ? 'Pause Animation' : 'Play Animation'}
        >
          {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        </button>
      </div>
    </div>
  );
}
