// The Clockmaker's Apprentice — input.js
// One clear job: the mouse and the keyboard. It turns clicks into walks,
// satchel taps into selections, and keys into pause and shortcuts — and
// nothing else. What happens on arrival lives in actions.js.

import { PHASE, createState } from './state.js';
import { HOTSPOTS, WALK_TARGETS, SATCHEL_Y, SATCHEL_HEIGHT } from './config.js';
import { blip, ensureAudio, setMuted } from './audio.js';

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) ?? null;
}

function satchelSlotAt(x, y) {
  if (y < SATCHEL_Y || y > SATCHEL_Y + SATCHEL_HEIGHT) return null;
  if (x >= 150 && x <= 182) return 'oil';
  if (x >= 340 && x <= 372) return 'key';
  return null;
}

/** Begin the timer on Pip's first real click. */
function startTimer(state) {
  if (state.startedAt === null) state.startedAt = performance.now();
}

/** Send Pip walking to a hotspot; the action fires when he arrives. */
function startWalk(state, hotspot) {
  state.walkingTo = hotspot.id;
  state.walkTargetX = WALK_TARGETS[hotspot.id];
  state.pipFacing = state.walkTargetX >= state.pipX ? 1 : -1;
  startTimer(state);
  blip();
}

export function attachInput(canvas, getState, onRestart) {
  canvas.addEventListener('pointermove', (event) => {
    const state = getState();
    const { x, y } = canvasPoint(event, canvas);
    if (state.phase !== PHASE.PLAYING) {
      state.hovered = null;
      return;
    }
    const spot = hotspotAt(x, y);
    state.hovered = spot ? spot.id : null;
    canvas.style.cursor = spot || satchelSlotAt(x, y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    getState().hovered = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const state = getState();
    const { x, y } = canvasPoint(event, canvas);
    // The ending panel restarts the whole night.
    if (state.phase === PHASE.ENDED) {
      onRestart();
      return;
    }
    if (state.phase !== PHASE.PLAYING) return;
    startTimer(state);
    // A tap on a satchel slot selects or deselects that object.
    const slot = satchelSlotAt(x, y);
    if (slot && state.inventory.includes(slot)) {
      state.selected = state.selected === slot ? null : slot;
      blip();
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) startWalk(state, spot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const state = getState();
    const key = event.key.toLowerCase();
    if (key === 'p') {
      if (state.phase === PHASE.PLAYING) {
        state.phase = PHASE.PAUSED;
        setMuted(true);
      } else if (state.phase === PHASE.PAUSED) {
        state.phase = PHASE.PLAYING;
        setMuted(false);
      }
      return;
    }
    if (state.phase !== PHASE.PLAYING) return;
    if (key === '1' && state.inventory.includes('oil')) {
      state.selected = state.selected === 'oil' ? null : 'oil';
      blip();
    }
    if (key === '2' && state.inventory.includes('key')) {
      state.selected = state.selected === 'key' ? null : 'key';
      blip();
    }
    if (key === 'escape') state.selected = null;
  });
}

/** A fresh night, keeping the best time on the shelf. */
export function restartGame() {
  const fresh = createState();
  return fresh;
}
