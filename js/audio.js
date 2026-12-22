// Multi-Genre Story-Driven Web Audio API Soundtrack & SFX Engine
window.AudioEngine = (function () {
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let noiseBuffer = null;
  let distortCurve = null;
  let muted = false;
  let currentTrack = null;
  let timerId = null;
  let stepIndex = 0;
  let musicIntensity = 0; // 0 = normal, 1 = Phase 2 / Armor Break / High Energy!

  // MIDI note to Hz
  function m2f(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  let pendingTrack = null;

  function makeDistortionCurve(amount) {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.74;
      masterGain.connect(ctx.destination);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.38;
      bgmGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.65;
      sfxGain.connect(masterGain);

      // Shared white-noise buffer for procedural drums & percussion
      const len = Math.floor(ctx.sampleRate * 0.4);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      distortCurve = makeDistortionCurve(42);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (pendingTrack && !muted) {
          const t = pendingTrack;
          pendingTrack = null;
          playMusic(t);
        }
      }).catch(() => {});
    }
    return ctx;
  }

  function isSuspended() {
    return !ctx || ctx.state === 'suspended';
  }

  // Basic tone helper (used by SFX & simple accents)
  function playTone(freq, startTime, duration, type, volume, targetGain, vibrato = false) {
    if (!ctx || !freq) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    if (vibrato) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 5.2;
      lfoGain.gain.value = freq * 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(startTime);
      lfo.stop(startTime + duration + 0.05);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(targetGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  // === Custom Multi-Genre Instrument Synthesizers ===
  function playInstrument(inst, midi, now, dur, vol = 0.28) {
    if (!ctx || !midi) return;
    const freq = m2f(midi);

    if (inst === 'flute' || inst === 'mysticFlute') {
      // Warm breathy Ghibli flute (fundamental + soft 2nd harmonic + vibrato)
      playTone(freq, now, dur, 'sine', vol, bgmGain, true);
      playTone(freq * 2, now, dur * 0.85, 'sine', vol * (inst === 'mysticFlute' ? 0.28 : 0.16), bgmGain, false);
    } else if (inst === 'celesta') {
      // Sparkling bell / music-box chime for Title & Misty Orchard Waltz
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle'; osc2.frequency.setValueAtTime(freq * 2, now);
      const g2 = ctx.createGain(); g2.gain.value = 0.22;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.4);
      osc.connect(g); osc2.connect(g2); g2.connect(g); g.connect(bgmGain);
      osc.start(now); osc2.start(now);
      osc.stop(now + dur * 1.45); osc2.stop(now + dur * 1.45);
    } else if (inst === 'jazzClari') {
      // Playful woody clarinet for KiKi Jazz Cat Chase
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1400, now);
      filt.frequency.exponentialRampToValueAtTime(750, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * 0.65, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur * 0.9);
      osc.connect(filt); filt.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + dur + 0.03);
    } else if (inst === 'brass') {
      // Bright steampunk French horn / trumpet for Clockwork Port March
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(420, now);
      filt.frequency.linearRampToValueAtTime(2200, now + 0.045);
      filt.frequency.exponentialRampToValueAtTime(980, now + dur);
      filt.Q.value = 2.0;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * 0.72, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(filt); filt.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + dur + 0.04);
    } else if (inst === 'synthLead' || inst === 'sciFiSynth') {
      // Detuned dual-oscillator Beyblade Rock / Dark Matter Sci-Fi Synth Lead!
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(freq, now);
      osc2.type = inst === 'sciFiSynth' ? 'square' : 'sawtooth';
      osc2.frequency.setValueAtTime(freq * 1.007, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(inst === 'sciFiSynth' ? 2800 : 3400, now);
      filt.frequency.exponentialRampToValueAtTime(inst === 'sciFiSynth' ? 750 : 1200, now + dur);
      filt.Q.value = inst === 'sciFiSynth' ? 4.2 : 2.2;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * 0.52, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc1.connect(filt); osc2.connect(filt); filt.connect(g); g.connect(bgmGain);
      osc1.start(now); osc2.start(now);
      osc1.stop(now + dur + 0.04); osc2.stop(now + dur + 0.04);
    } else if (inst === 'metalGuitar') {
      // One-Punch Man Heroic Overdriven Electric Guitar (WaveShaper + Cabinet Filter!)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const shaper = ctx.createWaveShaper();
      const cab = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'sawtooth'; osc2.frequency.setValueAtTime(freq * 1.498, now); // Power-chord 5th!
      shaper.curve = distortCurve;
      shaper.oversample = '2x';
      cab.type = 'lowpass';
      cab.frequency.setValueAtTime(2400, now);
      cab.Q.value = 1.8;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * 0.44, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.05);
      osc1.connect(shaper); osc2.connect(shaper);
      shaper.connect(cab); cab.connect(g); g.connect(bgmGain);
      osc1.start(now); osc2.start(now);
      osc1.stop(now + dur * 1.08); osc2.stop(now + dur * 1.08);
    } else if (inst === 'pluck') {
      // Warm acoustic guitar / harp pluck
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + Math.min(0.45, dur * 1.1));
      osc.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + Math.min(0.48, dur * 1.15));
    } else if (inst === 'pad') {
      // Lush atmospheric string / cosmic chord pad
      const osc = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(920, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol * 0.35, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.4);
      osc.connect(filt); filt.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + dur * 1.45);
    } else {
      playTone(freq, now, dur, 'triangle', vol, bgmGain, false);
    }
  }

  // === Procedural Percussion & Drum Kit ===
  function playDrum(kind, now, vol = 0.25) {
    if (!ctx || !noiseBuffer) return;
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      g.gain.setValueAtTime(vol * 1.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + 0.15);
    } else if (kind === 'snare') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass'; filt.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol * 0.85, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      src.connect(filt); filt.connect(g); g.connect(bgmGain);
      src.start(now); src.stop(now + 0.13);
      playTone(185, now, 0.07, 'triangle', vol * 0.55, bgmGain);
    } else if (kind === 'hihat' || kind === 'shaker') {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = 'highpass'; filt.frequency.value = kind === 'shaker' ? 4200 : 6500;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol * (kind === 'shaker' ? 0.28 : 0.36), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(filt); filt.connect(g); g.connect(bgmGain);
      src.start(now); src.stop(now + 0.05);
    } else if (kind === 'clockTick') {
      // Crisp metallic steampunk clockwork gear tick-tock!
      playTone(2350, now, 0.03, 'square', vol * 0.18, bgmGain);
      playTone(1680, now + 0.008, 0.025, 'triangle', vol * 0.22, bgmGain);
    } else if (kind === 'timpani') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.22);
      g.gain.setValueAtTime(vol * 1.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g); g.connect(bgmGain);
      osc.start(now); osc.stop(now + 0.28);
    }
  }

  // === 10 Distinct Story-Matched Musical Tracks ===
  const TRACKS = {
    title: {
      // Dewdrop Continent Overture — Warm Ghibli Music Box & Harp
      tempoMs: 280,
      leadInst: 'celesta',
      chordInst: 'pluck',
      bassType: 'sine',
      groove: 'gentle',
      melody: [
        72, 0, 76, 79, 81, 0, 79, 76,
        74, 0, 72, 74, 76, 0, 0, 0,
        72, 0, 76, 79, 84, 0, 81, 79,
        76, 74, 72, 0, 74, 0, 0, 0
      ],
      chords: [
        [60, 64, 67], null, null, null, [65, 69, 72], null, null, null,
        [62, 65, 69], null, null, null, [64, 67, 71], null, null, null,
        [60, 64, 67], null, null, null, [65, 69, 72], null, null, null,
        [62, 67, 71], null, null, null, [60, 64, 67], null, null, null
      ],
      bass: [
        48, 0, 55, 0, 53, 0, 55, 0,
        50, 0, 57, 0, 55, 0, 52, 0,
        48, 0, 55, 0, 57, 0, 53, 0,
        50, 0, 55, 0, 48, 0, 0, 0
      ]
    },
    stage1: {
      // Ch.1 Greengrass Slope — Pastoral Ghibli Flute & Acoustic Folk
      tempoMs: 185,
      leadInst: 'flute',
      chordInst: 'pluck',
      bassType: 'triangle',
      groove: 'folk',
      melody: [
        72, 74, 76, 79, 81, 0, 79, 76,
        74, 76, 72, 0, 69, 0, 72, 0,
        74, 76, 79, 81, 84, 0, 81, 79,
        76, 0, 74, 72, 74, 0, 0, 0,
        79, 0, 81, 79, 76, 74, 72, 0,
        74, 76, 79, 0, 81, 0, 79, 0,
        84, 81, 79, 76, 74, 72, 74, 76,
        72, 0, 0, 0, 72, 0, 0, 0
      ],
      chords: [
        [60, 64, 67], null, [64, 67, 72], null, [65, 69, 72], null, [60, 64, 67], null,
        [62, 65, 69], null, [60, 64, 67], null, [57, 60, 64], null, [60, 64, 67], null
      ],
      bass: [
        48, 0, 55, 0, 53, 0, 57, 0,
        55, 0, 50, 0, 57, 0, 52, 0,
        53, 0, 57, 0, 48, 0, 55, 0,
        50, 0, 55, 0, 55, 0, 50, 0,
        48, 0, 55, 0, 52, 0, 55, 0,
        53, 0, 57, 0, 55, 0, 50, 0,
        53, 0, 55, 0, 50, 0, 55, 0,
        48, 0, 55, 0, 48, 0, 0, 0
      ]
    },
    boss: {
      // Boss 1 Giant Bubble Slime King — Bouncy Playful Timpani March!
      tempoMs: 148,
      leadInst: 'brass',
      chordInst: 'pluck',
      bassType: 'sawtooth',
      groove: 'marchBoss',
      melody: [
        69, 0, 72, 74, 76, 0, 74, 72,
        71, 0, 69, 71, 72, 0, 67, 0,
        69, 72, 76, 79, 81, 0, 79, 76,
        74, 72, 71, 69, 71, 0, 76, 0
      ],
      chords: [
        [57, 60, 64], null, null, null, [60, 64, 67], null, null, null,
        [55, 59, 62], null, null, null, [57, 60, 64], null, null, null
      ],
      bass: [
        45, 45, 52, 0, 48, 48, 55, 0,
        43, 43, 50, 0, 45, 0, 52, 0,
        45, 45, 52, 0, 50, 50, 57, 0,
        52, 0, 47, 0, 45, 0, 52, 0
      ]
    },
    stage2: {
      // Ch.2 Misty Orchard — True 3/4 Time Dreamy Ghibli Celesta Waltz! (24 steps = 8 waltz bars of 3 beats)
      tempoMs: 245,
      leadInst: 'celesta',
      chordInst: 'pad',
      bassType: 'sine',
      groove: 'waltz',
      melody: [
        74, 77, 81,  84, 0, 81,   79, 77, 74,  72, 0, 74,
        76, 79, 81,  86, 0, 84,   81, 79, 76,  77, 0, 0,
        81, 84, 86,  88, 0, 86,   84, 81, 79,  77, 79, 81,
        77, 74, 72,  74, 77, 79,  81, 0, 79,   74, 0, 0
      ],
      chords: [
        null, [62, 65, 69], [62, 65, 69],  null, [65, 69, 72], [65, 69, 72],
        null, [60, 64, 67], [60, 64, 67],  null, [62, 65, 69], [62, 65, 69],
        null, [64, 67, 71], [64, 67, 71],  null, [65, 69, 72], [65, 69, 72],
        null, [67, 71, 74], [67, 71, 74],  null, [62, 65, 69], [62, 65, 69]
      ],
      bass: [
        50, 0, 0,  53, 0, 0,  48, 0, 0,  50, 0, 0,
        52, 0, 0,  53, 0, 0,  55, 0, 0,  50, 0, 0,
        57, 0, 0,  53, 0, 0,  55, 0, 0,  53, 0, 0,
        50, 0, 0,  55, 0, 0,  52, 0, 0,  50, 0, 0
      ]
    },
    boss2: {
      // Boss 2 Giant Tabby Cat KiKi — Playful Jazz Swing Cat-Walk Chase!
      tempoMs: 142,
      leadInst: 'jazzClari',
      chordInst: 'pluck',
      bassType: 'triangle',
      groove: 'jazz',
      melody: [
        74, 0, 77, 80, 81, 0, 79, 77,
        74, 76, 77, 81, 84, 0, 81, 0,
        86, 84, 81, 80, 77, 0, 79, 81,
        76, 74, 73, 74, 76, 0, 81, 0
      ],
      chords: [
        null, null, [62, 65, 69], null, null, [60, 64, 67], null, null,
        null, null, [58, 62, 65], null, null, [61, 64, 69], null, null
      ],
      bass: [
        // Walking upright jazz bass line!
        50, 0, 53, 0, 55, 0, 56, 0,
        57, 0, 55, 0, 53, 0, 52, 0,
        50, 0, 53, 0, 57, 0, 58, 0,
        57, 0, 55, 0, 52, 0, 49, 0
      ]
    },
    stage3: {
      // Ch.3 Clockwork Port — Steampunk Brass Harbor March + Metallic Gear Tick-Tock!
      tempoMs: 168,
      leadInst: 'brass',
      chordInst: 'pluck',
      bassType: 'triangle',
      groove: 'steampunk',
      melody: [
        76, 79, 83, 84, 83, 79, 76, 0,
        74, 76, 79, 81, 79, 0, 76, 0,
        79, 81, 83, 86, 88, 0, 86, 83,
        81, 79, 76, 74, 76, 0, 0, 0,
        83, 0, 84, 83, 79, 76, 74, 0,
        76, 79, 81, 83, 84, 0, 83, 0,
        88, 86, 84, 83, 81, 79, 76, 79,
        83, 0, 79, 0, 76, 0, 0, 0
      ],
      chords: [
        [64, 67, 71], null, [64, 67, 71], null, [62, 66, 69], null, [64, 67, 71], null,
        [67, 71, 74], null, [60, 64, 67], null, [66, 69, 74], null, [64, 67, 71], null
      ],
      bass: [
        52, 0, 59, 0, 55, 0, 59, 0,
        50, 0, 57, 0, 52, 0, 59, 0,
        55, 0, 59, 0, 57, 0, 60, 0,
        54, 0, 59, 0, 52, 0, 59, 0
      ]
    },
    boss3: {
      // Boss 3 Spin-King Pangolin — High-Speed Beyblade Stadium Electro-Rock!
      tempoMs: 122,
      leadInst: 'synthLead',
      chordInst: 'pad',
      bassType: 'sawtooth',
      groove: 'electroRock',
      melody: [
        76, 0, 79, 81, 83, 84, 83, 79,
        76, 79, 83, 86, 88, 0, 86, 0,
        83, 81, 79, 76, 79, 81, 83, 0,
        81, 79, 76, 74, 76, 0, 83, 0
      ],
      chords: [
        [59, 64, 67], null, null, null, [60, 64, 67], null, null, null,
        [57, 60, 64], null, null, null, [59, 62, 66], null, null, null
      ],
      bass: [
        47, 47, 52, 52, 50, 50, 55, 55,
        48, 48, 52, 52, 55, 55, 59, 59,
        45, 45, 52, 52, 47, 47, 54, 54,
        48, 48, 50, 50, 52, 52, 59, 59
      ]
    },
    stage4: {
      // Ch.4 Part A: Mysterious Whispering Woods (automatically switches to stage4_ship upon boarding Starship!)
      tempoMs: 215,
      leadInst: 'mysticFlute',
      chordInst: 'pad',
      bassType: 'sine',
      groove: 'mystic',
      melody: [
        71, 0, 74, 76, 78, 0, 74, 0,
        71, 0, 69, 71, 74, 0, 0, 0,
        76, 0, 78, 79, 83, 0, 78, 0,
        76, 74, 71, 0, 71, 0, 0, 0
      ],
      chords: [
        [59, 62, 66], null, null, null, [57, 61, 64], null, null, null,
        [55, 59, 62], null, null, null, [54, 58, 61], null, null, null
      ],
      bass: [
        47, 0, 0, 54, 45, 0, 0, 52,
        43, 0, 0, 50, 47, 0, 54, 0
      ]
    },
    stage4_ship: {
      // Ch.4 Part B: Dark Matter Starship — Pulsing Sci-Fi Cosmic Electronic!
      tempoMs: 140,
      leadInst: 'sciFiSynth',
      chordInst: 'pad',
      bassType: 'sawtooth',
      groove: 'scifi',
      melody: [
        71, 0, 74, 78, 79, 0, 78, 74,
        76, 0, 79, 81, 83, 0, 81, 78,
        83, 0, 81, 79, 78, 76, 74, 0,
        76, 78, 79, 81, 78, 0, 71, 0
      ],
      chords: [
        [59, 62, 66], null, null, null, [60, 64, 67], null, null, null,
        [57, 60, 64], null, null, null, [54, 59, 61], null, null, null
      ],
      bass: [
        47, 47, 54, 47, 48, 48, 55, 48,
        45, 45, 52, 45, 42, 42, 49, 42
      ]
    },
    boss4: {
      // Boss 4 Universe Dominator Boros — ONE-PUNCH MAN Heroic Heavy Metal Rock!!
      tempoMs: 118,
      leadInst: 'metalGuitar',
      chordInst: 'metalGuitar',
      bassType: 'sawtooth',
      groove: 'heavyMetal',
      melody: [
        76, 76, 79, 83, 86, 0, 83, 79,
        81, 81, 83, 86, 88, 0, 86, 83,
        88, 86, 83, 81, 79, 81, 83, 0,
        79, 78, 76, 79, 83, 0, 88, 0
      ],
      chords: [
        [52], null, null, null, [55], null, null, null,
        [57], null, null, null, [59], null, null, null,
        [60], null, null, null, [59], null, null, null,
        [57], null, [59], null, [52], null, null, null
      ],
      bass: [
        40, 40, 40, 47, 43, 43, 43, 50,
        45, 45, 45, 52, 47, 47, 47, 54,
        48, 48, 48, 55, 47, 47, 47, 54,
        45, 45, 47, 47, 52, 52, 47, 47
      ]
    },
    victory: {
      tempoMs: 205,
      leadInst: 'celesta',
      chordInst: 'pluck',
      bassType: 'triangle',
      groove: 'gentle',
      melody: [
        72, 76, 79, 84, 0, 81, 84, 0,
        79, 76, 79, 81, 84, 0, 0, 0
      ],
      chords: [
        [60, 64, 67], null, null, null, [65, 69, 72], null, null, null,
        [62, 67, 71], null, null, null, [60, 64, 67], null, null, null
      ],
      bass: [
        48, 55, 52, 55, 53, 57, 55, 52,
        50, 55, 53, 55, 48, 52, 55, 0
      ]
    }
  };

  function playGroove(groove, idx, now, intense) {
    if (groove === 'folk') {
      if (idx % 4 === 0) playDrum('kick', now, 0.2);
      if (idx % 2 === 1) playDrum('shaker', now, 0.22);
    } else if (groove === 'waltz') {
      // 3/4 Waltz: soft beat 1 pulse + airy beat 2 & 3 shimmer
      if (idx % 3 === 0) playDrum('kick', now, 0.14);
      else playDrum('shaker', now, 0.16);
    } else if (groove === 'marchBoss') {
      if (idx % 4 === 0) playDrum('timpani', now, 0.34);
      if (idx % 4 === 2) playDrum('snare', now, 0.24);
      if (intense && idx % 2 === 1) playDrum('hihat', now, 0.24);
    } else if (groove === 'jazz') {
      // Playful jazz swing ride + snare brush!
      if (idx % 4 === 0) playDrum('kick', now, 0.22);
      if (idx % 4 === 2) playDrum('snare', now, 0.22);
      if (idx % 2 === 0 || idx % 4 === 3) playDrum('hihat', now, 0.26);
      if (intense && idx % 4 === 1) playDrum('hihat', now, 0.22);
    } else if (groove === 'steampunk') {
      // Metallic clockwork tick-tock + harbor march drums!
      if (idx % 2 === 0) playDrum('clockTick', now, 0.28);
      if (idx % 4 === 0) playDrum('kick', now, 0.28);
      if (idx % 4 === 2) playDrum('snare', now, 0.25);
    } else if (groove === 'electroRock') {
      if (idx % 4 === 0 || (intense && idx % 4 === 3)) playDrum('kick', now, 0.36);
      if (idx % 4 === 2) playDrum('snare', now, 0.32);
      playDrum('hihat', now, idx % 2 === 0 ? 0.28 : 0.18);
    } else if (groove === 'mystic') {
      if (idx % 8 === 0) playDrum('timpani', now, 0.24);
      if (idx % 4 === 2) playDrum('shaker', now, 0.14);
    } else if (groove === 'scifi') {
      if (idx % 4 === 0 || idx % 8 === 6) playDrum('kick', now, 0.34);
      if (idx % 4 === 2) playDrum('snare', now, 0.26);
      playDrum('hihat', now, 0.22);
    } else if (groove === 'heavyMetal') {
      // OPM Heroic Heavy Metal Drums — Double-Bass Kick Pedal in Phase 2!!
      if (intense) {
        playDrum('kick', now, idx % 2 === 0 ? 0.4 : 0.28); // Relentless double-kick!
      } else if (idx % 4 === 0 || idx % 4 === 3) {
        playDrum('kick', now, 0.4);
      }
      if (idx % 4 === 2) playDrum('snare', now, 0.38);
      if (idx % 2 === 0) playDrum('hihat', now, 0.28);
    }
  }

  function startScheduler(trackName) {
    const track = TRACKS[trackName];
    if (!track) return;
    const effectiveTempo = musicIntensity > 0 ? Math.round(track.tempoMs * 0.9) : track.tempoMs;

    const tick = () => {
      if (!ctx || ctx.state !== 'running' || muted || currentTrack !== trackName) return;
      const now = ctx.currentTime;
      const idx = stepIndex % track.melody.length;
      const mNote = track.melody[idx];
      const bNote = track.bass ? track.bass[idx % track.bass.length] : 0;
      const chord = track.chords ? track.chords[idx % track.chords.length] : null;
      const dur = (effectiveTempo / 1000) * 1.3;

      // 1. Lead melody instrument
      if (mNote) {
        playInstrument(track.leadInst || 'flute', mNote, now, dur, 0.3);
        // Phase 2 intensity adds soaring octave harmony on accents!
        if (musicIntensity > 0 && idx % 2 === 0) {
          playInstrument(track.leadInst || 'flute', mNote + 12, now, dur * 0.75, 0.13);
        } else if (idx % 4 === 0 && track.leadInst !== 'metalGuitar') {
          playTone(m2f(mNote + 12), now, dur * 0.5, 'sine', 0.07, bgmGain, false);
        }
      }

      // 2. Harmony chord pad / pluck / power-chord
      if (chord && chord.length) {
        for (const cn of chord) {
          playInstrument(track.chordInst || 'pluck', cn, now, dur * 1.4, 0.14);
        }
      }

      // 3. Bass line
      if (bNote) {
        const bVol = track.bassType === 'sawtooth' ? 0.11 : 0.24;
        playTone(m2f(bNote), now, dur * 1.05, track.bassType || 'triangle', bVol, bgmGain, false);
      }

      // 4. Genre-specific percussion groove
      if (track.groove) {
        playGroove(track.groove, idx, now, musicIntensity > 0);
      }

      stepIndex++;
    };

    tick();
    timerId = setInterval(tick, effectiveTempo);
  }

  function playMusic(trackName) {
    if (currentTrack === trackName && timerId) {
      ensureContext();
      return;
    }
    stopMusic();
    currentTrack = trackName;
    if (!TRACKS[trackName]) return;

    stepIndex = 0;
    ensureContext();
    if (!ctx || ctx.state !== 'running') {
      pendingTrack = trackName;
    }
    startScheduler(trackName);
  }

  function setMusicIntensity(level) {
    const next = level ? 1 : 0;
    if (musicIntensity === next) return;
    musicIntensity = next;
    if (currentTrack && timerId) {
      clearInterval(timerId);
      timerId = null;
      startScheduler(currentTrack);
    }
  }

  function getCurrentTrack() {
    return currentTrack;
  }

  function stopMusic() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    currentTrack = null;
  }

  function toggleMute() {
    muted = !muted;
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(muted ? 0 : 0.72, ctx.currentTime);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  // Sound Effects
  const sfx = {
    jump(doubleJump = false) {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const base = doubleJump ? 420 : 280;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.95, now + 0.14);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.17);
    },

    slingshot() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.1);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.12);
    },

    hotspring() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      [523, 659, 784, 987].forEach((f, i) => {
        playTone(f, now + i * 0.055, 0.28, 'sine', 0.22, sfxGain, true);
      });
    },

    chiliDash() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      // Whoosh + squeak
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(1240, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.22);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.24);
    },

    sneeze() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      // Funny "Ah-CHOO!" pitch burst
      playTone(440, now, 0.1, 'triangle', 0.28, sfxGain);
      playTone(880, now + 0.11, 0.18, 'sawtooth', 0.22, sfxGain);
      playTone(300, now + 0.2, 0.18, 'triangle', 0.25, sfxGain);
    },

    meow() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.28);
      g.gain.setValueAtTime(0.26, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.31);
    },

    spinLaunch() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      // Zip-cord + rising top whirl!
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.26);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.32);
    },

    gearClang() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      playTone(1046, now, 0.14, 'triangle', 0.28, sfxGain);
      playTone(1568, now + 0.03, 0.16, 'sine', 0.22, sfxGain);
    },

    burstFinish() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => {
        playTone(f, now + i * 0.045, 0.32, 'triangle', 0.26, sfxGain);
      });
    },

    armorBreak() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      playTone(920, now, 0.14, 'sawtooth', 0.28, sfxGain);
      playTone(460, now + 0.08, 0.22, 'square', 0.24, sfxGain);
      playTone(180, now + 0.16, 0.3, 'sawtooth', 0.28, sfxGain);
    },

    beamCharge() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.85);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.92);
    },

    seriousPunch() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      // Epic anime cut-in sting -> massive thunderous Serious Punch boom!
      playTone(330, now, 0.22, 'sawtooth', 0.26, sfxGain);
      playTone(440, now + 0.2, 0.22, 'sawtooth', 0.28, sfxGain);
      playTone(660, now + 0.42, 0.28, 'sawtooth', 0.32, sfxGain);
      // Thunderous impact drop at 0.95s
      const boom = ctx.createOscillator();
      const bg = ctx.createGain();
      boom.type = 'sawtooth';
      boom.frequency.setValueAtTime(220, now + 0.95);
      boom.frequency.exponentialRampToValueAtTime(32, now + 1.65);
      bg.gain.setValueAtTime(0.48, now + 0.95);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 1.72);
      boom.connect(bg); bg.connect(sfxGain);
      boom.start(now + 0.95); boom.stop(now + 1.75);
    },

    dew() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      playTone(880, now, 0.11, 'sine', 0.25, sfxGain);
      playTone(1318, now + 0.055, 0.16, 'sine', 0.22, sfxGain);
    },

    crystal() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      [659, 784, 1046, 1318].forEach((f, i) => {
        playTone(f, now + i * 0.06, 0.28, 'triangle', 0.26, sfxGain);
      });
    },

    purify() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      [523, 659, 784, 1046].forEach((f, i) => {
        playTone(f, now + i * 0.045, 0.22, 'sine', 0.24, sfxGain);
      });
    },

    hit() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.14);
    },

    hurt() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      playTone(210, now, 0.12, 'sawtooth', 0.2, sfxGain);
      playTone(150, now + 0.09, 0.18, 'sawtooth', 0.18, sfxGain);
    },

    switchChar() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      playTone(540, now, 0.08, 'triangle', 0.2, sfxGain);
      playTone(720, now + 0.05, 0.1, 'triangle', 0.22, sfxGain);
    },

    bounce() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); osc.stop(now + 0.21);
    },

    dialogueBlip() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      playTone(620 + Math.random() * 140, now, 0.05, 'sine', 0.1, sfxGain);
    },

    checkpoint() {
      if (!ensureContext() || muted) return;
      const now = ctx.currentTime;
      [587, 740, 880, 1175].forEach((f, i) => {
        playTone(f, now + i * 0.07, 0.3, 'triangle', 0.24, sfxGain);
      });
    }
  };

  function duckBGM(ducked) {
    if (!bgmGain || !ctx) return;
    const now = ctx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(bgmGain.gain.value, now);
    bgmGain.gain.linearRampToValueAtTime(ducked ? 0.0 : 0.36, now + 0.15);
  }

  return {
    unlock: ensureContext,
    isSuspended,
    playMusic,
    stopMusic,
    setMusicIntensity,
    getCurrentTrack,
    duckBGM,
    toggleMute,
    isMuted,
    sfx
  };
})();
