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
const ringOf = (c, x, y, r, w = 5) => {
  circle(c, x, y, r);
  c.strokeStyle = '#7a5210';
  c.lineWidth = w + 2.5;
  c.stroke();
  c.strokeStyle = '#ffd46a';
  c.lineWidth = w;
  c.stroke();
};

// --- weapons: drawn at the hand, pointing towards +x, in units of half a shoulder width ------------------

export const ORIGINAL_WEAPONS = {
  ladle(c, S, L, a) {
    line(c, -0.75 * S, 0, 1.05 * S, 0, 0.12 * S, '#8a5a34');
    circle(c, 1.28 * S, 0, 0.31 * S);
    fillStroke(c, '#c8743a');
    circle(c, 1.28 * S, 0, 0.21 * S);
    c.fillStyle = '#ffab4a';
    c.fill();
    glow(c, 1.28 * S, 0, 0.62 * S, '#ff9a3a', 0.55 + sin(a.t * 7) * 0.1);
  },
  mallet(c, S) {
    line(c, -0.5 * S, 0, 1.1 * S, 0, 0.15 * S, '#7a5230');
    box(c, 0.8 * S, -0.62 * S, 0.72 * S, 1.24 * S, 0.12 * S, '#9a6a3c');
    for (const m of [1, -1]) box(c, 0.76 * S, (0.42 * m - 0.07) * S, 0.8 * S, 0.14 * S, 2, '#c8743a');
  },
  rod(c, S, L, a) {
    line(c, -0.7 * S, 0, 1.2 * S, 0, 0.11 * S, '#c9803a');
    for (const m of [1, 0, -1]) line(c, 1.1 * S, 0, (1.5 - Math.abs(m) * 0.12) * S, 0.24 * m * S, 0.07 * S, '#eab47a');
    glow(c, 1.35 * S, 0, 0.75 * S, '#7fdcff', 0.5 + 0.35 * sin(a.t * 23) * sin(a.t * 7));
  },
  snuffer(c, S) {
    line(c, -0.45 * S, 0, 1.0 * S, 0, 0.11 * S, '#c9a24a');
    poly(c, [0.95 * S, -0.12 * S, 1.5 * S, -0.36 * S, 1.5 * S, 0.36 * S, 0.95 * S, 0.12 * S]);
    fillStroke(c, '#e0b85a');
    ellipse(c, 1.5 * S, 0, 0.09 * S, 0.36 * S);
    fillStroke(c, '#5a3d14');
  },
  sickle(c, S) {
    line(c, -0.22 * S, 0, 0.25 * S, 0, 0.12 * S, '#6a4a2a');
    c.beginPath();
    c.moveTo(0.22 * S, -0.07 * S);
    c.quadraticCurveTo(1.3 * S, -0.1 * S, 0.98 * S, -0.82 * S);
    c.quadraticCurveTo(0.92 * S, -0.24 * S, 0.22 * S, 0.09 * S);
    c.closePath();
    fillStroke(c, '#e2e8ea');
  },
  blowpipe(c, S) {
    line(c, -0.15 * S, 0, 1.75 * S, 0, 0.16 * S, '#c9b070');
    for (const x of [0.4, 0.95, 1.45]) line(c, x * S, -0.1 * S, (x + 0.1) * S, 0.1 * S, 0.09 * S, '#4f8a3a');
    poly(c, [1.7 * S, -0.09 * S, 1.98 * S, 0, 1.7 * S, 0.09 * S]);
    fillStroke(c, '#e0389a');
  },
};

