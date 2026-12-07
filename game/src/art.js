// Emberlight — every picture is painted in code: dusk skies, the sea, the lighthouse,
// the cottage, the lamp room, and the two characters. No image files, no network.
// One job: draw the world. The engine decides what to draw, and when.

import { VIEW } from './config.js';

// Deterministic random, so the painted grain and stars never flicker between frames.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 90 }, () => ({
  x: rand() * VIEW.width, y: rand() * 300, r: 0.6 + rand() * 1.4, p: rand() * 6.28,
}));
const GRASS = Array.from({ length: 70 }, () => ({
  x: rand() * VIEW.width, y: 548 + rand() * 84, h: 6 + rand() * 12,
}));

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- sky and sea -------------------------------------------------------------

export function paintDuskSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#141b3d');
  sky.addColorStop(0.45, '#3a2b5c');
  sky.addColorStop(0.75, '#a34d5e');
  sky.addColorStop(1, '#e8865a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 380);
  // Stars fading in as the night comes on.
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + s.p));
    ctx.fillStyle = '#ffeecf';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // Low sun, half sunk, and slow clouds catching its light.
  const sun = ctx.createRadialGradient(880, 330, 8, 880, 330, 130);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)');
  sun.addColorStop(0.35, 'rgba(255,150,90,0.55)');
  sun.addColorStop(1, 'rgba(255,150,90,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(700, 180, 360, 200);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(880, 332, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(58,43,92,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + t * 6) % 1500) - 110;
    ellipse(ctx, cx, 120 + i * 34, 120, 16);
    ellipse(ctx, cx + 60, 132 + i * 34, 90, 13);
  }
  // The sun's path on the water.
  const path = ctx.createLinearGradient(0, 380, 0, 440);
  path.addColorStop(0, 'rgba(255,170,100,0.5)');
  path.addColorStop(1, 'rgba(255,170,100,0)');
  ctx.fillStyle = path;
  ctx.beginPath();
  ctx.moveTo(830, 380);
  ctx.lineTo(930, 380);
  ctx.lineTo(1010, 440);
  ctx.lineTo(750, 440);
  ctx.closePath();
  ctx.fill();
}

export function paintSea(ctx, t, top = 380, bottom = 440) {
  const sea = ctx.createLinearGradient(0, top, 0, bottom);
  sea.addColorStop(0, '#2c3d6e');
  sea.addColorStop(1, '#16233f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, top, VIEW.width, bottom - top);
  ctx.strokeStyle = 'rgba(255,220,170,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const y = top + 12 + row * 15;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wave = Math.sin(x * 0.02 + t * 1.4 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // A small ship on the horizon, waiting on the light.
  const sx = 180 + Math.sin(t * 0.05) * 8;
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(sx, 402, 74, 12);
  ctx.fillRect(sx + 30, 382, 6, 22);
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(sx + 12, 406, 5, 5);
  ctx.fillRect(sx + 52, 406, 5, 5);
}

// --- ground ------------------------------------------------------------------

export function paintCliffGround(ctx) {
  const g = ctx.createLinearGradient(0, 440, 0, 648);
  g.addColorStop(0, '#5d5a44');
  g.addColorStop(0.25, '#4a4636');
  g.addColorStop(1, '#2e2c22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 440, VIEW.width, 208);
  ctx.fillStyle = '#3a372b';
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.lineTo(240, 452);
  ctx.lineTo(520, 442);
  ctx.lineTo(820, 454);
  ctx.lineTo(1080, 444);
  ctx.lineTo(1280, 452);
  ctx.lineTo(1280, 440);
  ctx.closePath();
  ctx.fill();
  // Rocks at the cliff edge and tufts of sea grass.
  ctx.fillStyle = '#24221a';
  for (const [x, y, r] of [[60, 540, 26], [330, 556, 18], [640, 548, 22], [1180, 552, 24]]) {
    ellipse(ctx, x, y, r, r * 0.55);
  }
  ctx.strokeStyle = '#6d6a4e';
  ctx.lineWidth = 2;
  for (const tuft of GRASS) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 3, tuft.y - tuft.h);
    ctx.moveTo(tuft.x + 3, tuft.y);
    ctx.lineTo(tuft.x + 5, tuft.y - tuft.h * 0.8);
    ctx.stroke();
  }
}

// --- the lighthouse ----------------------------------------------------------

