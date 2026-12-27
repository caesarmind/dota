// The ten heroes of shared/originals.js as flat pictures from above: weapons, bodies, missiles, spells.
// The three-dimensional ones are in originals3d.js. sprites.js, fx.js and renderer.js put these tables next to their own.
import { TAU, alpha, bolt, circle, ellipse, fillStroke, glow, line, poly, shade } from './draw.js';

const { sin, cos, PI, min, max, atan2, random, sqrt } = Math;
const rnd = (a, b) => a + random() * (b - a);
const out3 = (k) => 1 - (1 - k) ** 3;
const spot = (r) => { const a = random() * TAU; const d = sqrt(random()) * r; return [cos(a) * d, sin(a) * d]; };
const play = (e, name, x, y) => e.g.sound.play(name, { px: x, py: y });
const box = (c, x, y, w, h, r, color) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fillStroke(c, color);
};
/** A crescent, its back towards `turn`. */
const moon = (c, x, y, r, turn, color, edge) => {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.beginPath();
  c.arc(0, 0, r, -2.25, 2.25);
  c.arc(-0.45 * r, 0, 0.8 * r, 1.79, -1.79, true);
  c.closePath();
  fillStroke(c, color, edge);
  c.restore();
};
const star = (c, x, y, r, color, turn = 0) => {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const q = turn + (i * PI) / 5; c.lineTo(x + cos(q) * r * (i % 2 ? 0.45 : 1), y + sin(q) * r * (i % 2 ? 0.45 : 1)); }
  c.closePath();
  c.fillStyle = color;
  c.fill();
};
/** Black and yellow around a circle. */
const hazard = (c, x, y, r, w) => {
  circle(c, x, y, r);
  c.strokeStyle = '#2b2930';
  c.lineWidth = w;
  c.stroke();
  c.strokeStyle = '#ffc21f';
  c.setLineDash([(r * TAU) / 16, (r * TAU) / 16]);
  c.lineCap = 'butt';
  circle(c, x, y, r);
  c.stroke();
  c.setLineDash([]);
};
const bomb = (c, x, y, r, t) => {
  line(c, x + r * 0.8, y, x + r * 1.9, y - r * 0.35, r * 0.2, '#e8d6a6');
  circle(c, x + r * 0.95, y, r * 0.38);
  fillStroke(c, '#dca446');
  circle(c, x, y, r);
  fillStroke(c, '#2b2930', undefined, 2);
  circle(c, x - r * 0.3, y - r * 0.35, r * 0.24);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.fill();
  glow(c, x + r * 1.9, y - r * 0.35, r * (1.3 + 0.25 * sin(t * 31)), '#ffb040', 1);
};

// --- weapons: drawn at the hand, pointing towards +x, in units of half a shoulder width ------------------

export const ORIGINAL_WEAPONS = {
  bomb(c, S, L, a) { if (a.swing === null || a.swing > 0.8) bomb(c, 0.32 * S, 0, 0.36 * S, a.t); },
  scythe(c, S) {
    line(c, -0.95 * S, 0, 1.3 * S, 0, 0.12 * S, '#6a5140');
    c.beginPath();
    c.moveTo(1.12 * S, 0.1 * S);
    c.quadraticCurveTo(1.62 * S, -0.1 * S, 1.42 * S, -0.62 * S);
    c.quadraticCurveTo(1.2 * S, -1.12 * S, 0.62 * S, -1.2 * S);
    c.quadraticCurveTo(1.06 * S, -0.84 * S, 1.14 * S, -0.1 * S);
    c.closePath();
    fillStroke(c, '#dfe6f4');
    circle(c, 1.26 * S, 0, 0.13 * S);
    fillStroke(c, '#efe6cd');
    glow(c, 1.3 * S, -0.3 * S, 0.5 * S, '#b46cff', 0.5);
  },
  trunk(c, S, L, a) {
    poly(c, [-0.35 * S, -0.1 * S, 0.7 * S, -0.16 * S, 1.6 * S, -0.34 * S, 1.72 * S, 0, 1.6 * S, 0.34 * S, 0.7 * S, 0.16 * S, -0.35 * S, 0.1 * S]);
    fillStroke(c, '#7d5c40');
    line(c, 0.9 * S, -0.2 * S, 0.9 * S, 0.2 * S, 0.1 * S, '#60646e');
    for (const [x, y] of [[1.15, -0.16], [1.4, 0.12], [1.6, -0.1]]) {
      circle(c, x * S, y * S, 0.1 * S);
      fillStroke(c, '#f8efd6');
      glow(c, x * S, y * S, (0.42 + 0.05 * sin(a.t * 13 + x * 9)) * S, '#ffb02e', 0.9);
    }
  },
  bolt(c, S, L, a) {
    if (a.swing !== null && a.swing < 0.5) return; // it is on its way
    glow(c, 0.4 * S, 0, 1.3 * S, '#8fdcff', 0.5 + 0.2 * sin(a.t * 23) * sin(a.t * 7));
    poly(c, [-0.95 * S, 0.02 * S, -0.2 * S, -0.2 * S, -0.08 * S, -0.04 * S, 0.62 * S, -0.22 * S, 0.7 * S, -0.06 * S, 1.6 * S, 0, 0.5 * S, 0.2 * S, 0.42 * S, 0.05 * S, -0.3 * S, 0.22 * S, -0.36 * S, 0.06 * S]);
    fillStroke(c, '#ffe58a', '#8a6414');
  },
  longsword(c, S, L, a) {
    line(c, -0.5 * S, 0, 0.1 * S, 0, 0.13 * S, '#3a2230');
    circle(c, -0.55 * S, 0, 0.12 * S);
    fillStroke(c, '#f3bd42');
    poly(c, [0.16 * S, -0.15 * S, 1.8 * S, -0.1 * S, 2.1 * S, 0, 1.8 * S, 0.1 * S, 0.16 * S, 0.15 * S]);
    fillStroke(c, '#dfe8f6');
    line(c, 0.3 * S, 0, 1.6 * S, 0, 0.07 * S, '#86c8ff');
    glow(c, 0.95 * S, 0, 0.75 * S, '#86c8ff', 0.35 + 0.1 * sin(a.t * 5));
    line(c, 0.14 * S, -0.42 * S, 0.14 * S, 0.42 * S, 0.14 * S, '#f3bd42');
  },
  anchor(c, S) {
    line(c, -0.55 * S, 0, 1.45 * S, 0, 0.17 * S, '#5a606c');
    line(c, -0.2 * S, -0.34 * S, -0.2 * S, 0.34 * S, 0.12 * S, '#7d5a3c');
    c.beginPath();
    c.moveTo(1.62 * S, 0);
    c.quadraticCurveTo(1.5 * S, -0.62 * S, 0.86 * S, -0.82 * S);
    c.quadraticCurveTo(1.16 * S, -0.5 * S, 1.24 * S, 0);
    c.quadraticCurveTo(1.16 * S, 0.5 * S, 0.86 * S, 0.82 * S);
    c.quadraticCurveTo(1.5 * S, 0.62 * S, 1.62 * S, 0);
    c.closePath();
    fillStroke(c, '#7a8290');
    circle(c, -0.66 * S, 0, 0.15 * S);
    c.strokeStyle = '#a9b2c0';
    c.lineWidth = 0.07 * S;
    c.stroke();
  },
};

