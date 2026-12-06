// The Clockmaker's Apprentice — dialogue.js
// One clear job: every word the game speaks, and the verb label each
// hotspot answers with. Elias remembers what Pip has already done, so his
// lines change with the puzzle flags — never the same greeting twice.

/** What Elias says when Pip walks up to talk, by how far the night has got. */
export function eliasLine(state) {
  if (state.clockWound) {
    return 'Midnight strikes — the town has its light back! You did it, Pip.';
  }
  if (state.hasKey) {
    return "There's the key! Now wind the Great Clock — the town is waiting on midnight.";
  }
  if (state.cabinetOiled) {
    return 'The cabinet is open, Pip. Take the winding key — it has waited long enough.';
  }
  if (state.hasOil) {
    return 'That oil can is older than you are, Pip. Mind the hinge — one good squirt and the cabinet will open.';
  }
  if (state.talkedToElias) {
    return 'The winding key is in the cabinet, Pip — but the hinge has rusted shut. The oil can is on the workbench.';
  }
  return "Pip! The Great Clock stopped at eleven fifty-eight, and the festival needs midnight. The winding key is in the cabinet — but the hinge has rusted shut.";
}

/** Pip's own narration for the things he finds and does. */
export const PIP_LINES = {
  takeOil: 'You take the oil can. It sloshes, half full — enough for one rusty hinge.',
  cabinetRusty: 'The cabinet door will not budge. The hinge is rusted solid.',
  cabinetOil: 'The hinge gives way with a sigh — there is the winding key!',
  takeKey: 'You take the brass winding key. It is warm from the lamp, and heavy with promise.',
  clockNoKey: 'The Great Clock is stopped at 11:58. It needs its winding key.',
  clockKeyNotSelected: 'The winding hole is just the size of the brass key. Select the key from your satchel first.',
  workbenchEmpty: 'The workbench is a clutter of gears and springs. The oil can is gone now.',
  cabinetDone: 'The cabinet stands open, empty. Its key is already in your satchel.',
  clockWound: 'Midnight strikes — the town has its light back!',
};

/** The verb label the cursor shows over a hotspot, by state and selection. */
export function verbFor(state, hotspotId) {
  switch (hotspotId) {
    case 'elias':
      return 'Talk to Elias';
    case 'workbench':
      return state.oilTaken ? 'Look at the Workbench' : 'Take the Oil Can';
    case 'cabinet':
      if (!state.cabinetOiled) {
        return state.selected === 'oil' ? 'Oil the Cabinet Hinge' : 'Open the Cabinet';
      }
      return state.keyTaken ? 'Look at the Cabinet' : 'Take the Brass Key';
    case 'clock':
      if (state.clockWound) return 'Look at the Great Clock';
      return state.selected === 'key' ? 'Wind the Great Clock' : 'Look at the Great Clock';
    default:
      return '';
  }
}

/** The hint the satchel strip shows on its right side. */
export function satchelHint(state) {
  if (state.phase === 'ended') return 'Click anywhere to play again.';
  if (state.selected === 'oil') return 'Using the Oil Can — click a hotspot.';
  if (state.selected === 'key') return 'Using the Brass Winding Key — click a hotspot.';
  if (state.inventory.length === 0) {
    return 'Click a hotspot to walk there. Click an object in your satchel to use it.';
  }
  return 'Click a hotspot to walk there. Click an object in your satchel to use it.';
}
