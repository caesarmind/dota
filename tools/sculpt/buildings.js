// Towers, barracks, ancients and fountains. Dawn builds with pale stone, living wood and gold; Dusk with basalt, iron and thorns.
import { around, links } from './anatomy.js';
import { blade, block, brick, leaf, place, shard, sheet, slab, strand, turned, unit } from './geo.js';
import { Model } from './model.js';
import { random } from './noise.js';
import { crag, cut, cyl, ell, facet, smoothOutline, tube } from './sdf.js';

const { sin, cos, PI, max, min, abs } = Math;
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

const DAWN = {
  stone: ['#cfc4a8', { pat: 'stone', rough: 0.8 }], old: ['#a39a84', { pat: 'stone', rough: 0.85 }], white: ['#ece4cf', { pat: 'stone', rough: 0.6 }], wood: ['#7d5433', { pat: 'wood' }], root: ['#6a4a30', { pat: 'wood' }], leaf: ['#6fae3a', { pat: 'leaf' }], lime: ['#a8d455', { pat: 'leaf' }],
  gold: ['#e8b03a', { pat: 'metal', rough: 0.28, metal: 0.92 }], roof: ['#2f7f86', { pat: 'scales', rough: 0.55 }], roof2: ['#3d9aa0', { pat: 'scales', rough: 0.55 }], glass: ['#ffdf7a', { glow: 0.7 }], sun: ['#ffe27a', { pat: 'crystal', glow: 0.55 }], core: ['#fff3c0', { glow: 1 }],
  team: ['#ffffff', { pat: 'team' }], water: ['#58c8e8', { rough: 0.08, glow: 0.2 }], flower: ['#ff9ab8', { pat: 'cloth' }], dark: ['#3b3028', { pat: 'wood' }], steel: ['#c4ccd2', { pat: 'metal', rough: 0.3, metal: 0.9 }],
};
const DUSK = {
  stone: ['#4d4658', { pat: 'stone', rough: 0.75 }], old: ['#37323f', { pat: 'stone', rough: 0.8 }], white: ['#6d6478', { pat: 'stone', rough: 0.7 }], thorn: ['#241d2a', { pat: 'bone', rough: 0.4 }], bark: ['#33262f', { pat: 'wood' }], iron: ['#4c4a58', { pat: 'metal', rough: 0.42, metal: 0.88 }], magma: ['#2e2229', { pat: 'magma' }],
  glass: ['#ff7a2a', { glow: 0.8 }], ember: ['#ff6a3a', { pat: 'crystal', glow: 0.55 }], core: ['#ffd08a', { glow: 1 }], team: ['#ffffff', { pat: 'team' }], roof: ['#5a2438', { pat: 'scales', rough: 0.5 }], roof2: ['#74304a', { pat: 'scales', rough: 0.5 }], bone: ['#cbbfa2', { pat: 'bone' }], lava: ['#ff8a2a', { glow: 0.85 }], dark: ['#17131b', { pat: 'stone' }], violet: ['#a45aff', { pat: 'crystal', glow: 0.5 }],
};

/** Rings of stones, every one a little different. */
function masonry(m, { mat, tone, r0, r1, y0, y1, rows, n, depth = 9, gap = 0.8, seed = 1, skip = null, bone = 'root' }) {
  const rng = random(seed);
  const c = rgb(tone);
  for (let j = 0; j < rows; j++) {
    const t = (j + 0.5) / rows;
    const r = r0 + (r1 - r0) * t;
    const h = (y1 - y0) / rows;
    const y = y0 + (j + 0.5) * h;
    let a = (j % 2) * (PI / n) + rng() * 0.05;
    const widths = Array.from({ length: n }, () => 0.75 + rng() * 0.5);
    const sum = widths.reduce((p, q) => p + q, 0);
    for (const w of widths) {
      const arc = (w / sum) * PI * 2;
      const mid = a + arc / 2;
      a += arc;
      if (skip?.(mid, t)) continue;
      const out = (rng() - 0.5) * 2.2;
      const k = 0.86 + rng() * 0.26;
      const col = c.map((v, i) => min(1, v * k * (i === 2 ? 0.96 + rng() * 0.08 : 1)));
      m.geo({ mat, bone, color: () => col }, place(brick([r * Math.sin(arc / 2) - gap * 0.5, h / 2 - gap * 0.5, depth / 2], 1.3), { at: [sin(mid) * (r + out - depth / 2 + 1), y, cos(mid) * (r + out - depth / 2 + 1)], rot: [(rng() - 0.5) * 2, mid * 57.3, (rng() - 0.5) * 2.4] }));
    }
  }
}
const ringOf = (r, y, thick, h, segs = 28) => turned([r, y + h, r + thick, y + h - 1.4, r + thick, y + 1.4, r, y], segs);
const flagOn = (m, { bone = 'root', at, out, w = 13, l = 44, mat = 'team', trim = 'gold' }) => {
  const [x, y, z] = at;
  const [s, c] = [sin(out), cos(out)];
  m.geo({ mat: trim, bone }, strand([[x - c * (w + 3), y, z + s * (w + 3)], [x + c * (w + 3), y, z - s * (w + 3)]], [1.3, 1.3], { sides: 6, n: 2 }));
  m.geo({ mat, bone, color: (u, v) => (v > 0.88 || u < 0.1 || u > 0.9 ? trim : mat) }, sheet(6, 8, (u, v) => {
    const q = (u - 0.5) * 2 * w;
    const d = sin(u * PI) * 2 + v * 2.4;
    return [x + c * q + s * d, y - v * l - (0.5 - abs(u - 0.5)) * v * v * 14, z - s * q + c * d];
  }, 1));
};
function vines(m, { mat, r, y0, y1, turns, w, n = 2, seed = 1, bone = 'root', leaf = null, tip = null }) {
  const rng = random(seed);
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * PI * 2 + rng();
    const p = Array.from({ length: 9 }, (_, k) => {
      const t = k / 8;
      const a = a0 + t * turns * PI * 2;
      const q = r(t) + 2.4 + (rng() - 0.5) * 3;
      return [sin(a) * q, y0 + (y1 - y0) * t, cos(a) * q];
    });
    m.geo({ mat, bone }, strand(p, [w * 1.5, w * 1.1, w, w * 0.8, w * 0.3], { sides: 6, n: 26 }));
    if (!leaf) continue;
    for (let k = 1; k < 8; k++) {
      for (let q = 0; q < 3; q++) {
        const b = p[k];
        const o = [b[0] * 1.16 + (rng() - 0.5) * 14, b[1] + (rng() - 0.5) * 14, b[2] * 1.16 + (rng() - 0.5) * 14];
        m.geo({ mat: q % 2 ? leaf : tip ?? leaf, bone }, blade([b, [(b[0] + o[0]) / 2, (b[1] + o[1]) / 2 + 2, (b[2] + o[2]) / 2], o], [1, 4.6, 0.2], 1.2, { up: [0, 1, 0.1], n: 3 }));
      }
    }
  }
}