/** Heroes who need both hands for it. o: { hand(x, y), arm(rest, raised, end), up } */
export const ORIGINAL_ARMS = {
  paws(c, S, L, a, o) {
    const hit = (m) => (m === 1 ? (a.windup ?? 0) * -0.35 + (a.swing !== null ? (1 - a.swing) * 0.85 : 0) : (a.windup ?? 0) * 0.15);
    for (const m of [1, -1]) {
      const x = (0.62 + hit(m) + o.up * 0.4) * S;
      const y = (0.5 - max(0, hit(m)) * 0.3) * m * S;
      line(c, 0.1 * S, 0.72 * m * S, x, y, 0.36 * S, shade(L.skin, -0.12));
      line(c, x - 0.22 * S, y - 0.15 * S, x - 0.16 * S, y + 0.17 * S, 0.1 * S, '#c08f4a');
      for (const q of [-0.35, -0.1, 0.15, 0.4]) line(c, x + 0.1 * S, y + q * 0.3 * S, x + (0.1 + cos(q) * 0.4) * S, y + sin(q) * 0.46 * S, 0.08 * S, '#e6eefc');
      circle(c, x, y, 0.25 * S);
      fillStroke(c, L.skin);
    }
  },
  crescents(c, S, L, a, o) {
    for (const m of [1, -1]) {
      const q = m === 1 ? (a.windup ?? 0) * -0.35 + (a.swing !== null ? (1 - a.swing) * 0.6 : 0) : 0;
      const [x, y] = [(0.5 + q + o.up * 0.3) * S, 0.72 * m * S];
      if (m === -1 || a.swing === null || a.swing > 0.6) moon(c, x + 0.1 * S, y, 0.52 * S, -0.35 * m, '#e4ecff', '#5a6694');
      o.hand(x, y);
    }
  },
};

/** Figures who are not built like people. Says whether it drew one. */
export function originalWhole(c, S, L, a) {
  if (!L.coil) return false;
  const reach = a.windup !== null ? -0.3 * a.windup : a.swing !== null ? (a.swing < 0.4 ? 0.95 * (1 - a.swing / 0.8) : 0.95 * (1 - a.swing) * 0.83) : a.cast !== null ? 0.4 * sin(a.cast * PI) : 0;
  const w = sin(a.t * (a.walk === null ? 1.6 : 7)) * 0.1;
  c.lineCap = c.lineJoin = 'round';
  const body = (pts, r0, r1) => { // a thick line that gets thinner, dark edge first, blotches on top
    for (const [grow, color] of [[0.1, 'rgba(30,18,8,0.85)'], [0, L.body]]) pts.forEach(([x, y], i) => { const [px, py] = pts[max(0, i - 1)]; line(c, px * S, py * S, x * S, y * S, (r0 + (r1 - r0) * (i / (pts.length - 1)) + grow) * S, color); });
    pts.forEach(([x, y], i) => { if (i % 4 !== 2) return; ellipse(c, x * S, y * S, 0.13 * S, 0.1 * S, i); c.fillStyle = L.trim; c.fill(); });
  };
  body(Array.from({ length: 15 }, (_, i) => { const q = i / 14; return [-0.9 - q * 1.35, 0.32 + sin(q * 5 + a.t * (a.walk === null ? 0.7 : 6)) * 0.24 * (0.3 + q)]; }), 0.42, 0.06);
  body(Array.from({ length: 27 }, (_, i) => { const q = 0.6 + (i / 26) * TAU * 1.12; return [-0.22 + cos(q) * 0.72, sin(q) * 0.66]; }), 0.46, 0.46);
  body(Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [-0.5 + q * (1.0 + reach), sin(q * PI) * (0.24 + w) * (1 - max(0, reach))]; }), 0.5, 0.4);
  const x = (0.62 + reach) * S;
  for (const m of [1, -1]) for (const q of [0, 1, 2]) line(c, x - (0.05 + q * 0.16) * S, 0.26 * m * S, x - (0.2 + q * 0.22) * S, (0.44 + q * 0.05) * m * S, 0.09 * S, L.hair); // the lashes
  if (a.swing !== null || (a.t % 3) < 0.4) { line(c, x + 0.5 * S, 0, x + 0.76 * S, 0, 0.05 * S, '#2a1424'); for (const m of [1, -1]) line(c, x + 0.76 * S, 0, x + 0.9 * S, 0.08 * m * S, 0.04 * S, '#2a1424'); }
  poly(c, [x - 0.28 * S, -0.2 * S, x - 0.08 * S, -0.38 * S, x + 0.34 * S, -0.26 * S, x + 0.56 * S, 0, x + 0.34 * S, 0.26 * S, x - 0.08 * S, 0.38 * S, x - 0.28 * S, 0.2 * S]);
  fillStroke(c, shade(L.body, 0.12), undefined, 2);
  poly(c, [x - 0.2 * S, 0, x + 0.02 * S, -0.1 * S, x + 0.28 * S, 0, x + 0.02 * S, 0.1 * S]);
  c.fillStyle = L.trim;
  c.fill();
  for (const m of [1, -1]) {
    glow(c, x + 0.14 * S, 0.25 * m * S, 0.22 * S, L.eyes, 0.8);
    circle(c, x + 0.14 * S, 0.25 * m * S, 0.075 * S);
    fillStroke(c, L.eyes);
  }
  return true;
}

/** Behind and below the body: tails, mist, the moon somebody stands on, a barrel. */
export function originalBack(c, S, L, a) {
  const slow = a.walk === null;
  if (L.moon) {
    glow(c, 0, 0, 1.7 * S, L.moon, 0.35);
    c.beginPath();
    c.moveTo(-1.55 * S, 0);
    c.quadraticCurveTo(0, -0.95 * S, 1.55 * S, 0);
    c.quadraticCurveTo(0, 0.95 * S, -1.55 * S, 0);
    c.closePath();
    fillStroke(c, L.moon, '#6a5a2a');
    for (const [x, y, r] of [[-0.8, 0.12, 0.09], [0.75, -0.1, 0.11], [0.95, 0.1, 0.06], [-1.05, -0.06, 0.06]]) { circle(c, x * S, y * S, r * S); c.fillStyle = shade(L.moon, -0.18); c.fill(); }
  }
  if (L.mist) for (let i = 0; i < 6; i++) {
    const q = (a.t * 0.5 + i / 6) % 1;
    c.fillStyle = alpha(L.mist, 0.4 * (1 - q));
    circle(c, (-0.2 - q * (slow ? 0.5 : 1.3)) * S, sin(i * 2.4) * 0.5 * S, (0.32 + q * 0.3) * S);
    c.fill();
  }
  if (L.scarf) for (const m of [1, -1]) {
    const w = sin(a.t * (slow ? 2 : 8) + m) * 0.12;
    const len = slow ? 1.0 : 1.5;
    c.beginPath();
    c.moveTo(-0.1 * S, 0.08 * m * S);
    c.quadraticCurveTo(-0.6 * S, (0.1 * m + w) * S, -len * S, (0.24 * m + w) * S);
    c.lineTo((-len + 0.08) * S, (0.44 * m + w) * S);
    c.quadraticCurveTo(-0.55 * S, (0.32 * m + w) * S, -0.05 * S, 0.24 * m * S);
    c.closePath();
    fillStroke(c, L.scarf);
  }
  if (L.fin) { // the tail of a fish
    const w = sin(a.t * (slow ? 1.5 : 6)) * 0.14;
    poly(c, [-0.3 * S, -0.3 * S, -1.05 * S, (w - 0.08) * S, -1.6 * S, (w - 0.42) * S, -1.42 * S, w * S, -1.6 * S, (w + 0.42) * S, -1.05 * S, (w + 0.08) * S, -0.3 * S, 0.3 * S]);
    fillStroke(c, L.fin);
  }
  if (L.barrel) {
    box(c, -0.98 * S, -0.42 * S, 0.62 * S, 0.84 * S, 0.16 * S, L.barrel);
    for (const x of [-0.86, -0.56]) line(c, x * S, -0.4 * S, x * S, 0.4 * S, 0.07 * S, '#50535e');
    for (const y of [-0.26, 0, 0.26]) { circle(c, -0.72 * S, y * S, 0.12 * S); fillStroke(c, '#dc3a2c'); circle(c, -0.72 * S, y * S, 0.05 * S); c.fillStyle = '#ffc21f'; c.fill(); }
  }
  if (!L.tail) return;
  const w = sin(a.t * (slow ? 1.5 : 6)) * 0.12;
  c.beginPath();
  c.moveTo(-0.3 * S, 0);
  c.quadraticCurveTo(-1.0 * S, (0.1 + w) * S, -1.45 * S, (0.25 + w) * S);
  for (let i = 0; i <= 14; i++) {
    const q = i / 14;
    const r = 0.36 * (1 - q * 0.72);
    c.lineTo((-1.5 - sin(q * 7) * r) * S, (0.62 + w - cos(q * 7) * r) * S);
  }
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(12,9,8,0.75)';
  c.lineWidth = 0.26 * S;
  c.stroke();
  c.strokeStyle = L.tail;
  c.lineWidth = 0.19 * S;
  c.stroke();
}

