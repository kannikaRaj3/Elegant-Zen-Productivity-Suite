# Zen Suite — Calm Focus & Productivity Workspace

A minimalist, offline-first productivity dashboard designed to facilitate deep focus, mindful transitions, and structured intervals. Beautifully crafted around a **Linen & Charcoal** aesthetic, the application operates entirely client-side without relying on external servers, static audio assets, or third-party networks.

---

## Key Features

### 🎧 Offline Ambient Sound Synthesizer
Instead of streaming heavy external audio files (which are subject to network drops and CORS restrictions), the suite synthesizes sound waves procedurally on-the-fly using the **HTML5 Web Audio API**:
*   **Muted Pink Noise:** Generates organic noise buffers filtered to remove harsh high-frequency sounds.
*   **Steady Rain & Droplets:** Pipes pink noise through a bandpass filter and programmatically triggers randomized frequency-swept oscillator droplets for a realistic water-dripping effect.
*   **Cosmic Wind Sweeps:** Employs a Low-Frequency Oscillator (LFO) to modulate the cutoff frequency of a highly resonant lowpass filter.

### 🧘 Canvas Box Breathing Guide
Follows the structured **4s-4s-4s-4s box breathing cycle** (Inhale, Hold, Exhale, Hold) to center attention. 
*   Renders multi-layered sine wave equations onto an HTML5 `<canvas>`.
*   Wave amplitude, frequency, shift speed, and alpha transparencies transition smoothly to reflect the lung expansion and contraction cycle in real-time.

### ⏱️ Focused Pomodoro Timer
A central, circular progress indicator for mapping flow intervals:
*   Includes presets for **Focus (25m)**, **Short Break (5m)**, and **Long Break (15m)**.
*   Triggers a **gentle synthesized bell sound** via Web Audio API oscillators upon cycle completion.

### 📝 Intentions Ledger
A sleek list to write down and align with daily targets:
*   Calculates completion rates on-the-fly using an elegant linear tracker.
*   Saves tasks instantly to browser `localStorage` for continuity.

### 📅 Time-Block Planner
A clean, visual timeline schedule to structure study or creative blocks:
*   Allows mapping specific hours to task types (*Focus*, *Break*, *Study*, *Routine*).
*   Color-coded with muted linen-friendly tones and saved directly to `localStorage`.

---

## Technology Stack

*   **Core Framework:** React 18 & Vite
*   **Icons:** Lucide React
*   **Styling:** Custom CSS Variables & CSS Grid/Flexbox (no external CSS libraries required)
*   **Audio & Visual Engines:** Web Audio API & HTML5 Canvas 2D Context

---

## File Layout

```text
zen-suite/
├── index.html            # Main viewport, page title, and Google Fonts
├── package.json          # Node scripts and dependencies (React + Vite)
├── vite.config.js        # Vite compilation configuration
├── src/
│   ├── main.jsx          # React app entrypoint
│   ├── App.jsx           # App shell (grid structure, quotes, clock, layout)
│   ├── index.css         # Styling system & custom UI variables
│   └── components/
│       ├── AmbientMixer.jsx   # Procedural Web Audio mixer
│       ├── BreathingGuide.jsx # Canvas wave animations & breathing timers
│       ├── PomodoroTimer.jsx  # Circular timer & synth chime alerts
│       ├── TaskManager.jsx    # Intention tracking list
│       └── TimeBlocking.jsx   # Timeline schedule block planner
└── zip_zen.py            # Local Python distribution compression script
```

---

## Installation & Setup

1.  **Clone or Unpack the project:**
    Make sure you are in the directory containing the source files:
    ```bash
    cd C:\Users\dell\.gemini\antigravity\scratch\zen-suite
    ```

2.  **Install dependencies:**
    Ensure you have Node.js installed, then run:
    ```bash
    npm install
    ```

3.  **Run the local development server:**
    ```bash
    npm run dev
    ```
    Open the server URL printed in the terminal (usually `http://localhost:3000`).

4.  **Build production-ready bundles:**
    To compile and optimize the suite for deployment, run:
    ```bash
    npm run build
    ```
    This outputs the optimized single-page asset assets inside `dist/`.