// --- towers --------------------------------------------------------------------------------------------------------

function dawnTower(tier) {
  const m = new Model(`dawn_tower${tier}`, { height: 380, dark: 0.62, light: 1.05 });
  m.materials(DAWN);
  m.bone('root', null, [0, 0, 0]);
  const H = 196 + tier * 22;
  const big = tier === 4 ? 1.12 : 1;
  m.bone('gem', 'root', [0, H + 62, 0]).bone('gem2', 'root', [0, H + 62, 0]);
  const R = (t) => (47 - 13 * t + 6 * max(0, t - 0.82) * 4) * big;
  m.piece('core', 4, 1500);
  m.part({ mat: 'old', k: 3 }, [['root', cyl([0, 8, 0], [0, H - 6, 0], R(0) - 4, R(0.8) - 4, 3)], ['root', cyl([0, 0, 0], [0, 14, 0], 74 * big, 70 * big, 4)], ['root', cyl([0, 12, 0], [0, 26, 0], 60 * big, 56 * big, 4)]]);
  m.part({ mat: 'stone', k: 2 }, [['root', cyl([0, H - 12, 0], [0, H, 0], R(1) + 2, R(1) + 13, 2)], ['root', cyl([0, H, 0], [0, H + 9, 0], R(1) + 14, R(1) + 14, 2)]]);
  masonry(m, { mat: 'stone', tone: '#cfc4a8', r0: 73 * big, r1: 71 * big, y0: 1, y1: 14, rows: 1, n: 15, depth: 13, seed: 3 });
  masonry(m, { mat: 'white', tone: '#ddd3b8', r0: 59 * big, r1: 57 * big, y0: 13, y1: 27, rows: 1, n: 12, depth: 12, seed: 5 });
  const door = (a, t) => abs(((a + PI) % (PI * 2)) - PI) < 0.36 && t < 0.28;
  masonry(m, { mat: 'stone', tone: '#d3c8ac', r0: R(0), r1: R(0.8), y0: 27, y1: H - 12, rows: 8 + tier, n: 11, depth: 9, seed: 7 + tier, skip: door });
  // a door with light behind it, windows higher up
  m.geo({ mat: 'dark', bone: 'root' }, place(slab([-13, 0, 13, 0, 13, 26, 8, 36, 0, 41, -8, 36, -13, 26], 2, { edge: 1 }), { at: [0, 26, R(0.1) - 6] }));
  m.geo({ mat: 'gold', bone: 'root' }, strand([[-14, 26, R(0.05) + 1], [-14, 52, R(0.1)], [-8, 64, R(0.15)], [0, 69, R(0.16)], [8, 64, R(0.15)], [14, 52, R(0.1)], [14, 26, R(0.05) + 1]], [2.6, 2.6], { sides: 6, n: 18 }));
  for (const [a, y] of [[0, 0.55], [2.1, 0.42], [-2.1, 0.66], [1.05, 0.72], [-1.05, 0.36], [3.1, 0.6]]) {
    const r = R(y * 0.8) + 0.6;
    const yy = 27 + (H - 39) * y;
    m.geo({ mat: 'glass', bone: 'root' }, place(slab([-4.4, 0, 4.4, 0, 4.4, 12, 0, 18, -4.4, 12], 1, { edge: 0.6 }), { at: [sin(a) * r, yy, cos(a) * r], rot: [0, a * 57.3, 0] }));
    m.geo({ mat: 'white', bone: 'root' }, place(slab([-7, -3, 7, -3, 7, 0, -7, 0], 2.6, { edge: 0.8 }), { at: [sin(a) * r, yy, cos(a) * r], rot: [0, a * 57.3, 0] }));
  }
  m.geo({ mat: 'gold', bone: 'root' }, ringOf(R(0.26), 27 + (H - 39) * 0.3, 3, 5), ringOf(R(1) + 13, H + 1.5, 3, 6));
  if (tier > 1) m.geo({ mat: 'gold', bone: 'root' }, ringOf(R(0.6), 27 + (H - 39) * 0.76, 3, 5));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2 + PI / 8;
    m.geo({ mat: 'white', bone: 'root' }, place(block([6, 9, 4.4], 1.4), { at: [sin(a) * (R(1) + 9), H + 16, cos(a) * (R(1) + 9)], rot: [0, a * 57.3, 0] }));
    m.geo({ mat: 'white', bone: 'root' }, place(slab([-3.4, 0, 3.4, 0, 3.4, 16, 9, 24, -9, 24, -3.4, 16], 2.6, { edge: 0.8 }), { at: [sin(a) * (R(1) + 1), H - 26, cos(a) * (R(1) + 1)], rot: [10, a * 57.3, 0] }));
  }
  // four golden petals hold the sun
  const petals = tier > 2 ? 6 : 4;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * PI * 2 + PI / 4;
    const at = (r, y) => [sin(a) * r, H + y, cos(a) * r];
    m.geo({ mat: 'gold', bone: 'root' }, blade([at(12, 6), at(30, 26), at(37, 56), at(26, 92 + tier * 5)], [6, 8, 6.4, 0.4], 4, { up: [sin(a), 0, cos(a)], n: 9 }));
    m.geo({ mat: 'root', bone: 'root' }, strand([at(16, 8), at(34, 30), at(41, 58)], [4, 3, 0.4], { sides: 6, n: 7 }));
  }
  m.geo({ mat: 'root', bone: 'root' }, turnedAt([0, 14, 9, 12, 13, 6, 18, 0], H + 8, 10));
  m.geo({ mat: 'sun', bone: 'gem' }, place(shard(44, 14, { sides: 8, seed: 2 }), { at: [0, H + 58, 0] }), place(shard(28, 14, { sides: 8, seed: 2 }), { at: [0, H + 58, 0], rot: [180, 45, 0] }));
  m.geo({ mat: 'core', bone: 'gem2' }, ...around(tier + 2, (a) => place(turned([0, 4.4, 3, 0, 0, -4.4], 6, { crease: 10 }), { at: [sin(a) * 25, H + 60, cos(a) * 25] })));
  vines(m, { mat: 'root', r: (t) => R(t * 0.8), y0: 4, y1: H - 24, turns: 0.8, w: 3.4, n: tier > 2 ? 3 : 2, seed: 9 + tier, leaf: 'leaf', tip: 'lime' });
  for (const a of tier > 1 ? [0, PI * 0.66, -PI * 0.66] : [0]) flagOn(m, { at: [sin(a) * (R(0.75) + 6), 27 + (H - 39) * 0.98, cos(a) * (R(0.75) + 6)], out: a, w: 13, l: 52 });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    m.geo({ mat: i % 2 ? 'leaf' : 'lime', bone: 'root' }, ...around(5, (b) => blade([[sin(a) * 72, 1, cos(a) * 72], [sin(a) * 72 + sin(b) * 7, 12, cos(a) * 72 + cos(b) * 7], [sin(a) * 72 + sin(b) * 14, 8, cos(a) * 72 + cos(b) * 14]], [1, 4, 0.2], 1, { up: [0, 1, 0.1], n: 3 })));
  }
  Object.assign(m.info, { rig: 'prop', bob: 4, turn: 26, tip: [0, H + 66, 0], tipBone: 'gem', top: H + 116, light: [255, 214, 120], lightY: H + 60 });
  return m;
}
const turnedAt = (profile, y, segs, o) => place(turned(profile, segs, o), { at: [0, y, 0] });