const DIPPER = [[-0.62, 0.44], [-0.5, 0.2], [-0.42, -0.02], [-0.3, -0.24], [-0.02, -0.4], [-0.12, -0.66], [-0.42, -0.5]];

/** On top of the body and the head: hats, crowns, fins, ears. */
export function originalTop(c, S, L, a) {
  if (L.helmet) { // of a miner, and the star of a star-nosed mole in front of it
    for (let i = 0; i < 9; i++) { const q = i * 0.698; line(c, 0.6 * S, 0, (0.6 + cos(q) * 0.21) * S, sin(q) * 0.21 * S, 0.07 * S, '#f0a0a0'); }
    circle(c, 0.6 * S, 0, 0.1 * S);
    fillStroke(c, '#ff7f8a');
    circle(c, 0.06 * S, 0, 0.5 * S);
    fillStroke(c, L.helmet, undefined, 2);
    line(c, -0.36 * S, 0, 0.36 * S, 0, 0.12 * S, shade(L.helmet, 0.3));
    circle(c, 0.4 * S, 0, 0.12 * S);
    fillStroke(c, '#fff3b8', '#a8792c');
    glow(c, 0.5 * S, 0, 0.75 * S, '#fff0a8', 0.75);
  }
  if (L.feathers) for (let i = 0; i < 15; i++) {
    const q = 0.62 + (i / 14) * (TAU - 1.24);
    poly(c, [cos(q - 0.17) * 0.5 * S, sin(q - 0.17) * 0.56 * S, cos(q) * 0.94 * S, sin(q) * 1.02 * S, cos(q + 0.17) * 0.5 * S, sin(q + 0.17) * 0.56 * S]);
    fillStroke(c, i % 2 ? L.feathers : shade(L.feathers, 0.16), 'rgba(0,0,0,0.6)', 1);
  }
  if (L.beak) {
    c.beginPath();
    c.moveTo(0.3 * S, -0.2 * S);
    c.quadraticCurveTo(0.86 * S, -0.16 * S, 1.2 * S, 0.04 * S);
    c.quadraticCurveTo(0.86 * S, 0.17 * S, 0.3 * S, 0.2 * S);
    c.closePath();
    fillStroke(c, L.beak);
    for (const m of [1, -1]) glow(c, 0.5 * S, 0.2 * m * S, 0.2 * S, L.eyes, 1);
  }
  if (L.brim) { // a hat as wide as a table
    circle(c, 0.02 * S, 0, 0.62 * S);
    fillStroke(c, L.brim, undefined, 2);
    circle(c, 0.0, 0, 0.34 * S);
    fillStroke(c, '#d6a548');
    circle(c, 0.0, 0, 0.28 * S);
    fillStroke(c, shade(L.brim, 0.14));
  }
  if (L.stars) for (const [x, y, r] of [[-0.3, 0.46, 0.13], [-0.32, -0.42, 0.11], [0.02, 0.72, 0.12], [0.04, -0.7, 0.12], [-0.42, 0.04, 0.12]]) star(c, x * S, y * S, r * S, L.stars, x * 9);
  if (L.cone) {
    for (const m of [1, -1]) { poly(c, [0.44 * S, 0.12 * m * S, 0.68 * S, 0.16 * m * S, 0.46 * S, 0.24 * m * S]); fillStroke(c, '#fbf2d8'); }
    circle(c, 0.04 * S, 0, 0.36 * S);
    fillStroke(c, shade(L.cone, -0.2), undefined, 2);
    const w = sin(a.t * (a.walk === null ? 1.8 : 7)) * 0.08;
    c.beginPath();
    c.moveTo(0.26 * S, -0.16 * S);
    c.quadraticCurveTo(-0.3 * S, (-0.26 + w) * S, -0.68 * S, (0.3 + w) * S);
    c.quadraticCurveTo(-0.16 * S, (0.26 + w) * S, 0.26 * S, 0.16 * S);
    c.closePath();
    fillStroke(c, L.cone);
    star(c, -0.68 * S, (0.3 + w) * S, 0.15 * S, '#ffd65a', a.t);
  }
  if (L.cloud) { // on one shoulder
    for (const [x, y, r] of [[-0.12, -0.9, 0.26], [0.14, -0.78, 0.24], [-0.32, -0.7, 0.22], [-0.05, -0.62, 0.2]]) { circle(c, x * S, y * S, r * S); fillStroke(c, L.cloud, 'rgba(20,24,40,0.6)', 1.2); }
    if (sin(a.t * 9) * sin(a.t * 3.1) > 0.4) glow(c, -0.05 * S, -0.75 * S, 0.7 * S, '#8fdcff', 0.9);
  }
  if (L.wreath) {
    for (let i = 0; i < 11; i++) { const q = 0.5 + i * 0.53; ellipse(c, (0.08 + cos(q) * 0.36) * S, sin(q) * 0.36 * S, 0.14 * S, 0.06 * S, q + 1.1); fillStroke(c, L.wreath, 'rgba(90,60,10,0.8)', 1); }
  }
  if (L.ermine) {
    circle(c, 0.02 * S, 0, 0.56 * S);
    c.strokeStyle = 'rgba(60,50,60,0.8)';
    c.lineWidth = 0.26 * S;
    c.stroke();
    c.strokeStyle = L.ermine;
    c.lineWidth = 0.2 * S;
    c.stroke();
  }
  if (L.crown) { // floats above nothing
    glow(c, 0.12 * S, 0, 0.8 * S, '#9fc4ff', 0.7);
    for (let i = 0; i < 8; i++) {
      const q = i * (TAU / 8) + 0.39;
      poly(c, [(0.08 + cos(q - 0.24) * 0.32) * S, sin(q - 0.24) * 0.32 * S, (0.08 + cos(q) * 0.55) * S, sin(q) * 0.55 * S, (0.08 + cos(q + 0.24) * 0.32) * S, sin(q + 0.24) * 0.32 * S]);
      fillStroke(c, L.crown, '#6a4a10', 1.2);
    }
    circle(c, 0.08 * S, 0, 0.31 * S);
    c.strokeStyle = shade(L.crown, 0.2);
    c.lineWidth = 0.08 * S;
    c.stroke();
  }
  if (L.hammer) { // a head as wide as his shoulders
    c.beginPath();
    c.moveTo(-0.3 * S, 0);
    c.quadraticCurveTo(-0.1 * S, -0.36 * S, 0.1 * S, -0.92 * S);
    c.quadraticCurveTo(0.36 * S, -1.02 * S, 0.44 * S, -0.8 * S);
    c.quadraticCurveTo(0.7 * S, 0, 0.44 * S, 0.8 * S);
    c.quadraticCurveTo(0.36 * S, 1.02 * S, 0.1 * S, 0.92 * S);
    c.quadraticCurveTo(-0.1 * S, 0.36 * S, -0.3 * S, 0);
    c.closePath();
    fillStroke(c, L.hammer, undefined, 2.2);
    for (const m of [1, -1]) { glow(c, 0.36 * S, 0.84 * m * S, 0.28 * S, L.eyes, 0.8); circle(c, 0.36 * S, 0.84 * m * S, 0.1 * S); fillStroke(c, L.eyes); }
    poly(c, [-0.95 * S, -0.03 * S, -0.62 * S, -0.1 * S, -0.02 * S, 0, -0.62 * S, 0.1 * S]);
    fillStroke(c, shade(L.hammer, -0.35)); // the fin
  }
  if (L.turrets) for (const m of [1, -1]) { // eyes that look wherever they like
    const q = sin(a.t * 1.3 + m * 2) * 0.7;
    circle(c, 0.2 * S, 0.3 * m * S, 0.17 * S);
    fillStroke(c, L.turrets);
    circle(c, (0.2 + cos(q) * 0.08) * S, (0.3 * m + sin(q) * 0.08) * S, 0.08 * S);
    fillStroke(c, L.eyes);
  }
  if (L.stellar) { // the Great Bear carries the Great Bear
    for (const m of [1, -1]) { circle(c, -0.06 * S, 0.36 * m * S, 0.15 * S); fillStroke(c, L.skin); circle(c, -0.04 * S, 0.36 * m * S, 0.08 * S); c.fillStyle = L.muzzle; c.fill(); }
    ellipse(c, 0.47 * S, 0, 0.2 * S, 0.17 * S);
    fillStroke(c, L.muzzle);
    ellipse(c, 0.62 * S, 0, 0.07 * S, 0.06 * S);
    c.fillStyle = '#11101c';
    c.fill();
    c.strokeStyle = 'rgba(141,182,255,0.9)';
    c.lineWidth = 0.035 * S;
    c.beginPath();
    DIPPER.forEach(([x, y]) => c.lineTo(x * S, y * S));
    c.lineTo(DIPPER[3][0] * S, DIPPER[3][1] * S);
    c.stroke();
    DIPPER.forEach(([x, y], i) => { glow(c, x * S, y * S, 0.24 * S, L.stellar, 0.8 + 0.2 * sin(a.t * 3 + i)); circle(c, x * S, y * S, 0.05 * S); c.fillStyle = '#fffbe6'; c.fill(); });
  }
  if (L.tiara) moon(c, 0.2 * S, 0, 0.26 * S, 0, L.tiara, '#8a7430');
}

