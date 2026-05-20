import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Coffee, Target, Moon } from 'lucide-react';

const MODES = {
  focus: { name: 'Focus Interval', minutes: 25, color: 'var(--color-accent-terracotta)', icon: Target },
  shortBreak: { name: 'Short Rest', minutes: 5, color: 'var(--color-accent-sage)', icon: Coffee },
  longBreak: { name: 'Deep Rest', minutes: 15, color: 'var(--color-accent-ochre)', icon: Moon }
};

export default function PomodoroTimer() {
  const [mode, setMode] = useState('focus'); // focus, shortBreak, longBreak
  const [secondsRemaining, setSecondsRemaining] = useState(MODES.focus.minutes * 60);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  // Play gentle bell sound using Web Audio API
  const playBellChime = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextClass();
      
      // Node creation
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(440, ctx.currentTime); // Fundamental pitch
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, ctx.currentTime); // Harmonic octave
      
      gain1.gain.setValueAtTime(0.25, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);
      
      gain2.gain.setValueAtTime(0.08, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      
      osc1.start();
      osc2.start();
      
      osc1.stop(ctx.currentTime + 2.1);
      osc2.stop(ctx.currentTime + 2.1);
    } catch (e) {
      console.warn("Could not synthesize audio alert:", e);
    }
  };

  // Timer tick effects
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            playBellChime();
            // Automatically prompt next mode
            alertModeCompletion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, mode]);

  const alertModeCompletion = () => {
    // Basic modal notification helper
    const message = mode === 'focus' 
      ? 'Focus interval finished. Take a moment to relax.' 
      : 'Rest completed. Ready to focus again?';
    
    // Toggle modes automatically after OK
    setTimeout(() => {
      if (mode === 'focus') {
        changeMode('shortBreak');
      } else {
        changeMode('focus');
      }
    }, 100);
  };

  const changeMode = (newMode) => {
    setIsActive(false);
    setMode(newMode);
    setSecondsRemaining(MODES[newMode].minutes * 60);
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsRemaining(MODES[mode].minutes * 60);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const currentModeInfo = MODES[mode];
  const totalSeconds = currentModeInfo.minutes * 60;
  const progressRatio = secondsRemaining / totalSeconds;
  const ModeIcon = currentModeInfo.icon;

  return (
    <div className="zen-card fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
      {/* Mode selection tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(230, 227, 223, 0.4)', padding: '0.3rem', borderRadius: '24px', marginBottom: '2rem', width: '100%', maxWidth: '340px' }}>
        {Object.keys(MODES).map((m) => (
          <button
            key={m}
            onClick={() => changeMode(m)}
            style={{
              flex: 1,
              padding: '0.4rem 0.5rem',
              borderRadius: '20px',
              border: 'none',
              background: mode === m ? 'var(--color-card)' : 'transparent',
              color: mode === m ? MODES[m].color : 'var(--color-text-muted)',
              fontSize: '0.8rem',
              fontWeight: mode === m ? 500 : 400,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.3rem',
              boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1)'
            }}
          >
            {m === 'focus' && <Target size={12} />}
            {m === 'shortBreak' && <Coffee size={12} />}
            {m === 'longBreak' && <Moon size={12} />}
            <span style={{ textTransform: 'capitalize' }}>
              {m === 'shortBreak' ? 'Short Break' : m === 'longBreak' ? 'Long Break' : 'Focus'}
            </span>
          </button>
        ))}
      </div>

      {/* Timer circular display container */}
      <div style={{ position: 'relative', width: '220px', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem' }}>
        {/* SVG Progress Circle Background */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
          <circle 
            cx="110" 
            cy="110" 
            r="98" 
            fill="transparent" 
            stroke="var(--color-border)" 
            strokeWidth="2" 
          />
          <circle 
            cx="110" 
            cy="110" 
            r="98" 
            fill="transparent" 
            stroke={currentModeInfo.color} 
            strokeWidth="3.5" 
            strokeDasharray={2 * Math.PI * 98}
            strokeDashoffset={2 * Math.PI * 98 * (1 - progressRatio)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.3s linear, stroke 0.5s ease' }}
          />
        </svg>

        {/* Time Text display */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
          <ModeIcon size={20} style={{ color: currentModeInfo.color, marginBottom: '0.4rem', opacity: 0.8 }} />
          <span 
            style={{ 
              fontSize: '3.5rem', 
              fontFamily: 'var(--font-serif)', 
              lineHeight: 1, 
              color: 'var(--color-text)', 
              fontWeight: 'normal',
              letterSpacing: '-0.02em'
            }}
          >
            {formatTime(secondsRemaining)}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: '0.4rem' }}>
            {isActive ? 'Flowing' : 'Paused'}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
        <button 
          onClick={resetTimer}
          className="zen-btn-icon" 
          style={{ width: '42px', height: '42px' }}
          title="Reset timer"
        >
          <RotateCcw size={16} />
        </button>

        <button 
          onClick={toggleTimer}
          className="zen-btn-primary" 
          style={{ 
            padding: '0.75rem 2rem', 
            borderRadius: '24px', 
            background: 'var(--color-text)',
            color: 'var(--color-bg)',
            borderColor: 'var(--color-text)',
            fontSize: '0.95rem',
            fontWeight: 500,
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {isActive ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          {isActive ? 'Pause' : 'Start Session'}
        </button>

        <button 
          onClick={() => {
            // Jump to next logical step
            if (mode === 'focus') {
              changeMode('shortBreak');
            } else {
              changeMode('focus');
            }
          }}
          className="zen-btn-icon" 
          style={{ width: '42px', height: '42px' }}
          title="Skip interval"
        >
          <SkipForward size={16} />
        </button>
      </div>
    </div>
  );
}
