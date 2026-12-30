/**
 * Zero-dependency Web Audio API Sound Synthesizer (with Disaster Alarm & Cable FX!)
 */
window.SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', vol = 0.14, slideTo = null, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, vol = 0.12, delay = 0, lowpass = 1200) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpass, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => { muted = !muted; return muted; },
    click: () => playTone(540, 0.055, 'triangle', 0.11, 760),
    select: () => playTone(420, 0.07, 'sine', 0.12, 620),
    tick: () => playTone(880, 0.05, 'square', 0.06, 660),
    pullZero: () => {
      playTone(587.33, 0.12, 'triangle', 0.14, null, 0);
      playTone(880, 0.14, 'triangle', 0.14, null, 0.08);
      playTone(1174.66, 0.22, 'sine', 0.15, null, 0.16);
    },
    pullSafe: () => {
      playTone(360, 0.08, 'triangle', 0.12, 520, 0);
      playTone(523.25, 0.16, 'triangle', 0.12, 659.25, 0.07);
    },
    pullRisky: () => {
      playTone(170, 0.2, 'sawtooth', 0.08, 130, 0);
      playTone(493.88, 0.12, 'triangle', 0.12, null, 0.22);
      playTone(659.25, 0.2, 'triangle', 0.14, null, 0.32);
    },
    creak: () => playTone(165, 0.28, 'sawtooth', 0.07, 110),
    disaster: () => {
      // Urgent two-tone weather/overload alert + whoosh!
      playTone(520, 0.16, 'sawtooth', 0.11, 740, 0);
      playTone(740, 0.18, 'sawtooth', 0.11, 480, 0.18);
      playNoise(0.42, 0.14, 0.12, 900);
    },
    collapse: () => {
      playTone(190, 0.25, 'sawtooth', 0.09, 120, 0);
      playNoise(0.28, 0.24, 0.22, 2200);
      playTone(260, 0.26, 'sawtooth', 0.18, 48, 0.24);
      playNoise(0.5, 0.2, 0.45, 750);
      playTone(140, 0.35, 'triangle', 0.15, 55, 0.55);
    },
    stamp: () => {
      playNoise(0.1, 0.2, 0, 900);
      playTone(150, 0.16, 'sine', 0.22, 60, 0);
    },
    scan: () => {
      playTone(660, 0.18, 'sine', 0.1, 1320, 0);
      playTone(990, 0.2, 'sine', 0.08, 1480, 0.12);
    },
    reverse: () => {
      playTone(440, 0.1, 'triangle', 0.12, 660, 0);
      playTone(660, 0.12, 'triangle', 0.12, 440, 0.09);
    },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => playTone(n, 0.22, 'triangle', 0.13, null, i * 0.09));
    }
  };
})();
