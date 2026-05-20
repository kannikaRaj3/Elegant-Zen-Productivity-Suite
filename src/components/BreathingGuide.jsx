import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RefreshCw } from 'lucide-react';

const PHASES = [
  { name: 'Inhale', text: 'Breathe in slowly...', color: 'var(--color-accent-sage)', duration: 4 },
  { name: 'Hold', text: 'Hold your breath...', color: 'var(--color-accent-ochre)', duration: 4 },
  { name: 'Exhale', text: 'Release slowly...', color: 'var(--color-accent-terracotta)', duration: 4 },
  { name: 'Hold', text: 'Rest and hold...', color: 'var(--color-text-muted)', duration: 4 }
];

export default function BreathingGuide() {
  const [isActive, setIsActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);

  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  
  // High-precision tracking for smooth wave animation
  const phaseProgressRef = useRef(0); // 0 to 1 within the current second/phase
  const currentPhaseRef = useRef(0);
  const secondsLeftRef = useRef(4);
  const timeAccumulatorRef = useRef(0);

  // Synchronize refs with state so the requestAnimationFrame always has fresh values
  useEffect(() => {
    currentPhaseRef.current = phaseIndex;
  }, [phaseIndex]);

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  // Handle Box Breathing Timer Logic
  useEffect(() => {
    let timer = null;
    if (isActive) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Move to next phase
            setPhaseIndex((prevIndex) => {
              const nextIndex = (prevIndex + 1) % PHASES.length;
              if (nextIndex === 0) {
                setCompletedCycles((c) => c + 1);
              }
              return nextIndex;
            });
            return PHASES[(phaseIndex + 1) % PHASES.length].duration;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, phaseIndex]);

  // Reset breathing cycle
  const handleReset = () => {
    setIsActive(false);
    setPhaseIndex(0);
    setSecondsLeft(PHASES[0].duration);
    setCompletedCycles(0);
  };

  // Canvas Drawing & Animating Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Set up canvas sizing for High DPI/Retina displays
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Render loop
    const render = () => {
      const width = canvas.width / window.devicePixelRatio;
      const height = canvas.height / window.devicePixelRatio;

      // Clear with background color matching Linen theme
      ctx.clearRect(0, 0, width, height);

      // Interpolate progress within the current phase
      // In a 4 second phase, we can compute total elapsed progress
      // using the countdown seconds and an incrementing time tracker
      timeAccumulatorRef.current += 0.015; // standard speed increment

      const currentPhase = PHASES[currentPhaseRef.current];
      const duration = currentPhase.duration;
      const elapsedInPhase = duration - secondsLeftRef.current;
      
      // Target amplitude & speed factors based on phase
      let targetAmplitude = 25;
      let targetSpeed = 0.02;
      let waveColor = 'rgba(122, 139, 123, 0.4)'; // Sage

      if (currentPhaseRef.current === 0) {
        // Inhale: Amplitude rises from 15 to 55, speed is active
        const progress = (elapsedInPhase + (timeAccumulatorRef.current % 1)) / duration;
        targetAmplitude = 15 + Math.min(progress, 1) * 40;
        targetSpeed = 0.025;
        waveColor = 'rgba(122, 139, 123, 0.35)'; // Sage
      } else if (currentPhaseRef.current === 1) {
        // Hold Full: Amplitude stays high (55), speed is very slow ripples
        targetAmplitude = 55;
        targetSpeed = 0.005;
        waveColor = 'rgba(197, 160, 89, 0.35)'; // Muted Ochre
      } else if (currentPhaseRef.current === 2) {
        // Exhale: Amplitude sinks from 55 to 15, speed is active
        const progress = (elapsedInPhase + (timeAccumulatorRef.current % 1)) / duration;
        targetAmplitude = 55 - Math.min(progress, 1) * 40;
        targetSpeed = 0.025;
        waveColor = 'rgba(200, 122, 83, 0.35)'; // Terracotta
      } else {
        // Hold Empty: Amplitude stays low (15), speed is very slow
        targetAmplitude = 15;
        targetSpeed = 0.004;
        waveColor = 'rgba(107, 104, 100, 0.25)'; // Muted Slate
      }

      if (!isActive) {
        // Stopped state: calm static wave
        targetAmplitude = 18;
        targetSpeed = 0.008;
        waveColor = 'rgba(107, 104, 100, 0.2)';
      }

      // Draw multi-layered sine wave layers
      drawWave(ctx, width, height, targetAmplitude, targetSpeed, waveColor, 0, 1.0);
      drawWave(ctx, width, height, targetAmplitude * 0.7, targetSpeed * 1.3, waveColor, Math.PI / 3, 0.6);
      drawWave(ctx, width, height, targetAmplitude * 0.4, targetSpeed * 0.7, waveColor, Math.PI / 1.5, 0.3);

      animationRef.current = requestAnimationFrame(render);
    };

    const drawWave = (ctx, w, h, amplitude, speedFactor, colorString, phaseOffset, opacityCoeff) => {
      ctx.save();
      ctx.beginPath();
      
      const midY = h / 2 + 10;
      ctx.moveTo(0, h);
      
      // Calculate coordinates across the width
      for (let x = 0; x <= w; x += 5) {
        // Sine formula: y = sin(x * frequency + shift) * amplitude + verticalMidpoint
        const frequency = 0.008;
        const shift = timeAccumulatorRef.current * speedFactor * 100 + phaseOffset;
        const y = Math.sin(x * frequency + shift) * amplitude + midY;
        ctx.lineTo(x, y);
      }
      
      ctx.lineTo(w, h);
      ctx.closePath();
      
      // Set gradients
      const grad = ctx.createLinearGradient(0, midY - 60, 0, h);
      // Construct colored gradient
      grad.addColorStop(0, colorString);
      grad.addColorStop(1, 'rgba(249, 248, 246, 0.9)');
      
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isActive]);

  const activePhase = PHASES[phaseIndex];

  return (
    <div className="zen-card fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '340px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-accent-sage)', fontWeight: '500' }}>Mindfulness</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '0.2rem' }}>Box Breathing</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={() => setIsActive(!isActive)} 
            className={isActive ? "zen-btn-primary" : "zen-btn"}
            style={{ 
              padding: '0.4rem 1rem', 
              fontSize: '0.8rem',
              background: isActive ? 'var(--color-text)' : 'transparent',
              color: isActive ? 'var(--color-bg)' : 'var(--color-text)'
            }}
          >
            {isActive ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
            {isActive ? 'Pause' : 'Start'}
          </button>
          <button 
            onClick={handleReset} 
            className="zen-btn-icon" 
            style={{ width: '30px', height: '30px' }}
            aria-label="Reset Breathing"
          >
            <RefreshCw size={12} />
          </button>
        </div>
      </div>

      {/* Main Breathing Visual Container */}
      <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '200px' }}>
        {/* Wave Animation Canvas Background */}
        <canvas 
          ref={canvasRef} 
          style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%',
            zIndex: 1,
            pointerEvents: 'none'
          }} 
        />

        {/* HUD Overlay (Instructions & Cycle Counter) */}
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Cycle Count HUD */}
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
              Cycle: {completedCycles}
            </span>

            {/* Main Phase Instruction */}
            <span 
              style={{ 
                fontSize: '2.5rem', 
                fontFamily: 'var(--font-serif)', 
                fontWeight: '500', 
                color: activePhase.color, 
                transition: 'color 0.4s ease',
                lineHeight: 1
              }}
            >
              {activePhase.name}
            </span>

            {/* Secondary instruction descriptor */}
            <span style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginTop: '0.4rem', height: '20px' }}>
              {isActive ? activePhase.text : 'Find a comfortable position & tap Start'}
            </span>
          </div>
        </div>

        {/* Floating Timer Bubble */}
        <div style={{ position: 'relative', zIndex: 2, alignSelf: 'center', marginBottom: '0.8rem' }}>
          <div 
            style={{ 
              width: '42px', 
              height: '42px', 
              borderRadius: '50%', 
              border: `1.5px solid ${isActive ? activePhase.color : 'var(--color-border)'}`,
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontWeight: 500,
              fontSize: '1.1rem',
              color: isActive ? activePhase.color : 'var(--color-text-muted)',
              background: 'rgba(249, 248, 246, 0.8)',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.4s ease'
            }}
          >
            {isActive ? secondsLeft : '4'}
          </div>
        </div>
      </div>
    </div>
  );
}
