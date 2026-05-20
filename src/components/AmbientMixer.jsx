import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, CloudRain, Wind, Radio } from 'lucide-react';

export default function AmbientMixer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.5);
  const [pinkVolume, setPinkVolume] = useState(0.3);
  const [rainVolume, setRainVolume] = useState(0.4);
  const [windVolume, setWindVolume] = useState(0.2);

  const audioCtxRef = useRef(null);
  const masterGainRef = useRef(null);
  
  // Node references for recreation on play/pause
  const pinkSourceRef = useRef(null);
  const pinkGainRef = useRef(null);
  
  const rainSourceRef = useRef(null);
  const rainGainRef = useRef(null);
  const rainFilterRef = useRef(null);
  const rainTimerRef = useRef(null);
  
  const windSourceRef = useRef(null);
  const windGainRef = useRef(null);
  const windFilterRef = useRef(null);
  const windLfoRef = useRef(null);
  const windLfoGainRef = useRef(null);

  // Initialize Audio Context on user action
  const initAudio = () => {
    if (audioCtxRef.current) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(masterVolume, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;
  };

  // Generate pink noise buffer
  const createPinkNoiseBuffer = (ctx) => {
    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      output[i] *= 0.11; // volume rescue
      b6 = white * 0.115926;
    }
    return noiseBuffer;
  };

  // Trigger a single synthesized water droplet
  const triggerDrip = (ctx, destinationGainNode) => {
    if (!ctx || ctx.state === 'suspended') return;
    
    const osc = ctx.createOscillator();
    const dripGain = ctx.createGain();
    
    osc.connect(dripGain);
    dripGain.connect(destinationGainNode);
    
    // Water drop pitch sweep: fast downward pitch ramp
    const now = ctx.currentTime;
    const startFreq = 900 + Math.random() * 600;
    const endFreq = 400 + Math.random() * 200;
    const duration = 0.03 + Math.random() * 0.04;
    
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    
    // Envelope: quick rise, fast decay
    dripGain.gain.setValueAtTime(0.001, now);
    dripGain.gain.exponentialRampToValueAtTime(0.04 + Math.random() * 0.05, now + 0.005);
    dripGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    
    osc.start(now);
    osc.stop(now + duration + 0.01);
  };

  const startSoundscape = () => {
    initAudio();
    const ctx = audioCtxRef.current;
    
    // Resume context if suspended (browser security)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const master = masterGainRef.current;

    // 1. Create Pink Noise
    const pinkBuffer = createPinkNoiseBuffer(ctx);
    const pinkSource = ctx.createBufferSource();
    pinkSource.buffer = pinkBuffer;
    pinkSource.loop = true;
    
    const pinkGain = ctx.createGain();
    pinkGain.gain.setValueAtTime(pinkVolume, ctx.currentTime);
    
    pinkSource.connect(pinkGain);
    pinkGain.connect(master);
    pinkSource.start(0);
    
    pinkSourceRef.current = pinkSource;
    pinkGainRef.current = pinkGain;

    // 2. Create Rain (Steady Pink Noise filter + scheduled droplet triggers)
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = pinkBuffer;
    rainSource.loop = true;
    
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 600;
    rainFilter.Q.value = 0.8;
    
    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(rainVolume, ctx.currentTime);
    
    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSource.start(0);
    
    rainSourceRef.current = rainSource;
    rainFilterRef.current = rainFilter;
    rainGainRef.current = rainGain;

    // Scheduled raindrops
    const scheduleNextDrip = () => {
      const delay = 150 + Math.random() * 600; // randomized drips
      rainTimerRef.current = setTimeout(() => {
        triggerDrip(ctx, rainGain);
        scheduleNextDrip();
      }, delay);
    };
    scheduleNextDrip();

    // 3. Create Cosmic Wind (Modulated Bandpass / Lowpass Pink Noise)
    const windSource = ctx.createBufferSource();
    windSource.buffer = pinkBuffer;
    windSource.loop = true;
    
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(400, ctx.currentTime);
    windFilter.Q.value = 5.0; // resonant to create wind whistling effect
    
    const windLfo = ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.04, ctx.currentTime); // slow sweep
    
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.setValueAtTime(220, ctx.currentTime); // mod range (+/- 220Hz)
    
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(windVolume, ctx.currentTime);
    
    // Connect modulator to filter frequency parameter
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    
    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    
    windSource.start(0);
    windLfo.start(0);
    
    windSourceRef.current = windSource;
    windFilterRef.current = windFilter;
    windLfoRef.current = windLfo;
    windLfoGainRef.current = windLfoGain;
    windGainRef.current = windGain;

    setIsPlaying(true);
  };

  const stopSoundscape = () => {
    // Stop & disconnect Pink Noise
    if (pinkSourceRef.current) {
      try { pinkSourceRef.current.stop(); } catch(e){}
      pinkSourceRef.current.disconnect();
      pinkSourceRef.current = null;
    }
    if (pinkGainRef.current) {
      pinkGainRef.current.disconnect();
      pinkGainRef.current = null;
    }

    // Stop & disconnect Rain
    if (rainSourceRef.current) {
      try { rainSourceRef.current.stop(); } catch(e){}
      rainSourceRef.current.disconnect();
      rainSourceRef.current = null;
    }
    if (rainFilterRef.current) {
      rainFilterRef.current.disconnect();
      rainFilterRef.current = null;
    }
    if (rainGainRef.current) {
      rainGainRef.current.disconnect();
      rainGainRef.current = null;
    }
    if (rainTimerRef.current) {
      clearTimeout(rainTimerRef.current);
      rainTimerRef.current = null;
    }

    // Stop & disconnect Wind
    if (windSourceRef.current) {
      try { windSourceRef.current.stop(); } catch(e){}
      windSourceRef.current.disconnect();
      windSourceRef.current = null;
    }
    if (windLfoRef.current) {
      try { windLfoRef.current.stop(); } catch(e){}
      windLfoRef.current.disconnect();
      windLfoRef.current = null;
    }
    if (windLfoGainRef.current) {
      windLfoGainRef.current.disconnect();
      windLfoGainRef.current = null;
    }
    if (windFilterRef.current) {
      windFilterRef.current.disconnect();
      windFilterRef.current = null;
    }
    if (windGainRef.current) {
      windGainRef.current.disconnect();
      windGainRef.current = null;
    }

    setIsPlaying(false);
  };

  // Sync Master Volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.linearRampToValueAtTime(masterVolume, audioCtxRef.current.currentTime + 0.1);
    }
  }, [masterVolume]);

  // Sync Channel Volumes
  useEffect(() => {
    if (pinkGainRef.current && audioCtxRef.current) {
      pinkGainRef.current.gain.linearRampToValueAtTime(pinkVolume, audioCtxRef.current.currentTime + 0.1);
    }
  }, [pinkVolume]);

  useEffect(() => {
    if (rainGainRef.current && audioCtxRef.current) {
      rainGainRef.current.gain.linearRampToValueAtTime(rainVolume, audioCtxRef.current.currentTime + 0.1);
    }
  }, [rainVolume]);

  useEffect(() => {
    if (windGainRef.current && audioCtxRef.current) {
      windGainRef.current.gain.linearRampToValueAtTime(windVolume, audioCtxRef.current.currentTime + 0.1);
    }
  }, [windVolume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopSoundscape();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const handlePlayPause = () => {
    if (isPlaying) {
      stopSoundscape();
    } else {
      startSoundscape();
    }
  };

  return (
    <div className="zen-card fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-accent-ochre)', fontWeight: '500' }}>Ambient</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '0.2rem' }}>Sound Synthesizer</h2>
        </div>
        <button 
          onClick={handlePlayPause}
          className={isPlaying ? "zen-btn-primary" : "zen-btn"}
          style={{ 
            padding: '0.5rem 1.2rem', 
            fontSize: '0.85rem',
            background: isPlaying ? 'var(--color-text)' : 'transparent',
            borderColor: 'var(--color-text)',
            color: isPlaying ? 'var(--color-bg)' : 'var(--color-text)',
          }}
        >
          {isPlaying ? (
            <>
              <Pause size={14} fill="currentColor" /> Pause Soundscape
            </>
          ) : (
            <>
              <Play size={14} fill="currentColor" /> Play Soundscape
            </>
          )}
        </button>
      </div>

      <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
        Procedural sound generators synthesized directly in your browser. Totally offline and latency-free.
      </p>

      {/* Mixer controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', flex: 1, justifyContent: 'center' }}>
        
        {/* Master Volume */}
        <div style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1.2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.4rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              {masterVolume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />} Master Level
            </span>
            <span>{Math.round(masterVolume * 100)}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={masterVolume} 
            onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
            className="zen-slider"
          />
        </div>

        {/* Pink Noise Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Radio size={14} style={{ color: 'var(--color-accent-ochre)' }} /> Muted Pink Noise
            </span>
            <span>{Math.round(pinkVolume * 100)}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={pinkVolume} 
            disabled={!isPlaying}
            onChange={(e) => setPinkVolume(parseFloat(e.target.value))}
            className="zen-slider"
            style={{ opacity: isPlaying ? 1 : 0.5 }}
          />
        </div>

        {/* Rain Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CloudRain size={14} style={{ color: 'var(--color-accent-sage)' }} /> Steady Rain & Drips
            </span>
            <span>{Math.round(rainVolume * 100)}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={rainVolume} 
            disabled={!isPlaying}
            onChange={(e) => setRainVolume(parseFloat(e.target.value))}
            className="zen-slider"
            style={{ opacity: isPlaying ? 1 : 0.5 }}
          />
        </div>

        {/* Wind Slider */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Wind size={14} style={{ color: 'var(--color-accent-terracotta)' }} /> Cosmic Wind Sweeps
            </span>
            <span>{Math.round(windVolume * 100)}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={windVolume} 
            disabled={!isPlaying}
            onChange={(e) => setWindVolume(parseFloat(e.target.value))}
            className="zen-slider"
            style={{ opacity: isPlaying ? 1 : 0.5 }}
          />
        </div>

      </div>

      {!isPlaying && (
        <div style={{ fontSize: '0.75rem', color: 'var(--color-accent-terracotta)', marginTop: '1rem', textAlign: 'center', fontStyle: 'italic' }}>
          * Sounds are paused. Press Play to start generating.
        </div>
      )}
    </div>
  );
}