function duskTower(tier) {
  const m = new Model(`dusk_tower${tier}`, { height: 380, dark: 0.66, light: 1.12 });
  m.materials(DUSK);
  m.bone('root', null, [0, 0, 0]);
  const H = 200 + tier * 22;
  const big = tier === 4 ? 1.12 : 1;
  m.bone('gem', 'root', [0, H + 60, 0]).bone('gem2', 'root', [0, H + 60, 0]);
  const R = (t) => (45 - 17 * Math.sin(min(1, t * 1.15) * PI * 0.5) + 12 * max(0, t - 0.75) * 3) * big;
  const rng = random(31 + tier);
  m.piece('core', 4, 1900);
  m.part({ mat: 'old', k: 3 }, [['root', tube([[0, 8, 0], [0, H * 0.35, 0], [0, H * 0.7, 0], [0, H, 0]], [R(0) - 3, R(0.35) - 3, R(0.7) - 3, R(1) - 5], 0)]]);
  m.part({ mat: 'stone', k: 1 }, around(9, (a, i) => ['root', crag([sin(a) * 58 * big, 44 + (i % 3) * 16, cos(a) * 58 * big], -6, 20, 5, rng, a)]));
  m.part({ mat: 'dark', k: 2 }, [['root', cyl([0, 0, 0], [0, 12, 0], 72 * big, 66 * big, 3)]]);
  masonry(m, { mat: 'stone', tone: '#544c60', r0: R(0.05), r1: R(0.35), y0: 12, y1: H * 0.36, rows: 4, n: 9, depth: 9, seed: 4 + tier });
  masonry(m, { mat: 'stone', tone: '#5a5166', r0: R(0.4), r1: R(0.86), y0: H * 0.36, y1: H * 0.88, rows: 6 + (tier >> 1), n: 8, depth: 8, seed: 14 + tier, skip: (a, t) => abs(Math.sin(a * 1.5 + 0.4)) < 0.22 && t > 0.12 && t < 0.8 });
  // embers glow in the gaps between the stones
  m.piece('fire', 4, 400);
  m.part({ mat: 'magma' }, [['root', cyl([0, H * 0.4, 0], [0, H * 0.8, 0], R(0.5) + 0.6, R(0.7) + 0.6, 1)]]);
  for (const a of [0, 2.09, 4.19]) m.geo({ mat: 'lava', bone: 'root' }, place(slab([0, 0, 4.4, 12, 3.4, 34, 0, 46, -3.4, 34, -4.4, 12], 1.4, { edge: 0.8 }), { at: [sin(a) * (R(0.5) + 0.4), H * 0.48, cos(a) * (R(0.5) + 0.4)], rot: [2, a * 57.3, 0] }));
  m.geo({ mat: 'iron', bone: 'root' }, ringOf(R(0.36), H * 0.35, 4, 7, 9), ringOf(R(0.86), H * 0.87, 5, 8, 9));
  if (tier > 1) m.geo({ mat: 'iron', bone: 'root' }, ...around(9, (a) => strand([[sin(a) * R(0.86), H * 0.88, cos(a) * R(0.86)], [sin(a) * (R(0.86) + 14), H * 0.9, cos(a) * (R(0.86) + 14)], [sin(a) * (R(0.86) + 17), H * 0.9 + 16, cos(a) * (R(0.86) + 17)]], [3, 2.2, 0.1], { sides: 5, n: 5 })));
  // claws close around the fire
  const claws = tier > 2 ? 6 : 4;
  for (let i = 0; i < claws; i++) {
    const a = (i / claws) * PI * 2 + PI / 4;
    const at = (r, y, d = 0) => [sin(a + d) * r, H + y, cos(a + d) * r];
    m.geo({ mat: 'thorn', bone: 'root' }, strand([at(18, -24), at(44, 4), at(46, 44, 0.1), at(24, 84 + tier * 5, 0.22), at(6, 100 + tier * 8, 0.3)], [8, 8, 6, 3.4, 0.2], { sides: 7, n: 18 }), strand([at(45, 20, 0.02), at(62, 34, 0.02), at(66, 54, 0.02)], [3.4, 2.4, 0.1], { sides: 5, n: 5 }), strand([at(46, 46, 0.1), at(58, 62, 0.1), at(58, 78, 0.1)], [2.8, 1.9, 0.1], { sides: 5, n: 5 }));
  }
  m.geo({ mat: 'ember', bone: 'gem' }, place(shard(40, 13, { sides: 6, seed: 7 }), { at: [0, H + 56, 0] }), place(shard(30, 13, { sides: 6, seed: 7 }), { at: [0, H + 56, 0], rot: [180, 60, 0] }));
  m.geo({ mat: 'core', bone: 'gem2' }, ...around(tier + 2, (a, i) => place(shard(10, 3, { sides: 5, seed: i }), { at: [sin(a) * 23, H + 52 + (i % 2) * 8, cos(a) * 23], rot: [0, 0, 20] })));
  for (const a of tier > 1 ? [0, PI * 0.66, -PI * 0.66] : [0]) flagOn(m, { at: [sin(a) * (R(0.8) + 8), H * 0.86, cos(a) * (R(0.8) + 8)], out: a, w: 12, l: 58, trim: 'iron' });
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3;
    const p = (r, y, d = 0) => [sin(a + d) * r * big, y, cos(a + d) * r * big];
    m.geo({ mat: 'thorn', bone: 'root' }, strand([p(84, -4), p(74, 22 + (i % 3) * 9, 0.14), p(48, 50 + (i % 3) * 16, 0.4), p(R(0.4) + 6, 84 + (i % 3) * 24, 0.8)], [6.4, 5.4, 4, 0.3], { sides: 6, n: 13 }));
  }
  if (tier > 2) for (const a of [0.6, 2.7, 4.8]) links(m, { mat: 'iron', bone: 'root', points: [[sin(a) * (R(0.86) + 4), H * 0.88, cos(a) * (R(0.86) + 4)], [sin(a + 0.5) * 60, H * 0.5, cos(a + 0.5) * 60], [sin(a + 0.8) * 70, 34, cos(a + 0.8) * 70]], n: 22, r: 3.4, wire: 1.1 });
  Object.assign(m.info, { rig: 'prop', bob: 4, turn: -30, tip: [0, H + 64, 0], tipBone: 'gem', top: H + 118, light: [255, 110, 50], lightY: H + 58 });
  return m;
}

