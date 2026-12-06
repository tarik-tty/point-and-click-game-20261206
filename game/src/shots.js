// The Clockmaker's Apprentice — shots.js
// One clear job: the four staged states the screenshots are taken from.
// A `?shot=` address in the URL (cover, talk, puzzle, ending) puts the
// game in that exact state and freezes the animation clock, so the same
// address always paints the same frame — the screenshots are renders of
// this code, nothing edited or borrowed.

import { PHASE } from './state.js';
import { eliasLine, PIP_LINES } from './dialogue.js';

/** The shot names the screenshots use, in the order they are filed. */
export const SHOT_NAMES = ['cover', 'talk', 'puzzle', 'ending'];

/**
 * Stage `state` for the named shot. Returns true when the name is one of
 * the four shots, false otherwise (a plain address plays normally).
 * Every shot freezes the animation clock, so renders are identical.
 */
export function applyShot(state, name) {
  if (!SHOT_NAMES.includes(name)) return false;
  state.frozen = true;
  state.animTime = 0;
  state.startedAt = performance.now() - 96000;

  if (name === 'cover') {
    // Late in the night: both objects in the satchel, the key selected,
    // Pip at the clock, Elias urging him on. The cover shows the whole game.
    state.talkedToElias = true;
    state.hasOil = true;
    state.oilTaken = true;
    state.cabinetOiled = true;
    state.hasKey = true;
    state.keyTaken = true;
    state.inventory = ['oil', 'key'];
    state.selected = 'key';
    state.pipX = 600;
    state.hovered = 'clock';
    state.speaker = 'Elias';
    state.line = eliasLine(state);
  }

  if (name === 'talk') {
    // The first conversation: Pip beside Elias, satchel still empty.
    state.talkedToElias = true;
    state.pipX = 700;
    state.hovered = 'elias';
    state.speaker = 'Elias';
    state.line = "Pip! The Great Clock stopped at eleven fifty-eight, and the festival needs midnight. The winding key is in the cabinet — but the hinge has rusted shut.";
  }

  if (name === 'puzzle') {
    // The hinge oiled, the cabinet open, the brass key waiting on its shelf.
    state.talkedToElias = true;
    state.hasOil = true;
    state.oilTaken = true;
    state.cabinetOiled = true;
    state.inventory = ['oil'];
    state.pipX = 300;
    state.hovered = 'cabinet';
    state.speaker = 'Pip';
    state.line = PIP_LINES.cabinetOil;
  }

  if (name === 'ending') {
    // Midnight: the hands at twelve, the panel up, both objects kept.
    state.talkedToElias = true;
    state.hasOil = true;
    state.oilTaken = true;
    state.cabinetOiled = true;
    state.hasKey = true;
    state.keyTaken = true;
    state.clockWound = true;
    state.clockMinutes = 720;
    state.inventory = ['oil', 'key'];
    state.pipX = 640;
    state.phase = PHASE.ENDED;
    state.elapsedSeconds = 96;
    state.bestSeconds = 96;
    state.speaker = 'Elias';
    state.line = 'Midnight strikes — the town has its light back!';
  }

  return true;
}
