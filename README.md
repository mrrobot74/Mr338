# Mr338 (RB-Edition)

Dual **TB-303 Bassline** & **TR-808 Rhythm Synthesizer** powered by 100% native **Web Audio API** — zero external audio libraries, no build step required.

![Mr338 — Full Rack Overview (F01: Acid Phuture '87)](screenshots/01-full-rack-overview.png)

## Screenshots

| Full Rack Overview (`F01: Acid Phuture '87`) | Live Jam · FX Active (`DIST` & `DELAY`) & User Slot Saved |
| :---: | :---: |
| ![Full Rack Overview](screenshots/01-full-rack-overview.png) | ![Live Jam with Active FX](screenshots/02-live-jam-fx-active.png) |

| Master Header · Discord Activity Mode & Live Oscilloscope | Dual TB-303 Bassline Units (`UNIT A` & Randomized `UNIT B`) |
| :---: | :---: |
| ![Master Header Discord Activity](screenshots/03-master-discord-activity.png) | ![Dual TB-303 Bassline Units](screenshots/04-tb303-dual-basslines.png) |

| TR-808 Rhythm Composer · FM Synthesis & Random Groove | Mobile Responsive View (`430×932`) |
| :---: | :---: |
| ![TR-808 FM Drums](screenshots/05-tr808-fm-drums.png) | ![Mobile Responsive View](screenshots/06-mobile-responsive-view.png) |

## Features

- **2× TB-303 Bassline Units (`UNIT A` & `UNIT B`)**
  - Switchable **Sawtooth** / **Square** oscillator
  - Cascaded 24 dB/oct dual-Biquad resonant lowpass filter
  - Controls: `TUNING`, `CUTOFF`, `RESONANCE`, `ENV MOD`, `DECAY`, `ACCENT`, `VOLUME`, `MUTE`
  - 16-step sequencer with `NOTE`, `OCTAVE`, `ACCENT`, `SLIDE`, and `GATE`
- **TR-808 Rhythm Composer**
  - 100% synthesized channels: `BD` (Bass Drum), `SD` (Snare Drum), `CH` (Closed Hat), `OH` (Open Hat with CH choke), and `CP` (Hand Clap)
  - Per-channel rotary controls: `LEVEL`, `TONE`, `DECAY`, `FM`, and `MUTE`
  - 16-step trigger matrix with step runner LED chaser
- **Master Effects & Oscilloscope**
  - Dedicated per-channel **Overdrive / Distortion** (`303-A`, `303-B`, `DRUMS`) with 4× oversampling, asymmetric `WaveShaperNode`, gain compensation, and pre/post filtering
  - Tempo-synced **Stereo Ping-Pong Delay** (supports down to 10 BPM, post-distortion send, analog-style loop damping)
  - Master Compressor, Master Volume, and live `<canvas>` oscilloscope
- **Clock, Randomizers & Memory**
  - Lookahead scheduler clock from **10–300 BPM** (rotary knob or direct inline LCD input) + **Shuffle (0–75%)**
  - True stochastic randomizers for both 303 units and the 808 groove (`LEVEL` preserved on drum randomize; reset on clear)
  - Factory Preset **`F01: Acid Phuture '87`**
  - **16-Slot User Pattern Bank** (`U01`–`U16`) persisted in `localStorage` with custom pattern names
- **Loop WAV Export**
  - Offline stereo 16-bit PCM `.wav` rendering (`OfflineAudioContext`) for **1, 2, or 4 bars** with loop-boundary crossfade
- **Mobile & Discord Activity Ready**
  - Pointer Events rotary knobs (`touch-action: none`) and responsive mobile layout
  - Built-in **Discord Embedded App / Activity** integration (CSP-safe external `app.js`, native `postMessage` handshake with retry, Rich Presence `SET_ACTIVITY` updates, and inline BPM editor)

## Files

- `index.html` — Rack UI, responsive CSS, and layout
- `app.js` — Native Web Audio engine, sequencer, randomizers, presets, WAV exporter, `localStorage` bank, and Discord Activity bridge
- `.htaccess` — Apache rules (`DirectorySlash Off` + rewrites) for clean Discord Activity proxy routing
- `screenshots/` — Desktop, module, Discord Activity, and mobile UI screenshots

## Usage

### Local
Serve the folder via HTTP (recommended for Web Audio / Discord testing):

```bash
python -m http.server 8338 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8338/index.html` in your browser.

### Hosting / Discord Activity
Upload `index.html`, `app.js`, and `.htaccess` to an HTTPS-enabled web host and configure your Discord Application's **Activities → URL Mappings** to point `/` to your host path.

## Author

`mr.robotic@googlemail.com`