/** The buried mine. level 2: somebody has stepped on it. */
export function drawMine(c, a, level) {
  ellipse(c, 0, 3, 32, 27);
  fillStroke(c, '#5d452f');
  circle(c, 0, 0, 18);
  fillStroke(c, '#50535e', undefined, 2);
  hazard(c, 0, 0, 16, 5);
  for (let i = 0; i < 5; i++) { const q = i * (TAU / 5); circle(c, cos(q) * 10, sin(q) * 10, 2.6); fillStroke(c, '#dca446', undefined, 1); }
  circle(c, 0, 0, 5);
  fillStroke(c, '#ff4a28', '#5a1008', 1.4);
  if (level > 1) {
    glow(c, 0, 0, 40 + sin(a.t * 44) * 12, '#ffb040', 1);
    glow(c, 0, 0, 64, '#ff3a18', 0.5 + sin(a.t * 44) * 0.4);
  } else glow(c, 0, 0, 20, '#ff4a28', max(0, sin(a.t * 3.4)) ** 6);
}

// --- missiles ----------------------------------------------------------------------------------------------------

export const ORIGINAL_MISSILES = {
  bomb: { c: '#ffb040', r: 6, trail: 1, draw(c, p) { c.rotate(p.age * 9); bomb(c, 0, 0, 10, p.age); } },
  plague: { c: '#b083ff', r: 8, glow: 1, trail: 1 }, spark: { c: '#7fdcff', r: 7, glow: 1, trail: 1 },
  venom: { c: '#a8f040', r: 6, glow: 1, trail: 1 }, toxin: { c: '#8ff03a', r: 10, glow: 1, trail: 2 },
  glaive: { c: '#cfdcff', r: 9, glow: 1, draw: (c, p) => { c.rotate(p.age * 24); moon(c, 0, 0, 17, 0, '#eef3ff', '#5a6694'); } },
  fireball: { c: '#ff8a30', r: 14, glow: 1, trail: 3 },
  flask: {
    c: '#ff9a30', r: 6, trail: 1, glow: 1,
    draw(c, p) {
      c.rotate(p.age * 9);
      line(c, 0, 0, 22, 0, 8, '#ffc46a');
      circle(c, 0, 0, 13);
      fillStroke(c, '#ff8a28', '#6a2a08');
      circle(c, -4, -4, 4);
      c.fillStyle = 'rgba(255,255,255,0.5)';
      c.fill();
      glow(c, 24, 0, 18, '#ffd87a', 1);
    },
  },
  ghostfire: { c: '#9fc8ff', r: 14, glow: 1, trail: 3 }, brine: { c: '#6fd0f0', r: 12, glow: 1, trail: 2 },
  viper: {
    c: '#b4ff3a', r: 10, glow: 1, trail: 2,
    draw(c, p) {
      c.beginPath();
      for (let i = 0; i <= 8; i++) c.lineTo(-i * 7, sin(p.age * 26 - i * 0.9) * i * 1.3);
      c.lineCap = 'round';
      c.lineWidth = 10;
      c.strokeStyle = '#4f9a1e';
      c.stroke();
      c.lineWidth = 6;
      c.strokeStyle = '#b4ff3a';
      c.stroke();
      poly(c, [-8, -11, 12, -9, 26, 0, 12, 9, -8, 11]);
      fillStroke(c, '#c8ff5a', '#2a5a10', 2);
      for (const m of [1, -1]) { circle(c, 7, 6 * m, 2.6); c.fillStyle = '#ff5ab8'; c.fill(); }
    },
  },
};

// --- areas that stay ------------------------------------------------------------------------------------------------