/** Heroes who need both hands for it. o: { hand(x, y), arm(rest, raised, end), up } */
export const ORIGINAL_ARMS = {
  sickles(c, S, L, a, o) {
    for (const m of [1, -1]) {
      c.save();
      c.translate(0.42 * S, 0.62 * m * S);
      c.rotate(o.arm(0.3, 1.1, -0.7) * m);
      c.scale(1, m);
      ORIGINAL_WEAPONS.sickle(c, S);
      o.hand(0, 0);
      c.restore();
    }
  },
  blowpipe(c, S, L, a, o) {
    c.save();
    const w = a.windup ?? (a.swing === null ? 0 : 1 - a.swing);
    c.translate((0.5 - w * 0.06) * S, (0.3 - w * 0.28) * S);
    c.rotate(-0.45 * (1 - w));
    ORIGINAL_WEAPONS.blowpipe(c, S);
    o.hand(0.15 * S, 0.02 * S);
    o.hand(0.75 * S, -0.04 * S);
    c.restore();
  },
  fists(c, S, L, a, o) {
    const hit = (m) => (m === 1 ? (a.windup ?? 0) * -0.35 + (a.swing !== null ? (1 - a.swing) * 0.85 : 0) : (a.windup ?? 0) * 0.15);
    for (const m of [1, -1]) {
      const x = (0.62 + hit(m) + o.up * 0.4) * S;
      const y = (0.5 - max(0, hit(m)) * 0.3) * m * S;
      line(c, 0.1 * S, 0.72 * m * S, x, y, 0.3 * S, '#5b606a');
      line(c, x - 0.24 * S, y + 0.05 * m * S, x - 0.05 * S, y, 0.34 * S, '#d8cdb8');
      line(c, x - 0.15 * S, y - 0.14 * S, x - 0.1 * S, y + 0.16 * S, 0.06 * S, '#b8322a');
      for (const q of [-0.35, -0.1, 0.15, 0.4]) line(c, x + 0.1 * S, y + q * 0.3 * S, x + (0.1 + cos(q) * 0.36) * S, y + sin(q) * 0.42 * S, 0.07 * S, '#efe6d2');
      circle(c, x, y, 0.23 * S);
      fillStroke(c, L.skin);
    }
  },
  claws(c, S, L, a, o) {
    for (const m of [1, -1]) {
      const big = m === -1 ? 1.35 : 0.85; // the left one has outgrown him
      const q = m === -1 ? (a.windup ?? 0) * -0.3 + (a.swing !== null ? (1 - a.swing) * 0.7 : 0) : 0;
      const open = 0.34 - (a.swing !== null ? (1 - a.swing) * 0.3 : 0) + (a.windup ?? 0) * 0.3 + o.up * 0.4;
      c.save();
      line(c, 0.05 * S, 0.7 * m * S, (0.55 + q) * S, 0.8 * m * S, 0.26 * S, shade(L.skin, -0.2));
      c.translate((0.6 + q) * S, 0.8 * m * S);
      c.scale(big, big);
      for (const t of [1, -1]) {
        c.save();
        c.rotate(open * t);
        c.beginPath();
        c.moveTo(-0.1 * S, 0);
        c.quadraticCurveTo(0.2 * S, 0.5 * t * S, 0.85 * S, 0.06 * t * S);
        c.quadraticCurveTo(0.4 * S, 0.1 * t * S, 0.1 * S, 0);
        c.closePath();
        fillStroke(c, L.skin);
        c.restore();
      }
      circle(c, 0, 0, 0.24 * S);
      fillStroke(c, shade(L.skin, 0.1));
      c.restore();
    }
  },
  rings(c, S, L, a, o) {
    for (const m of [1, -1]) {
      const q = m === 1 ? (a.windup ?? 0) * -0.35 + (a.swing !== null ? (1 - a.swing) * 0.6 : 0) : 0;
      const [x, y] = [(0.5 + q + o.up * 0.3) * S, 0.72 * m * S];
      if (m === -1 || a.swing === null || a.swing > 0.6) for (const w of [0, 0.13]) ringOf(c, x + (0.26 + w) * S, y + w * 0.5 * m * S, 0.27 * S, 0.075 * S);
      o.hand(x, y);
    }
  },
};

/** Behind and below the body: tails. */
export function originalBack(c, S, L, a) {
  if (!L.tail) return;
  const w = sin(a.t * (a.walk === null ? 1.5 : 6)) * 0.12;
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
  c.strokeStyle = L.body;
  c.lineWidth = 0.19 * S;
  c.stroke();
}