// --- barracks --------------------------------------------------------------------------------------------------------

function dawnBarracks(id, ranged) {
  const m = new Model(id, { height: 230, dark: 0.64, light: 1.05 });
  m.materials(DAWN);
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, ranged ? 206 : 196, 0]);
  m.piece('core', 4, 1300);
  m.part({ mat: 'old', k: 3 }, [['root', cyl([0, 0, 0], [0, 12, 0], 88, 84, 3)], ['root', cyl([0, 10, 0], [0, 84, 0], 62, 58, 2)]]);
  masonry(m, { mat: 'stone', tone: '#cfc4a8', r0: 87, r1: 85, y0: 1, y1: 13, rows: 1, n: 18, depth: 12, seed: 2 });
  masonry(m, { mat: 'stone', tone: '#d6ccb0', r0: 66, r1: 62, y0: 13, y1: 84, rows: 5, n: 14, depth: 9, seed: 8, skip: (a, t) => abs(((a + PI) % (PI * 2)) - PI) < 0.42 && t < 0.72 });
  m.geo({ mat: 'dark', bone: 'root' }, place(slab([-20, 0, 20, 0, 20, 34, 12, 48, 0, 53, -12, 48, -20, 34], 2, { edge: 1 }), { at: [0, 13, 60] }));
  m.geo({ mat: 'glass', bone: 'root' }, place(slab([-13, 0, 13, 0, 13, 28, 0, 40, -13, 28], 2.4, { edge: 1 }), { at: [0, 13, 60] }));
  m.geo({ mat: 'wood', bone: 'root' }, strand([[-22, 12, 65], [-22, 46, 66], [-13, 64, 66], [0, 70, 66], [13, 64, 66], [22, 46, 66], [22, 12, 65]], [4.4, 4.4], { sides: 7, n: 18 }));
  m.geo({ mat: 'wood', bone: 'root' }, ...around(8, (a) => strand([[sin(a + 0.39) * 67, 12, cos(a + 0.39) * 67], [sin(a + 0.39) * 64, 88, cos(a + 0.39) * 64]], [4.4, 3.8], { sides: 7, n: 2 })));
  // the roof
  if (!ranged) {
    for (const [r0, y0, r1, y1] of [[90, 78, 52, 122], [62, 116, 12, 168]]) {
      m.geo({ mat: 'roof', bone: 'root', color: (u, v) => (Math.floor(v * 5) % 2 ? 'roof2' : 'roof') }, turned([r1, y1, r1 + (r0 - r1) * 0.35, y1 - (y1 - y0) * 0.5, r0, y0, r0 - 2, y0 - 5, r1, y1 - 10], 24, { crease: 50, wave: (a, v) => 1 + abs(sin(a * 6)) * 0.05 * v }));
      m.geo({ mat: 'gold', bone: 'root' }, ringOf(r0 - 3, y0 - 5, 3, 5, 24));
    }
    m.geo({ mat: 'gold', bone: 'root' }, turnedAt([0, 26, 3, 14, 7, 8, 9, 0], 164, 10));
    // crossed swords and a shield above the door
    for (const s of [1, -1]) m.geo({ mat: 'steel', bone: 'root' }, place(slab([-3, 0, 3, 0, 3, 48, 0, 56, -3, 48], 1.2, { edge: 1.6 }), { at: [s * 21, 74, 72], rot: [0, 0, s * 42] }));
    m.geo({ mat: 'team', bone: 'root' }, place(slab(smoothOutline([-15, 14, 0, 18, 15, 14, 14, -4, 0, -18, -14, -4], 3), 2.6, { edge: 2 }), { at: [0, 95, 78] }));
    m.geo({ mat: 'gold', bone: 'gem' }, place(slab(around(16, (a, i) => { const r = i % 2 ? 7 : 15; return [sin(a) * r, cos(a) * r]; }).flat(), 1.6, { edge: 1 }), { at: [0, 200, 0] }));
    m.geo({ mat: 'core', bone: 'gem' }, place(turned([0, 6, 4.4, 4.4, 6, 0, 4.4, -4.4, 0, -6], 10, { crease: 70 }), { at: [0, 200, 0] }));
  } else {
    m.geo({ mat: 'white', bone: 'root' }, ringOf(56, 84, 14, 9, 24));
    m.geo({ mat: 'glass', bone: 'root' }, turned([14, 150, 32, 142, 48, 120, 53, 92], 16, { crease: 20 }));
    m.geo({ mat: 'gold', bone: 'root' }, ...around(8, (a) => strand([[sin(a) * 56, 92, cos(a) * 56], [sin(a) * 51, 121, cos(a) * 51], [sin(a) * 34, 144, cos(a) * 34], [sin(a) * 13, 153, cos(a) * 13]], [2.4, 2, 1.8], { sides: 6, n: 9 })), ringOf(50, 119, 3.4, 4, 24), turnedAt([0, 40, 3, 22, 13, 12, 15, 0], 150, 12));
    m.geo({ mat: 'sun', bone: 'gem' }, place(shard(24, 8, { sides: 6, seed: 4 }), { at: [0, 204, 0] }), place(shard(16, 8, { sides: 6, seed: 4 }), { at: [0, 204, 0], rot: [180, 0, 0] }));
    m.geo({ mat: 'flower', bone: 'root', color: (u, v) => (v < 0.3 ? 'gold' : 'flower') }, ...around(10, (a) => blade([[sin(a) * 58, 90, cos(a) * 58], [sin(a) * 78, 94, cos(a) * 78], [sin(a) * 92, 80, cos(a) * 92]], [8, 15, 0.4], 2.4, { up: [0, 1, 0], n: 5 })));
  }
  vines(m, { mat: 'root', r: () => 64, y0: 8, y1: 82, turns: 0.45, w: 3, n: 3, seed: 21, leaf: 'leaf', tip: 'lime' });
  for (const a of [0.95, -0.95, PI]) flagOn(m, { at: [sin(a) * 71, 74, cos(a) * 71], out: a, w: 12, l: 40 });
  if (!ranged) for (const [x, z] of [[-46, 70], [48, 68]]) m.geo({ mat: 'wood', bone: 'root' }, ...[-7, 0, 7].map((d) => strand([[x + d, 10, z], [x + d * 0.4, 54, z - 6]], [1.4, 1.2], { sides: 5, n: 2 })), strand([[x - 11, 34, z - 2], [x + 11, 34, z - 2]], [1.8, 1.8], { sides: 5, n: 2 }));
  Object.assign(m.info, { rig: 'prop', bob: 3, turn: 40, top: ranged ? 240 : 236, light: [255, 206, 120], lightY: 60 });
  return m;
}
export const dawn_barracks_melee = () => dawnBarracks('dawn_barracks_melee', false);
export const dawn_barracks_ranged = () => dawnBarracks('dawn_barracks_ranged', true);

