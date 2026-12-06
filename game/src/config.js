// The Clockmaker's Apprentice — config.js
// One clear job: every fixed number the game paints and plays by.
// The canvas is 1280x720. The scene fills the top 600 pixels, a dialogue
// bar sits below it, and the satchel (inventory strip) along the bottom.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const SCENE_HEIGHT = 600;
export const DIALOGUE_Y = 604;
export const DIALOGUE_HEIGHT = 64;
export const SATCHEL_Y = 672;
export const SATCHEL_HEIGHT = 44;
export const FLOOR_Y = 560;

// Pip walks along this line, at this speed in pixels per second.
export const WALK_SPEED = 260;

// The palette: warm wood, dusk blue, brass gold, and the red of Pip's scarf.
export const PALETTE = {
  wallDark: '#5a3d24',
  wall: '#6e4a2c',
  wallLight: '#7d5736',
  floorDark: '#4a2f1c',
  floor: '#5d3d24',
  floorLight: '#6f4a2d',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  brassDark: '#9a6f22',
  cream: '#f7ead0',
  parchment: '#f3e3bd',
  ink: '#2b1d0e',
  duskTop: '#2c2350',
  duskMid: '#6b4a7a',
  duskLow: '#c97e4e',
  night: '#1c1638',
  rug: '#8e2f38',
  rugGold: '#d9a441',
  green: '#3f6b4f',
  greenDark: '#2c4f38',
  red: '#b03a2e',
  redBright: '#d94f3d',
  cabinet: '#4a2c14',
  cabinetDoor: '#5d3a1c',
  steel: '#c8ccd2',
  steelDark: '#8a8f96',
};

// Where Pip stands to use each hotspot (floor x).
export const WALK_TARGETS = {
  clock: 640,
  cabinet: 258,
  workbench: 1010,
  elias: 748,
};

// Hotspot rectangles, in scene coordinates. The clock's rect covers its
// face and its case; Elias's covers the old clockmaker himself.
export const HOTSPOTS = [
  { id: 'clock', x: 516, y: 28, w: 248, h: 340 },
  { id: 'cabinet', x: 28, y: 318, w: 212, h: 250 },
  { id: 'workbench', x: 936, y: 396, w: 316, h: 172 },
  { id: 'elias', x: 772, y: 326, w: 132, h: 234 },
];

// The two objects the satchel can hold, in the order they are found.
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', key: '1' },
  key: { id: 'key', name: 'Brass Winding Key', key: '2' },
};

// A tiny deterministic random source, so the wall planks and the stars
// paint the same way on every load. Seed is fixed: the scene never changes.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