/** On top of the body and the head: shells, flames, ears and hats. */
export function originalTop(c, S, L, a) {
  if (L.shell) {
    circle(c, -0.42 * S, 0, 0.88 * S);
    fillStroke(c, L.shell, undefined, 2.4);
    c.strokeStyle = shade(L.shell, -0.35);
    c.lineWidth = 0.09 * S;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const q = i / 40;
      const r = 0.8 * (1 - q) * S;
      c.lineTo(-0.42 * S + cos(q * 13) * r, sin(q * 13) * r);
    }
    c.stroke();
    for (let i = 0; i < 9; i++) {
      const q = i * 0.7 + 0.35;
      box(c, -0.42 * S + cos(q) * 0.8 * S - 0.1 * S, sin(q) * 0.8 * S - 0.1 * S, 0.2 * S, 0.2 * S, 1, shade(L.shell, 0.18)); // battlements
    }
    circle(c, -0.42 * S, 0, 0.2 * S);
    fillStroke(c, '#b8322a');
  }
  if (L.stripes) {
    ellipse(c, 0.12 * S, 0, 0.44 * S, 0.4 * S);
    fillStroke(c, L.stripes);
    for (const m of [1, -1]) {
      ellipse(c, 0.14 * S, 0.2 * m * S, 0.42 * S, 0.1 * S, 0.12 * m);
      c.fillStyle = '#22252b';
      c.fill();
      circle(c, -0.18 * S, 0.34 * m * S, 0.12 * S);
      fillStroke(c, '#2a2e35');
      circle(c, 0.36 * S, 0.17 * m * S, 0.05 * S);
      c.fillStyle = L.eyes;
      c.fill();
    }
    ellipse(c, 0.56 * S, 0, 0.09 * S, 0.07 * S);
    c.fillStyle = '#17181c';
    c.fill();
  }
  if (L.ears) {
    const lay = a.walk === null ? 0.1 + sin(a.t * 1.7) * 0.04 : 0.3 + Math.abs(sin(a.walk)) * 0.2;
    for (const m of [1, -1]) {
      c.save();
      c.translate(-0.05 * S, 0.17 * m * S);
      c.rotate(m * (0.3 - lay * 0.6));
      ellipse(c, -0.62 * S, 0, 0.62 * S, 0.14 * S);
      fillStroke(c, L.skin);
      ellipse(c, -0.6 * S, 0, 0.46 * S, 0.065 * S);
      c.fillStyle = '#e8a8a0';
      c.fill();
      c.restore();
    }
    circle(c, 0.1 * S, 0, 0.22 * S);
    fillStroke(c, '#23252e');
    circle(c, 0.1 * S, 0, 0.13 * S);
    fillStroke(c, '#34374a');
  }
  if (L.cap) { // of a mushroom
    circle(c, 0.02 * S, 0, 0.72 * S);
    fillStroke(c, L.cap, undefined, 2.2);
    circle(c, -0.05 * S, -0.06 * S, 0.45 * S);
    c.fillStyle = shade(L.cap, 0.16);
    c.fill();
    for (const [x, y, r] of [[0.3, 0.2, 0.11], [-0.28, 0.36, 0.09], [0.05, -0.38, 0.12], [-0.42, -0.1, 0.1], [0.44, -0.22, 0.07], [-0.02, 0.05, 0.08]]) {
      circle(c, x * S, y * S, r * S);
      c.fillStyle = '#f6ecd6';
      c.fill();
    }
  }
  if (L.brim) { // of a straw hat
    circle(c, 0.06 * S, 0, 0.64 * S);
    fillStroke(c, '#d8b45a', undefined, 2);
    for (let i = 0; i < 14; i++) line(c, (0.06 + cos(i * 0.449) * 0.36) * S, sin(i * 0.449) * 0.36 * S, (0.06 + cos(i * 0.449) * 0.62) * S, sin(i * 0.449) * 0.62 * S, 1.2, 'rgba(90,60,16,0.5)');
    circle(c, 0.04 * S, 0, 0.34 * S);
    fillStroke(c, L.brim);
    circle(c, 0.02 * S, 0, 0.26 * S);
    fillStroke(c, '#e2c06a');
  }
  if (L.thorns) {
    for (let i = 0; i < 8; i++) {
      const q = 0.9 + i * 0.64;
      poly(c, [(0.1 + cos(q - 0.2) * 0.34) * S, sin(q - 0.2) * 0.34 * S, (0.1 + cos(q) * 0.66) * S, sin(q) * 0.66 * S, (0.1 + cos(q + 0.2) * 0.34) * S, sin(q + 0.2) * 0.34 * S]);
      fillStroke(c, L.thorns);
    }
  }
  if (L.flame) {
    const w = sin(a.t * 11) * 0.06;
    glow(c, 0.1 * S, 0, 1.7 * S, '#ff9a30', 0.65 + sin(a.t * 17) * 0.08);
    const back = a.walk === null ? 0.35 : 0.95;
    for (const [k, col] of [[1, '#ff8a20'], [0.62, '#ffd85a'], [0.3, '#fff6d8']]) {
      c.beginPath();
      c.moveTo((0.1 + 0.36 * k) * S, 0);
      c.quadraticCurveTo(0.12 * S, 0.62 * k * S, (0.1 - 0.4 * k - back * k) * S, w * 2 * S);
      c.quadraticCurveTo(0.12 * S, -0.62 * k * S, (0.1 + 0.36 * k) * S, 0);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    }
  }
}