function duskBarracks(id, ranged) {
  const m = new Model(id, { height: 230, dark: 0.68, light: 1.1 });
  m.materials(DUSK);
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, ranged ? 176 : 200, 0]);
  const rng = random(ranged ? 5 : 6);
  m.piece('core', 4, 2000);
  m.part({ mat: 'dark', k: 2 }, [['root', cyl([0, 0, 0], [0, 12, 0], 88, 82, 3)], ['root', cyl([0, 10, 0], [0, 88, 0], 58, 50, 2)]]);
  m.part({ mat: 'stone' }, around(10, (a, i) => (abs(sin(a / 2)) < 0.24 ? null : ['root', crag([sin(a) * 76, 58 + (i % 3) * 26, cos(a) * 76], -6, 18, 5, rng, a)])).filter(Boolean));
  masonry(m, { mat: 'stone', tone: '#544c60', r0: 62, r1: 56, y0: 12, y1: 88, rows: 5, n: 12, depth: 9, seed: 18, skip: (a, t) => abs(((a + PI) % (PI * 2)) - PI) < 0.42 && t < 0.72 });
  m.geo({ mat: 'dark', bone: 'root' }, place(slab([-19, 0, 19, 0, 23, 26, 0, 56, -23, 26], 2, { edge: 1 }), { at: [0, 12, 57] }));
  m.geo({ mat: 'lava', bone: 'root' }, place(slab([-12, 0, 12, 0, 15, 22, 0, 44, -15, 22], 2.4, { edge: 1 }), { at: [0, 12, 57] }));
  for (const s of [1, -1]) m.geo({ mat: 'thorn', bone: 'root' }, strand([[s * 26, 8, 66], [s * 31, 36, 68], [s * 17, 62, 67], [s * 3, 80, 66], [s * -3, 96, 70]], [6, 5.4, 4.4, 3, 0.2], { sides: 7, n: 13 }));
  if (!ranged) {
    // a forge: spiked roof and smoking chimneys
    m.geo({ mat: 'roof', bone: 'root', color: (u, v) => (Math.floor(v * 5) % 2 ? 'roof2' : 'roof') }, turned([6, 176, 26, 132, 78, 84, 76, 78, 6, 150], 9, { crease: 20 }));
    m.geo({ mat: 'iron', bone: 'root' }, ...around(9, (a) => strand([[sin(a) * 78, 82, cos(a) * 78], [sin(a) * 27, 133, cos(a) * 27], [sin(a) * 6, 178, cos(a) * 6]], [3, 2.6, 2.4], { sides: 5, n: 6 })), ...around(9, (a) => strand([[sin(a) * 76, 81, cos(a) * 76], [sin(a) * 92, 84, cos(a) * 92], [sin(a) * 96, 100, cos(a) * 96]], [4, 3, 0.1], { sides: 5, n: 5 })), turnedAt([0, 34, 3, 12, 6, 0], 174, 7));
    for (const [x, z, h] of [[-40, -30, 150], [34, -40, 134]]) {
      m.geo({ mat: 'stone', bone: 'root' }, place(turned([10, h, 13, h - 3, 12, h - 12, 9, h - 14, 12, 60], 8, { crease: 20 }), { at: [x, 0, z] }));
      m.geo({ mat: 'lava', bone: 'root' }, place(turned([0, h - 1, 9, h - 1.4], 8), { at: [x, 0, z] }));
    }
    for (const s of [1, -1]) m.geo({ mat: 'iron', bone: 'root' }, place(slab(smoothOutline([-3, -30, 3, -30, 3, 10, 22, 6, 25, 22, 12, 32, 3, 26, -3, 26], 2), 1.8, { edge: 1.8 }), { at: [s * 8, 112, 60], rot: [-32, 0, -s * 38] }));
    m.geo({ mat: 'ember', bone: 'gem' }, place(shard(15, 6, { sides: 5, seed: 3 }), { at: [0, 212, 0] }), place(shard(12, 6, { sides: 5, seed: 3 }), { at: [0, 212, 0], rot: [180, 0, 0] }));
  } else {
    // an altar: ribs around a violet flame
    m.geo({ mat: 'iron', bone: 'root' }, ringOf(50, 86, 12, 8, 10), ringOf(24, 118, 8, 10, 10));
    m.geo({ mat: 'stone', bone: 'root' }, turned([22, 122, 27, 118, 18, 104, 22, 92, 40, 88], 9, { crease: 20 }));
    m.geo({ mat: 'bone', bone: 'root' }, ...around(8, (a) => strand([[sin(a) * 56, 86, cos(a) * 56], [sin(a) * 74, 118, cos(a) * 74], [sin(a) * 66, 164, cos(a) * 66], [sin(a) * 34, 204, cos(a) * 34], [sin(a) * 17, 206, cos(a) * 17]], [5.4, 5, 4, 2.6, 0.3], { sides: 7, n: 15 })));
    m.geo({ mat: 'violet', bone: 'gem' }, place(shard(40, 12, { sides: 6, seed: 5 }), { at: [0, 158, 0] }), place(shard(28, 12, { sides: 6, seed: 5 }), { at: [0, 158, 0], rot: [180, 0, 0] }));
    m.geo({ mat: 'lava', bone: 'root' }, turnedAt([0, 1, 22, 0], 121, 10));
  }
  for (const a of [0.95, -0.95, PI]) flagOn(m, { at: [sin(a) * 70, 80, cos(a) * 70], out: a, w: 12, l: 46, trim: 'iron' });
  Object.assign(m.info, { rig: 'prop', bob: 3, turn: -40, top: ranged ? 240 : 240, light: ranged ? [170, 100, 255] : [255, 110, 50], lightY: ranged ? 150 : 50 });
  return m;
}
export const dusk_barracks_melee = () => duskBarracks('dusk_barracks_melee', false);
export const dusk_barracks_ranged = () => duskBarracks('dusk_barracks_ranged', true);

// --- ancients ----------------------------------------------------------------------------------------------------------