export function paintLighthouse(ctx, t, lampLit) {
  const x = 985;
  // Tower: warm white with two red bands, slightly tapered.
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(x, 168);
  ctx.lineTo(x + 96, 168);
  ctx.lineTo(x + 82, 520);
  ctx.lineTo(x + 14, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a63a3a';
  ctx.fillRect(x + 6, 250, 84, 42);
  ctx.fillRect(x + 10, 380, 76, 42);
  // Soft shading on the tower's shaded side.
  ctx.fillStyle = 'rgba(40,30,60,0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 62, 168);
  ctx.lineTo(x + 96, 168);
  ctx.lineTo(x + 82, 520);
  ctx.lineTo(x + 62, 520);
  ctx.closePath();
  ctx.fill();
  // Gallery railing and the lamp room.
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(x - 8, 150, 112, 18);
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(x + 18, 96, 60, 54);
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 18, 96, 60, 54);
  ctx.beginPath();
  ctx.moveTo(x + 14, 96);
  ctx.lineTo(x + 48, 66);
  ctx.lineTo(x + 82, 96);
  ctx.closePath();
  ctx.fillStyle = '#a63a3a';
  ctx.fill();
  if (lampLit) {
    const glow = ctx.createRadialGradient(x + 48, 122, 6, x + 48, 122, 190);
    glow.addColorStop(0, 'rgba(255,230,150,0.9)');
    glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 150, -70, 400, 380);
    // The beam, sweeping slowly across the dusk.
    const angle = Math.sin(t * 0.35) * 0.5;
    ctx.save();
    ctx.translate(x + 48, 122);
    ctx.rotate(angle * 0.4);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,240,180,0.55)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(20,16,32,0.55)';
    ctx.fillRect(x + 18, 96, 60, 54);
  }
  // The door at the tower's foot, with a worn doormat.
  ctx.fillStyle = '#3a2c22';
  roundRect(ctx, x + 30, 452, 36, 68, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(x + 60, 486, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c3e';
  roundRect(ctx, x + 16, 522, 64, 12, 4);
  ctx.fill();
}

// --- the cottage (exterior) --------------------------------------------------

export function paintCottageExterior(ctx) {
  const x = 70;
  ctx.fillStyle = '#8a7a5e';
  ctx.fillRect(x, 420, 190, 100);
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(x - 16, 424);
  ctx.lineTo(x + 95, 356);
  ctx.lineTo(x + 206, 424);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2c22';
  roundRect(ctx, x + 78, 452, 34, 68, 5);
  ctx.fill();
  // Warm windows.
  ctx.fillStyle = '#ffcf7d';
  roundRect(ctx, x + 18, 442, 34, 30, 4);
  ctx.fill();
  roundRect(ctx, x + 140, 442, 34, 30, 4);
  ctx.fill();
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 18, 442, 34, 30);
  ctx.strokeRect(x + 140, 442, 34, 30);
  // A crate with the oil can beside it.
  ctx.fillStyle = '#5e4630';
  ctx.fillRect(300, 486, 46, 34);
  ctx.strokeStyle = '#3a2c22';
  ctx.strokeRect(300, 486, 46, 34);
  ctx.beginPath();
  ctx.moveTo(300, 486);
  ctx.lineTo(346, 520);
  ctx.moveTo(346, 486);
  ctx.lineTo(300, 520);
  ctx.stroke();
}

// --- characters --------------------------------------------------------------