/** The buried powder pot. level 2: the fuse burns. */
export function drawPot(c, a, level) {
  ellipse(c, 0, 3, 30, 25);
  fillStroke(c, '#5d452f');
  circle(c, 0, 0, 18);
  fillStroke(c, '#c8743a', undefined, 2);
  circle(c, 0, 0, 12);
  fillStroke(c, '#eaa565');
  circle(c, 0, 0, 4);
  fillStroke(c, '#8a4a22');
  c.strokeStyle = '#e6d3a8';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(10, 8);
  c.quadraticCurveTo(22, 6, 24, 18);
  c.stroke();
  if (level > 1) {
    glow(c, 24, 18, 34 + sin(a.t * 40) * 9, '#ffb040', 1);
    glow(c, 0, 0, 60, '#ff5a20', 0.4 + sin(a.t * 26) * 0.3);
  } else glow(c, 24, 18, 9, '#ff7a1e', 0.7 + sin(a.t * 4) * 0.2);
}

// --- missiles ----------------------------------------------------------------------------------------------------

const thorn = (color, s) => (c) => {
  poly(c, [-20 * s, -3 * s, 4 * s, -5 * s, 24 * s, 0, 4 * s, 5 * s, -20 * s, 3 * s]);
  fillStroke(c, '#f0dcae');
  poly(c, [6 * s, -5 * s, 24 * s, 0, 6 * s, 5 * s]);
  c.fillStyle = color;
  c.fill();
};

export const ORIGINAL_MISSILES = {
  ember: { c: '#ff8226', r: 8, glow: 1, trail: 1 }, spore: { c: '#b083ff', r: 8, glow: 1, trail: 1 }, spark: { c: '#7fdcff', r: 7, glow: 1, trail: 1 },
  thorn: { c: '#e0389a', draw: thorn('#e0389a', 0.8) },
  hoop: { c: '#ffd46a', r: 9, glow: 1, draw: (c, p) => { c.rotate(p.age * 9); ringOf(c, 0, 0, 12, 4); } },
  cracker: {
    c: '#ffb040', r: 9, glow: 1, trail: 3,
    draw(c) {
      line(c, -34, 0, -10, 0, 3, '#7a5230');
      box(c, -13, -6, 26, 12, 3, '#d8322a');
      poly(c, [13, -7, 25, 0, 13, 7]);
      fillStroke(c, '#ffd23a');
    },
  },
  treacle: {
    c: '#e0902a', r: 6, trail: 1,
    draw(c, p) {
      c.rotate(p.age * 9);
      circle(c, 0, 0, 14);
      fillStroke(c, '#b06a3a');
      circle(c, 0, 0, 8);
      fillStroke(c, '#c8423a');
    },
  },
  wax: { c: '#ffcf80', r: 13, glow: 1, trail: 2 }, brine: { c: '#6fd0f0', r: 12, glow: 1, trail: 2 },
  bigthorn: { c: '#ff5ab8', r: 12, glow: 1, trail: 2, draw: thorn('#ff5ab8', 1.6) },
  poisondart: { c: '#b4f03a', r: 7, glow: 1, trail: 1, draw: thorn('#b4f03a', 0.85) },
};