/** The Heartwood: a golden tree that grew around the first sunrise. */
export function dawn_ancient() {
  const m = new Model('dawn_ancient', { height: 520, dark: 0.62, light: 1.08 });
  m.materials(DAWN);
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, 206, 34]).bone('gem2', 'root', [0, 206, 34]);
  const rng = random(77);
  m.piece('trunk', 5, 5200);
  m.part({ mat: 'root', k: 14 }, [
    ['root', cut(tube([[0, 10, 0], [-6, 120, -8], [4, 230, -6], [0, 310, -4]], [72, 54, 50, 34], 6), ell([0, 204, 42], [36, 58, 44]), 8)],
    ...around(9, (a, i) => ['root', tube([[sin(a) * 34, 74 + (i % 2) * 24, cos(a) * 34], [sin(a + 0.12) * 78, 28, cos(a + 0.12) * 78], [sin(a + 0.3) * (124 + (i % 3) * 8), 4, cos(a + 0.3) * (124 + (i % 3) * 8)]], [25, 16, 6], 6)], 0.35),
    ...around(6, (a, i) => ['root', tube([[sin(a) * 14, 268, cos(a) * 14], [sin(a) * 66, 334, cos(a) * 66], [sin(a + 0.2) * 112, 374 + (i % 2) * 18, cos(a + 0.2) * 112]], [22, 14, 7], 5)], 0.2),
    ['root', tube([[0, 300, -4], [10, 370, 4], [2, 430, 0]], [30, 20, 9], 5)],
  ]);
  m.part({ mat: 'old', k: 4 }, [['root', cyl([0, 0, 0], [0, 10, 0], 142, 138, 3)]]);
  masonry(m, { mat: 'stone', tone: '#d3c8ac', r0: 141, r1: 139, y0: 0, y1: 13, rows: 1, n: 26, depth: 16, seed: 41 });
  m.geo({ mat: 'white', bone: 'root', color: (u, v) => (v > 0.7 ? 'gold' : 'white') }, turnedAt([112, 12, 118, 11.4, 119, 8], 0, 40));
  // the sun inside
  m.geo({ mat: 'core', bone: 'gem' }, place(turned([0, 26, 18, 18, 26, 0, 18, -18, 0, -26], 18, { crease: 70 }), { at: [0, 206, 34] }));
  const rays = (n, r0, r1, w) => around(n, (a, i) => { const r = i % 2 ? r1 : r1 * 0.74; return [sin(a - w) * r0, cos(a - w) * r0, sin(a) * r, cos(a) * r, sin(a + w) * r0, cos(a + w) * r0]; }).flat();
  m.geo({ mat: 'gold', bone: 'gem2', color: (u) => (u < 0.5 ? 'glass' : 'gold') }, place(slab(rays(16, 32, 54, 0.12), 2.4, { edge: 1.4 }), { at: [0, 206, 34] }));
  for (const s of [1, -1]) m.geo({ mat: 'gold', bone: 'root' }, strand([[s * 6, 134, 52], [s * 32, 150, 58], [s * 45, 204, 52], [s * 32, 262, 44], [s * 5, 282, 40]], [4.4, 5, 5, 4.4, 1], { sides: 7, n: 18 }));
  // crown of leaves
  const clumps = [...around(6, (a, i) => [sin(a + 0.2) * 118, 388 + (i % 2) * 18, cos(a + 0.2) * 118, 60 + (i % 3) * 6], 0.2), ...around(5, (a) => [sin(a) * 58, 432, cos(a) * 58, 58], 0.7), [0, 474, 0, 58], [0, 410, 0, 74]];
  for (const [x, y, z, r] of clumps) m.geo({ mat: 'leaf', bone: 'root', color: () => [0.26, 0.42, 0.13], normal: (p) => [p[0] - x, p[1] - y + r * 0.3, p[2] - z] }, place(turned([0, r * 0.8, r * 0.62, r * 0.55, r * 0.84, 0, r * 0.6, -r * 0.5, 0, -r * 0.62], 8, { crease: 180 }), { at: [x, y, z] }));
  for (const [x, y, z, r] of clumps) {
    for (let i = 0; i < 360; i++) {
      const h = 1 - 1.62 * rng();
      const a = rng() * PI * 2;
      const q = Math.sqrt(max(0, 1 - h * h));
      const d = [cos(a) * q, h, sin(a) * q];
      const k = r * (0.8 + rng() * 0.26);
      const p = [x + d[0] * k, y + d[1] * k * 0.9, z + d[2] * k];
      const l = 9 + rng() * 7;
      const v = [rng() - 0.5, rng() - 0.5, rng() - 0.5];
      const f = v[0] * d[0] + v[1] * d[1] + v[2] * d[2];
      const o = unit([v[0] + d[0] * (0.3 - f), v[1] + d[1] * (0.3 - f) - 0.4 * (1 - Math.abs(h)), v[2] + d[2] * (0.3 - f)]);
      const s = unit([o[1] * d[2] - o[2] * d[1], o[2] * d[0] - o[0] * d[2], o[0] * d[1] - o[1] * d[0]]);
      const gold = rng();
      const t = 0.62 + 0.5 * (h * 0.5 + 0.5);
      const up = (p[1] - 330) / 200; // golden above, green in the shade
      const col = (gold < up * 0.75 ? [0.94, 0.74, 0.27] : gold < up * 0.75 + 0.35 ? [0.68, 0.73, 0.26] : [0.42, 0.6, 0.21]).map((v) => min(1, v * t));
      const c = unit([p[0], (p[1] - 400) * 1.4, p[2]]);
      m.geo({ mat: 'leaf', bone: 'root', color: () => col, mark: 'leaves' }, leaf(p, o.map((v) => v * l), s, l * 0.38, unit([d[0] + c[0], d[1] + c[1] + 0.35, d[2] + c[2]])));
    }
  }
  // standing stones and lanterns
  for (let i = 0; i < 6; i++) {
    const a = 0.52 + (i / 6) * PI * 2;
    const at = [sin(a) * 124, 10, cos(a) * 124];
    m.geo({ mat: 'white', bone: 'root' }, place(slab([-11, 0, 11, 0, 9, 46, 4, 58, -6, 54, -9, 44], 7, { edge: 2.4 }), { at, rot: [-4, a * 57.3, 0] }));
    m.geo({ mat: 'glass', bone: 'root' }, place(slab([-2, 0, 2, 0, 2, 9, 7, 14, 4, 17, 0, 13, -4, 17, -7, 14, -2, 9], 1, { edge: 0.4 }), { at: [at[0] * 1.06, 30, at[2] * 1.06], rot: [-4, a * 57.3, 0] }));
  }
  for (const s of [1, -1]) flagOn(m, { at: [s * 50, 176, 34], out: s * 0.9, w: 17, l: 92 });
  Object.assign(m.info, { rig: 'prop', bob: 5, turn: 0, tip: [0, 206, 60], tipBone: 'root', top: 560, light: [255, 220, 130], lightY: 200 });
  return m;
}

