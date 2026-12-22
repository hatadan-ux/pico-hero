// Warm Ghibli-inspired procedural Web Audio API Music & SFX engine
window.AudioEngine = (function () {
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let muted = false;
  let currentTrack = null;
  let timerId = null;
  let stepIndex = 0;

  // MIDI note to Hz
  function m2f(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  let pendingTrack = null;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(ctx.destination);

      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.36;
      bgmGain.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.65;
      sfxGain.connect(masterGain);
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

  // Soft marimba / harp / flute style note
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
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(gain);
    gain.connect(targetGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  // Musical tracks (Ghibli pentatonic / pastoral major melodies)
  const TRACKS = {
    title: {
      tempoMs: 300,
      melody: [
        72, 0, 76, 79, 81, 0, 79, 76,
        74, 0, 72, 74, 76, 0, 0, 0,
        72, 0, 76, 79, 84, 0, 81, 79,
        76, 74, 72, 0, 74, 0, 0, 0
      ],
      bass: [
        48, 0, 55, 0, 53, 0, 55, 0,
        50, 0, 57, 0, 55, 0, 52, 0,
        48, 0, 55, 0, 57, 0, 53, 0,
        50, 0, 55, 0, 48, 0, 0, 0
      ],
      leadType: 'sine',
      bassType: 'triangle'
    },
    stage1: {
      tempoMs: 185,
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
      bass: [
        48, 0, 55, 0, 53, 0, 57, 0,
        55, 0, 50, 0, 57, 0, 52, 0,
        53, 0, 57, 0, 48, 0, 55, 0,
        50, 0, 55, 0, 55, 0, 50, 0,
        48, 0, 55, 0, 52, 0, 55, 0,
        53, 0, 57, 0, 55, 0, 50, 0,
        53, 0, 55, 0, 50, 0, 55, 0,
        48, 0, 55, 0, 48, 0, 0, 0
      ],
      leadType: 'triangle',
      bassType: 'sine'
    },
    boss: {
      tempoMs: 145,
      melody: [
        69, 0, 72, 74, 76, 0, 74, 72,
        71, 0, 69, 71, 72, 0, 67, 0,
        69, 72, 76, 79, 81, 0, 79, 76,
        74, 72, 71, 69, 71, 0, 76, 0
      ],
      bass: [
        45, 45, 52, 0, 48, 48, 55, 0,
        43, 43, 50, 0, 45, 0, 52, 0,
        45, 45, 52, 0, 50, 50, 57, 0,
        52, 0, 47, 0, 45, 0, 52, 0
      ],
      leadType: 'triangle',
      bassType: 'sawtooth'
    },
    stage2: {
      // Whimsical Misty Orchard Ghibli waltz
      tempoMs: 195,
      melody: [
        74, 0, 77, 81, 84, 0, 81, 79,
        77, 74, 72, 0, 74, 0, 0, 0,
        76, 0, 79, 81, 86, 0, 84, 81,
        79, 77, 76, 0, 77, 0, 0, 0,
        81, 0, 84, 86, 88, 0, 86, 84,
        81, 79, 77, 0, 79, 0, 81, 0,
        77, 74, 72, 74, 77, 79, 81, 79,
        74, 0, 0, 0, 74, 0, 0, 0
      ],
      bass: [
        50, 0, 57, 0, 53, 0, 57, 0,
        48, 0, 55, 0, 50, 0, 57, 0,
        52, 0, 59, 0, 53, 0, 57, 0,
        55, 0, 50, 0, 53, 0, 57, 0,
        57, 0, 53, 0, 55, 0, 59, 0,
        53, 0, 57, 0, 55, 0, 52, 0,
        50, 0, 57, 0, 55, 0, 52, 0,
        50, 0, 57, 0, 50, 0, 0, 0
      ],
      leadType: 'sine',
      bassType: 'triangle'
    },
    boss2: {
      // Playful agile orange-cat chase theme!
      tempoMs: 135,
      melody: [
        74, 77, 81, 0, 79, 77, 76, 0,
        74, 76, 77, 81, 84, 0, 81, 0,
        86, 84, 81, 79, 77, 0, 79, 81,
        76, 74, 72, 74, 76, 0, 81, 0
      ],
      bass: [
        50, 50, 57, 0, 48, 48, 55, 0,
        46, 46, 53, 0, 50, 0, 57, 0,
        53, 53, 57, 0, 55, 55, 59, 0,
        52, 0, 48, 0, 50, 0, 57, 0
      ],
      leadType: 'triangle',
      bassType: 'sawtooth'
    },
    stage3: {
      // Upbeat Clockwork Port harbor adventure march!
      tempoMs: 170,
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
      bass: [
        52, 0, 59, 0, 55, 0, 59, 0,
        50, 0, 57, 0, 52, 0, 59, 0,
        55, 0, 59, 0, 57, 0, 60, 0,
        54, 0, 59, 0, 52, 0, 59, 0,
        55, 0, 59, 0, 52, 0, 57, 0,
        53, 0, 57, 0, 55, 0, 59, 0,
        57, 0, 60, 0, 55, 0, 59, 0,
        52, 0, 59, 0, 52, 0, 0, 0
      ],
      leadType: 'triangle',
      bassType: 'triangle'
    },
    boss3: {
      // High-energy Beyblade Stadium showdown!
      tempoMs: 125,
      melody: [
        76, 0, 79, 81, 83, 84, 83, 79,
        76, 79, 83, 86, 88, 0, 86, 0,
        83, 81, 79, 76, 79, 81, 83, 0,
        81, 79, 76, 74, 76, 0, 83, 0
      ],
      bass: [
        47, 47, 52, 52, 50, 50, 55, 55,
        48, 48, 52, 52, 55, 0, 59, 0,
        45, 45, 52, 52, 47, 47, 54, 54,
        48, 0, 50, 0, 52, 0, 59, 0
      ],
      leadType: 'triangle',
      bassType: 'sawtooth'
    },
    victory: {
      tempoMs: 210,
      melody: [
        72, 76, 79, 84, 0, 81, 84, 0,
        79, 76, 79, 81, 84, 0, 0, 0
      ],
      bass: [
        48, 55, 52, 55, 53, 57, 55, 52,
        50, 55, 53, 55, 48, 52, 55, 0
      ],
      leadType: 'sine',
      bassType: 'triangle'
    }
  };

  function playMusic(trackName) {
    if (currentTrack === trackName && timerId) {
      ensureContext();
      return;
    }
    stopMusic();
    currentTrack = trackName;
    const track = TRACKS[trackName];
    if (!track) return;

    stepIndex = 0;
    const tick = () => {
      if (!ctx || ctx.state !== 'running' || muted || currentTrack !== trackName) return;
      const now = ctx.currentTime;
      const idx = stepIndex % track.melody.length;
      const mNote = track.melody[idx];
      const bNote = track.bass[idx];
      const dur = (track.tempoMs / 1000) * 1.35;

      if (mNote) {
        playTone(m2f(mNote), now, dur, track.leadType, 0.32, bgmGain, trackName !== 'boss');
        // Soft octave chime accent on downbeats
        if (idx % 4 === 0) {
          playTone(m2f(mNote + 12), now, dur * 0.55, 'sine', 0.09, bgmGain, false);
        }
      }
      if (bNote) {
        const bVol = track.bassType === 'sawtooth' ? 0.09 : 0.24;
        playTone(m2f(bNote), now, dur * 1.1, track.bassType, bVol, bgmGain, false);
      }
      stepIndex++;
    };

    ensureContext();
    if (!ctx || ctx.state !== 'running') {
      pendingTrack = trackName;
    }
    tick();
    timerId = setInterval(tick, track.tempoMs);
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

  return {
    unlock: ensureContext,
    isSuspended,
    playMusic,
    stopMusic,
    toggleMute,
    isMuted,
    sfx
  };
})();