// --- areas that stay ------------------------------------------------------------------------------------------------

export const ORIGINAL_ZONES = {
  cauldron(c, z, { left, age, now, n, fx }) {
    const k = min(1, age / (age + max(0.001, left)));
    const fall = min(1, age / 0.24);
    c.fillStyle = `rgba(255,${120 - k * 70 | 0},30,${0.12 + k * 0.16})`;
    circle(c, z.x, z.y, z.radius);
    c.fill();
    c.strokeStyle = 'rgba(255,140,50,0.9)';
    c.lineWidth = 5;
    c.stroke();
    circle(c, z.x, z.y, z.radius * k);
    c.stroke();
    c.save();
    c.translate(z.x + sin(now * (30 + k * 40)) * k * 5, z.y - 260 * (1 - fall) ** 2);
    const s = 1.25 + k * k * 0.25;
    c.scale(s, s);
    for (const m of [1, -1]) ringOf(c, 45 * m, 0, 9, 4);
    circle(c, 0, 0, 44);
    fillStroke(c, '#33363e', undefined, 3);
    circle(c, 0, 0, 36);
    fillStroke(c, '#4a4e58');
    circle(c, 0, 0, 31);
    c.fillStyle = '#ff9a2a';
    c.fill();
    for (let i = 0; i < 6; i++) {
      circle(c, cos(i * 2.4 + now) * (8 + i * 3), sin(i * 2.4 + now) * (8 + i * 3), 4 + sin(now * 9 + i * 2) * 2.5);
      c.fillStyle = '#ffd87a';
      c.fill();
    }
    glow(c, 0, 0, 70 + k * 70, '#ff8a20', 0.5 + k * 0.5);
    c.restore();
    if (fall >= 1 && random() < (0.2 + k * 0.8) * n) fx.part(z.x + rnd(-26, 26), z.y + rnd(-26, 26), { vy: -rnd(60, 220) * (0.5 + k), vx: rnd(-50, 50), c: random() < 0.4 ? '#ffb040' : '#d8d2c8', add: random() < 0.4, r: rnd(5, 12), life: 0.8, drag: 0.8 });
  },
  ink(c, z, { left, age, now }) {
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
  nettles(c, z, { left, age }) {
    const up = min(1, left * 2);
    c.fillStyle = `rgba(70,130,40,${0.2 * up})`;
    circle(c, z.x, z.y, z.radius);
    c.fill();
    c.strokeStyle = `rgba(150,220,90,${0.55 * up})`;
    c.lineWidth = 4;
    c.stroke();
    for (let i = 0; i < 24; i++) {
      const q = i * 2.39996 + z.id;
      const d = sqrt((i + 0.6) / 24) * z.radius * 0.94;
      const g = out3(min(1, max(0, (age - d / 1500) / 0.3))) * up;
      if (g < 0.02) continue;
      const [x, y] = [z.x + cos(q) * d, z.y + sin(q) * d];
      for (let j = 0; j < 5; j++) {
        const w = q + j * 1.257;
        const l = (27 + ((i * 7) % 11)) * g;
        poly(c, [x + cos(w - 0.5) * l * 0.4, y + sin(w - 0.5) * l * 0.4, x + cos(w) * l, y + sin(w) * l, x + cos(w + 0.5) * l * 0.4, y + sin(w + 0.5) * l * 0.4, x, y]);
        fillStroke(c, j % 2 ? '#4f8f3a' : '#5fa446', 'rgba(20,40,10,0.7)', 1.2);
      }
      circle(c, x, y, 4 * g);
      c.fillStyle = '#d84aa8';
      c.fill();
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
  mycel: (c, e, now) => dashed(c, 700, 'rgba(170,120,240,0.26)', now),
  dormancy(c, e, now) {
    dashed(c, 600, 'rgba(90,230,200,0.4)', -now);
    for (let i = 0; i < 6; i++) {
      const q = i * 1.047 + e.id;
      circle(c, cos(q) * 52, sin(q) * 52, 9 + (i % 3) * 3);
      fillStroke(c, i % 2 ? '#a95fae' : '#7fd8c8');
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
      c.fillStyle = 'rgba(150,70,16,0.75)';
      c.fill();
    }
  },
};
/** Above the body. */
export const ORIGINAL_OVER = {
  'hot_wax:burn': (c, e, now, fx) => { glow(c, 0, 0, 46, '#ffa040', 0.5); now_and_then(fx, e, 0.25, () => ({ c: random() < 0.4 ? '#ffe070' : '#ff7a20', r: rnd(5, 10) })); },
  treacle: (c, e, now, fx) => now_and_then(fx, e, 0.18, () => ({ c: random() < 0.5 ? '#ff8a20' : '#a85a10', add: random() < 0.5, r: rnd(4, 8) })),
  poison_darts: (c, e, now, fx, b) => now_and_then(fx, e, 0.04 * b.stacks, () => ({ c: '#a8f040', r: rnd(3, 6) })),
  deep_thorn(c, e, now, fx) {
    c.save();
    c.translate(4, -6);
    c.rotate(e.id + 0.7);
    ORIGINAL_MISSILES.bigthorn.draw(c);
    c.restore();
    now_and_then(fx, e, 0.2, () => ({ c: '#e02a90', r: rnd(3, 6) }));
  },
  too_angry: (c, e, now, fx) => { if (random() < 0.3) for (const m of [1, -1]) fx.part(e.px - sin(e.angle) * 14 * m, e.py + cos(e.angle) * 14 * m, { vx: -sin(e.angle) * 130 * m, vy: cos(e.angle) * 130 * m - 30, c: '#e8e0dc', add: false, r: 6, grow: 14, life: 0.5 }); },
  pep_pie: (c, e, now, fx) => now_and_then(fx, e, 0.06, () => ({ c: random() < 0.5 ? '#ff9ac0' : '#ffe08a', r: rnd(4, 7) })),
  brine_jet: (c, e, now, fx) => now_and_then(fx, e, 0.15, () => ({ vy: 50, c: '#8fd8f0', r: rnd(2, 5) })),
  curtain_call(c, e, now) {
    for (let i = 0; i < 3; i++) {
      const q = now * 5 + i * (TAU / 3);
      ringOf(c, cos(q) * 44, sin(q) * 30 - 20, 12, 4);
    }
  },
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
  potblast(e, x, y, p) {
    const big = p.big ?? 0;
    e.ring(x, y, p.r, '#ff8a30', 0.5, 18);
    e.anim(0.35, (c, k) => { glow(c, x, y, p.r * (0.9 + k * 0.4), '#ffb050', 1 - k); glow(c, x, y, p.r * 0.5, '#fff0b0', 1 - k); });
    e.anim(2.4, (c, k) => { c.fillStyle = `rgba(20,12,8,${0.45 * (1 - k)})`; circle(c, x, y, p.r * 0.5); c.fill(); }, { ground: true });
    e.burst(x, y, big === 2 ? 60 : 34, p.r * 2, { c: '#ff8a30', r: 12 });
    e.burst(x, y, 16, p.r * 1.6, { c: '#ffe08a', r: 7 });
    e.burst(x, y, 14, p.r * 1.7, { c: '#c8743a', add: false, r: 5 });
    cloud(e, x, y, big === 2 ? 18 : 10, p.r * 0.5, big === 1 ? '#c8c0b8' : '#4a4038', 160);
    e.g.shake(big === 2 ? 14 : 7);
    play(e, big === 2 ? 'bigblast' : 'potblast', x, y);
  },
  lob(e, x, y, p) {
    const c0 = p.k === 'ink' ? '#5a3ab0' : '#d8761e';
    e.anim(p.d, (c, k) => {
      const h = sin(k * PI) * (p.k === 'ink' ? 60 : 190);
      const [px, py] = [x + (p.x - x) * k, y + (p.y - y) * k];
      ellipse(c, px, py, 16, 11);
      c.fillStyle = 'rgba(6,8,10,0.3)';
      c.fill();
      circle(c, px, py - h, 17);
      fillStroke(c, c0);
      glow(c, px, py - h, 40, c0, 0.6);
    });
  },
  stew(e, x, y, p) {
    splat(e, x, y, p.r, '#8a4510', p.d + 0.6, '#ffa040');
    splat(e, x, y, p.r * 0.62, '#c8701e', p.d + 0.6);
    e.burst(x, y, 30, p.r * 1.6, { c: '#c8701e', add: false, r: 8 });
    play(e, 'splat', x, y);
  },
  boil(e, x, y, p) {
    cloud(e, x, y, 16, 60, '#e0dad2', 190);
    e.anim(0.6, (c, k) => { const u = e.unit(p.u); if (u?.hop) glow(c, u.px, u.py + 10, 80, '#ff8a30', 1 - k); });
    play(e, 'boil', x, y);
  },
  spores(e, x, y, p) {
    e.ring(x, y, p.r, '#b083ff', 0.7, 20);
    e.ring(x, y, p.r * 0.92, '#6affe0', 0.8, 8);
    for (let i = 0; i < 50; i++) { const a = random() * TAU; const v = p.r * rnd(1.4, 2.8); e.part(x, y, { vx: cos(a) * v, vy: sin(a) * v, c: random() < 0.5 ? '#b083ff' : '#7fffe0', r: rnd(4, 9), life: rnd(0.6, 1.1) }); }
    play(e, 'spores', x, y);
  },
  dormant(e, x, y) { e.ring(x, y, 200, '#6affe0', 0.6, 12); e.burst(x, y, 22, 170, { c: '#6affe0', r: 6, life: 1 }); play(e, 'dormant', x, y); },
  roots(e, x, y, p) {
    e.anim(p.d, (c, k) => {
      const u = e.unit(p.u);
      if (!u) return;
      const g = out3(min(1, k * 3));
      c.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + p.u;
        c.beginPath();
        for (let j = 0; j <= 7; j++) { const q = (j / 7) * g; const r = 62 * (1 - q * 0.72); c.lineTo(u.px + cos(a + q * 3) * r, u.py + sin(a + q * 3) * r); }
        c.strokeStyle = '#3a2418';
        c.lineWidth = 9;
        c.stroke();
        c.strokeStyle = '#7a5236';
        c.lineWidth = 5;
        c.stroke();
      }
      glow(c, u.px, u.py, 60 + k * 90, '#c04aff', 0.3 + k * 0.6);
    });
    play(e, 'roots', x, y);
  },
  grave(e, x, y) {
    e.ring(x, y, 220, '#c84aff', 0.6, 16);
    e.burst(x, y, 34, 300, { c: '#c86aff', r: 9 });
    e.anim(0.9, (c, k) => {
      const g = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8;
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; const [px, py] = [x + cos(a) * 44, y + sin(a) * 30]; poly(c, [px - 9, py + 7, px - cos(a) * 26, py - 74 * g, px + 9, py + 7]); fillStroke(c, i % 2 ? '#5a4038' : '#72544a'); }
    });
    play(e, 'grave', x, y);
  },
  crackle(e, x, y, p) {
    const colors = ['#ff5a30', '#ffd040', '#5aff7a', '#5ab0ff', '#ff6af0'];
    for (let i = 0; i < 9; i++) setTimeout(() => { const [px, py] = spot(p.r * 0.7); const c = colors[Math.floor(random() * 5)]; e.burst(x + px, y + py, 8, 220, { c, r: 5, life: 0.4 }); e.anim(0.14, (g, k) => glow(g, x + px, y + py, 56, c, 1 - k)); }, i * 52);
    e.ring(x, y, p.r, '#ffb040', 0.4, 9);
    play(e, 'crackers', x, y);
  },
  treacle(e, x, y, p) {
    splat(e, x, y, p.r, '#8a4a08', 2.2, '#ffb040');
    splat(e, x, y, p.r * 0.55, '#e08a1c', 2.2);
    e.burst(x, y, 28, p.r * 1.8, { c: '#e08a1c', add: false, r: 8 });
    e.burst(x, y, 12, p.r, { c: '#ff9a30', r: 10 });
    play(e, 'treacle', x, y);
  },
  pie(e, x, y, p) {
    const a = e.unit(p.a);
    const from = a ? [a.px, a.py] : [x, y];
    e.anim(0.34, (c, k, now) => {
      const u = e.unit(p.u);
      if (!u) return;
      c.save();
      c.translate(from[0] + (u.px - from[0]) * k, from[1] + (u.py - from[1]) * k - sin(k * PI) * 90 - 20);
      c.rotate(now * 7);
      poly(c, [-14, -13, 18, 0, -14, 13]);
      fillStroke(c, '#d9a050');
      poly(c, [-8, -8, 11, 0, -8, 8]);
      c.fillStyle = '#b8283a';
      c.fill();
      c.restore();
    });
    setTimeout(() => { const u = e.unit(p.u); if (!u) return; e.ring(u.px, u.py, 100, '#ffd08a', 0.45, 8); e.burst(u.px, u.py, 18, 170, { c: '#ffd0a0', r: 6 }); play(e, 'munch', u.px, u.py); }, 340);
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
  waxhit(e, x, y) {
    splat(e, x, y, 74, '#e8d8a8', 2.4);
    e.burst(x, y, 20, 280, { c: '#f0e0b0', add: false, r: 6 });
    e.burst(x, y, 14, 240, { c: '#ff9a30', r: 9 });
    play(e, 'waxhit', x, y);
  },
  flare(e, x, y, p) {
    e.anim(0.32, (c, k) => { const u = e.unit(p.u); if (u) { glow(c, u.px, u.py, 240 * (1 - k * 0.3), '#ffe08a', 1 - k); glow(c, u.px, u.py, 110, '#ffffff', 1 - k); } });
    e.burst(x, y, 14, 240, { c: '#ffd870', r: 7 });
    play(e, 'flare', x, y);
  },
  relight(e, x, y, p) {
    e.ring(x, y, p.r, '#ff9a40', 0.9, 16);
    e.anim(p.d, (c, k, now) => {
      dashedAt(c, x, y, p.r, `rgba(255,160,70,${0.5 * (1 - k)})`, now);
      circle(c, x, y, 34);
      fillStroke(c, '#efe3c2');
      circle(c, x, y, 15);
      fillStroke(c, '#d8c494');
      glow(c, x, y, 40 + k * k * 170 + sin(now * 20) * 6, '#ffa030', 0.6 + k * 0.4);
      c.strokeStyle = '#ffb050';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, y, 58, -PI / 2, -PI / 2 + TAU * k);
      c.stroke();
    });
    setTimeout(() => { e.ring(x, y, 260, '#ffb040', 0.6, 18); e.burst(x, y, 50, 520, { c: '#ffa030', r: 12 }); play(e, 'flare', x, y); }, p.d * 1000 - 60);
    play(e, 'relight', x, y);
  },
  splash(e, x, y, p) { e.ring(x, y, p.r, '#8fe0f0', 0.45, 10); e.burst(x, y, 34, 300, { c: '#8fd8f0', r: 7 }); play(e, 'splash', x, y); },
  shake(e, x, y) { e.ring(x, y, 140, '#a8e8f0', 0.4, 9); e.burst(x, y, 30, 340, { c: '#a8e0f0', r: 6 }); play(e, 'rattle', x, y); },
  sweep(e, x, y, p) {
    e.anim(0.32, (c, k) => {
      const u = e.unit(p.u);
      const [px, py] = u ? [u.px, u.py] : [x, y];
      for (const [r, w] of [[0.84, 18], [0.6, 11]]) { c.strokeStyle = `rgba(255,170,120,${1 - k})`; c.lineWidth = w * (1 - k) + 2; c.beginPath(); c.arc(px, py, p.r * r, k * 7.4 - 3.6, k * 7.4); c.stroke(); }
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
  thornhit(e, x, y) {
    e.ring(x, y, 140, '#ff5ab8', 0.45, 10);
    e.burst(x, y, 22, 300, { c: '#ff5ab8', r: 7 });
    e.burst(x, y, 10, 220, { c: '#5fa040', add: false, r: 5 });
    play(e, 'thornhit', x, y);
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