/** The Thornheart: black briars that keep the last ember of the night from going out. */
export function dusk_ancient() {
  const m = new Model('dusk_ancient', { height: 480, dark: 0.7, light: 1.15 });
  m.materials(DUSK);
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, 220, 0]).bone('gem2', 'root', [0, 220, 0]);
  const rng = random(99);
  m.piece('base', 5, 4600);
  m.part({ mat: 'stone', k: 1 }, [...around(11, (a, i) => ['root', crag([sin(a) * 104, 70 + (i % 3) * 34, cos(a) * 104], -8, 34, 5, rng, a)]), ...around(7, (a, i) => ['root', crag([sin(a) * 60, 116 + (i % 2) * 26, cos(a) * 60], -8, 40, 6, rng, a)], 0.4)]);
  m.part({ mat: 'dark', k: 4 }, [['root', cyl([0, 0, 0], [0, 11, 0], 142, 136, 3)]]);
  m.part({ mat: 'magma', k: 6 }, [['root', tube([[0, 20, 0], [0, 110, 0], [0, 150, 0]], [58, 40, 46], 6)]]);
  masonry(m, { mat: 'stone', tone: '#4f475a', r0: 141, r1: 137, y0: 0, y1: 14, rows: 1, n: 24, depth: 16, seed: 43 });
  m.geo({ mat: 'lava', bone: 'root' }, turnedAt([108, 1, 116, 0], 13, 36), ...around(11, (a) => place(slab([-2.4, 0, 2.4, 0, 1.2, 28, -1.2, 28], 1, { edge: 0.4 }), { at: [sin(a + 0.28) * 112, 13, cos(a + 0.28) * 112], rot: [-90, (a + 0.28) * 57.3, 0] })));
  // the heart
  m.geo({ mat: 'core', bone: 'gem' }, place(turned([0, 30, 17, 22, 26, 0, 17, -24, 0, -34], 9, { crease: 10 }), { at: [0, 220, 0] }));
  m.geo({ mat: 'ember', bone: 'gem2' }, ...around(9, (a, i) => place(shard(46 + (i % 3) * 12, 9, { sides: 5, seed: i + 2 }), { at: [sin(a) * 20, 220 + (i % 2) * 8, cos(a) * 20], rot: [0, 0, -90 + (i % 2 ? 24 : -14)] })).map((g, i) => turnY(g, (i / 9) * PI * 2, [0, 0, 0])));
  // briars
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2;
    const hi = i % 3 === 0;
    const at = (r, y, d) => [sin(a + d) * r, y, cos(a + d) * r];
    const path = [at(126, -4, 0), at(98, 70, 0.12), at(88, 160, 0.34), at(hi ? 96 : 76, 250, 0.6), at(hi ? 76 : 40, hi ? 350 : 322, 0.95), at(hi ? 30 : 8, hi ? 450 : 372, 1.3)];
    m.geo({ mat: 'thorn', bone: 'root' }, strand(path, [20, 17, 13, 10, 6, 0.4], { sides: 8, n: 34 }));
    for (let k = 1; k < 5; k++) for (const o of [0.2, 0.7]) {
      const p = [0, 1, 2].map((q) => path[k][q] + ((path[k + 1] ?? path[k])[q] - path[k][q]) * o);
      const out = [p[0] / 90 + (rng() - 0.5) * 0.7, 0.4 + rng() * 0.6, p[2] / 90 + (rng() - 0.5) * 0.7];
      const l = 24 + rng() * 16;
      m.geo({ mat: 'thorn', bone: 'root' }, strand([p, [p[0] + out[0] * l * 0.5, p[1] + out[1] * l * 0.3, p[2] + out[2] * l * 0.5], [p[0] + out[0] * l, p[1] + out[1] * l, p[2] + out[2] * l]], [5, 3, 0.1], { sides: 5, n: 4 }));
    }
  }
  m.geo({ mat: 'iron', bone: 'root' }, ringOf(82, 158, 8, 14, 11), ringOf(90, 60, 9, 14, 11));
  for (let i = 0; i < 5; i++) {
    const a = 0.3 + (i / 5) * PI * 2;
    links(m, { mat: 'iron', bone: 'root', points: [[sin(a) * 88, 166, cos(a) * 88], [sin(a + 0.2) * 120, 90, cos(a + 0.2) * 120], [sin(a + 0.3) * 134, 16, cos(a + 0.3) * 134]], n: 20, r: 5.4, wire: 1.8 });
  }
  for (const s of [1, -1]) flagOn(m, { at: [s * 58, 154, 72], out: s * 0.66, w: 17, l: 94, trim: 'iron' });
  Object.assign(m.info, { rig: 'prop', bob: 6, turn: 18, tip: [0, 220, 0], tipBone: 'root', top: 520, light: [255, 110, 50], lightY: 210 });
  return m;
}
/** Turn a mesh around the y axis. */
function turnY(g, a) {
  const [s, c] = [sin(a), cos(a)];
  const pos = [];
  for (let i = 0; i < g.pos.length; i += 3) pos.push(g.pos[i] * c + g.pos[i + 2] * s, g.pos[i + 1], g.pos[i + 2] * c - g.pos[i] * s);
  return { ...g, pos };
}

// --- fountains ------------------------------------------------------------------------------------------------------------

