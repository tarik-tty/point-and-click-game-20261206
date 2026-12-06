// The Clockmaker's Apprentice — main.js
// One clear job: boot the game and run its frame loop. It wires the
// canvas to the state, the input and the painter; it walks Pip, ticks the
// clock once a second, and hands the winding over to actions.js.

import { createState, PHASE, currentElapsed } from './state.js';
import { drawFrame } from './paint.js';
import { attachInput, restartGame } from './input.js';
import { arriveAt, updateWinding } from './actions.js';
import { applyShot } from './shots.js';
import { tick } from './audio.js';
import { WALK_SPEED, CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createState();

// A `?shot=` address stages one of the four screenshot states.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot);

attachInput(canvas, () => state, () => {
  state = restartGame();
});

// The playthrough driver and the screenshot maker read this, nothing else.
window.__game = {
  get state() {
    return state;
  },
};

let lastMs = performance.now();
let lastTickSecond = -1;

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;

  if (!state.frozen) state.animTime += dt;

  if (state.phase === PHASE.PLAYING) {
    // Walk Pip toward his target; the action fires the moment he arrives.
    if (state.walkingTo !== null) {
      const dx = state.walkTargetX - state.pipX;
      const step = WALK_SPEED * dt;
      if (Math.abs(dx) <= step) {
        state.pipX = state.walkTargetX;
        const target = state.walkingTo;
        state.walkingTo = null;
        arriveAt(state, target);
      } else {
        state.pipX += Math.sign(dx) * step;
      }
    }
    // One soft tick a second, while the clock still runs — it is stopped,
    // so the tick is the room holding its breath, not the mechanism.
    const second = Math.floor(state.animTime);
    if (second !== lastTickSecond) {
      lastTickSecond = second;
      if (second % 2 === 0) tick();
    }
  }

  updateWinding(state, dt);

  if (state.phase === PHASE.ENDED && state.chimeFlash > 0) {
    state.chimeFlash = Math.max(0, state.chimeFlash - dt * 0.5);
  }

  state.elapsedSeconds = currentElapsed(state, nowMs);

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawFrame(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