export const ORIGINAL_ZONES = {
  charge(c, z, { left, age, now, n, fx }) {
    const k = min(1, age / (age + max(0.001, left)));
    const fall = min(1, age / 0.24);
    const beat = 0.5 + 0.5 * sin(TAU * (2 * age + 2.4 * age * age)); // faster and faster
    c.fillStyle = `rgba(255,${120 - k * 70 | 0},30,${0.12 + k * 0.16})`;
    circle(c, z.x, z.y, z.radius);
    c.fill();
    c.strokeStyle = 'rgba(255,140,50,0.9)';
    c.lineWidth = 5;
    c.stroke();
    circle(c, z.x, z.y, z.radius * k);
    c.stroke();
    c.save();
    c.translate(z.x + sin(now * (30 + k * 40)) * k * 4, z.y - 260 * (1 - fall) ** 2);
    const s = 1.2 + k * k * 0.2 + beat * 0.05 * k;
    c.scale(s, s);
    for (let i = 0; i < 18; i++) { const q = (i + Math.floor(i / 3) * 0.9) * 0.27; circle(c, cos(q) * 45, sin(q) * 45, 7); fillStroke(c, i % 3 === 1 ? '#f2e2be' : '#dc3a2c'); }
    circle(c, 0, 0, 38);
    fillStroke(c, '#9a683c', undefined, 3);
    for (let i = 0; i < 6; i++) line(c, cos(i * 0.524) * 30, sin(i * 0.524) * 30, -cos(i * 0.524) * 30, -sin(i * 0.524) * 30, 2, 'rgba(51,34,42,0.7)');
    hazard(c, 0, 0, 33, 7);
    circle(c, 0, 0, 9);
    fillStroke(c, '#ff4a28', '#5a1008', 2);
    glow(c, 0, 0, 40 + 60 * beat, '#ff5a28', 0.4 + 0.6 * beat);
    c.restore();
    if (fall >= 1 && random() < (0.3 + k * 0.7) * n) fx.part(z.x + rnd(-6, 6), z.y + rnd(-6, 6), { vy: -rnd(60, 220), vx: rnd(-120, 120), c: random() < 0.6 ? '#ffb040' : '#8a8278', add: random() < 0.6, r: rnd(3, 7), life: 0.6, drag: 0.8 });
  },
  smoke(c, z, { left, age, now }) {
    const a = min(1, age * 5 + 0.2) * min(1, left * 2);
    c.fillStyle = `rgba(16,10,34,${0.42 * a})`;
    circle(c, z.x, z.y, z.radius);
    c.fill();
    c.strokeStyle = `rgba(150,120,255,${0.55 * a})`;
    c.lineWidth = 4;
    c.stroke();
    for (let i = 0; i < 13; i++) {
      const q = now * (0.2 + (i % 3) * 0.12) * (i % 2 ? 1 : -1) + i * 2.4;
      const d = z.radius * (0.15 + ((i * 0.37) % 0.62));
      c.fillStyle = `rgba(${12 + (i % 3) * 14},${8 + (i % 2) * 6},${34 + (i % 3) * 24},${0.4 * a})`;
      circle(c, z.x + cos(q) * d, z.y + sin(q) * d, z.radius * 0.26 + sin(now * 1.7 + i) * 12);
      c.fill();
    }
  },
  venom(c, z, { left, age, now }) {
    const up = min(1, left * 2);
    c.fillStyle = `rgba(80,140,20,${0.22 * up})`;
    circle(c, z.x, z.y, z.radius);
    c.fill();
    c.strokeStyle = `rgba(180,240,70,${0.6 * up})`;
    c.lineWidth = 4;
    c.stroke();
    for (let i = 0; i < 11; i++) {
      const q = i * 2.39996 + z.id;
      const d = sqrt((i + 0.4) / 11) * z.radius * 0.82;
      const g = out3(min(1, max(0, (age - d / 1500) / 0.3))) * up;
      if (g < 0.02) continue;
      const [x, y] = [z.x + cos(q) * d, z.y + sin(q) * d];
      const r = (44 + ((i * 17) % 23)) * g;
      ellipse(c, x, y, r, r * 0.8, i);
      c.fillStyle = 'rgba(70,120,14,0.75)';
      c.fill();
      ellipse(c, x, y, r * 0.66, r * 0.5, i + 0.6);
      c.fillStyle = 'rgba(180,240,50,0.6)';
      c.fill();
      const b = (now * (0.7 + (i % 3) * 0.2) + i * 0.37) % 1; // a bubble grows and bursts
      circle(c, x + sin(i * 5) * r * 0.4, y + cos(i * 3) * r * 0.3, (3 + 10 * b) * g);
      c.strokeStyle = `rgba(230,255,150,${(1 - b ** 4) * up})`;
      c.lineWidth = 2;
      c.stroke();
    }
  },
};

// --- what belongs to a unit --------------------------------------------------------------------------------------------

const dashed = (c, r, color, now) => {
  c.strokeStyle = color;
  c.lineWidth = 4;
  c.setLineDash([26, 18]);
  c.lineDashOffset = -now * 30;
  circle(c, 0, 0, r);
  c.stroke();
  c.setLineDash([]);
};
const now_and_then = (fx, e, chance, o, s = 40) => { if (random() < chance) fx.part(e.px + rnd(-s, s) * 0.5, e.py + rnd(-s, s) * 0.5, { vy: -50, life: 0.7, drag: 0.5, ...o() }); };

/** Below the body, by hero or by the effect it is under. Everything is drawn around the unit. */
export const ORIGINAL_UNDER = {
  mycel: (c, e, now) => { if (e.hasBuff('slow_decay:own')) dashed(c, 700, 'rgba(170,120,240,0.26)', now); },
  dormancy(c, e, now) {
    dashed(c, 600, 'rgba(90,230,200,0.4)', -now);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { // lost souls circle around him
      const q = now * 2.1 + i * (PI / 2) - j * 0.14;
      circle(c, cos(q) * 54, sin(q) * 54, 11 * (1 - j / 7));
      c.fillStyle = `rgba(130,255,225,${0.5 * (1 - j / 7)})`;
      c.fill();
    }
    glow(c, 0, 0, 110, '#6affe0', 0.5);
  },
  frenzy: (c, e, now) => glow(c, 0, 0, 86 + sin(now * 14) * 9, '#ff4a2a', 0.65),
  too_angry: (c, e, now) => glow(c, 0, 0, 120 + sin(now * 9) * 12, '#ff3a1a', 0.85),
  curtain_call(c, e, now) {
    dashed(c, 675, 'rgba(150,190,255,0.6)', now);
    glow(c, 0, 0, 120, '#bcd4ff', 0.6);
  },
  sticky_stew(c) {
    for (let i = 0; i < 7; i++) {
      const q = i * 0.9;
      circle(c, cos(q) * 30, sin(q) * 26, 15 + (i % 3) * 4);
      c.fillStyle = 'rgba(222,190,40,0.8)';
      c.fill();
    }
  },
};
/** Above the body. */
export const ORIGINAL_OVER = {
  'hot_wax:burn': (c, e, now, fx) => { glow(c, 0, 0, 46, '#7fb0ff', 0.5); now_and_then(fx, e, 0.25, () => ({ c: random() < 0.3 ? '#ff5a8a' : '#9fc8ff', r: rnd(5, 10) })); },
  treacle: (c, e, now, fx) => now_and_then(fx, e, 0.18, () => ({ c: random() < 0.5 ? '#ff8a20' : '#a85a10', add: random() < 0.5, r: rnd(4, 8) })),
  poison_darts: (c, e, now, fx, b) => now_and_then(fx, e, 0.04 * b.stacks, () => ({ c: '#a8f040', r: rnd(3, 6) })),
  deep_thorn(c, e, now, fx) {
    c.beginPath();
    for (let i = 0; i <= 16; i++) { const q = now * 2.6 - i * 0.34; const r = 30 - i * 1.1; c.lineTo(cos(q) * r, sin(q) * r); }
    c.lineCap = 'round';
    c.lineWidth = 8;
    c.strokeStyle = '#3f7a14';
    c.stroke();
    c.lineWidth = 5;
    c.strokeStyle = '#b4ff3a';
    c.stroke();
    now_and_then(fx, e, 0.3, () => ({ c: random() < 0.3 ? '#ff5ab8' : '#a8f040', r: rnd(3, 6) }));
  },
  too_angry: (c, e, now, fx) => { if (random() < 0.3) for (const m of [1, -1]) fx.part(e.px - sin(e.angle) * 14 * m, e.py + cos(e.angle) * 14 * m, { vx: -sin(e.angle) * 130 * m, vy: cos(e.angle) * 130 * m - 30, c: random() < 0.4 ? '#ffd87a' : '#ff5a2a', r: 6, life: 0.5 }); },
  pep_pie: (c, e, now, fx) => now_and_then(fx, e, 0.06, () => ({ c: random() < 0.5 ? '#ff5a2a' : '#ffe08a', r: rnd(4, 7) })),
  brine_jet: (c, e, now, fx) => now_and_then(fx, e, 0.15, () => ({ vy: 50, c: '#8fd8f0', r: rnd(2, 5) })),
  curtain_call(c, e, now) { for (let i = 0; i < 4; i++) { const q = now * 3.4 + i * (PI / 2); moon(c, cos(q) * 58, sin(q) * 44 - 10, 14, now * 16 + i, '#eef3ff', '#5a6694'); } },
};

// --- one entry per effect of the server ----------------------------------------------------------------------------------