export function dawn_fountain() {
  const m = new Model('dawn_fountain', { height: 200, dark: 0.68, light: 1.06 });
  m.materials(DAWN);
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, 176, 0]);
  m.piece('core', 4, 900);
  m.part({ mat: 'old', k: 2 }, [['root', cyl([0, 0, 0], [0, 12, 0], 98, 94, 3)], ['root', cyl([0, 8, 0], [0, 118, 0], 15, 9, 2)]]);
  masonry(m, { mat: 'white', tone: '#e0d6bc', r0: 97, r1: 95, y0: 0, y1: 26, rows: 2, n: 18, depth: 14, seed: 51 });
  m.geo({ mat: 'white', bone: 'root' }, turned([90, 32, 99, 31, 101, 27, 95, 25, 86, 26, 86, 30], 36), turned([44, 82, 49, 81, 46, 74, 22, 64, 12, 54, 12, 50], 28), turned([24, 124, 28, 123, 26, 117, 12, 110, 8, 104], 24), turned([14, 20, 20, 18, 26, 14, 26, 10], 20));
  m.geo({ mat: 'gold', bone: 'root' }, ringOf(47, 78, 3, 4, 28), ringOf(26, 120, 2.6, 4, 24), ringOf(12, 48, 6, 6, 16), turnedAt([0, 34, 4, 22, 9, 12, 7, 2, 11, 0], 122, 12));
  m.geo({ mat: 'water', bone: 'root' }, turnedAt([0, 0, 88, 0], 25, 36), turnedAt([0, 0, 45, 0], 80, 28), turnedAt([0, 0, 25, 0], 122, 24));
  // curtains of water
  m.geo({ mat: 'water', bone: 'root' }, ...around(8, (a) => blade([[sin(a) * 46, 80, cos(a) * 46], [sin(a) * 58, 72, cos(a) * 58], [sin(a) * 64, 46, cos(a) * 64], [sin(a) * 65, 25, cos(a) * 65]], [5, 7, 7, 9], 1.6, { up: [sin(a), 1, cos(a)], n: 8 })), ...around(6, (a) => blade([[sin(a) * 25, 122, cos(a) * 25], [sin(a) * 33, 114, cos(a) * 33], [sin(a) * 36, 80, cos(a) * 36]], [4, 5, 6], 1.4, { up: [sin(a), 1, cos(a)], n: 7 })));
  m.geo({ mat: 'sun', bone: 'gem' }, place(shard(26, 9, { sides: 8, seed: 3 }), { at: [0, 172, 0] }), place(shard(18, 9, { sides: 8, seed: 3 }), { at: [0, 172, 0], rot: [180, 0, 0] }));
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2;
    const at = (r, y) => [sin(a) * r, y, cos(a) * r];
    m.geo({ mat: 'white', bone: 'root' }, place(turned([0, 66, 5, 62, 8, 54, 5, 50, 6, 20, 10, 12, 11, 0], 10), { at: at(104, 0) }));
    m.geo({ mat: 'glass', bone: 'root' }, place(turned([0, 13, 5, 8, 6, 0, 0, -5], 8, { crease: 60 }), { at: at(104, 72) }));
    m.geo({ mat: 'leaf', bone: 'root' }, ...around(7, (b) => blade([at(104, 48), [at(104, 0)[0] + sin(b) * 9, 52, at(104, 0)[2] + cos(b) * 9], [at(104, 0)[0] + sin(b) * 14, 40, at(104, 0)[2] + cos(b) * 14]], [2, 4.6, 0.2], 1, { up: [0, 1, 0.1], n: 3 })));
  }
  Object.assign(m.info, { rig: 'prop', bob: 4, turn: 30, tip: [0, 176, 0], tipBone: 'gem', top: 214, light: [130, 220, 255], lightY: 80 });
  return m;
}
export function dusk_fountain() {
  const m = new Model('dusk_fountain', { height: 200, dark: 0.72, light: 1.12 });
  m.materials(DUSK);
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, 168, 0]);
  const rng = random(15);
  m.piece('core', 3.6, 1900);
  m.part({ mat: 'dark', k: 2 }, [['root', cyl([0, 0, 0], [0, 12, 0], 98, 94, 3)]]);
  m.part({ mat: 'stone' }, [...around(9, (a, i) => ['root', crag([sin(a) * 100, 44 + (i % 3) * 16, cos(a) * 100], -6, 20, 5, rng, a)]), ...around(5, (a, i) => ['root', crag([sin(a) * 17, 88 + (i % 2) * 18, cos(a) * 17], 0, 20, 5, rng, a)])]);
  masonry(m, { mat: 'stone', tone: '#554d61', r0: 96, r1: 92, y0: 0, y1: 27, rows: 2, n: 15, depth: 14, seed: 52 });
  m.geo({ mat: 'iron', bone: 'root' }, ringOf(86, 24, 9, 7, 15), turned([46, 78, 52, 76, 44, 64, 20, 54, 12, 50], 9, { crease: 20 }));
  m.geo({ mat: 'lava', bone: 'root' }, turnedAt([0, 0, 87, 0], 23, 30), turnedAt([0, 0, 46, 0], 74, 9), ...around(5, (a) => blade([[sin(a) * 48, 75, cos(a) * 48], [sin(a) * 57, 66, cos(a) * 57], [sin(a) * 61, 42, cos(a) * 61], [sin(a) * 61, 23, cos(a) * 61]], [6, 7, 6, 10], 2.4, { up: [sin(a), 1, cos(a)], n: 8 })));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2 + 0.5;
    const at = (r, y, d = 0) => [sin(a + d) * r, y, cos(a + d) * r];
    m.geo({ mat: 'thorn', bone: 'root' }, strand([at(16, 74), at(34, 104), at(36, 142, 0.14), at(18, 186, 0.3), at(7, 200, 0.4)], [7, 6.4, 5, 2.6, 0.2], { sides: 7, n: 15 }));
  }
  m.geo({ mat: 'ember', bone: 'gem' }, place(shard(26, 10, { sides: 6, seed: 9 }), { at: [0, 150, 0] }), place(shard(22, 10, { sides: 6, seed: 9 }), { at: [0, 150, 0], rot: [180, 0, 0] }));
  Object.assign(m.info, { rig: 'prop', bob: 4, turn: -30, tip: [0, 150, 0], tipBone: 'gem', top: 220, light: [255, 120, 50], lightY: 60 });
  return m;
}

export const dawn_tower1 = () => dawnTower(1);
export const dawn_tower2 = () => dawnTower(2);
export const dawn_tower3 = () => dawnTower(3);
export const dawn_tower4 = () => dawnTower(4);
export const dusk_tower1 = () => duskTower(1);
export const dusk_tower2 = () => duskTower(2);
export const dusk_tower3 = () => duskTower(3);
export const dusk_tower4 = () => duskTower(4);

/** What is left when one of them falls. */
function ruin(id, mats, stone, seed) {
  const m = new Model(id, { height: 90, dark: 0.7 });
  m.materials(mats);
  m.bone('root', null, [0, 0, 0]);
  const rng = random(seed);
  m.piece('core', 3, 1500);
  m.part({ mat: 'old', k: 1 }, [['root', cyl([0, 0, 0], [0, 9, 0], 70, 64, 2)], ...around(7, (a, i) => ['root', facet(ell([sin(a) * (22 + rng() * 26), 8, cos(a) * (22 + rng() * 26)], [15 + rng() * 9, 9 + rng() * 10, 14 + rng() * 9]), 12, 0.3, rng)])]);
  masonry(m, { mat: 'stone', tone: stone, r0: 46, r1: 44, y0: 8, y1: 66, rows: 4, n: 10, depth: 11, seed, skip: (a, t) => t > 0.24 + 0.62 * (0.5 + 0.5 * sin(a * 1.5 + seed)) });
  for (let i = 0; i < 16; i++) {
    const a = rng() * PI * 2;
    const r = 30 + rng() * 58;
    const k = 0.8 + rng() * 0.3;
    m.geo({ mat: 'stone', bone: 'root', color: () => rgb(stone).map((v) => v * k) }, place(block([6 + rng() * 6, 5 + rng() * 4, 5 + rng() * 5], 1.3), { at: [sin(a) * r, 5 + rng() * 4, cos(a) * r], rot: [rng() * 80, rng() * 360, rng() * 60] }));
  }
  m.info.rig = 'prop';
  m.info.top = 90;
  return m;
}
export const dawn_ruin = () => ruin('dawn_ruin', DAWN, '#c4b99e', 5);
export const dusk_ruin = () => ruin('dusk_ruin', DUSK, '#4d4558', 8);