export function drawMara(ctx, x, y, walking, phase, facing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const bob = walking ? Math.sin(phase * 10) * 2 : 0;
  const swing = walking ? Math.sin(phase * 10) * 5 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 26, 6);
  // Cloak: deep red, reading clearly against dusk blues.
  ctx.fillStyle = '#b03030';
  ctx.beginPath();
  ctx.moveTo(0, -78 + bob);
  ctx.quadraticCurveTo(-26, -40, -20, 0);
  ctx.lineTo(20, 0);
  ctx.quadraticCurveTo(26, -40, 0, -78 + bob);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#b03030';
  ctx.beginPath();
  ctx.arc(0, -82 + bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -81 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1a12';
  ctx.beginPath();
  ctx.arc(7, -84 + bob, 2, 0, Math.PI * 2);
  ctx.fill();
  // Lantern arm, swinging gently as she walks.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, -58 + bob);
  ctx.lineTo(20 + swing * 0.4, -44 + bob);
  ctx.stroke();
  ctx.fillStyle = '#3a2c22';
  ctx.fillRect(16 + swing * 0.4, -44 + bob, 12, 14);
  const glow = ctx.createRadialGradient(22 + swing * 0.4, -37 + bob, 2, 22 + swing * 0.4, -37 + bob, 34);
  glow.addColorStop(0, 'rgba(255,214,140,0.85)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-14 + swing * 0.4, -72 + bob, 72, 72);
  ctx.fillStyle = '#ffe6a0';
  ctx.fillRect(19 + swing * 0.4, -41 + bob, 6, 8);
  ctx.restore();
}

export function drawBram(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 28, 6);
  // Navy fisherman's coat, broad and still.
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.quadraticCurveTo(-30, -50, -24, 0);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(30, -50, 0, -92);
  ctx.closePath();
  ctx.fill();
  // White beard and flat cap.
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(-10, -78);
  ctx.lineTo(10, -78);
  ctx.lineTo(0, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -84, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22364e';
  ctx.beginPath();
  ctx.arc(0, -90, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -92, 26, 4);
  // Fishing rod, tip bobbing with the swell.
  ctx.strokeStyle = '#5e4630';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(20, -60);
  ctx.quadraticCurveTo(52, -110, 66, -128 + Math.sin(t * 1.2) * 4);
  ctx.stroke();
  ctx.restore();
}

// --- cottage interior ----------------------------------------------------------

export function paintCottageInterior(ctx, flags) {
  const wall = ctx.createLinearGradient(0, 0, 0, 480);
  wall.addColorStop(0, '#6b5138');
  wall.addColorStop(1, '#4a3823');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 480);
  // A warm wash of lamplight from the window side.
  const warm = ctx.createRadialGradient(1010, 225, 20, 1010, 225, 520);
  warm.addColorStop(0, 'rgba(255,190,110,0.20)');
  warm.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, VIEW.width, 480);
  // Timber beams.
  ctx.fillStyle = '#2e2114';
  ctx.fillRect(0, 96, VIEW.width, 14);
  ctx.fillRect(0, 300, VIEW.width, 12);
  for (const bx of [160, 480, 800, 1120]) ctx.fillRect(bx, 0, 14, 480);
  // Wooden floor.
  ctx.fillStyle = '#7a5c3e';
  ctx.fillRect(0, 460, VIEW.width, 188);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 478; y < 648; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // A braided rug under the chest.
  ctx.fillStyle = '#8a3a3a';
  ctx.beginPath();
  ctx.ellipse(715, 520, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(715, 520, 120, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Window: the sea and the waiting ship.
  ctx.fillStyle = '#1c2a4a';
  roundRect(ctx, 880, 130, 260, 190, 8);
  ctx.fill();
  ctx.fillStyle = '#e8865a';
  ctx.fillRect(888, 138, 244, 90);
  ctx.fillStyle = '#2c3d6e';
  ctx.fillRect(888, 228, 244, 84);
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(980, 258, 60, 10);
  ctx.fillRect(1006, 242, 5, 18);
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(992, 261, 4, 4);
  ctx.fillRect(1022, 261, 4, 4);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 8;
  ctx.strokeRect(880, 130, 260, 190);
  ctx.beginPath();
  ctx.moveTo(1010, 130);
  ctx.lineTo(1010, 320);
  ctx.moveTo(880, 225);
  ctx.lineTo(1140, 225);
  ctx.stroke();
  // Grandmother's portrait, watching over the room.
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(180, 140, 110, 140);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 6;
  ctx.strokeRect(180, 140, 110, 140);
  ctx.fillStyle = '#3a2b4c';
  ctx.fillRect(192, 152, 86, 116);
  // Silver hair in a bun, kind eyes, and her red shawl.
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.arc(235, 172, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.ellipse(235, 196, 14, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.arc(235, 182, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c1a12';
  ctx.beginPath();
  ctx.arc(229, 194, 1.8, 0, Math.PI * 2);
  ctx.arc(241, 194, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b03030';
  ctx.beginPath();
  ctx.moveTo(208, 268);
  ctx.quadraticCurveTo(235, 224, 262, 268);
  ctx.closePath();
  ctx.fill();
  // The cold stove.
  ctx.fillStyle = '#3a3a42';
  roundRect(ctx, 420, 370, 170, 130, 10);
  ctx.fill();
  ctx.fillStyle = '#181820';
  roundRect(ctx, 452, 410, 106, 60, 6);
  ctx.fill();
  ctx.fillStyle = '#4a4a54';
  ctx.fillRect(496, 320, 18, 52);
  // The old sea chest.
  const cx = 640;
  ctx.fillStyle = '#7a5636';
  roundRect(ctx, cx, 440, 150, 60, 8);
  ctx.fill();
  ctx.fillStyle = '#5e3f22';
  roundRect(ctx, cx, 440, 150, 24, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 75, 440);
  ctx.lineTo(cx + 75, 500);
  ctx.stroke();
  if (flags.chestOpened) {
    ctx.fillStyle = '#2c1e12';
    ctx.fillRect(cx + 8, 446, 134, 14);
    ctx.fillStyle = '#ffd98c';
    ctx.fillRect(cx + 20, 450, 10, 8);
    ctx.fillRect(cx + 120, 450, 10, 8);
  } else {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(cx + 75, 472, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door back to the cliff.
  ctx.fillStyle = '#4a3626';
  roundRect(ctx, 60, 370, 70, 130, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(120, 442, 4, 0, Math.PI * 2);
  ctx.fill();
}

// --- lamp room -----------------------------------------------------------------

export function paintLampRoom(ctx, t, flags) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#33294a');
  wall.addColorStop(1, '#1d1830');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 600);
  // Arched windows on the sea.
  for (const wx of [90, 1010]) {
    ctx.fillStyle = '#1c2a4a';
    ctx.beginPath();
    ctx.moveTo(wx, 340);
    ctx.lineTo(wx, 180);
    ctx.quadraticCurveTo(wx + 90, 110, wx + 180, 180);
    ctx.lineTo(wx + 180, 340);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8865a';
    ctx.beginPath();
    ctx.moveTo(wx + 8, 330);
    ctx.lineTo(wx + 8, 186);
    ctx.quadraticCurveTo(wx + 90, 122, wx + 172, 186);
    ctx.lineTo(wx + 172, 250);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c3d6e';
    ctx.fillRect(wx + 8, 250, 164, 80);
    ctx.strokeStyle = 'rgba(255,220,170,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + 10, 290);
    ctx.lineTo(wx + 170, 290);
    ctx.stroke();
    ctx.strokeStyle = '#14101f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(wx, 340);
    ctx.lineTo(wx, 180);
    ctx.quadraticCurveTo(wx + 90, 110, wx + 180, 180);
    ctx.lineTo(wx + 180, 340);
    ctx.closePath();
    ctx.stroke();
  }
  // The ship, closer now, in the right-hand window.
  ctx.fillStyle = '#0d1526';
  ctx.fillRect(1060, 300, 70, 11);
  ctx.fillRect(1090, 282, 5, 20);
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(1072, 303, 4, 4);
  ctx.fillRect(1108, 303, 4, 4);
  // Stone floor.
  ctx.fillStyle = '#3c3648';
  ctx.fillRect(0, 460, VIEW.width, 188);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 648);
    ctx.stroke();
  }
  // The great lamp: brass pedestal, glass lens, and the wick within.
  const lx = 640;
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(lx - 70, 520, 140, 40);
  ctx.fillRect(lx - 50, 470, 100, 52);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(lx - 58, 458, 116, 14);
  // Lens: faceted glass, hazed with salt until cleaned.
  const lensGlow = flags.lampLit ? 0.95 : flags.lensCleaned ? 0.35 : 0.12;
  const lens = ctx.createRadialGradient(lx, 360, 10, lx, 360, 110);
  lens.addColorStop(0, `rgba(255,236,170,${lensGlow})`);
  lens.addColorStop(0.7, `rgba(190,220,255,${0.25 + lensGlow * 0.3})`);
  lens.addColorStop(1, 'rgba(120,150,200,0.25)');
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(lx, 360, 104, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lx, 360, 104, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,47,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(lx, 360);
    ctx.lineTo(lx + Math.cos(a) * 104, 360 + Math.sin(a) * 104);
    ctx.stroke();
  }
  if (!flags.lensCleaned) {
    ctx.fillStyle = 'rgba(220,225,235,0.28)';
    ctx.beginPath();
    ctx.arc(lx - 24, 330, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx + 34, 392, 36, 0, Math.PI * 2);
    ctx.fill();
  }
  // The wick and reservoir.
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(lx - 8, 330, 16, 34);
  if (flags.lampLit) {
    const flame = ctx.createRadialGradient(lx, 318, 2, lx, 318, 60);
    flame.addColorStop(0, 'rgba(255,246,200,0.98)');
    flame.addColorStop(0.4, 'rgba(255,200,90,0.7)');
    flame.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(lx, 312 + Math.sin(t * 9) * 2, 16, 30 + Math.sin(t * 7) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Beams out of both windows.
    ctx.save();
    ctx.globalAlpha = 0.35 + Math.sin(t * 0.8) * 0.05;
    const beam = ctx.createLinearGradient(lx, 360, lx - 560, 360);
    beam.addColorStop(0, 'rgba(255,240,180,0.7)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx - 60, 330);
    ctx.lineTo(60, 250);
    ctx.lineTo(60, 470);
    ctx.lineTo(lx - 60, 390);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (flags.lampOiled) {
    ctx.fillStyle = 'rgba(255,220,140,0.5)';
    ctx.beginPath();
    ctx.ellipse(lx, 330, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stairs down, in shadow at the right.
  ctx.fillStyle = '#14101f';
  ctx.beginPath();
  ctx.moveTo(1190, 560);
  ctx.lineTo(1280, 560);
  ctx.lineTo(1280, 648);
  ctx.lineTo(1230, 648);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a4258';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1210 + i * 16, 560 + i * 20);
    ctx.lineTo(1280, 560 + i * 20);
    ctx.stroke();
  }
}

// --- hotspot glow and vignette -------------------------------------------------

export function drawHotspotGlow(ctx, x, y, rx, ry, t, warm = true) {
  const pulse = 0.45 + 0.25 * Math.sin(t * 2.4);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = warm ? '#ffd98c' : '#9fd0ff';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function paintVignette(ctx) {
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(8,6,18,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}
