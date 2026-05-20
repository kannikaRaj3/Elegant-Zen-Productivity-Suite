import React, { useState, useEffect } from 'react';
import { Compass, Sparkles, RefreshCw, Feather } from 'lucide-react';
import PomodoroTimer from './components/PomodoroTimer';
import AmbientMixer from './components/AmbientMixer';
import BreathingGuide from './components/BreathingGuide';
import TaskManager from './components/TaskManager';
import TimeBlocking from './components/TimeBlocking';

const ZEN_QUOTES = [
  { text: "Nature does not hurry, yet everything is accomplished.", author: "Lao Tzu" },
  { text: "Within you, there is a stillness and a sanctuary to which you can retreat at any time.", author: "Hermann Hesse" },
  { text: "Quiet the mind and the soul will speak.", author: "Ma Jaya Sati Bhagavati" },
  { text: "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.", author: "Thich Nhat Hanh" },
  { text: "The present moment is filled with joy and happiness. If you are attentive, you will see it.", author: "Thich Nhat Hanh" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment.", author: "Buddha" }
];

export default function App() {
  const [time, setTime] = useState(new Date());
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Live-updating clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    // Randomize initial quote
    setQuoteIndex(Math.floor(Math.random() * ZEN_QUOTES.length));
    return () => clearInterval(timer);
  }, []);

  const cycleQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % ZEN_QUOTES.length);
  };

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  const quote = ZEN_QUOTES[quoteIndex];

  return (
    <div className="zen-container fade-in">
      {/* Header Panel */}
      <header 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          borderBottom: '1px solid var(--color-border)', 
          paddingBottom: '2rem', 
          marginBottom: '2.5rem',
          flexWrap: 'wrap',
          gap: '1.5rem'
        }}
      >
        <div style={{ minWidth: '280px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
            <Compass size={24} style={{ color: 'var(--color-accent-terracotta)', animation: 'pulseSlow 6s infinite' }} />
            <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              Mindful Workspace
            </span>
          </div>
          <h1 style={{ fontSize: '3rem', lineHeight: 1.1, color: 'var(--color-text)' }}>
            Zen Suite
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.4rem' }}>
            A space for calm concentration, procedural audio synthesis, and structured intentions.
          </p>
        </div>

        {/* Live HUD clock */}
        <div 
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'flex-end', 
            justifyContent: 'center',
            background: 'var(--color-card)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            padding: '0.8rem 1.5rem',
            textAlign: 'right',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <span 
            style={{ 
              fontSize: '1.8rem', 
              fontFamily: 'var(--font-serif)', 
              lineHeight: 1, 
              color: 'var(--color-text)',
              letterSpacing: '-0.01em'
            }}
          >
            {formattedTime}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '0.2rem' }}>
            {formattedDate}
          </span>
        </div>
      </header>

      {/* Quote Banner */}
      <section 
        onClick={cycleQuote}
        style={{ 
          background: 'rgba(230, 227, 223, 0.25)', 
          border: '1px dashed var(--color-border-dark)', 
          borderRadius: '12px',
          padding: '1.2rem 2rem', 
          marginBottom: '2.5rem',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          gap: '1rem',
          cursor: 'pointer',
          transition: 'var(--transition-smooth)'
        }}
        className="quote-section"
      >
        <Feather size={16} style={{ color: 'var(--color-accent-terracotta)', flexShrink: 0 }} />
        <div style={{ textAlign: 'center' }}>
          <p 
            style={{ 
              fontFamily: 'var(--font-serif)', 
              fontSize: '1.15rem', 
              fontStyle: 'italic', 
              color: 'var(--color-text)',
              lineHeight: 1.4
            }}
          >
            “{quote.text}”
          </p>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-text-muted)', marginTop: '0.2rem', display: 'block' }}>
            — {quote.author}
          </span>
        </div>
        <RefreshCw size={12} style={{ color: 'var(--color-border-dark)', flexShrink: 0 }} />
      </section>

      {/* Dual Panel Workspace Grid */}
      <main 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(12, 1fr)', 
          gap: '2rem',
          alignItems: 'stretch',
          marginBottom: '3rem'
        }}
      >
        {/* Left Column (Pomodoro & Mixer) - Span 5 */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '2rem' }} className="col-left">
          <div style={{ flex: '1 0 auto' }}>
            <PomodoroTimer />
          </div>
          <div style={{ flex: '1 0 auto' }}>
            <AmbientMixer />
          </div>
        </div>

        {/* Right Column (Breathing & Task Ledger & Planner) - Span 7 */}
        <div style={{ gridColumn: 'span 7', display: 'flex', flexDirection: 'column', gap: '2rem' }} className="col-right">
          <div style={{ flex: '1 0 auto' }}>
            <BreathingGuide />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', flex: '1 0 auto' }} className="sub-grid">
            <div style={{ height: '100%' }}>
              <TaskManager />
            </div>
            <div style={{ height: '100%' }}>
              <TimeBlocking />
            </div>
          </div>
        </div>
      </main>

      {/* CSS overrides for responsiveness */}
      <style>{`
        @media (max-width: 960px) {
          main {
            display: flex !important;
            flex-direction: column !important;
          }
          .col-left, .col-right {
            grid-column: span 12 !important;
            width: 100% !important;
          }
          .sub-grid {
            grid-template-columns: 1fr !important;
          }
        }
        .quote-section:hover {
          background: rgba(230, 227, 223, 0.45) !important;
          border-color: var(--color-text-muted) !important;
        }
      `}</style>

      {/* Footer */}
      <footer 
        style={{ 
          textAlign: 'center', 
          borderTop: '1px solid var(--color-border)', 
          paddingTop: '2rem', 
          color: 'var(--color-text-muted)', 
          fontSize: '0.8rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <span>Zen Suite © 2026. Made with simplicity & mindfulness.</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Sparkles size={12} style={{ color: 'var(--color-accent-ochre)' }} />
          Procedural Soundscape Synth Enabled (Web Audio API)
        </span>
      </footer>
    </div>
  );
}