const cloud = (e, x, y, n, r, c, v = 90) => { for (let i = 0; i < n; i++) { const [px, py] = spot(r); e.part(x + px, y + py, { vx: px * (v / r) * 1.6, vy: py * (v / r) * 1.6 - 20, c, add: false, r: rnd(12, 26), life: rnd(0.6, 1.2), grow: 16 }); } };
const splat = (e, x, y, r, c, dur, edge) => {
  const blobs = Array.from({ length: 13 }, (_, i) => [i * 0.483, rnd(0.55, 1), rnd(0.2, 0.36)]);
  e.anim(dur, (g, k) => {
    g.globalAlpha = min(1, (1 - k) * 3) * 0.85;
    g.fillStyle = c;
    circle(g, x, y, r * 0.66);
    g.fill();
    for (const [a, d, q] of blobs) { circle(g, x + cos(a) * r * 0.62 * d, y + sin(a) * r * 0.62 * d, r * q); g.fill(); }
    g.globalAlpha = 1;
    if (!edge) return;
    g.strokeStyle = alpha(edge, 0.6 * min(1, (1 - k) * 3));
    g.lineWidth = 4;
    circle(g, x, y, r);
    g.stroke();
  }, { ground: true });
};
const strike = (e, x, y, id, big) => {
  const from = [x + rnd(-120, 120), y - 620];
  e.anim(0.4, (c, k, now) => {
    const u = e.unit(id);
    const [px, py] = u ? [u.px, u.py] : [x, y];
    c.globalAlpha = 1 - k * k;
    bolt(c, ...from, px, py, '#7fdcff', (big ? 10 : 6) * (1 - k) + 1, Math.floor(now * 30));
    if (big) bolt(c, from[0] + 60, from[1], px, py, '#7fdcff', 4 * (1 - k) + 1, Math.floor(now * 30) + 3);
    c.globalAlpha = 1;
    glow(c, px, py, (big ? 230 : 140) * (1 - k * 0.4), '#a8e8ff', 1 - k);
  });
  e.burst(x, y, big ? 34 : 20, 330, { c: '#a8e8ff', r: 6 });
  e.ring(x, y, big ? 190 : 120, '#8fdcff', 0.4, 8);
};

