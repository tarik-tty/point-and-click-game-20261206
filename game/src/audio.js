// The Clockmaker's Apprentice — audio.js
// One clear job: every sound the game makes, synthesised in WebAudio.
// No audio files, no network: a few oscillators, envelopes and a bell.

let ctx = null;
let muted = false;

/** Build the audio context on the first real click (browsers demand a gesture). */
export function ensureAudio() {
  if (ctx !== null) {
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

function tone({ freq = 440, at = 0, dur = 0.15, type = 'sine', gain = 0.12, slideTo = null }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A soft click for walking and selecting. */
export function blip() {
  ensureAudio();
  tone({ freq: 660, dur: 0.07, type: 'triangle', gain: 0.08 });
}

/** The clock's tick, once a second while the game runs. */
export function tick() {
  tone({ freq: 1180, dur: 0.04, type: 'square', gain: 0.03 });
}

/** A bright two-note ding for picking something up. */
export function pickup() {
  ensureAudio();
  tone({ freq: 523, dur: 0.12, type: 'triangle', gain: 0.1 });
  tone({ freq: 784, at: 0.09, dur: 0.18, type: 'triangle', gain: 0.1 });
}

/** The rusted hinge giving way: a short descending squeak. */
export function oilSqueak() {
  ensureAudio();
  tone({ freq: 300, dur: 0.5, type: 'sawtooth', gain: 0.05, slideTo: 90 });
  tone({ freq: 620, at: 0.35, dur: 0.16, type: 'triangle', gain: 0.09 });
  tone({ freq: 930, at: 0.45, dur: 0.22, type: 'triangle', gain: 0.09 });
}

/** The ratchet while Pip winds: eight quick clicks, rising. */
export function ratchet() {
  ensureAudio();
  for (let i = 0; i < 8; i++) {
    tone({ freq: 420 + i * 55, at: i * 0.11, dur: 0.05, type: 'square', gain: 0.05 });
  }
}

/** One bell strike: a low sine with a bright partial, long decay. */
export function bellStrike(at, gain = 0.16) {
  tone({ freq: 196, at, dur: 2.2, type: 'sine', gain });
  tone({ freq: 392, at, dur: 1.4, type: 'sine', gain: gain * 0.45 });
  tone({ freq: 587, at, dur: 0.9, type: 'triangle', gain: gain * 0.2 });
}

/** Midnight: twelve strikes, a little over a second apart. */
export function midnightChimes() {
  ensureAudio();
  for (let i = 0; i < 12; i++) bellStrike(i * 1.05);
}

/** Silence everything (used by the pause key). */
export function setMuted(value) {
  muted = value;
}
