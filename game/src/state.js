// The Clockmaker's Apprentice — state.js
// One clear job: the game's state and the small rules that change it.
// Nothing here draws or listens; it only remembers what Pip has done.

import { FLOOR_Y } from './config.js';

export const PHASE = {
  PLAYING: 'playing',
  PAUSED: 'paused',
  WINDING: 'winding',
  ENDED: 'ended',
};

const BEST_KEY = 'clockmaker-best-seconds';

/** A fresh game: Pip by the rug, the clock stopped at 11:58, nothing held. */
export function createState() {
  return {
    phase: PHASE.PLAYING,
    // Pip's position and walk. `walkingTo` is a hotspot id or null; the
    // action fires when Pip arrives, never before.
    pipX: 560,
    pipFacing: 1,
    walkingTo: null,
    walkTargetX: 560,
    // The puzzle flags, in the order the story needs them.
    talkedToElias: false,
    hasOil: false,
    oilTaken: false,
    cabinetOiled: false,
    hasKey: false,
    keyTaken: false,
    clockWound: false,
    // What the satchel shows, and which object (if any) is selected.
    inventory: [],
    selected: null,
    // The dialogue bar: who speaks, and what they say.
    speaker: 'Elias',
    line: "Pip! The Great Clock stopped at eleven fifty-eight, and the festival needs midnight.",
    // Hover: the hotspot under the cursor, for the glow and the verb label.
    hovered: null,
    // Clock hands: stopped at 11:58 until the winding, then they spin.
    clockMinutes: 11 * 60 + 58,
    windProgress: 0,
    // The timer starts on Pip's first click and stops at midnight.
    startedAt: null,
    elapsedSeconds: 0,
    bestSeconds: readBest(),
    // Animation clock, in seconds since the page loaded. Shot mode freezes it.
    animTime: 0,
    frozen: false,
    // A short chime flash when midnight strikes, for the ending shot.
    chimeFlash: 0,
  };
}

function readBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const n = raw === null ? null : Number.parseInt(raw, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/** Remember a new best time, if the run beat the old one. */
export function saveBest(seconds) {
  try {
    const prev = readBest();
    if (prev === null || seconds < prev) {
      window.localStorage.setItem(BEST_KEY, String(seconds));
      return true;
    }
  } catch {
    // Private mode or no storage: the game plays on without a best time.
  }
  return false;
}

/** The satchel holds at most two objects; adding a third is refused. */
export function addToInventory(state, itemId) {
  if (state.inventory.length >= 2) return false;
  if (state.inventory.includes(itemId)) return false;
  state.inventory.push(itemId);
  return true;
}

/** The clock's hands, in minutes past twelve, from the stopped 11:58. */
export function clockHands(state) {
  const total = state.clockMinutes % 720;
  return {
    hourAngle: ((total / 60) % 12) * (Math.PI * 2) / 12 - Math.PI / 2,
    minuteAngle: (total % 60) * (Math.PI * 2) / 60 - Math.PI / 2,
  };
}

/** Seconds since Pip's first click, frozen at the ending. */
export function currentElapsed(state, nowMs) {
  if (state.phase === PHASE.ENDED) return state.elapsedSeconds;
  if (state.startedAt === null) return 0;
  return Math.max(0, Math.floor((nowMs - state.startedAt) / 1000));
}
