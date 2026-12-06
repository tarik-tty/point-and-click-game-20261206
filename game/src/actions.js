// The Clockmaker's Apprentice — actions.js
// One clear job: what happens when Pip ARRIVES at a hotspot.
// Clicking a hotspot only starts the walk; the action fires on arrival,
// so the game never teleports and never answers before Pip gets there.

import { PHASE, addToInventory, saveBest } from './state.js';
import { eliasLine, PIP_LINES } from './dialogue.js';
import { pickup, oilSqueak, ratchet, midnightChimes, blip } from './audio.js';

/** Run the hotspot's action now that Pip has walked up to it. */
export function arriveAt(state, hotspotId) {
  switch (hotspotId) {
    case 'elias': {
      state.speaker = 'Elias';
      state.line = eliasLine(state);
      state.talkedToElias = true;
      blip();
      break;
    }
    case 'workbench': {
      if (!state.oilTaken) {
        state.oilTaken = true;
        state.hasOil = true;
        addToInventory(state, 'oil');
        state.speaker = 'Pip';
        state.line = PIP_LINES.takeOil;
        pickup();
      } else {
        state.speaker = 'Pip';
        state.line = PIP_LINES.workbenchEmpty;
        blip();
      }
      break;
    }
    case 'cabinet': {
      if (!state.cabinetOiled) {
        if (state.selected === 'oil') {
          state.cabinetOiled = true;
          state.selected = null;
          state.speaker = 'Pip';
          state.line = PIP_LINES.cabinetOil;
          oilSqueak();
        } else {
          state.speaker = 'Pip';
          state.line = PIP_LINES.cabinetRusty;
          blip();
        }
      } else if (!state.keyTaken) {
        state.keyTaken = true;
        state.hasKey = true;
        addToInventory(state, 'key');
        state.speaker = 'Pip';
        state.line = PIP_LINES.takeKey;
        pickup();
      } else {
        state.speaker = 'Pip';
        state.line = PIP_LINES.cabinetDone;
        blip();
      }
      break;
    }
    case 'clock': {
      if (state.clockWound) {
        state.speaker = 'Pip';
        state.line = PIP_LINES.clockWound;
        blip();
      } else if (state.selected === 'key') {
        startWinding(state);
      } else if (state.hasKey) {
        state.speaker = 'Pip';
        state.line = PIP_LINES.clockKeyNotSelected;
        blip();
      } else {
        state.speaker = 'Pip';
        state.line = PIP_LINES.clockNoKey;
        blip();
      }
      break;
    }
    default:
      break;
  }
}

/** The winding: hands spin from 11:58 to midnight, then twelve chimes. */
function startWinding(state) {
  state.phase = PHASE.WINDING;
  state.windProgress = 0;
  state.selected = null;
  state.speaker = 'Elias';
  state.line = 'Wind it, Pip — steady now…';
  ratchet();
}

/** Called every frame while winding; finishes the game at midnight. */
export function updateWinding(state, dt) {
  if (state.phase !== PHASE.WINDING) return;
  state.windProgress += dt / 1.6;
  const p = Math.min(1, state.windProgress);
  // Ease the hands from 11:58 (718 minutes) to 12:00 (720 minutes).
  state.clockMinutes = 718 + 2 * (p * p * (3 - 2 * p));
  if (state.windProgress >= 1) {
    state.clockMinutes = 720;
    state.clockWound = true;
    state.phase = PHASE.ENDED;
    state.elapsedSeconds = state.startedAt === null
      ? 0
      : Math.floor((performance.now() - state.startedAt) / 1000);
    const isBest = saveBest(state.elapsedSeconds);
    if (isBest) state.bestSeconds = state.elapsedSeconds;
    state.speaker = 'Elias';
    state.line = 'Midnight strikes — the town has its light back!';
    state.chimeFlash = 1;
    midnightChimes();
  }
}
