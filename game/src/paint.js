// The Clockmaker's Apprentice — paint.js
// One clear job: everything the player sees, painted in code on a canvas.
// No image files: the room, the clock, the two characters and every panel
// are drawn from shapes, with one fixed seed so the scene never changes.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_HEIGHT, DIALOGUE_Y, DIALOGUE_HEIGHT,
  SATCHEL_Y, SATCHEL_HEIGHT, FLOOR_Y, PALETTE, HOTSPOTS, mulberry32,
} from './config.js';
import { clockHands } from './state.js';
import { verbFor, satchelHint } from './dialogue.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

const rand = mulberry32(20261206);
const STAR_FIELD = Array.from({ length: 26 }, () => ({
  x: 88 + rand() * 178,
  y: 56 + rand() * 150,
  r: 0.8 + rand() * 1.4,
}));
const PLANK_SHADE = Array.from({ length: 16 }, () => rand() * 0.08 - 0.04);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The whole frame: scene, dialogue bar, satchel, then overlays. */
export function drawFrame(ctx, state) {
  drawRoom(ctx, state);
  drawClock(ctx, state);
  drawCabinet(ctx, state);
  drawWorkbench(ctx, state);
  drawElias(ctx, state);
  drawPip(ctx, state);
  drawHover(ctx, state);
  drawDialogueBar(ctx, state);
  drawSatchel(ctx, state);
  if (state.phase === 'paused') drawPaused(ctx);
  if (state.phase === 'ended') drawEnding(ctx, state);
}

function drawRoom(ctx, state) {
  // Wooden plank wall.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  for (let i = 0; i < 16; i++) {
    const x = i * 80;
    ctx.fillStyle = `rgba(0,0,0,${Math.max(0, -PLANK_SHADE[i])})`;
    ctx.fillRect(x, 0, 80, SCENE_HEIGHT);
    ctx.fillStyle = `rgba(255,220,160,${Math.max(0, PLANK_SHADE[i])})`;
    ctx.fillRect(x, 0, 80, SCENE_HEIGHT);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x, 0, 2, SCENE_HEIGHT);
  }
  // Floorboards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 540, CANVAS_WIDTH, 60);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < CANVAS_WIDTH; x += 90) ctx.fillRect(x, 540, 2, 60);
  ctx.fillRect(0, 540, CANVAS_WIDTH, 3);
  ctx.fillStyle = PALETTE.floorLight;
  ctx.fillRect(0, 540, CANVAS_WIDTH, 4);

  drawWindow(ctx, state);
  drawWallGears(ctx, state);
  drawLamp(ctx, state);

  // The red rug Pip starts on.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 572, 330, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 572, 306, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.rugGold;
  for (let i = 0; i < 9; i++) {
    const x = 400 + i * 60;
    ctx.save();
    ctx.translate(x, 572);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
}

