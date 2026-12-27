    /*************************************************************************
     * Mr338 — Dual TB-303 Bassline & TR-808 Rhythm Synthesizer
     * Pure Native Web Audio API + OfflineAudioContext WAV Loop Exporter
     *************************************************************************/

    const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B", "C'"];

    function noteToFreq(noteIndex, octaveOffset, tuneSemitones) {
      const midi = 36 + noteIndex + (octaveOffset * 12) + tuneSemitones;
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    const DRUM_CHANNELS = [
      { id: "bd", short: "BD", name: "Bass Drum", vol: 92, tune: 52, decay: 65, fm: 0 },
      { id: "sd", short: "SD", name: "Snare Drum", vol: 82, tune: 50, decay: 50, fm: 0 },
      { id: "ch", short: "CH", name: "Closed Hat", vol: 86, tune: 60, decay: 30, fm: 0 },
      { id: "oh", short: "OH", name: "Open Hat", vol: 84, tune: 60, decay: 65, fm: 0 },
      { id: "cp", short: "CP", name: "Hand Clap", vol: 78, tune: 50, decay: 55, fm: 0 }
    ];

    // =======================================================================
    // STATE & ICONIC DEMO PRESETS
    // =======================================================================
    const state = {
      isPlaying: false,
      bpm: 128.0, // Supports 10.0 to 300.0 BPM
      swing: 18,  // 0 - 75%
      masterVol: 82,
      distDrive: 48,
      delayTime: 3, // in 16th steps (3 = dotted 8th)
      delayFb: 46,
      delayMix: 32,
      fxRouting: {
        dist: { "303A": false, "303B": false, "808": false },
        delay: { "303A": true, "303B": true, "808": false }
      },
      units303: {
        A: {
          wave: "sawtooth",
          tune: 0,
          cutoff: 520,
          resonance: 11.5,
          envMod: 2600,
          decay: 0.28,
          accent: 78,
          volume: 50,
          muted: false,
          steps: []
        },
        B: {
          wave: "square",
          tune: 0,
          cutoff: 920,
          resonance: 9.5,
          envMod: 1950,
          decay: 0.22,
          accent: 70,
          volume: 50,
          muted: false,
          steps: []
        }
      },
      drums: {
        bd: { vol: 92, tune: 52, decay: 65, fm: 0, muted: false, steps: new Array(16).fill(false) },
        sd: { vol: 82, tune: 50, decay: 50, fm: 0, muted: false, steps: new Array(16).fill(false) },
        ch: { vol: 86, tune: 60, decay: 30, fm: 0, muted: false, steps: new Array(16).fill(false) },
        oh: { vol: 84, tune: 60, decay: 65, fm: 0, muted: false, steps: new Array(16).fill(false) },
        cp: { vol: 78, tune: 50, decay: 55, fm: 0, muted: false, steps: new Array(16).fill(false) }
      }
    };

    const DEMO_PRESETS = [
      // 0: Acid Phuture '87 (Classic Chicago Hypnotic 303 Groove)
      {
        bpm: 128,
        swing: 18,
        A: {
          wave: "sawtooth", cutoff: 460, resonance: 12.5, envMod: 2800, decay: 0.26, accent: 82, volume: 50,
          steps: [
            { note: 0, oct: 0, acc: 1, slide: 0, gate: 1 },
            { note: 0, oct: -1, acc: 0, slide: 0, gate: 1 },
            { note: 12, oct: 0, acc: 1, slide: 1, gate: 1 },
            { note: 10, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 },
            { note: 0, oct: -1, acc: 0, slide: 1, gate: 1 },
            { note: 3, oct: 0, acc: 1, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 0, oct: -1, acc: 0, slide: 0, gate: 1 },
            { note: 7, oct: 0, acc: 1, slide: 1, gate: 1 },
            { note: 8, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 6, oct: 0, acc: 1, slide: 1, gate: 1 },
            { note: 5, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 0, oct: -1, acc: 0, slide: 1, gate: 1 },
            { note: 10, oct: -1, acc: 1, slide: 0, gate: 1 }
          ]
        },
        B: {
          wave: "square", cutoff: 880, resonance: 10.0, envMod: 2100, decay: 0.20, accent: 75, volume: 50,
          steps: [
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 },
            { note: 12, oct: 0, acc: 1, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 },
            { note: 7, oct: 0, acc: 0, slide: 1, gate: 1 },
            { note: 8, oct: 0, acc: 1, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 },
            { note: 12, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 3, oct: 1, acc: 1, slide: 1, gate: 1 },
            { note: 2, oct: 1, acc: 0, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 },
            { note: 10, oct: 0, acc: 1, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 },
            { note: 7, oct: 0, acc: 0, slide: 1, gate: 1 },
            { note: 5, oct: 0, acc: 1, slide: 0, gate: 1 },
            { note: 3, oct: 0, acc: 0, slide: 0, gate: 1 },
            { note: 0, oct: 0, acc: 0, slide: 0, gate: 0 }
          ]
        },
        drums: {
          bd: [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
          sd: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
          cp: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
          ch: [1,1,0,1, 1,1,0,1, 1,1,0,1, 1,1,0,1],
          oh: [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0]
        }
      }
    ];

    // =======================================================================
    // WEB AUDIO API ENGINE (SUPPORTS LIVE AUDIO + OFFLINE WAV RENDERING)
    // =======================================================================
    let audioCtx = null;
    let liveRig = null;
    let analyserNode = null;

    function makeDistortionCurve(amount) {
      // Musical nonlinear drive mapping (0..100 -> smooth warm overdrive to screaming acid distortion)
      const norm = Math.max(0, Math.min(100, amount)) / 100;
      const drive = 1 + Math.pow(norm, 1.55) * 26;
      // Odd number of samples guarantees exact center index (x = 0 -> y = 0, zero DC bleed)
      const nSamples = 44101;
      const mid = (nSamples - 1) / 2;
      const curve = new Float32Array(nSamples);

      // Normalize against a reference input level (~0.35) so enabling DIST does not cause a +16dB volume jump
      const refIn = 0.35;
      const normFactor = Math.tanh(refIn * drive) || 1;
      const outCeiling = 0.36 + norm * 0.14;

      for (let i = 0; i < nSamples; ++i) {
        if (i === mid) {
          curve[i] = 0;
          continue;
        }
        const x = (i - mid) / mid;
        // Subtle analog asymmetry (warm 2nd + 3rd harmonics like RB-338 / Boss overdrive)
        const shaped = x < 0
          ? -Math.tanh(-x * drive * 0.9)
          : Math.tanh(x * drive * 1.1);
        curve[i] = (shaped / normFactor) * outCeiling;
      }
      return curve;
    }

    function createDistortionUnit(ctx, destinationNode, initialCurve) {
      const input = ctx.createGain();

      // Pre-highpass tightens sub-mud before clipping so resonant 303 squelch stays clear
      const preHp = ctx.createBiquadFilter();
      preHp.type = "highpass";
      preHp.frequency.value = 55;
      preHp.Q.value = 0.707;

      // Mid-presence focus before waveshaper
      const preMid = ctx.createBiquadFilter();
      preMid.type = "peaking";
      preMid.frequency.value = 950;
      preMid.Q.value = 1.1;
      preMid.gain.value = 3.5;

      const shaper = ctx.createWaveShaper();
      shaper.curve = initialCurve;
      shaper.oversample = "4x";

      // Post-filter rolls off harsh digital fizz above 4.8 kHz
      const postLp = ctx.createBiquadFilter();
      postLp.type = "lowpass";
      postLp.frequency.value = 4800;
      postLp.Q.value = 0.85;

      const output = ctx.createGain();
      output.gain.value = 1.0;

      input.connect(preHp);
      preHp.connect(preMid);
      preMid.connect(shaper);
      shaper.connect(postLp);
      postLp.connect(output);
      output.connect(destinationNode);

      return { input, output, shaper };
    }

    function createNoiseBuffer(ctx) {
      const bufferSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    /**
     * Builds a complete Mr338 Audio Graph inside `ctx` (works for both real-time
     * AudioContext and OfflineAudioContext for WAV Loop Export!)
     */
    function buildAudioRig(ctx, connectToAnalyser = false) {
      const noiseBuffer = createNoiseBuffer(ctx);

      const masterCompressor = ctx.createDynamicsCompressor();
      masterCompressor.threshold.value = -10;
      masterCompressor.knee.value = 12;
      masterCompressor.ratio.value = 4.5;
      masterCompressor.attack.value = 0.003;
      masterCompressor.release.value = 0.15;

      const masterGain = ctx.createGain();
      masterGain.gain.value = (state.masterVol / 100) * 0.9;

      masterCompressor.connect(masterGain);

      if (connectToAnalyser) {
        analyserNode = ctx.createAnalyser();
        analyserNode.fftSize = 512;
        masterGain.connect(analyserNode);
        analyserNode.connect(ctx.destination);
      } else {
        masterGain.connect(ctx.destination);
      }

      const cleanBus = ctx.createGain();
      cleanBus.gain.value = 1.0;
      cleanBus.connect(masterCompressor);

      // Dedicated per-channel Distortion Units (prevents intermodulation between 303-A, 303-B & 808 Drums)
      const initialDistCurve = makeDistortionCurve(state.distDrive);
      const distUnits = {
        A: createDistortionUnit(ctx, masterCompressor, initialDistCurve),
        B: createDistortionUnit(ctx, masterCompressor, initialDistCurve),
        drums: createDistortionUnit(ctx, masterCompressor, initialDistCurve)
      };

      // True Tempo-Synced Stereo Ping-Pong Delay Bus (12.0s max delay supports down to 10 BPM!)
      const delayInput = ctx.createGain();
      const delayNodeL = ctx.createDelay(12.0);
      const delayNodeR = ctx.createDelay(12.0);
      const delayFbL = ctx.createGain();
      const delayFbR = ctx.createGain();
      const delayWetGain = ctx.createGain();

      // Input shaping: keep sub-bass (<130Hz) clean while preserving full 303 bass/mid warmth (up to 3.8kHz)
      const delayHpFilter = ctx.createBiquadFilter();
      delayHpFilter.type = "highpass";
      delayHpFilter.frequency.value = 130;
      delayHpFilter.Q.value = 0.707;

      const delayLpFilter = ctx.createBiquadFilter();
      delayLpFilter.type = "lowpass";
      delayLpFilter.frequency.value = 3800;
      delayLpFilter.Q.value = 0.707;

      // Progressive analog tape/BBD high-frequency damping inside the feedback loop
      const delayLoopDamp = ctx.createBiquadFilter();
      delayLoopDamp.type = "lowpass";
      delayLoopDamp.frequency.value = 2800;
      delayLoopDamp.Q.value = 0.5;

      const pannerL = ctx.createStereoPanner();
      pannerL.pan.value = -0.75;
      const pannerR = ctx.createStereoPanner();
      pannerR.pan.value = 0.75;

      // Ping-Pong Topology:
      // Input -> HP -> LP -> DelayL (1x stepTime, Left) -> fbL -> DelayR (2x stepTime, Right) -> fbR -> LoopDamp -> DelayL
      delayInput.connect(delayHpFilter);
      delayHpFilter.connect(delayLpFilter);
      delayLpFilter.connect(delayNodeL);

      delayNodeL.connect(pannerL);
      delayNodeL.connect(delayFbL);
      delayFbL.connect(delayNodeR);

      delayNodeR.connect(pannerR);
      delayNodeR.connect(delayFbR);
      delayFbR.connect(delayLoopDamp);
      delayLoopDamp.connect(delayNodeL);

      pannerL.connect(delayWetGain);
      pannerR.connect(delayWetGain);
      delayWetGain.connect(masterCompressor);

      // Configure Delay timing for current BPM (10 - 300 BPM): both L & R stages use exact step multiple!
      const stepDur = (60 / state.bpm) / 4;
      const dTime = Math.min(11.5, Math.max(0.03, stepDur * state.delayTime));
      delayNodeL.delayTime.value = dTime;
      delayNodeR.delayTime.value = dTime;
      const fbVal = Math.min(0.92, Math.max(0, state.delayFb / 100));
      delayFbL.gain.value = fbVal;
      delayFbR.gain.value = fbVal;
      delayWetGain.gain.value = (state.delayMix / 100) * 0.9;

      // Dedicated Drum Delay Send bus (captures both dry & distorted 808 drums when DELAY -> DRUMS is active)
      const drumsDelaySend = ctx.createGain();
      drumsDelaySend.gain.value = state.fxRouting.delay["808"] ? 0.45 : 0.0;
      drumsDelaySend.connect(delayInput);
      distUnits.drums.output.connect(drumsDelaySend);

      // Create 2x TB-303 Voices (also route post-distortion output into each voice's delaySend)
      const voices303 = {
        A: create303VoiceInRig(ctx, "A", cleanBus, distUnits.A, delayInput),
        B: create303VoiceInRig(ctx, "B", cleanBus, distUnits.B, delayInput)
      };

      const rig = {
        ctx,
        noiseBuffer,
        masterCompressor,
        masterGain,
        cleanBus,
        distInput: distUnits.drums.input,
        distUnits,
        delayInput,
        drumsDelaySend,
        delayNodeL,
        delayNodeR,
        delayFbL,
        delayFbR,
        delayWetGain,
        voices303,
        activeOpenHatGain: null
      };

      syncRigRouting(rig, 0);
      return rig;
    }

    function create303VoiceInRig(ctx, unitKey, cleanBus, distUnit, delayInput) {
      const u = state.units303[unitKey];
      const osc = ctx.createOscillator();
      osc.type = u.wave;
      osc.frequency.value = 65.41;

      const filter1 = ctx.createBiquadFilter();
      filter1.type = "lowpass";
      filter1.frequency.value = u.cutoff;
      filter1.Q.value = u.resonance * 0.65;

      const filter2 = ctx.createBiquadFilter();
      filter2.type = "lowpass";
      filter2.frequency.value = u.cutoff;
      filter2.Q.value = u.resonance * 0.65;

      const vca = ctx.createGain();
      // Initialize VCA gain to exact 0.0 so idle oscillator never bleeds into Distortion/Compressor
      vca.gain.value = 0;

      const chGain = ctx.createGain();
      chGain.gain.value = u.volume / 100;

      const drySend = ctx.createGain();
      const distSend = ctx.createGain();
      const delaySend = ctx.createGain();

      osc.connect(filter1);
      filter1.connect(filter2);
      filter2.connect(vca);
      vca.connect(chGain);

      chGain.connect(drySend);
      chGain.connect(distSend);

      drySend.connect(cleanBus);
      distSend.connect(distUnit.input);

      // Feed BOTH dry and post-distortion signal into delaySend so distorted 303s also echo with distortion
      drySend.connect(delaySend);
      distUnit.output.connect(delaySend);
      delaySend.connect(delayInput);

      osc.start(0);

      return { osc, filter1, filter2, vca, chGain, drySend, distSend, delaySend };
    }

    function syncRigRouting(rig, time) {
      const driveNorm = Math.max(0, Math.min(100, state.distDrive)) / 100;
      ["A", "B"].forEach(unitKey => {
        const v = rig.voices303[unitKey];
        if (!v) return;
        const routeKey = "303" + unitKey;
        const useDist = Boolean(state.fxRouting.dist[routeKey]) && state.distDrive > 0;
        const useDelay = Boolean(state.fxRouting.delay[routeKey]);

        // Smooth parallel blend: keep fundamental sub-body (dry) while mixing in saturated harmonics
        const dryLevel = useDist ? (1.0 - driveNorm * 0.65) : 1.0;
        const wetLevel = useDist ? 1.0 : 0.0;

        v.drySend.gain.setTargetAtTime(dryLevel, time, 0.015);
        v.distSend.gain.setTargetAtTime(wetLevel, time, 0.015);
        v.delaySend.gain.setTargetAtTime(useDelay ? 0.72 : 0.0, time, 0.015);
      });

      if (rig.drumsDelaySend) {
        const useDrumDelay = Boolean(state.fxRouting.delay["808"]);
        rig.drumsDelaySend.gain.setTargetAtTime(useDrumDelay ? 0.45 : 0.0, time, 0.015);
      }
    }

    function initAudioEngine() {
      if (audioCtx) {
        if (audioCtx.state === "suspended") audioCtx.resume();
        return;
      }
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      liveRig = buildAudioRig(audioCtx, true);
      startOscilloscope();
    }

    function updateMasterFXParams() {
      if (!liveRig || !audioCtx) return;
      const now = audioCtx.currentTime;

      liveRig.masterGain.gain.setTargetAtTime((state.masterVol / 100) * 0.9, now, 0.015);
      const newCurve = makeDistortionCurve(state.distDrive);
      if (liveRig.distUnits) {
        Object.values(liveRig.distUnits).forEach(u => {
          u.shaper.curve = newCurve;
        });
      }

      const stepDur = (60 / state.bpm) / 4;
      const dTime = Math.min(11.5, Math.max(0.03, stepDur * state.delayTime));
      liveRig.delayNodeL.delayTime.setTargetAtTime(dTime, now, 0.02);
      liveRig.delayNodeR.delayTime.setTargetAtTime(dTime, now, 0.02);
      const fbVal = Math.min(0.92, Math.max(0, state.delayFb / 100));
      liveRig.delayFbL.gain.setTargetAtTime(fbVal, now, 0.015);
      liveRig.delayFbR.gain.setTargetAtTime(fbVal, now, 0.015);
      liveRig.delayWetGain.gain.setTargetAtTime((state.delayMix / 100) * 0.9, now, 0.015);

      syncRigRouting(liveRig, now);
    }

    function silence303VoiceNow(unitKey) {
      if (!audioCtx || !liveRig || !liveRig.voices303[unitKey]) return;
      const now = audioCtx.currentTime;
      const v = liveRig.voices303[unitKey];
      v.vca.gain.cancelScheduledValues(now);
      v.vca.gain.setTargetAtTime(0, now, 0.005);
      v.vca.gain.setValueAtTime(0, now + 0.035);
    }

    // =======================================================================
    // SCHEDULING FUNCTIONS (SHARED BY LIVE PLAYBACK & OFFLINE WAV EXPORT)
    // =======================================================================
    function schedule303StepOnRig(rig, unitKey, stepIndex, time, stepDuration) {
      const u = state.units303[unitKey];
      const v = rig.voices303[unitKey];
      if (!v) return;

      const step = u.steps[stepIndex];
      const prevStep = u.steps[(stepIndex + 15) % 16];
      const isSlideFromPrev = prevStep.gate && prevStep.slide;

      if (u.muted || !step.gate) {
        v.vca.gain.cancelScheduledValues(time);
        v.vca.gain.setTargetAtTime(0, time, 0.008);
        v.vca.gain.setValueAtTime(0, time + 0.045);
        return;
      }

      const targetFreq = noteToFreq(step.note, step.oct, u.tune);

      v.osc.frequency.cancelScheduledValues(time);
      if (isSlideFromPrev) {
        v.osc.frequency.setTargetAtTime(targetFreq, time, 0.028);
      } else {
        v.osc.frequency.setValueAtTime(targetFreq, time);
      }

      const isAcc = Boolean(step.acc);
      const accNorm = u.accent / 100;

      const baseCutoff = Math.max(40, u.cutoff);
      const envDepth = u.envMod * (isAcc ? (1 + accNorm * 0.95) : 1.0);
      const peakCutoff = Math.min(12000, baseCutoff + envDepth);

      const effDecay = isAcc ? Math.min(u.decay, 0.19) : u.decay;
      const qVal = (u.resonance * 0.65) + (isAcc ? accNorm * 3.5 : 0);

      v.filter1.Q.setTargetAtTime(qVal, time, 0.01);
      v.filter2.Q.setTargetAtTime(qVal, time, 0.01);

      if (!isSlideFromPrev) {
        v.filter1.frequency.cancelScheduledValues(time);
        v.filter2.frequency.cancelScheduledValues(time);

        v.filter1.frequency.setValueAtTime(baseCutoff, time);
        v.filter2.frequency.setValueAtTime(baseCutoff, time);

        v.filter1.frequency.linearRampToValueAtTime(peakCutoff, time + 0.004);
        v.filter2.frequency.linearRampToValueAtTime(peakCutoff, time + 0.004);

        v.filter1.frequency.setTargetAtTime(baseCutoff, time + 0.005, effDecay * 0.35);
        v.filter2.frequency.setTargetAtTime(baseCutoff, time + 0.005, effDecay * 0.35);
      } else if (isAcc) {
        v.filter1.frequency.setTargetAtTime(peakCutoff * 0.85, time, 0.018);
        v.filter2.frequency.setTargetAtTime(peakCutoff * 0.85, time, 0.018);
        v.filter1.frequency.setTargetAtTime(baseCutoff, time + 0.04, effDecay * 0.35);
        v.filter2.frequency.setTargetAtTime(baseCutoff, time + 0.04, effDecay * 0.35);
      }

      const targetAmp = isAcc ? (0.36 + accNorm * 0.28) : 0.32;
      v.vca.gain.cancelScheduledValues(time);

      if (!isSlideFromPrev) {
        v.vca.gain.setValueAtTime(0, time);
        v.vca.gain.linearRampToValueAtTime(targetAmp, time + 0.003);
      } else {
        v.vca.gain.setTargetAtTime(targetAmp, time, 0.01);
      }

      if (!step.slide) {
        const gateOffTime = time + stepDuration * 0.56;
        v.vca.gain.setTargetAtTime(0, gateOffTime, 0.012);
        v.vca.gain.setValueAtTime(0, gateOffTime + 0.06);
      }
    }

    function connectDrumOutputOnRig(rig, node) {
      const ctx = rig.ctx;
      const useDist = Boolean(state.fxRouting.dist["808"]) && state.distDrive > 0;
      const driveNorm = Math.max(0, Math.min(100, state.distDrive)) / 100;

      if (useDist) {
        const dSend = ctx.createGain();
        dSend.gain.value = 0.75;
        node.connect(dSend);
        dSend.connect(rig.distInput);

        const drySend = ctx.createGain();
        drySend.gain.value = 1.0 - driveNorm * 0.55;
        node.connect(drySend);
        drySend.connect(rig.cleanBus);
        if (rig.drumsDelaySend) {
          drySend.connect(rig.drumsDelaySend);
        }
      } else {
        node.connect(rig.cleanBus);
        if (rig.drumsDelaySend) {
          node.connect(rig.drumsDelaySend);
        }
      }
    }

    function trigger808KickOnRig(rig, time, ch) {
      const ctx = rig.ctx;
      const vol = (ch.vol / 100) * 0.95;
      const basePitch = 38 + (ch.tune / 100) * 24;
      const decayTime = 0.18 + (ch.decay / 100) * 0.55;
      const fmAmount = (ch.fm || 0) / 100;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(175, time);
      osc.frequency.exponentialRampToValueAtTime(basePitch * 1.45, time + 0.018);
      osc.frequency.exponentialRampToValueAtTime(basePitch, time + 0.09);

      // FM Modulator for Bass Drum (adds punchy FM growl & metallic attack harmonics)
      if (fmAmount > 0.01) {
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();
        modOsc.type = "triangle";
        modOsc.frequency.setValueAtTime(basePitch * 3.41, time);
        modOsc.frequency.exponentialRampToValueAtTime(basePitch * 1.414, time + 0.07);

        modGain.gain.setValueAtTime(fmAmount * 520, time);
        modGain.gain.exponentialRampToValueAtTime(0.5, time + Math.min(decayTime, 0.24));

        modOsc.connect(modGain);
        modGain.connect(osc.frequency);
        modOsc.start(time);
        modOsc.stop(time + decayTime + 0.05);
      }

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(vol, time + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + decayTime);

      osc.connect(gain);
      connectDrumOutputOnRig(rig, gain);

      osc.start(time);
      osc.stop(time + decayTime + 0.05);
    }

    function trigger808SnareOnRig(rig, time, ch) {
      const ctx = rig.ctx;
      const vol = (ch.vol / 100) * 0.65;
      const tuneScale = 0.8 + (ch.tune / 100) * 0.45;
      const snappyDecay = 0.10 + (ch.decay / 100) * 0.22;
      const fmAmount = (ch.fm || 0) / 100;

      let fmModOsc = null;
      let fmModGain = null;
      if (fmAmount > 0.01) {
        fmModOsc = ctx.createOscillator();
        fmModGain = ctx.createGain();
        fmModOsc.type = "sawtooth";
        fmModOsc.frequency.setValueAtTime(430 * tuneScale, time);
        fmModOsc.frequency.exponentialRampToValueAtTime(145 * tuneScale, time + snappyDecay);

        fmModGain.gain.setValueAtTime(fmAmount * 780, time);
        fmModGain.gain.exponentialRampToValueAtTime(1.0, time + snappyDecay);
        fmModOsc.connect(fmModGain);
        fmModOsc.start(time);
        fmModOsc.stop(time + snappyDecay + 0.04);
      }

      [185 * tuneScale, 330 * tuneScale].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oGain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq * 1.35, time);
        osc.frequency.exponentialRampToValueAtTime(freq, time + 0.025);

        if (fmModGain) {
          fmModGain.connect(osc.frequency);
        }

        const bodyDur = 0.095 + fmAmount * 0.06;
        oGain.gain.setValueAtTime(vol * (idx === 0 ? 0.65 : 0.4), time);
        oGain.gain.exponentialRampToValueAtTime(0.001, time + bodyDur);

        osc.connect(oGain);
        connectDrumOutputOnRig(rig, oGain);
        osc.start(time);
        osc.stop(time + bodyDur + 0.02);
      });

      const noise = ctx.createBufferSource();
      noise.buffer = rig.noiseBuffer;

      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1200 * tuneScale;
      if (fmModGain) {
        fmModGain.connect(hp.frequency);
      }

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(vol * 0.85, time);
      nGain.gain.exponentialRampToValueAtTime(0.001, time + snappyDecay);

      noise.connect(hp);
      hp.connect(nGain);
      connectDrumOutputOnRig(rig, nGain);

      noise.start(time);
      noise.stop(time + snappyDecay + 0.03);
    }

    function trigger808ClapOnRig(rig, time, ch) {
      const ctx = rig.ctx;
      const vol = (ch.vol / 100) * 0.6;
      const bpFreq = 950 + (ch.tune / 100) * 500;
      const tailDecay = 0.16 + (ch.decay / 100) * 0.25;
      const fmAmount = (ch.fm || 0) / 100;

      const noise = ctx.createBufferSource();
      noise.buffer = rig.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = bpFreq;
      bp.Q.value = 1.9 + fmAmount * 4.5;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);

      for (let i = 0; i < 3; i++) {
        const t = time + i * 0.011;
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.02, t + 0.009);
      }
      const tailStart = time + 0.033;
      gain.gain.setValueAtTime(vol * 0.9, tailStart);
      gain.gain.exponentialRampToValueAtTime(0.0008, tailStart + tailDecay);

      // FM Filter & Metallic Clap Modulator
      if (fmAmount > 0.01) {
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();
        modOsc.type = "square";
        modOsc.frequency.setValueAtTime(240 + (ch.tune / 100) * 420, time);
        modOsc.frequency.exponentialRampToValueAtTime(85, tailStart + tailDecay);
        modGain.gain.setValueAtTime(fmAmount * 2100, time);
        modGain.gain.exponentialRampToValueAtTime(10, tailStart + tailDecay);

        modOsc.connect(modGain);
        modGain.connect(bp.frequency);

        // Also blend a subtle FM tonal body into the clap filter
        const toneSend = ctx.createGain();
        toneSend.gain.value = fmAmount * 0.35;
        modOsc.connect(toneSend);
        toneSend.connect(bp);

        modOsc.start(time);
        modOsc.stop(tailStart + tailDecay + 0.04);
      }

      noise.connect(bp);
      bp.connect(gain);
      connectDrumOutputOnRig(rig, gain);

      noise.start(time);
      noise.stop(tailStart + tailDecay + 0.04);
    }

    function trigger808HatOnRig(rig, time, ch, isOpen) {
      const ctx = rig.ctx;
      if (!isOpen && rig.activeOpenHatGain) {
        try {
          rig.activeOpenHatGain.gain.cancelScheduledValues(time);
          rig.activeOpenHatGain.gain.setTargetAtTime(0, time, 0.006);
        } catch (e) {}
      }

      const vol = (ch.vol / 100) * 0.90;
      const tuneScale = 0.82 + (ch.tune / 100) * 0.40;
      const fmAmount = (ch.fm || 0) / 100;
      const duration = isOpen
        ? (0.22 + (ch.decay / 100) * 0.48)
        : (0.045 + (ch.decay / 100) * 0.075);

      // 6 metallic square oscillators in the upper kHz range + crisp noise sizzle
      const ratios = [821.2, 1217.6, 1478.4, 2090.8, 2160.0, 3200.0];
      const metalSum = ctx.createGain();
      metalSum.gain.value = 0.45;

      let fmModGain = null;
      if (fmAmount > 0.01) {
        const fmOsc = ctx.createOscillator();
        fmModGain = ctx.createGain();
        fmOsc.type = "sawtooth";
        fmOsc.frequency.setValueAtTime(1180 * tuneScale, time);
        fmOsc.frequency.exponentialRampToValueAtTime(420 * tuneScale, time + duration);
        fmModGain.gain.setValueAtTime(fmAmount * 2600, time);
        fmModGain.gain.exponentialRampToValueAtTime(10, time + duration);
        fmOsc.connect(fmModGain);
        fmOsc.start(time);
        fmOsc.stop(time + duration + 0.02);
      }

      ratios.forEach(freq => {
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.value = freq * tuneScale;
        if (fmModGain) {
          fmModGain.connect(osc.frequency);
        }
        osc.connect(metalSum);
        osc.start(time);
        osc.stop(time + duration + 0.02);
      });

      // Add high-frequency cymbal sizzle from white noise buffer
      const noise = ctx.createBufferSource();
      noise.buffer = rig.noiseBuffer;
      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.95;
      noise.connect(noiseGain);
      noiseGain.connect(metalSum);
      noise.start(time);
      noise.stop(time + duration + 0.02);

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 7200 * tuneScale;
      bp.Q.value = 0.85 + fmAmount * 2.5;
      if (fmModGain) {
        fmModGain.connect(bp.frequency);
      }

      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 4800 - fmAmount * 1800;

      const envGain = ctx.createGain();
      envGain.gain.setValueAtTime(0.001, time);
      envGain.gain.linearRampToValueAtTime(vol, time + 0.0015);
      envGain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

      if (isOpen) {
        rig.activeOpenHatGain = envGain;
      }

      metalSum.connect(bp);
      bp.connect(hp);
      hp.connect(envGain);
      connectDrumOutputOnRig(rig, envGain);
    }

    function schedule808StepOnRig(rig, stepIndex, time) {
      if (!state.drums.bd.muted && state.drums.bd.steps[stepIndex]) {
        trigger808KickOnRig(rig, time, state.drums.bd);
      }
      if (!state.drums.sd.muted && state.drums.sd.steps[stepIndex]) {
        trigger808SnareOnRig(rig, time, state.drums.sd);
      }
      if (!state.drums.cp.muted && state.drums.cp.steps[stepIndex]) {
        trigger808ClapOnRig(rig, time, state.drums.cp);
      }
      if (!state.drums.oh.muted && state.drums.oh.steps[stepIndex]) {
        trigger808HatOnRig(rig, time, state.drums.oh, true);
      }
      if (!state.drums.ch.muted && state.drums.ch.steps[stepIndex]) {
        trigger808HatOnRig(rig, time, state.drums.ch, false);
      }
    }

    function scheduleFullStepOnRig(rig, stepIndex, baseTime) {
      const baseStepDur = (60.0 / state.bpm) / 4.0;
      const swingOffset = (stepIndex % 2 === 1)
        ? (state.swing / 100) * (baseStepDur * 0.66)
        : 0;
      const actualTime = baseTime + swingOffset;

      schedule303StepOnRig(rig, "A", stepIndex, actualTime, baseStepDur);
      schedule303StepOnRig(rig, "B", stepIndex, actualTime, baseStepDur);
      schedule808StepOnRig(rig, stepIndex, actualTime);

      return actualTime;
    }

    // =======================================================================
    // WAV LOOP EXPORT (OFFLINEAUDIOCONTEXT -> 16-BIT PCM STEREO WAVE FILE)
    // =======================================================================
    function audioBufferToWavBlob(audioBuffer) {
      const numChannels = audioBuffer.numberOfChannels;
      const sampleRate = audioBuffer.sampleRate;
      const numFrames = audioBuffer.length;
      const bytesPerSample = 2; // 16-bit PCM
      const blockAlign = numChannels * bytesPerSample;
      const dataByteLength = numFrames * blockAlign;
      const buffer = new ArrayBuffer(44 + dataByteLength);
      const view = new DataView(buffer);

      function writeStr(offset, str) {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      }

      // RIFF WAVE Header
      writeStr(0, "RIFF");
      view.setUint32(4, 36 + dataByteLength, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);             // Subchunk1Size (16 for PCM)
      view.setUint16(20, 1, true);              // AudioFormat (1 = PCM)
      view.setUint16(22, numChannels, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * blockAlign, true);
      view.setUint16(32, blockAlign, true);
      view.setUint16(34, 16, true);             // BitsPerSample (16)
      writeStr(36, "data");
      view.setUint32(40, dataByteLength, true);

      const channels = [];
      for (let c = 0; c < numChannels; c++) {
        channels.push(audioBuffer.getChannelData(c));
      }

      let offset = 44;
      for (let i = 0; i < numFrames; i++) {
        for (let c = 0; c < numChannels; c++) {
          const sample = Math.max(-1, Math.min(1, channels[c][i]));
          const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
          view.setInt16(offset, int16, true);
          offset += 2;
        }
      }

      return new Blob([buffer], { type: "audio/wav" });
    }

    async function exportLoopWav() {
      const btn = document.getElementById("exportWavBtn");
      const bars = parseInt(document.getElementById("exportBarsSelect").value, 10) || 2;
      const origText = btn.textContent;

      try {
        btn.disabled = true;
        btn.textContent = "RENDER...";

        const sampleRate = 44100;
        const stepDur = (60.0 / state.bpm) / 4.0;
        const totalSteps = bars * 16;
        // Pre-warm 4 steps so delay tail & slide state at Loop Start (Step 0) are seamless!
        const preWarmSteps = 4;
        const totalRenderSteps = preWarmSteps + totalSteps;
        const totalDurationSec = totalRenderSteps * stepDur;
        const totalFrames = Math.ceil(totalDurationSec * sampleRate);

        const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        const offlineCtx = new OfflineCtx(2, totalFrames, sampleRate);
        const offlineRig = buildAudioRig(offlineCtx, false);

        for (let i = 0; i < totalRenderSteps; i++) {
          const stepIdx = (16 - preWarmSteps + i) % 16;
          const stepTime = i * stepDur;
          scheduleFullStepOnRig(offlineRig, stepIdx, stepTime);
        }

        const renderedBuffer = await offlineCtx.startRendering();

        // Slice out the exact loop region (skipping the 4 pre-warm steps)
        const startFrame = Math.floor(preWarmSteps * stepDur * sampleRate);
        const loopFrames = Math.floor(totalSteps * stepDur * sampleRate);
        const loopBuffer = offlineCtx.createBuffer(2, loopFrames, sampleRate);

        for (let c = 0; c < 2; c++) {
          const src = renderedBuffer.getChannelData(c);
          const dst = loopBuffer.getChannelData(c);
          for (let i = 0; i < loopFrames; i++) {
            dst[i] = src[startFrame + i] || 0;
          }
          // Micro 64-sample crossfade at loop end to prevent any sub-sample click
          const fadeSamples = Math.min(64, loopFrames);
          for (let f = 0; f < fadeSamples; f++) {
            const alpha = f / fadeSamples;
            const endIdx = loopFrames - fadeSamples + f;
            dst[endIdx] = dst[endIdx] * (1 - alpha) + dst[f] * alpha;
          }
        }

        const wavBlob = audioBufferToWavBlob(loopBuffer);
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement("a");
        const bpmStr = Math.round(state.bpm);
        a.href = url;
        a.download = `Mr338_Loop_${bpmStr}BPM_${bars}Bars.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 5000);

        btn.textContent = "✓ DONE";
        setTimeout(() => {
          btn.textContent = origText;
          btn.disabled = false;
        }, 1200);
      } catch (err) {
        console.error("WAV Export failed:", err);
        btn.textContent = "ERR";
        setTimeout(() => {
          btn.textContent = origText;
          btn.disabled = false;
        }, 1500);
      }
    }

    // =======================================================================
    // PRECISION LOOKAHEAD SEQUENCER CLOCK (setInterval + currentTime)
    // =======================================================================
    const LOOKAHEAD_MS = 25.0;
    const SCHEDULE_AHEAD_SEC = 0.10;

    let current16thStep = 0;
    let nextNoteTime = 0.0;
    let schedulerTimerId = null;
    const visualStepQueue = [];
    let lastDrawnStep = -1;

    function scheduleStep(stepIndex, time) {
      const actualTime = scheduleFullStepOnRig(liveRig, stepIndex, time);
      visualStepQueue.push({ step: stepIndex, time: actualTime });
    }

    function advanceNote() {
      const secondsPerBeat = 60.0 / state.bpm;
      nextNoteTime += 0.25 * secondsPerBeat;
      current16thStep = (current16thStep + 1) % 16;
    }

    function schedulerTick() {
      while (nextNoteTime < audioCtx.currentTime + SCHEDULE_AHEAD_SEC) {
        scheduleStep(current16thStep, nextNoteTime);
        advanceNote();
      }
    }

    function togglePlayStop() {
      initAudioEngine();
      state.isPlaying = !state.isPlaying;

      const btn = document.getElementById("playStopBtn");
      const led = document.getElementById("playLed");
      const txt = document.getElementById("playBtnText");

      if (state.isPlaying) {
        current16thStep = 0;
        nextNoteTime = audioCtx.currentTime + 0.04;
        visualStepQueue.length = 0;
        schedulerTimerId = setInterval(schedulerTick, LOOKAHEAD_MS);

        btn.classList.add("playing");
        led.classList.add("on");
        txt.textContent = "STOP";
      } else {
        clearInterval(schedulerTimerId);
        schedulerTimerId = null;

        ["A", "B"].forEach(k => silence303VoiceNow(k));

        btn.classList.remove("playing");
        led.classList.remove("on");
        txt.textContent = "START";
        clearStepLEDs();
      }
      updateDiscordActivityStatus();
    }

    function updateVisualLEDs() {
      if (state.isPlaying && audioCtx) {
        const currentTime = audioCtx.currentTime;
        let currentStep = lastDrawnStep;

        while (visualStepQueue.length && visualStepQueue[0].time <= currentTime) {
          currentStep = visualStepQueue[0].step;
          visualStepQueue.shift();
        }

        if (currentStep !== lastDrawnStep && currentStep >= 0) {
          lastDrawnStep = currentStep;
          highlightStepLEDs(currentStep);
        }
      }
      requestAnimationFrame(updateVisualLEDs);
    }

    function clearStepLEDs() {
      lastDrawnStep = -1;
      document.querySelectorAll(".step-runner-led").forEach(el => el.classList.remove("on"));
      document.getElementById("stepReadout").textContent = "STP 01";
    }

    function highlightStepLEDs(stepIdx) {
      document.querySelectorAll(".step-runner-led").forEach(el => {
        const idx = parseInt(el.dataset.step, 10);
        el.classList.toggle("on", idx === stepIdx);
      });
      document.getElementById("stepReadout").textContent =
        "STP " + String(stepIdx + 1).padStart(2, "0");
    }

    // =======================================================================
    // REAL-TIME OSCILLOSCOPE IN RACK HEADER
    // =======================================================================
    function startOscilloscope() {
      const canvas = document.getElementById("scopeCanvas");
      const ctx = canvas.getContext("2d");
      const bufferLength = analyserNode.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      function draw() {
        requestAnimationFrame(draw);
        analyserNode.getByteTimeDomainData(dataArray);

        ctx.fillStyle = "#0b110d";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "#18291d";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();

        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "#3dff6b";
        ctx.beginPath();

        const sliceWidth = canvas.width / bufferLength;
        let x = 0;
        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * canvas.height) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
        ctx.stroke();
      }
      draw();
    }

    // =======================================================================
    // UI BUILDER: 303 SEQUENCER GRIDS & 808 DRUM MATRIX
    // =======================================================================
    function build303SequencerUI(unitKey) {
      const container = document.getElementById("seqGrid303" + unitKey);
      container.innerHTML = "";

      const hdrLabel = document.createElement("div");
      hdrLabel.className = "seq-row-label";
      hdrLabel.textContent = "STEP / LED";
      container.appendChild(hdrLabel);

      for (let s = 0; s < 16; s++) {
        const colHdr = document.createElement("div");
        colHdr.className = "step-col-header" + (s % 4 === 0 ? " beat-marker" : "");
        colHdr.innerHTML = `
          <span>${s + 1}</span>
          <div class="led step-runner-led" data-step="${s}"></div>
        `;
        container.appendChild(colHdr);
      }

      const noteLabel = document.createElement("div");
      noteLabel.className = "seq-row-label";
      noteLabel.textContent = "NOTE";
      container.appendChild(noteLabel);

      for (let s = 0; s < 16; s++) {
        const sel = document.createElement("select");
        sel.className = "note-select";
        sel.dataset.unit = unitKey;
        sel.dataset.step = s;
        NOTE_NAMES.forEach((n, idx) => {
          const opt = document.createElement("option");
          opt.value = idx;
          opt.textContent = n;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", e => {
          state.units303[unitKey].steps[s].note = parseInt(e.target.value, 10);
        });
        container.appendChild(sel);
      }

      const octLabel = document.createElement("div");
      octLabel.className = "seq-row-label";
      octLabel.textContent = "OCTAVE";
      container.appendChild(octLabel);

      for (let s = 0; s < 16; s++) {
        const btn = document.createElement("button");
        btn.className = "step-btn-303";
        btn.dataset.unit = unitKey;
        btn.dataset.step = s;
        btn.dataset.field = "oct";
        btn.title = "Normal -> +1 Oktave (UP) -> -1 Oktave (DN)";
        btn.addEventListener("click", () => {
          const st = state.units303[unitKey].steps[s];
          st.oct = st.oct === 0 ? 1 : (st.oct === 1 ? -1 : 0);
          render303StepCell(unitKey, s);
        });
        container.appendChild(btn);
      }

      const accLabel = document.createElement("div");
      accLabel.className = "seq-row-label";
      accLabel.textContent = "ACCENT";
      container.appendChild(accLabel);

      for (let s = 0; s < 16; s++) {
        const btn = document.createElement("button");
        btn.className = "step-btn-303";
        btn.dataset.unit = unitKey;
        btn.dataset.step = s;
        btn.dataset.field = "acc";
        btn.textContent = "ACC";
        btn.addEventListener("click", () => {
          const st = state.units303[unitKey].steps[s];
          st.acc = st.acc ? 0 : 1;
          render303StepCell(unitKey, s);
        });
        container.appendChild(btn);
      }

      const slideLabel = document.createElement("div");
      slideLabel.className = "seq-row-label";
      slideLabel.textContent = "SLIDE";
      container.appendChild(slideLabel);

      for (let s = 0; s < 16; s++) {
        const btn = document.createElement("button");
        btn.className = "step-btn-303";
        btn.dataset.unit = unitKey;
        btn.dataset.step = s;
        btn.dataset.field = "slide";
        btn.textContent = "SLD";
        btn.addEventListener("click", () => {
          const st = state.units303[unitKey].steps[s];
          st.slide = st.slide ? 0 : 1;
          render303StepCell(unitKey, s);
        });
        container.appendChild(btn);
      }

      const gateLabel = document.createElement("div");
      gateLabel.className = "seq-row-label";
      gateLabel.textContent = "GATE";
      container.appendChild(gateLabel);

      for (let s = 0; s < 16; s++) {
        const btn = document.createElement("button");
        btn.className = "step-btn-303";
        btn.dataset.unit = unitKey;
        btn.dataset.step = s;
        btn.dataset.field = "gate";
        btn.textContent = "ON";
        btn.addEventListener("click", () => {
          const st = state.units303[unitKey].steps[s];
          st.gate = st.gate ? 0 : 1;
          render303StepCell(unitKey, s);
        });
        container.appendChild(btn);
      }
    }

    function render303StepCell(unitKey, s) {
      const panel = document.getElementById("seqGrid303" + unitKey);
      const st = state.units303[unitKey].steps[s];

      const sel = panel.querySelector(`select[data-step="${s}"]`);
      if (sel) sel.value = st.note;

      const octBtn = panel.querySelector(`button[data-step="${s}"][data-field="oct"]`);
      if (octBtn) {
        octBtn.classList.remove("oct-up", "oct-down");
        if (st.oct === 1) {
          octBtn.classList.add("oct-up");
          octBtn.textContent = "UP▲";
        } else if (st.oct === -1) {
          octBtn.classList.add("oct-down");
          octBtn.textContent = "DN▼";
        } else {
          octBtn.textContent = "—";
        }
      }

      const accBtn = panel.querySelector(`button[data-step="${s}"][data-field="acc"]`);
      if (accBtn) accBtn.classList.toggle("acc-on", Boolean(st.acc));

      const sldBtn = panel.querySelector(`button[data-step="${s}"][data-field="slide"]`);
      if (sldBtn) sldBtn.classList.toggle("slide-on", Boolean(st.slide));

      const gateBtn = panel.querySelector(`button[data-step="${s}"][data-field="gate"]`);
      if (gateBtn) {
        gateBtn.classList.toggle("gate-on", Boolean(st.gate));
        gateBtn.textContent = st.gate ? "ON" : "OFF";
      }
    }

    function refreshAll303StepsUI(unitKey) {
      for (let s = 0; s < 16; s++) {
        render303StepCell(unitKey, s);
      }
    }

    function build808UI() {
      const rowsContainer = document.getElementById("drumRowsContainer");
      rowsContainer.innerHTML = "";

      DRUM_CHANNELS.forEach(dc => {
        const row = document.createElement("div");
        row.className = "drum-row";

        const strip = document.createElement("div");
        strip.className = "drum-voice-strip";
        strip.innerHTML = `
          <div class="drum-name-box">
            <span class="drum-short">${dc.short}</span>
            <span class="drum-long">${dc.name}</span>
          </div>
          <div class="knob-container" data-drum="${dc.id}" data-param="vol" data-min="0" data-max="100" data-val="${dc.vol}" data-step="1">
            <div class="knob-label">LEVEL</div>
            <div class="knob-outer small"><div class="knob-cap"><div class="knob-indicator"></div></div></div>
          </div>
          <div class="knob-container" data-drum="${dc.id}" data-param="tune" data-min="0" data-max="100" data-val="${dc.tune}" data-step="1">
            <div class="knob-label">TONE</div>
            <div class="knob-outer small"><div class="knob-cap"><div class="knob-indicator"></div></div></div>
          </div>
          <div class="knob-container" data-drum="${dc.id}" data-param="decay" data-min="0" data-max="100" data-val="${dc.decay}" data-step="1">
            <div class="knob-label">DECAY</div>
            <div class="knob-outer small"><div class="knob-cap"><div class="knob-indicator"></div></div></div>
          </div>
          <div class="knob-container" data-drum="${dc.id}" data-param="fm" data-min="0" data-max="100" data-val="${dc.fm}" data-step="1" title="FM Synthese / Frequenz-Modulation Intensität">
            <div class="knob-label">FM</div>
            <div class="knob-outer small"><div class="knob-cap"><div class="knob-indicator"></div></div></div>
          </div>
          <button class="mute-btn" data-drummute="${dc.id}">M</button>
        `;
        row.appendChild(strip);

        const stepsGrid = document.createElement("div");
        stepsGrid.className = "drum-steps-grid";

        for (let s = 0; s < 16; s++) {
          const grp = Math.floor(s / 4) + 1;
          const btn = document.createElement("button");
          btn.className = `step-btn-808 grp-${grp}`;
          btn.dataset.drum = dc.id;
          btn.dataset.step = s;
          btn.innerHTML = `<div class="step-led"></div><span class="step-num-mini">${s + 1}</span>`;
          btn.addEventListener("click", () => {
            state.drums[dc.id].steps[s] = !state.drums[dc.id].steps[s];
            btn.classList.toggle("active", state.drums[dc.id].steps[s]);
          });
          stepsGrid.appendChild(btn);
        }

        row.appendChild(stepsGrid);
        rowsContainer.appendChild(row);
      });

      const chaser = document.getElementById("chaser808");
      chaser.innerHTML = "";
      for (let s = 0; s < 16; s++) {
        const cell = document.createElement("div");
        cell.className = "chaser-cell";
        cell.innerHTML = `
          <div class="led step-runner-led" data-step="${s}"></div>
          <span>${s + 1}</span>
        `;
        chaser.appendChild(cell);
      }

      document.querySelectorAll("[data-drummute]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.drummute;
          state.drums[id].muted = !state.drums[id].muted;
          btn.classList.toggle("muted", state.drums[id].muted);
        });
      });
    }

    function refresh808StepsUI() {
      DRUM_CHANNELS.forEach(dc => {
        for (let s = 0; s < 16; s++) {
          const btn = document.querySelector(`.step-btn-808[data-drum="${dc.id}"][data-step="${s}"]`);
          if (btn) btn.classList.toggle("active", Boolean(state.drums[dc.id].steps[s]));
        }
      });
    }

    // =======================================================================
    // ROTARY KNOBS ENGINE (Pointer Events for Mouse + Mobile Touch Support)
    // =======================================================================
    function formatKnobTip(param, val) {
      if (param === "cutoff" || param === "envMod") return Math.round(val) + (param === "cutoff" ? "Hz" : "");
      if (param === "decay") return Math.round(val * 1000) + "ms";
      if (param === "tune" || param === "resonance") return Number(val).toFixed(1);
      return Math.round(val) + "%";
    }

    function applyKnobValue(container, val) {
      const min = parseFloat(container.dataset.min);
      const max = parseFloat(container.dataset.max);
      const step = parseFloat(container.dataset.step) || 1;
      const clamped = Math.min(max, Math.max(min, val));
      const stepped = Math.round(clamped / step) * step;

      container.dataset.val = stepped;

      const norm = (stepped - min) / (max - min);
      const angle = -135 + norm * 270;
      const ind = container.querySelector(".knob-indicator");
      if (ind) ind.style.transform = `rotate(${angle}deg)`;

      const param = container.dataset.param;
      const unitKey = container.dataset.unit;
      const drumId = container.dataset.drum;

      const tip = container.querySelector(".knob-val-tip");
      if (tip) tip.textContent = formatKnobTip(param, stepped);

      if (unitKey) {
        const u = state.units303[unitKey];
        u[param] = stepped;
        if (audioCtx && liveRig && liveRig.voices303[unitKey]) {
          const now = audioCtx.currentTime;
          const v = liveRig.voices303[unitKey];
          if (param === "cutoff") {
            v.filter1.frequency.setTargetAtTime(stepped, now, 0.015);
            v.filter2.frequency.setTargetAtTime(stepped, now, 0.015);
          } else if (param === "resonance") {
            v.filter1.Q.setTargetAtTime(stepped * 0.65, now, 0.015);
            v.filter2.Q.setTargetAtTime(stepped * 0.65, now, 0.015);
          } else if (param === "volume") {
            v.chGain.gain.setTargetAtTime(stepped / 100, now, 0.015);
          }
        }
      } else if (drumId) {
        state.drums[drumId][param] = stepped;
      } else {
        state[param] = stepped;
        if (param === "bpm") {
          document.getElementById("bpmLcd").textContent = stepped.toFixed(1);
        }
        updateMasterFXParams();
      }
    }

    function initAllKnobs() {
      document.querySelectorAll(".knob-container").forEach(container => {
        const defaultVal = parseFloat(container.dataset.val);
        container.dataset.default = defaultVal;
        applyKnobValue(container, defaultVal);

        const outer = container.querySelector(".knob-outer");
        let startY = 0;
        let startVal = 0;
        let activePointerId = null;

        outer.addEventListener("pointerdown", e => {
          e.preventDefault();
          activePointerId = e.pointerId;
          outer.setPointerCapture(e.pointerId);
          startY = e.clientY;
          startVal = parseFloat(container.dataset.val);
        });

        outer.addEventListener("pointermove", e => {
          if (activePointerId !== e.pointerId) return;
          const dy = startY - e.clientY;
          const min = parseFloat(container.dataset.min);
          const max = parseFloat(container.dataset.max);
          const sensitivity = e.shiftKey ? 450 : 150;
          const delta = (dy / sensitivity) * (max - min);
          applyKnobValue(container, startVal + delta);
        });

        const endDrag = e => {
          if (activePointerId === e.pointerId) {
            activePointerId = null;
            try { outer.releasePointerCapture(e.pointerId); } catch (_) {}
          }
        };

        outer.addEventListener("pointerup", endDrag);
        outer.addEventListener("pointercancel", endDrag);

        outer.addEventListener("dblclick", () => {
          applyKnobValue(container, parseFloat(container.dataset.default));
        });

        outer.addEventListener("wheel", e => {
          e.preventDefault();
          const step = parseFloat(container.dataset.step) || 1;
          const cur = parseFloat(container.dataset.val);
          const dir = e.deltaY < 0 ? 1 : -1;
          applyKnobValue(container, cur + dir * step * 2);
        }, { passive: false });
      });
    }

    function syncKnobsFromState() {
      document.querySelectorAll(".knob-container").forEach(c => {
        const param = c.dataset.param;
        const unitKey = c.dataset.unit;
        const drumId = c.dataset.drum;
        if (unitKey) {
          applyKnobValue(c, state.units303[unitKey][param]);
        } else if (drumId) {
          applyKnobValue(c, state.drums[drumId][param]);
        } else if (state[param] !== undefined) {
          applyKnobValue(c, state[param]);
        }
      });
    }

    // =======================================================================
    // TRUE STOCHASTIC TB-303 RANDOMIZER (100% RANDOM STEPS, NOTES & SYNTH KNOBS)
    // =======================================================================
    function randomize303Pattern(unitKey) {
      const gateDensity = 0.40 + Math.random() * 0.50; // 40% - 90% active steps
      const accProb = 0.15 + Math.random() * 0.45;     // 15% - 60% accent chance
      const slideProb = 0.15 + Math.random() * 0.45;   // 15% - 60% slide chance

      const steps = [];
      for (let s = 0; s < 16; s++) {
        const gate = Math.random() < gateDensity ? 1 : 0;
        // All 13 chromatic notes (C to C') freely selectable on every step (including step 1!)
        const note = Math.floor(Math.random() * NOTE_NAMES.length);
        // True random octave (-1, 0, +1)
        const octRoll = Math.random();
        const oct = octRoll < 0.30 ? -1 : (octRoll < 0.62 ? 0 : 1);
        const acc = (Math.random() < accProb) ? 1 : 0;
        const slide = (Math.random() < slideProb) ? 1 : 0;
        steps.push({ note, oct, acc, slide, gate });
      }

      // Guarantee at least one active gate
      if (!steps.some(st => st.gate)) {
        steps[Math.floor(Math.random() * 16)].gate = 1;
      }

      const u = state.units303[unitKey];
      u.steps = steps;

      // Also randomize 303 Waveform & Filter/Envelope knobs for true Acid variety
      const newWave = Math.random() < 0.5 ? "sawtooth" : "square";
      setUnitWaveUI(unitKey, newWave);

      u.cutoff = Math.round((120 + Math.random() * 2400) / 10) * 10;
      u.resonance = Math.round((2.5 + Math.random() * 14.5) * 10) / 10;
      u.envMod = Math.round((400 + Math.random() * 4200) / 20) * 20;
      u.decay = Math.round((0.08 + Math.random() * 0.75) * 100) / 100;
      u.accent = Math.round(25 + Math.random() * 75);
      u.muted = false;

      refreshAll303StepsUI(unitKey);
      syncKnobsFromState();
      refreshMuteButtonsUI();
    }

    function clear303Pattern(unitKey) {
      state.units303[unitKey].steps = Array.from({ length: 16 }, () => ({
        note: 0, oct: 0, acc: 0, slide: 0, gate: 0
      }));
      silence303VoiceNow(unitKey);
      refreshAll303StepsUI(unitKey);
    }

    // =======================================================================
    // TRUE STOCHASTIC TR-808 DRUM RANDOMIZER (100% RANDOM PER STEP & KNOB)
    // =======================================================================
    function randomize808Groove() {
      DRUM_CHANNELS.forEach(dc => {
        // Choose a random step density for this channel on each click (between 15% and 65%)
        const channelDensity = 0.15 + Math.random() * 0.50;

        // Roll every single step (0..15) independently via Math.random()
        const newSteps = new Array(16).fill(false).map(() => Math.random() < channelDensity);

        // Guarantee at least one active trigger on each drum channel
        if (!newSteps.some(Boolean)) {
          newSteps[Math.floor(Math.random() * 16)] = true;
        }

        state.drums[dc.id].steps = newSteps;

        // Unmute channel so all randomized drums are heard
        state.drums[dc.id].muted = false;
        const mBtn = document.querySelector(`[data-drummute="${dc.id}"]`);
        if (mBtn) mBtn.classList.remove("muted");

        // Truly randomize Tone, Decay, and FM knobs (leave LEVEL / vol untouched!)
        state.drums[dc.id].tune = Math.round(Math.random() * 100);
        state.drums[dc.id].decay = Math.round(10 + Math.random() * 90);
        state.drums[dc.id].fm = Math.round(Math.random() * 75);
      });

      refresh808StepsUI();
      syncKnobsFromState();

      const btn = document.getElementById("random808Btn");
      if (btn) {
        btn.textContent = "✓ RANDOMIZED!";
        clearTimeout(btn._resetTimer);
        btn._resetTimer = setTimeout(() => {
          btn.textContent = "RANDOMIZE DRUM GROOVE";
        }, 900);
      }
    }

    function clear808Groove() {
      DRUM_CHANNELS.forEach(dc => {
        state.drums[dc.id].steps.fill(false);
        state.drums[dc.id].vol = dc.vol;
        state.drums[dc.id].tune = dc.tune;
        state.drums[dc.id].decay = dc.decay;
        state.drums[dc.id].fm = dc.fm;
        state.drums[dc.id].muted = false;
      });
      refresh808StepsUI();
      syncKnobsFromState();
      refreshMuteButtonsUI();
      updateMasterFXParams();
    }

    function setUnitWaveUI(unitKey, wave) {
      state.units303[unitKey].wave = wave;
      if (audioCtx && liveRig && liveRig.voices303[unitKey]) {
        liveRig.voices303[unitKey].osc.type = wave;
      }
      document.querySelectorAll(`.wave-btn[data-unit="${unitKey}"]`).forEach(btn => {
        btn.classList.toggle("active", btn.dataset.wave === wave);
      });
    }

    function refreshMuteButtonsUI() {
      ["A", "B"].forEach(unitKey => {
        const mBtn = document.getElementById("mute303" + unitKey);
        if (mBtn) mBtn.classList.toggle("muted", Boolean(state.units303[unitKey].muted));
      });
      DRUM_CHANNELS.forEach(dc => {
        const mBtn = document.querySelector(`[data-drummute="${dc.id}"]`);
        if (mBtn) mBtn.classList.toggle("muted", Boolean(state.drums[dc.id].muted));
      });
      document.querySelectorAll(".mini-toggle").forEach(btn => {
        const fx = btn.dataset.fx;
        const target = btn.dataset.target;
        if (state.fxRouting[fx] && state.fxRouting[fx][target] !== undefined) {
          btn.classList.toggle("active", Boolean(state.fxRouting[fx][target]));
        }
      });
    }

    function loadPreset(index) {
      const p = DEMO_PRESETS[index];
      if (!p) return;

      state.bpm = p.bpm;
      state.swing = p.swing;
      state.delayTime = typeof p.delayTime === "number" ? p.delayTime : 3;
      state.delayFb = typeof p.delayFb === "number" ? p.delayFb : 46;
      state.delayMix = typeof p.delayMix === "number" ? p.delayMix : 32;
      state.fxRouting.dist = { "303A": false, "303B": false, "808": false };
      state.fxRouting.delay = { "303A": true, "303B": true, "808": false };

      ["A", "B"].forEach(unitKey => {
        const src = p[unitKey];
        const dst = state.units303[unitKey];
        dst.cutoff = src.cutoff;
        dst.resonance = src.resonance;
        dst.envMod = src.envMod;
        dst.decay = src.decay;
        dst.accent = src.accent;
        dst.volume = typeof src.volume === "number" ? src.volume : 50;
        dst.steps = src.steps.map(st => ({ ...st }));
        silence303VoiceNow(unitKey);
        setUnitWaveUI(unitKey, src.wave);
        refreshAll303StepsUI(unitKey);
      });

      DRUM_CHANNELS.forEach(dc => {
        const ch = state.drums[dc.id];
        ch.steps = p.drums[dc.id].map(v => Boolean(v));
        const dp = p.drumParams && p.drumParams[dc.id];
        ch.tune = dp && typeof dp.tune === "number" ? dp.tune : dc.tune;
        ch.decay = dp && typeof dp.decay === "number" ? dp.decay : dc.decay;
        ch.fm = dp && typeof dp.fm === "number" ? dp.fm : dc.fm;
      });
      refresh808StepsUI();
      syncKnobsFromState();
      refreshMuteButtonsUI();
      updateMasterFXParams();
    }

    // =======================================================================
    // 16-SLOT USER PATTERN MEMORY BANK (LOCALSTORAGE PERSISTENCE)
    // =======================================================================
    const USER_PATTERNS_STORAGE_KEY = "mr338_user_patterns_16slots_v1";
    let userPatternsBank = new Array(16).fill(null);

    function loadUserBankFromStorage() {
      try {
        const raw = localStorage.getItem(USER_PATTERNS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            for (let i = 0; i < 16; i++) {
              userPatternsBank[i] = parsed[i] || null;
            }
          }
        }
      } catch (e) {
        console.warn("Could not read user patterns from localStorage:", e);
      }
      renderUserSlotOptions();
    }

    function saveUserBankToStorage() {
      try {
        localStorage.setItem(USER_PATTERNS_STORAGE_KEY, JSON.stringify(userPatternsBank));
      } catch (e) {
        console.warn("Could not save user patterns to localStorage:", e);
      }
    }

    function renderUserSlotOptions(selectedIndex = null) {
      const sel = document.getElementById("userSlotSelect");
      if (!sel) return;
      const currentVal = selectedIndex !== null ? selectedIndex : (parseInt(sel.value, 10) || 0);
      sel.innerHTML = "";

      for (let i = 0; i < 16; i++) {
        const opt = document.createElement("option");
        opt.value = i;
        const slotNum = String(i + 1).padStart(2, "0");
        const entry = userPatternsBank[i];
        opt.textContent = entry && entry.name
          ? `U${slotNum}: ${entry.name}`
          : `U${slotNum}: [Empty Slot]`;
        sel.appendChild(opt);
      }
      sel.value = currentVal;

      const nameInput = document.getElementById("userPatternName");
      if (nameInput) {
        const entry = userPatternsBank[currentVal];
        nameInput.value = entry && entry.name ? entry.name : "";
      }
    }

    function serializeCurrentPattern(customName) {
      return {
        name: customName,
        savedAt: new Date().toISOString(),
        bpm: state.bpm,
        swing: state.swing,
        masterVol: state.masterVol,
        distDrive: state.distDrive,
        delayTime: state.delayTime,
        delayFb: state.delayFb,
        delayMix: state.delayMix,
        fxRouting: JSON.parse(JSON.stringify(state.fxRouting)),
        units303: JSON.parse(JSON.stringify(state.units303)),
        drums: JSON.parse(JSON.stringify(state.drums))
      };
    }

    function applyUserPatternData(data) {
      if (!data) return false;

      state.bpm = data.bpm ?? 128;
      state.swing = data.swing ?? 16;
      state.masterVol = data.masterVol ?? 82;
      state.distDrive = data.distDrive ?? 48;
      state.delayTime = data.delayTime ?? 3;
      state.delayFb = data.delayFb ?? 46;
      state.delayMix = data.delayMix ?? 32;

      if (data.fxRouting) {
        state.fxRouting = JSON.parse(JSON.stringify(data.fxRouting));
      }

      ["A", "B"].forEach(unitKey => {
        if (data.units303 && data.units303[unitKey]) {
          state.units303[unitKey] = JSON.parse(JSON.stringify(data.units303[unitKey]));
          setUnitWaveUI(unitKey, state.units303[unitKey].wave);
          refreshAll303StepsUI(unitKey);
        }
      });

      if (data.drums) {
        DRUM_CHANNELS.forEach(dc => {
          if (data.drums[dc.id]) {
            state.drums[dc.id] = JSON.parse(JSON.stringify(data.drums[dc.id]));
          }
        });
        refresh808StepsUI();
      }

      syncKnobsFromState();
      refreshMuteButtonsUI();
      updateMasterFXParams();
      return true;
    }

    function saveToCurrentUserSlot() {
      const sel = document.getElementById("userSlotSelect");
      const nameInput = document.getElementById("userPatternName");
      const saveBtn = document.getElementById("saveUserSlotBtn");
      const slotIdx = parseInt(sel.value, 10) || 0;
      const slotNum = String(slotIdx + 1).padStart(2, "0");

      const rawName = (nameInput.value || "").trim();
      const finalName = rawName || `Acid Pattern ${slotNum}`;
      nameInput.value = finalName;

      userPatternsBank[slotIdx] = serializeCurrentPattern(finalName);
      saveUserBankToStorage();
      renderUserSlotOptions(slotIdx);

      const orig = saveBtn.textContent;
      saveBtn.textContent = "✓ SAVED";
      setTimeout(() => { saveBtn.textContent = orig; }, 1000);
    }

    function loadFromCurrentUserSlot() {
      const sel = document.getElementById("userSlotSelect");
      const loadBtn = document.getElementById("loadUserSlotBtn");
      const nameInput = document.getElementById("userPatternName");
      const slotIdx = parseInt(sel.value, 10) || 0;
      const entry = userPatternsBank[slotIdx];

      if (!entry) {
        const orig = loadBtn.textContent;
        loadBtn.textContent = "EMPTY";
        setTimeout(() => { loadBtn.textContent = orig; }, 900);
        return;
      }

      applyUserPatternData(entry);
      if (nameInput) nameInput.value = entry.name || "";

      const orig = loadBtn.textContent;
      loadBtn.textContent = "✓ LOADED";
      setTimeout(() => { loadBtn.textContent = orig; }, 900);
    }

    function deleteCurrentUserSlot() {
      const sel = document.getElementById("userSlotSelect");
      const delBtn = document.getElementById("delUserSlotBtn");
      const slotIdx = parseInt(sel.value, 10) || 0;

      userPatternsBank[slotIdx] = null;
      saveUserBankToStorage();
      renderUserSlotOptions(slotIdx);

      const orig = delBtn.textContent;
      delBtn.textContent = "✓ DEL";
      setTimeout(() => { delBtn.textContent = orig; }, 900);
    }

    // =======================================================================
    // DISCORD EMBEDDED APP / ACTIVITY INTEGRATION (@discord/embedded-app-sdk)
    // =======================================================================
    // Trage hier deine Discord Application Client ID aus dem Discord Developer Portal ein
    // (oder übergebe sie per URL-Parameter: ?client_id=DEINE_CLIENT_ID)
    const DISCORD_CLIENT_ID = "1570004020406394880";

    let discordSdkInstance = null;
    let discordBridgeState = {
      isEmbeddedInDiscord: false,
      isReady: false,
      frameId: null,
      instanceId: null,
      platform: null,
      clientId: DISCORD_CLIENT_ID
    };

    /**
     * Sendet ein natives Discord Activity Iframe-RPC-Kommando per postMessage.
     * Funktioniert komplett ohne Bundler und ohne externe CDN-Freigabe direkt
     * in der strengen Discord-Iframe-Sandbox (*.discordsays.com).
     */
    function sendDiscordRpcCommand(cmd, args = {}) {
      if (!discordBridgeState.isEmbeddedInDiscord || !window.parent || window.parent === window) return;
      const nonce = (typeof crypto !== "undefined" && crypto.randomUUID)
        ? crypto.randomUUID()
        : "mr338-" + Date.now() + "-" + Math.random().toString(16).slice(2);
      try {
        // Opcode 1 = FRAME (RPC Command)
        window.parent.postMessage([1, { cmd, args, nonce }], "*");
      } catch (e) {
        // Ignorieren, falls außerhalb von Discord aufgerufen
      }
    }

    /**
     * Aktualisiert den Discord Rich-Presence / Activity-Status (falls in Discord gestartet).
     */
    function updateDiscordActivityStatus() {
      if (!discordBridgeState.isEmbeddedInDiscord || !discordBridgeState.isReady) return;

      const activityPayload = {
        type: 0, // Playing
        details: state.isPlaying
          ? "Live Acid Jamming (2x TB-303 + TR-808)"
          : "Programming Acid Patterns in Mr338",
        state: `Tempo: ${state.bpm.toFixed(1)} BPM | Shuffle: ${state.swing}%`,
        timestamps: state.isPlaying ? { start: Date.now() } : undefined
      };

      if (discordSdkInstance && discordSdkInstance.commands && discordSdkInstance.commands.setActivity) {
        discordSdkInstance.commands.setActivity({ activity: activityPayload }).catch(() => {});
      } else {
        sendDiscordRpcCommand("SET_ACTIVITY", { pid: 1, activity: activityPayload });
      }
    }

    /**
     * Initialisiert die Discord Embedded App (Activity):
     * 1. Prüft anhand der URL-Parameter (?frame_id=...), ob Mr338 als Discord Activity läuft.
     * 2. Unterstützt sowohl das offizielle @discord/embedded-app-sdk als auch den
     *    direkten Discord-Iframe-Handshake (Opcode 0 = HANDSHAKE), damit diese
     *    Single-File-HTML ohne Build-Step sofort in Discord startet.
     */
    async function initDiscordEmbeddedApp() {
      const params = new URLSearchParams(window.location.search);
      const frameId = params.get("frame_id");
      const instanceId = params.get("instance_id");
      const platform = params.get("platform");
      const urlClientId = params.get("client_id");
      // Automatische Erkennung der Discord Application ID aus der Subdomain (<app_id>.discordsays.com),
      // falls DISCORD_CLIENT_ID im Code noch nicht manuell eingetragen wurde:
      const hostMatch = window.location.hostname.match(/^(\d+)\.discordsays\.com$/i);

      if (urlClientId) {
        discordBridgeState.clientId = urlClientId;
      } else if (hostMatch && hostMatch[1] && discordBridgeState.clientId === "YOUR_DISCORD_CLIENT_ID_HERE") {
        discordBridgeState.clientId = hostMatch[1];
      }

      if (!frameId) {
        // Läuft im normalen Browser (nicht in einem Discord Activity Iframe)
        return;
      }

      discordBridgeState.isEmbeddedInDiscord = true;
      discordBridgeState.frameId = frameId;
      discordBridgeState.instanceId = instanceId;
      discordBridgeState.platform = platform;

      const badge = document.getElementById("discordAppBadge");
      if (badge) badge.classList.add("connected");

      // Listener für die native Discord Iframe-RPC READY-Antwort
      window.addEventListener("message", event => {
        const data = event.data;
        if (!Array.isArray(data) || data.length < 2) return;
        const [opcode, payload] = data;
        // Opcode 1 + evt: "READY" signalisiert erfolgreichen Discord-Handshake
        if (opcode === 1 && payload && payload.evt === "READY") {
          discordBridgeState.isReady = true;
          updateDiscordActivityStatus();
        }
      });

      // Weg A: Falls @discord/embedded-app-sdk global eingebunden ist
      if (window.DiscordSDK) {
        try {
          discordSdkInstance = new window.DiscordSDK(discordBridgeState.clientId);
          await discordSdkInstance.ready();
          discordBridgeState.isReady = true;
          updateDiscordActivityStatus();
          return;
        } catch (err) {
          console.warn("DiscordSDK global init fallback:", err);
        }
      }

      // Weg B: Nativer Discord Iframe Handshake (Opcode 0) mit automatischem Retry
      const sendHandshake = () => {
        if (discordBridgeState.isReady) return;
        try {
          const targetWin = window.parent !== window ? window.parent : window.opener;
          if (targetWin) {
            targetWin.postMessage([
              0,
              {
                v: 1,
                encoding: "json",
                client_id: String(discordBridgeState.clientId),
                frame_id: String(frameId)
              }
            ], "*");
          }
        } catch (err) {
          console.warn("Discord postMessage handshake failed:", err);
        }
      };

      sendHandshake();
      let handshakeAttempts = 0;
      const handshakeTimer = setInterval(() => {
        handshakeAttempts++;
        if (discordBridgeState.isReady || handshakeAttempts > 20) {
          clearInterval(handshakeTimer);
          return;
        }
        sendHandshake();
      }, 300);

      // Weg C: Optionaler dynamischer ESM-Import (falls in Discord URL-Mappings freigegeben)
      if (!discordBridgeState.isReady && discordBridgeState.clientId !== "YOUR_DISCORD_CLIENT_ID_HERE") {
        try {
          const mod = await import("https://esm.sh/@discord/embedded-app-sdk");
          if (mod && mod.DiscordSDK && !discordBridgeState.isReady) {
            discordSdkInstance = new mod.DiscordSDK(discordBridgeState.clientId);
            await discordSdkInstance.ready();
            discordBridgeState.isReady = true;
            updateDiscordActivityStatus();
          }
        } catch (_) {
          // Kein Problem: Weg B (nativer postMessage-Handshake) übernimmt ohne externes CDN
        }
      }
    }

    // =======================================================================
    // INITIALIZATION & EVENT LISTENERS
    // =======================================================================
    window.addEventListener("DOMContentLoaded", () => {
      build303SequencerUI("A");
      build303SequencerUI("B");
      build808UI();
      initAllKnobs();
      loadUserBankFromStorage();

      loadPreset(0);
      initDiscordEmbeddedApp();

      document.getElementById("playStopBtn").addEventListener("click", togglePlayStop);
      window.addEventListener("keydown", e => {
        if (e.code === "Space" && e.target.tagName !== "SELECT" && e.target.tagName !== "INPUT") {
          e.preventDefault();
          togglePlayStop();
        }
      });

      // Direct BPM Entry when clicking the Tempo LCD (10 - 300 BPM)
      // Inline-Input statt window.prompt(), damit es auch in der Discord-Activity-Sandbox funktioniert
      document.getElementById("lcdTempoBox").addEventListener("click", () => {
        const bpmLcd = document.getElementById("bpmLcd");
        if (!bpmLcd || bpmLcd.querySelector("input")) return;

        const input = document.createElement("input");
        input.type = "number";
        input.min = "10";
        input.max = "300";
        input.step = "0.5";
        input.value = state.bpm.toFixed(1);
        input.className = "lcd-bpm-input";

        const commitBpm = () => {
          const parsed = parseFloat(String(input.value).replace(",", "."));
          if (!isNaN(parsed)) {
            const bpmKnob = document.querySelector('.knob-container[data-param="bpm"]');
            applyKnobValue(bpmKnob, Math.min(300, Math.max(10, parsed)));
            updateDiscordActivityStatus();
          } else {
            bpmLcd.textContent = state.bpm.toFixed(1);
          }
        };

        input.addEventListener("keydown", ev => {
          ev.stopPropagation();
          if (ev.key === "Enter") {
            ev.preventDefault();
            input.blur();
          } else if (ev.key === "Escape") {
            ev.preventDefault();
            bpmLcd.textContent = state.bpm.toFixed(1);
          }
        });
        input.addEventListener("blur", commitBpm, { once: true });

        bpmLcd.textContent = "";
        bpmLcd.appendChild(input);
        input.focus();
        input.select();
      });

      // WAV Loop Export Button
      document.getElementById("exportWavBtn").addEventListener("click", exportLoopWav);

      // Factory Demo Preset Selector & Load Button
      document.getElementById("presetSelect").addEventListener("change", e => {
        loadPreset(parseInt(e.target.value, 10));
      });
      document.getElementById("loadFactoryBtn").addEventListener("click", () => {
        const idx = parseInt(document.getElementById("presetSelect").value, 10) || 0;
        loadPreset(idx);
      });

      // 16-Slot User Pattern Memory Events
      document.getElementById("userSlotSelect").addEventListener("change", e => {
        const slotIdx = parseInt(e.target.value, 10) || 0;
        const entry = userPatternsBank[slotIdx];
        const nameInput = document.getElementById("userPatternName");
        if (entry) {
          nameInput.value = entry.name || "";
          applyUserPatternData(entry);
        } else {
          nameInput.value = "";
        }
      });
      document.getElementById("saveUserSlotBtn").addEventListener("click", saveToCurrentUserSlot);
      document.getElementById("loadUserSlotBtn").addEventListener("click", loadFromCurrentUserSlot);
      document.getElementById("delUserSlotBtn").addEventListener("click", deleteCurrentUserSlot);
      document.getElementById("userPatternName").addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          saveToCurrentUserSlot();
        }
      });

      // Waveform Switches
      document.querySelectorAll(".wave-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          setUnitWaveUI(btn.dataset.unit, btn.dataset.wave);
        });
      });

      // 303 Mute Buttons
      ["A", "B"].forEach(unitKey => {
        const mBtn = document.getElementById("mute303" + unitKey);
        mBtn.addEventListener("click", () => {
          state.units303[unitKey].muted = !state.units303[unitKey].muted;
          mBtn.classList.toggle("muted", state.units303[unitKey].muted);
          if (state.units303[unitKey].muted) {
            silence303VoiceNow(unitKey);
          }
        });
      });

      // 303 Randomize & Clear Buttons
      document.querySelectorAll("[data-action='random303']").forEach(btn => {
        btn.addEventListener("click", () => randomize303Pattern(btn.dataset.unit));
      });
      document.querySelectorAll("[data-action='clear303']").forEach(btn => {
        btn.addEventListener("click", () => clear303Pattern(btn.dataset.unit));
      });

      // 808 Randomize & Clear Buttons
      document.getElementById("random808Btn").addEventListener("click", randomize808Groove);
      document.getElementById("clear808Btn").addEventListener("click", clear808Groove);

      // Master FX Routing Toggles
      document.querySelectorAll(".mini-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
          const fx = btn.dataset.fx;
          const target = btn.dataset.target;
          state.fxRouting[fx][target] = !state.fxRouting[fx][target];
          btn.classList.toggle("active", state.fxRouting[fx][target]);
          updateMasterFXParams();
        });
      });

      requestAnimationFrame(updateVisualLEDs);
    });