export const ORIGINAL_FX = {
  leap(e, x, y, p) {
    cloud(e, x, y, 7, 30, '#b8a888');
    setTimeout(() => { cloud(e, p.x, p.y, 9, 36, '#b8a888', 140); e.ring(p.x, p.y, 90, '#e8d8b0', 0.35, 7); }, p.d * 1000);
    play(e, 'leap', x, y);
  },
  bury(e, x, y) { e.burst(x, y, 14, 130, { c: '#7a5d40', add: false, r: 6 }); play(e, 'dig', x, y); },
  fuse(e, x, y, p) {
    e.anim(p.d, (c, k) => {
      c.fillStyle = `rgba(255,90,30,${0.12 + 0.2 * k})`;
      circle(c, x, y, p.r);
      c.fill();
      c.strokeStyle = 'rgba(255,120,40,0.9)';
      c.lineWidth = 5;
      c.stroke();
      circle(c, x, y, p.r * k);
      c.stroke();
    }, { ground: true });
    play(e, 'fuse', x, y);
  },
  mineblast(e, x, y, p) {
    const big = p.big ?? 0;
    e.ring(x, y, p.r, '#ff8a30', 0.5, 18);
    e.anim(0.35, (c, k) => { glow(c, x, y, p.r * (0.9 + k * 0.4), '#ffb050', 1 - k); glow(c, x, y, p.r * 0.5, '#fff0b0', 1 - k); });
    e.anim(2.4, (c, k) => { c.fillStyle = `rgba(20,12,8,${0.45 * (1 - k)})`; circle(c, x, y, p.r * 0.5); c.fill(); }, { ground: true });
    e.burst(x, y, big === 2 ? 60 : 34, p.r * 2, { c: '#ff8a30', r: 12 });
    e.burst(x, y, 16, p.r * 1.6, { c: '#ffe08a', r: 7 });
    e.burst(x, y, 14, p.r * 1.7, { c: '#8a8e9a', add: false, r: 5 });
    cloud(e, x, y, big === 2 ? 18 : 10, p.r * 0.5, big === 1 ? '#c8c0b8' : '#4a4038', 160);
    e.g.shake(big === 2 ? 14 : 7);
    play(e, big === 2 ? 'bigblast' : 'mineblast', x, y);
  },
  lob(e, x, y, p) {
    const smoke = p.k === 'smoke';
    const c0 = smoke ? '#5a3ab0' : '#e8d23a';
    e.anim(p.d, (c, k, now) => {
      const h = sin(k * PI) * (smoke ? 60 : 190);
      const [px, py] = [x + (p.x - x) * k, y + (p.y - y) * k];
      ellipse(c, px, py, 16, 11);
      c.fillStyle = 'rgba(6,8,10,0.3)';
      c.fill();
      if (smoke) { circle(c, px, py - h, 15); fillStroke(c, '#2c2a3c'); } else {
        c.save();
        c.translate(px, py - h);
        c.rotate(now * 7);
        bomb(c, 0, 0, 16, now);
        c.fillStyle = c0;
        for (let i = 0; i < 6; i++) { circle(c, cos(i * 1.05) * 12, sin(i * 1.05) * 12, 5 + (i % 3)); c.fill(); }
        c.restore();
      }
      glow(c, px, py - h, 40, c0, 0.6);
    });
  },
  glue(e, x, y, p) {
    splat(e, x, y, p.r, '#b89a1c', p.d + 0.6, '#ffe45a');
    splat(e, x, y, p.r * 0.62, '#ecd446', p.d + 0.6);
    e.burst(x, y, 30, p.r * 1.6, { c: '#ecd446', add: false, r: 8 });
    play(e, 'splat', x, y);
  },
  blastoff(e, x, y, p) {
    cloud(e, x, y, 14, 60, '#8a8278', 190);
    e.burst(x, y, 24, 320, { c: '#ffb040', r: 8 });
    e.ring(x, y, 120, '#ff9a40', 0.35, 10);
    e.anim(0.6, (c, k) => { const u = e.unit(p.u); if (u?.hop) { glow(c, u.px, u.py + 10, 90, '#ff8a30', 1 - k); e.part(u.px, u.py, { c: '#ffb040', r: 9, life: 0.4, drag: 1 }); } });
    play(e, 'blastoff', x, y);
  },
  pulse(e, x, y, p) {
    e.ring(x, y, p.r, '#b083ff', 0.7, 20);
    e.ring(x, y, p.r * 0.92, '#6affe0', 0.8, 8);
    for (let i = 0; i < 50; i++) { const a = random() * TAU; const v = p.r * rnd(1.4, 2.8); e.part(x, y, { vx: cos(a) * v, vy: sin(a) * v, c: random() < 0.5 ? '#b083ff' : '#7fffe0', r: rnd(4, 9), life: rnd(0.6, 1.1) }); }
    e.anim(1, (c, k) => {
      for (let i = 0; i < 12; i++) {
        const a = i * 0.524 + 0.2;
        const d = p.r * (0.65 + (i % 3) * 0.13) * out3(min(1, k * 1.7));
        c.save();
        c.translate(x + cos(a) * d, y + sin(a) * d);
        c.rotate(a + sin(k * 7 + i) * 0.7);
        c.globalAlpha = min(1, (1 - k) * 3);
        ellipse(c, 0, 0, 15, 5);
        fillStroke(c, '#3a3352');
        c.restore();
      }
    });
    play(e, 'pulse', x, y);
  },
  shroud(e, x, y) { e.ring(x, y, 200, '#6affe0', 0.6, 12); e.burst(x, y, 22, 170, { c: '#6affe0', r: 6, life: 1 }); play(e, 'shroud', x, y); },
  reaper(e, x, y, p) {
    e.anim(p.d, (c, k) => {
      const u = e.unit(p.u);
      if (!u) return;
      const g = out3(min(1, k * 3));
      for (let i = 0; i < 6; i++) { // chains of shadow
        const a = i * 1.047 + p.u + k * 1.4;
        c.beginPath();
        for (let j = 0; j <= 7; j++) { const q = (j / 7) * g; const r = 62 * (1 - q * 0.72); c.lineTo(u.px + cos(a + q * 3) * r, u.py + sin(a + q * 3) * r); }
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(176,108,255,0.7)';
        c.lineWidth = 6;
        c.stroke();
      }
      glow(c, u.px, u.py, 60 + k * 90, '#b04aff', 0.3 + k * 0.5);
      bigScythe(c, u.px, u.py, -0.75 - 0.35 * max(0, (k - 0.86) / 0.14), g);
    }, { over: true });
    play(e, 'reaper', x, y);
  },
  reap(e, x, y) {
    e.anim(0.45, (c, k) => {
      const q = min(1, k / 0.35);
      c.globalAlpha = min(1, (1 - k) * 2);
      bigScythe(c, x, y, -1.1 + 1.9 * q, 1);
      c.strokeStyle = 'rgba(225,185,255,0.8)';
      c.lineWidth = 26 * (1 - k);
      c.beginPath();
      c.arc(x + 58, y + 30, 150, PI * 1.05 - 0.6, PI * 1.05 - 0.6 + 1.9 * q - 1e-3, false);
      c.stroke();
      c.globalAlpha = 1;
    }, { over: true });
    setTimeout(() => { e.ring(x, y, 220, '#c84aff', 0.6, 16); e.burst(x, y, 34, 300, { c: '#c86aff', r: 9 }); e.g.shake(6); }, 130);
    play(e, 'reap', x, y);
  },
  firehit(e, x, y, p) {
    e.anim(0.3, (c, k) => { glow(c, x, y, 150 * (0.7 + k * 0.5), '#ff9a40', 1 - k); glow(c, x, y, 70, '#fff0b0', 1 - k); });
    e.burst(x, y, 34, 300, { c: '#ff8a30', r: 11 });
    e.burst(x, y, 14, 340, { c: '#ffd65a', r: 7, life: 0.8 });
    e.ring(x, y, p.r * 1.2, '#ffb040', 0.4, 12);
    e.g.shake(4);
    play(e, 'firehit', x, y);
  },
  ignite(e, x, y, p) {
    splat(e, x, y, p.r, '#3a1a08', 2.4, '#ffb040');
    splat(e, x, y, p.r * 0.75, '#f07a1c', 1.8);
    e.burst(x, y, 34, p.r * 1.8, { c: '#ff9a30', r: 10 });
    e.burst(x, y, 10, p.r, { c: '#ffc46a', add: false, r: 5 });
    e.ring(x, y, p.r, '#ffb050', 0.4, 10);
    play(e, 'ignite', x, y);
  },
  bloodlust(e, x, y, p) {
    const a = e.unit(p.a);
    const from = a ? [a.px, a.py] : [x, y];
    e.anim(0.3, (c, k) => {
      const u = e.unit(p.u);
      if (!u) return;
      const at = (q) => [from[0] + (u.px - from[0]) * q, from[1] + (u.py - from[1]) * q - sin(q * PI) * 70 - 20];
      for (let i = 5; i >= 0; i--) glow(c, ...at(max(0, k - i * 0.05)), 30 - i * 4, '#ff5a2a', 1 - i * 0.15);
      glow(c, ...at(k), 13, '#fff0c0', 1);
    });
    setTimeout(() => { const u = e.unit(p.u); if (!u) return; e.ring(u.px, u.py, 100, '#ff6a3a', 0.45, 10); e.burst(u.px, u.py, 18, 190, { c: '#ff6a2a', r: 7 }); e.burst(u.px, u.py, 8, 170, { c: '#ffd87a', r: 6 }); play(e, 'bloodlust', u.px, u.py); }, 300);
  },
  lucky(e, x, y, p) {
    e.anim(1.3, (c, k) => {
      const u = e.unit(p.u);
      if (!u) return;
      const q = min(1, k * 1.6);
      for (let i = 0; i < p.n; i++) {
        c.save();
        c.translate(u.px + (i - (p.n - 1) / 2) * 34, u.py - 74 - 46 * Math.abs(sin(q * TAU)) * (1 - q));
        c.rotate((1 - q) * 9 + 0.2);
        c.globalAlpha = min(1, (1 - k) * 5);
        box(c, -13, -13, 26, 26, 5, '#f8f0dc');
        c.fillStyle = '#7a2a8c';
        for (const [a, b] of [[-6, -6], [6, 6], [0, 0], [6, -6], [-6, 6]]) { circle(c, a, b, 2.6); c.fill(); }
        c.restore();
      }
    }, { over: true });
    const u = e.unit(p.u);
    if (u) e.text(u.px, u.py, `x${p.n}`, ['', '', '#ffd24a', '#ff9a3a', '#ff5ad0'][p.n] ?? '#ffd24a', 30 + p.n * 4, { life: 1.4, pop: 1 });
    e.ring(x, y, 140, '#ffd24a', 0.6);
    play(e, 'dice', x, y);
  },
  spark(e, x, y, p) {
    e.anim(0.34, (c, k, now) => {
      const [a, b] = [e.unit(p.a), e.unit(p.b)];
      const [x1, y1] = b ? [b.px, b.py] : [x, y];
      c.globalAlpha = 1 - k;
      if (a) bolt(c, a.px, a.py, x1, y1, '#7fdcff', 5 * (1 - k) + 1, Math.floor(now * 30) + p.b);
      c.globalAlpha = 1;
      glow(c, x1, y1, 90, '#8fdcff', 1 - k);
    });
    play(e, 'spark', x, y);
  },
  needle(e, x, y, p) { strike(e, x, y, p.u, p.big); e.g.shake(p.big ? 7 : 3); play(e, p.big ? 'thunder' : 'needle', x, y); },
  static(e, x, y, p) { e.anim(0.28, (c, k, now) => { const u = e.unit(p.u); if (!u) return; c.globalAlpha = 1 - k; const a = Math.floor(now * 14) * 2.4; bolt(c, u.px + cos(a) * 30, u.py + sin(a) * 30, u.px - cos(a) * 30, u.py - sin(a) * 30, '#7fdcff', 2, Math.floor(now * 30)); c.globalAlpha = 1; }); },
  skycall(e, x, y) {
    e.anim(0.6, (c, k, now) => { c.globalAlpha = 1 - k; for (const o of [0, 140, -140]) bolt(c, x, y - 40, x + o, y - 640, '#7fdcff', 9 * (1 - k) + 1, Math.floor(now * 30) + o); c.globalAlpha = 1; glow(c, x, y - 30, 260, '#a8e8ff', 1 - k); });
    e.ring(x, y, 320, '#8fdcff', 0.7, 14);
    e.g.shake(6);
    play(e, 'skycall', x, y);
  },
  ghosthit(e, x, y) {
    e.anim(0.3, (c, k) => { glow(c, x, y, 130 * (0.7 + k * 0.5), '#9fc8ff', 1 - k); glow(c, x, y, 60, '#ffffff', 1 - k); });
    e.burst(x, y, 26, 280, { c: '#9fc8ff', r: 10 });
    e.burst(x, y, 12, 240, { c: '#ff5a8a', r: 8 });
    e.ring(x, y, 120, '#9fc8ff', 0.4, 10);
    play(e, 'ghosthit', x, y);
  },
  flare(e, x, y, p) {
    const u = e.unit(p.u);
    const w = u ? atan2(y - u.py, x - u.px) + PI / 2 : 0;
    e.anim(0.3, (c, k) => { glow(c, x, y, 150 * (1 - k * 0.3), '#bcdcff', 1 - k); line(c, x - cos(w) * 100, y - sin(w) * 100 - 30, x + cos(w) * 100, y + sin(w) * 100 + 20, 22 * (1 - k), `rgba(235,245,255,${1 - k})`); });
    e.burst(x, y, 14, 260, { c: '#bcdcff', r: 7 });
    play(e, 'flare', x, y);
  },
  relight(e, x, y, p) {
    e.ring(x, y, p.r, '#7fa8ff', 0.9, 16);
    e.anim(p.d, (c, k, now) => {
      dashedAt(c, x, y, p.r, `rgba(130,170,255,${0.5 * (1 - k)})`, now);
      glow(c, x, y, 60 + k * k * 170 + sin(now * 20) * 6, '#7fb0ff', 0.6 + k * 0.4);
      for (let i = 0; i < 7; i++) { const q = i * (TAU / 7) + now * 1.3; const r = 62 - 44 * k * k; glow(c, x + cos(q) * r, y + sin(q) * r, 18 + k * 16, i % 3 ? '#9fc8ff' : '#ff5a8a', 0.9); }
      c.save();
      c.translate(x, y); // his crown lies there
      originalTop(c, 30, { crown: '#f3bd42' }, { t: now, walk: null });
      c.restore();
      c.strokeStyle = '#bcdcff';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, y, 76, -PI / 2, -PI / 2 + TAU * k);
      c.stroke();
    });
    setTimeout(() => { e.ring(x, y, 260, '#9fc8ff', 0.6, 18); e.burst(x, y, 50, 520, { c: '#9fc8ff', r: 12 }); play(e, 'flare', x, y); }, p.d * 1000 - 60);
    play(e, 'relight', x, y);
  },
  splash(e, x, y, p) { e.ring(x, y, p.r, '#8fe0f0', 0.45, 10); e.burst(x, y, 34, 300, { c: '#8fd8f0', r: 7 }); play(e, 'splash', x, y); },
  shake(e, x, y) { e.ring(x, y, 140, '#a8e8f0', 0.4, 9); e.burst(x, y, 30, 340, { c: '#a8e0f0', r: 6 }); play(e, 'rattle', x, y); },
  sweep(e, x, y, p) {
    e.anim(0.32, (c, k) => {
      const u = e.unit(p.u);
      const [px, py] = u ? [u.px, u.py] : [x, y];
      for (const [r, w] of [[0.84, 18], [0.6, 11]]) { c.strokeStyle = `rgba(170,215,240,${1 - k})`; c.lineWidth = w * (1 - k) + 2; c.beginPath(); c.arc(px, py, p.r * r, k * 7.4 - 3.6, k * 7.4); c.stroke(); }
    });
    cloud(e, x, y, 8, p.r * 0.7, '#a89878');
    play(e, 'sweep', x, y);
  },
  tide(e, x, y, p) {
    e.anim(0.95, (c, k) => {
      const f = k < 0.5 ? 1 - out3(k / 0.5) * 0.86 : 0.14 + out3((k - 0.5) / 0.5) * 0.86;
      c.fillStyle = `rgba(50,130,160,${0.32 * (1 - k)})`;
      circle(c, x, y, p.r * max(0.2, f));
      c.fill();
      for (const [o, w, col] of [[1, 34, 'rgba(40,120,150,'], [0.95, 18, 'rgba(120,210,230,'], [0.92, 7, 'rgba(240,255,255,']]) { c.strokeStyle = `${col}${0.9 * min(1, (1 - k) * 3)})`; c.lineWidth = w; circle(c, x, y, p.r * f * o); c.stroke(); }
    }, { ground: true });
    setTimeout(() => { e.burst(x, y, 60, 620, { c: '#a8e8f8', r: 9 }); e.ring(x, y, p.r * 0.7, '#a8f0ff', 0.6, 20); e.g.shake(12); play(e, 'splash', x, y); }, 440);
    e.g.shake(5);
    play(e, 'tide', x, y);
  },
  tongue(e, x, y, p) {
    e.anim(p.d + 0.16, (c, k) => {
      const [a, b] = [e.unit(p.a), e.unit(p.b)];
      if (!a || !b) return;
      const g = min(1, k * 6);
      const [tx, ty] = [a.px + (b.px - a.px) * g, a.py + (b.py - a.py) * g];
      c.lineCap = 'round';
      line(c, a.px, a.py, tx, ty, 13, '#7a1a2a');
      line(c, a.px, a.py, tx, ty, 8, '#e0506a');
      circle(c, tx, ty, 13);
      fillStroke(c, '#e0506a');
    });
    play(e, 'tongue', x, y);
  },
  backstab(e, x, y, p) {
    const a = e.unit(p.a);
    const w = a ? atan2(y - a.py, x - a.px) + PI / 2 : 0;
    e.anim(0.24, (c, k) => { for (const t of [0.5, -0.5]) line(c, x - cos(w + t) * 60, y - sin(w + t) * 60, x + cos(w + t) * 60, y + sin(w + t) * 60, 9 * (1 - k), `rgba(210,255,150,${1 - k})`); });
    play(e, 'stab', x, y);
  },
  fadeout(e, x, y) {
    const c = ['#ff7a4a', '#ffe04a', '#6aff8a', '#5ac0ff', '#b07aff'];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; e.part(x + cos(a) * 26, y + sin(a) * 26, { c: c[i % 5], r: 6, vy: -20, life: 0.7, drag: 0.4 }); }
    play(e, 'fade', x, y);
  },
  viperhit(e, x, y) {
    e.ring(x, y, 140, '#a8f040', 0.45, 12);
    e.ring(x, y, 110, '#ff5ab8', 0.5, 5);
    e.burst(x, y, 30, 300, { c: '#a8f040', r: 8 });
    splat(e, x, y, 70, '#5a8a14', 2);
    play(e, 'viperhit', x, y);
  },
  eclipse(e, x, y, p) {
    e.ring(x, y, p.r, '#9fc0ff', 0.8, 16);
    e.anim(1.2, (c, k) => {
      const u = e.unit(p.u);
      const [px, py] = u ? [u.px, u.py - 110] : [x, y - 110];
      c.globalAlpha = min(1, k * 5) * min(1, (1 - k) * 3);
      glow(c, px, py, 130, '#bcd4ff', 1);
      circle(c, px, py, 38);
      fillStroke(c, '#101830', '#dfeaff', 4);
      c.globalAlpha = 1;
    });
    play(e, 'eclipse', x, y);
  },
  moonbeam(e, x, y, p) {
    e.anim(0.42, (c, k) => {
      const u = e.unit(p.u);
      const [px, py] = u ? [u.px, u.py] : [x, y];
      const a = (1 - k) ** 1.4;
      line(c, px + 30, py - 520, px, py, 54 * (1 - k * 0.6), `rgba(150,190,255,${0.45 * a})`);
      line(c, px + 30, py - 520, px, py, 18 * (1 - k * 0.6), `rgba(240,246,255,${a})`);
      glow(c, px, py, 100, '#bcd4ff', a);
    });
    e.ring(x, y, 110, '#9fc0ff', 0.35, 8);
    e.burst(x, y, 14, 280, { c: '#cfe0ff', r: 6 });
    play(e, 'moonbeam', x, y);
  },
};

function dashedAt(c, x, y, r, color, now) {
  c.save();
  c.translate(x, y);
  dashed(c, r, color, now);
  c.restore();
}

/** The scythe that comes for the wounded, beside (x, y), turned by `turn` around its foot. */
function bigScythe(c, x, y, turn, size) {
  c.save();
  c.translate(x + 58, y + 30);
  c.rotate(turn);
  c.scale(size, size);
  line(c, 0, 0, 0, -170, 9, '#3a2c5c');
  c.beginPath();
  c.moveTo(4, -178);
  c.quadraticCurveTo(-70, -190, -118, -84);
  c.quadraticCurveTo(-70, -136, 0, -150);
  c.closePath();
  fillStroke(c, '#b9a4f4', '#efe0ff', 3);
  glow(c, -50, -150, 90, '#b46cff', 0.5);
  circle(c, 2, -170, 10);
  fillStroke(c, '#efe6cd');
  c.restore();
}