function drawWindow(ctx, state) {
  // Frame and dusk sky.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(64, 36, 232, 268);
  const sky = ctx.createLinearGradient(0, 48, 0, 292);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskLow);
  ctx.fillStyle = sky;
  ctx.fillRect(76, 48, 208, 244);
  // Stars, the moon, and the hills outside.
  ctx.fillStyle = '#fff8dd';
  for (const s of STAR_FIELD) {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f6ecd2';
  ctx.beginPath();
  ctx.arc(238, 96, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(246,236,210,0.25)';
  ctx.beginPath();
  ctx.arc(238, 96, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.night;
  ctx.beginPath();
  ctx.moveTo(76, 292);
  ctx.lineTo(150, 226);
  ctx.lineTo(216, 292);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(170, 292);
  ctx.lineTo(248, 240);
  ctx.lineTo(284, 292);
  ctx.closePath();
  ctx.fill();
  // Mullions, sill, and the cat watching the town.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(176, 48, 8, 244);
  ctx.fillRect(76, 164, 208, 8);
  ctx.fillRect(56, 292, 248, 14);
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.ellipse(238, 288, 15, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(238, 262, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(230, 256);
  ctx.lineTo(232, 244);
  ctx.lineTo(237, 255);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(240, 255);
  ctx.lineTo(245, 244);
  ctx.lineTo(247, 256);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(252, 290);
  ctx.rotate(-0.7);
  ctx.fillRect(0, -3, 26, 6);
  ctx.restore();
}

function drawWallGears(ctx, state) {
  // Decorative brass gears pinned to the wall, turning slowly — except
  // while the clock is stopped, when they hang still with it.
  const spin = state.clockWound ? state.animTime * 0.4 : 0;
  drawGear(ctx, 380, 130, 34, spin);
  drawGear(ctx, 428, 168, 22, -spin * 1.5);
  drawGear(ctx, 1080, 130, 38, -spin * 0.8);
  drawGear(ctx, 1130, 176, 24, spin * 1.2);
}

function drawGear(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(217,164,65,0.55)';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -r - 8, 8, 12);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(90,61,36,0.8)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLamp(ctx, state) {
  const glow = ctx.createRadialGradient(1170, 120, 10, 1170, 120, 150);
  glow.addColorStop(0, 'rgba(242,201,107,0.35)');
  glow.addColorStop(1, 'rgba(242,201,107,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(1020, 0, 300, 280);
  ctx.strokeStyle = '#241608';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1170, 0);
  ctx.lineTo(1170, 66);
  ctx.stroke();
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.moveTo(1152, 66);
  ctx.lineTo(1188, 66);
  ctx.lineTo(1180, 108);
  ctx.lineTo(1160, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1170, 96, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawClock(ctx, state) {
  const cx = 640;
  const cy = 150;
  const r = 108;
  // Brass rim and cream face.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Minute ticks and Roman numerals.
  ctx.fillStyle = PALETTE.ink;
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.font = `bold 21px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const big = i % 5 === 0;
    const r1 = r - (big ? 14 : 8);
    const r2 = r - 4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = big ? 3 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(numerals[i], cx + Math.cos(a) * (r - 26), cy + Math.sin(a) * (r - 26));
  }
  // Hands: stopped at 11:58, then spinning to midnight while winding.
  const { hourAngle, minuteAngle } = clockHands(state);
  drawHand(ctx, cx, cy, hourAngle, 52, 7);
  drawHand(ctx, cx, cy, minuteAngle, 82, 5);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
  // The case below the face, with the pendulum.
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 566, 268, 148, 96, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 572, 274, 136, 84, 6);
  ctx.fill();
  ctx.fillStyle = '#2b1a0c';
  rr(ctx, 584, 284, 112, 64, 4);
  ctx.fill();
  const swing = state.clockWound
    ? Math.sin(state.animTime * 2.4) * 0.22
    : 0.06;
  ctx.save();
  ctx.translate(cx, 288);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 44);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(0, 52, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHand(ctx, cx, cy, angle, len, width) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle + Math.PI / 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, -len);
  ctx.stroke();
  ctx.restore();
}

function drawCabinet(ctx, state) {
  // The tall cabinet on the left: dark wood, two doors, brass knobs.
  ctx.fillStyle = '#3a2412';
  rr(ctx, 36, 326, 196, 234, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.cabinet;
  rr(ctx, 44, 334, 180, 218, 4);
  ctx.fill();
  if (!state.cabinetOiled) {
    ctx.fillStyle = PALETTE.cabinetDoor;
    rr(ctx, 54, 344, 76, 198, 3);
    ctx.fill();
    rr(ctx, 138, 344, 76, 198, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 344, 76, 198);
    ctx.strokeRect(138, 344, 76, 198);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(122, 446, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(146, 446, 7, 0, Math.PI * 2);
    ctx.fill();
    // Rust weeping down the centre seam, the reason it will not open.
    ctx.fillStyle = 'rgba(140,70,30,0.85)';
    ctx.beginPath();
    ctx.ellipse(134, 372, 5, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(134, 500, 4, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,55,22,0.7)';
    ctx.fillRect(130, 344, 3, 60);
  } else {
    // Open: doors swung out to the sides, dark inside, key on its shelf.
    ctx.fillStyle = '#1c1006';
    rr(ctx, 54, 344, 160, 198, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.cabinetDoor;
    // Left door, swung open to the left.
    ctx.beginPath();
    ctx.moveTo(54, 344);
    ctx.lineTo(54, 542);
    ctx.lineTo(26, 520);
    ctx.lineTo(26, 366);
    ctx.closePath();
    ctx.fill();
    // Right door, swung open to the right.
    ctx.beginPath();
    ctx.moveTo(214, 344);
    ctx.lineTo(214, 542);
    ctx.lineTo(242, 520);
    ctx.lineTo(242, 366);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(54, 430, 160, 8);
    if (!state.keyTaken) {
      ctx.save();
      ctx.translate(134, 408);
      ctx.rotate(-0.4);
      drawKeyShape(ctx, 0, 0, 1.1);
      ctx.restore();
    }
  }
}

function drawKeyShape(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.fillStyle = PALETTE.brassLight;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(44, 0);
  ctx.stroke();
  ctx.fillRect(34, 0, 6, 12);
  ctx.fillRect(42, 0, 6, 9);
  ctx.restore();
}

function drawWorkbench(ctx, state) {
  // The workbench on the right: scarred top, legs, and the tools of the trade.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(946, 452, 288, 14);
  ctx.fillRect(962, 466, 14, 92);
  ctx.fillRect(1204, 466, 14, 92);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(946, 444, 288, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(1000, 444, 60, 12);
  ctx.fillRect(1120, 444, 40, 12);
  // A small gear, a screwdriver and a half-built pocket watch on the bench.
  drawGear(ctx, 1150, 436, 16, 0.6);
  ctx.strokeStyle = PALETTE.steel;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1000, 442);
  ctx.lineTo(1060, 442);
  ctx.stroke();
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(995, 438, 10, 8);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1096, 438, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(1096, 438, 8, 0, Math.PI * 2);
  ctx.fill();
  // The oil can, until Pip takes it.
  if (!state.oilTaken) {
    drawOilCan(ctx, 1180, 420);
  }
}

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 4, y - 26, 8, 10);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x + 22, y - 40);
  ctx.lineTo(x + 26, y - 34);
  ctx.lineTo(x + 6, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, x - 16, y - 16, 36, 30, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  rr(ctx, x - 16, y - 16, 36, 8, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 2, y - 1, 12, 0.6, Math.PI * 1.5);
  ctx.stroke();
}

function drawElias(ctx, state) {
  // Elias the clockmaker: tall, white beard, green apron, spectacles.
  const x = 838;
  const ground = FLOOR_Y;
  const bob = Math.sin(state.animTime * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, ground + bob);
  // Legs and boots.
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(-16, -58, 13, 56);
  ctx.fillRect(3, -58, 13, 56);
  ctx.fillRect(-20, -6, 18, 8);
  ctx.fillRect(2, -6, 18, 8);
  // Green apron over a cream shirt.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.ellipse(0, -108, 34, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.green;
  ctx.beginPath();
  ctx.moveTo(-26, -150);
  ctx.lineTo(26, -150);
  ctx.lineTo(20, -58);
  ctx.lineTo(-20, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.greenDark;
  ctx.fillRect(-26, -152, 52, 8);
  // Arms.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.ellipse(-36, -112, 11, 30, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(36, -112, 11, 30, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Head, grey hair, beard and spectacles.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -172, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfd2d6';
  ctx.beginPath();
  ctx.arc(0, -186, 24, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f4f4f0';
  ctx.beginPath();
  ctx.moveTo(-20, -162);
  ctx.quadraticCurveTo(0, -128, 20, -162);
  ctx.quadraticCurveTo(0, -146, -20, -162);
  ctx.fill();
  ctx.strokeStyle = '#2b1d0e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-9, -174, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(9, -174, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, -174);
  ctx.lineTo(2, -174);
  ctx.stroke();
  ctx.restore();
}

function drawPip(ctx, state) {
  // Pip the apprentice: small, brown coat, red scarf, flat cap. He bobs
  // while he walks and leans into the direction he faces.
  const ground = FLOOR_Y;
  const walking = state.walkingTo !== null;
  const bob = walking ? Math.abs(Math.sin(state.animTime * 10)) * 4 : Math.sin(state.animTime * 1.8) * 1;
  const lean = walking ? state.pipFacing * 0.08 : 0;
  ctx.save();
  ctx.translate(state.pipX, ground - bob);
  ctx.rotate(lean);
  // Legs.
  const step = walking ? Math.sin(state.animTime * 10) * 8 : 0;
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-6 + step, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // Brown coat.
  ctx.fillStyle = '#7a4a28';
  ctx.beginPath();
  ctx.moveTo(-15, -96);
  ctx.lineTo(15, -96);
  ctx.lineTo(19, -50);
  ctx.lineTo(-19, -50);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.fillStyle = '#6b3f22';
  ctx.beginPath();
  ctx.ellipse(-18, -78, 6, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(18, -78, 6, 16, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // The red scarf, fluttering behind him.
  ctx.fillStyle = PALETTE.redBright;
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.lineTo(12, -96);
  ctx.lineTo(10, -86);
  ctx.lineTo(-10, -86);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(-state.pipFacing * 10, -90);
  ctx.rotate(state.pipFacing * 0.35 + Math.sin(state.animTime * 3) * 0.08);
  ctx.fillRect(state.pipFacing > 0 ? -22 : 0, -4, 22, 8);
  ctx.restore();
  // Head and flat cap.
  ctx.fillStyle = '#eec39a';
  ctx.beginPath();
  ctx.arc(0, -110, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(0, -114, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-15, -116, 30, 4);
  ctx.fillStyle = '#2b1d0e';
  ctx.beginPath();
  ctx.arc(state.pipFacing * 5, -110, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHover(ctx, state) {
  if (!state.hovered || state.phase !== 'playing') return;
  const spot = HOTSPOTS.find((h) => h.id === state.hovered);
  if (!spot) return;
  ctx.save();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -state.animTime * 24;
  rr(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  // The verb label, a dark pill near the top of the hotspot.
  const label = verbFor(state, spot.id);
  ctx.font = `bold 19px ${SANS}`;
  const w = ctx.measureText(label).width + 28;
  const lx = Math.min(Math.max(spot.x + spot.w / 2 - w / 2, 12), CANVAS_WIDTH - w - 12);
  const ly = spot.y + 26;
  ctx.fillStyle = 'rgba(20,12,4,0.88)';
  rr(ctx, lx, ly, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, ly + 18);
  ctx.restore();
}

function drawDialogueBar(ctx, state) {
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 16, DIALOGUE_Y, CANVAS_WIDTH - 32, DIALOGUE_HEIGHT, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, 16, DIALOGUE_Y, CANVAS_WIDTH - 32, DIALOGUE_HEIGHT, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 20px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.speaker}:`, 36, DIALOGUE_Y + DIALOGUE_HEIGHT / 2);
  ctx.font = `21px ${SERIF}`;
  const lines = wrapText(ctx, state.line, CANVAS_WIDTH - 32 - 200);
  const startY = DIALOGUE_Y + DIALOGUE_HEIGHT / 2 - (lines.length - 1) * 13;
  lines.forEach((line, i) => {
    ctx.fillText(line, 190, startY + i * 26);
  });
}

function drawSatchel(ctx, state) {
  ctx.fillStyle = '#241608';
  ctx.fillRect(0, SATCHEL_Y, CANVAS_WIDTH, SATCHEL_HEIGHT);
  ctx.fillStyle = 'rgba(217,164,65,0.25)';
  ctx.fillRect(0, SATCHEL_Y, CANVAS_WIDTH, 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `17px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 28, SATCHEL_Y + SATCHEL_HEIGHT / 2);
  // Two slots: the oil can, then the brass key — or an empty outline.
  drawSlot(ctx, state, 0, 'oil', 150);
  drawSlot(ctx, state, 1, 'key', 340);
  // The hint on the right.
  ctx.fillStyle = 'rgba(247,234,208,0.75)';
  ctx.font = `16px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(satchelHint(state), CANVAS_WIDTH - 28, SATCHEL_Y + SATCHEL_HEIGHT / 2);
}

function drawSlot(ctx, state, index, itemId, x) {
  const y = SATCHEL_Y + 6;
  const size = 32;
  const held = state.inventory.includes(itemId);
  const selected = state.selected === itemId;
  ctx.save();
  if (selected) {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 3;
    rr(ctx, x - 3, y - 3, size + 6, size + 6, 8);
    ctx.stroke();
    ctx.fillStyle = 'rgba(217,164,65,0.2)';
    rr(ctx, x - 3, y - 3, size + 6, size + 6, 8);
    ctx.fill();
  }
  ctx.strokeStyle = held ? PALETTE.brass : 'rgba(247,234,208,0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash(held ? [] : [4, 4]);
  rr(ctx, x, y, size, size, 6);
  ctx.stroke();
  ctx.setLineDash([]);
  if (held) {
    if (itemId === 'oil') drawOilCan(ctx, x + 16, y + 22);
    else {
      ctx.save();
      ctx.translate(x + 16, y + 16);
      ctx.scale(0.55, 0.55);
      drawKeyShape(ctx, -14, 0, 1);
      ctx.restore();
    }
  }
  ctx.fillStyle = held ? PALETTE.cream : 'rgba(247,234,208,0.5)';
  ctx.font = `16px ${SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const label = itemId === 'oil' ? 'Oil Can' : 'Brass Winding Key';
  ctx.fillText(held ? label : '— empty —', x + size + 10, y + size / 2);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,12,4,0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 440, 280, 400, 140, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, 440, 280, 400, 140, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 34px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Paused', 640, 330);
  ctx.font = `19px ${SERIF}`;
  ctx.fillText('Press P to carry on winding.', 640, 378);
}

function drawEnding(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,4,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const panelW = 640;
  const panelH = 220;
  const px = (CANVAS_WIDTH - panelW) / 2;
  const py = 240;
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, px, py, panelW, panelH, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  rr(ctx, px, py, panelW, panelH, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 44px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Midnight strikes!', 640, py + 52);
  ctx.font = `21px ${SERIF}`;
  ctx.fillText('The Great Clock chimes twelve, and the town has its light back.', 640, py + 108);
  const best = state.bestSeconds === null
    ? 'Your first midnight — a new best time!'
    : `Best time: ${state.bestSeconds} seconds.`;
  ctx.fillText(`Finished in ${state.elapsedSeconds} seconds. ${best}`, 640, py + 142);
  ctx.fillStyle = PALETTE.red;
  ctx.font = `bold 20px ${SERIF}`;
  ctx.fillText('Click to play again', 640, py + 182);
}
