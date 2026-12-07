// Emberlight — every sound is synthesized with WebAudio, no audio files.
// One job: short effects (click, pickup, unlock, success) and a soft sea ambience.

let ctx = null;
let master = null;
let ambienceOn = false;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

// A single note: an oscillator that fades out. `when` is seconds from now.
function note(freq, dur, type, vol, when = 0) {
  if (!ensureCtx()) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  click() { note(660, 0.07, 'triangle', 0.18); },
  step() { note(180, 0.05, 'sine', 0.05); },
  pickup() { note(523, 0.12, 'sine', 0.22); note(784, 0.18, 'sine', 0.2, 0.08); },
  unlock() { note(220, 0.1, 'square', 0.12); note(330, 0.16, 'square', 0.12, 0.09); },
  denied() { note(196, 0.16, 'sawtooth', 0.08); note(155, 0.22, 'sawtooth', 0.08, 0.1); },
  talk() { note(392, 0.09, 'sine', 0.12); note(330, 0.09, 'sine', 0.1, 0.07); },
  pour() { note(300, 0.3, 'sine', 0.1); note(240, 0.35, 'sine', 0.08, 0.12); },
  light() {
    note(880, 0.1, 'triangle', 0.2);
    note(1174, 0.14, 'triangle', 0.18, 0.08);
    note(1568, 0.3, 'sine', 0.16, 0.16);
  },
  success() {
    [523, 659, 784, 1046].forEach((f, i) => note(f, 0.35, 'triangle', 0.2, i * 0.13));
  },
};

// Soft looping waves: brown-ish noise through a slow-breathing lowpass filter.
// Starts on the player's first click (browsers need a gesture before audio).
export function startAmbience() {
  if (ambienceOn || !ensureCtx()) return;
  ambienceOn = true;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // cheap brown noise
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
}

// Call once from the first pointer interaction so later sounds are allowed.
export function unlockAudio() {
  ensureCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  startAmbience();
}
