// Wraith King: all that is left of him is what he wore. A crown that floats above two cold eyes, a robe of state with nobody inside, gauntlets
// that hang in the air and a sword too heavy for the living. Below the belt the cloth turns into mist; he has no feet and needs none.
import { add, around, bead, cuff, fists, hoop, seg } from '../anatomy.js';
import { blade, block, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cyl, ell, half, smoothOutline } from '../sdf.js';

const { sin, cos, PI, abs, max } = Math;
const rnd = (i) => (((sin(i * 91.7) * 43758.5453) % 1) + 1) % 1;

export default function tallow() {
  const m = new Model('tallow', { height: 164, dark: 0.8 });
  m.materials({
    robe: ['#6e1c3e', { pat: 'cloth' }], wine: ['#3c0f28', { pat: 'cloth' }], ermine: ['#cbc5bd', { pat: 'fur', rough: 0.8 }], spot: ['#2a2430', { pat: 'fur' }], gold: ['#f3bd42', { pat: 'metal', rough: 0.2, metal: 0.95 }], old: ['#a8792c', { pat: 'metal', rough: 0.4, metal: 0.88 }], steel: ['#8d97ab', { pat: 'metal', rough: 0.24, metal: 0.92 }], edge: ['#f1f6ff', { pat: 'metal', rough: 0.1, metal: 0.95 }],
    void: ['#0c0a18', { rough: 0.95 }], mist: ['#9fc4ff', { pat: 'spirit', glow: 0.42 }], haze: ['#5f7fd8', { pat: 'spirit', glow: 0.3 }], eye: ['#c4ecff', { glow: 1 }], rune: ['#86c8ff', { glow: 0.95 }], sapphire: ['#3f8cff', { glow: 0.5, rough: 0.08 }], ruby: ['#ff4560', { glow: 0.35, rough: 0.08 }], grip: ['#3a2230', { pat: 'leather' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 62, torso: 50, neck: 2, shoulder: 24, upper: 28, fore: 27, hipW: 10, lean: 3, foot: 8 });
  chain(m, 'cape', 'chest', [[0, 112, -12], [0, 84, -21], [0, 54, -28], [0, 24, -33]]);
  chain(m, 'tail', 'hips', [[0, 60, 0], [0, 48, -1], [0, 36, -3], [0, 24, -5], [0, 12, -8]]); // the mist below the belt
  m.bone('crown', 'head', [0, 131, 2]);
  const [A, E, H] = ['armL', 'foreL', 'handL'].map((j) => m.j(j));
  const side = (s, p) => (s === 'L' ? p : [-p[0], p[1], p[2]]);

  // --- a doublet that keeps its shape although nobody fills it
  m.piece('body', 1.15, 4600);
  m.part({ mat: 'robe', k: 6, name: 'torso' }, [['chest', ell([0, 100, 1], [23, 17, 14.6])], ['spine', ell([0, 78, 0.6], [16, 16, 12.4])], ['hips', ell([0, 64, 0], [16.4, 9, 13.4])]]);
  m.over('torso', 'wine', 0.9, half(box([0, 86, 12], [6.4, 26, 14], 2), [0, 86, 4], [0, 0, -1]));
  for (const x of [1, -1]) m.over('torso', 'gold', 1.4, half(box([x * 7.4, 86, 12], [0.9, 26, 14], 0.4), [0, 86, 4], [0, 0, -1]));
  m.geo({ mat: 'gold', bone: 'chest' }, ...[97, 89].map((y) => place(slab([0, 3.4, 2.6, 0, 0, -3.4, -2.6, 0], 0.8, { edge: 0.6 }), { at: [0, y, 17.6 - (97 - y) * 0.1] })));
  m.geo({ mat: 'gold', bone: 'spine' }, place(slab([0, 3.4, 2.6, 0, 0, -3.4, -2.6, 0], 0.8, { edge: 0.6 }), { at: [0, 80, 14.4] }));
  // sleeves: wide, cut open, trimmed with ermine; between sleeve and gauntlet there is only light
  m.part({ mat: 'robe', sym: true, k: 3 }, [['armL', ball(add(A, 0, -1), 11)], ['armL', cap(add(A, 1, -2), E, 10, 8.4)], ['foreL', cyl(add(E, 0, 1), seg(E, H, 0.6), 7.6, 12.6, 1.4)]]);
  m.part({ mat: 'void', sym: true }, [['foreL', cyl(seg(E, H, 0.5), seg(E, H, 0.63), 10.4, 11, 0.6)]]);
  m.geo({ mat: 'mist', bone: 'foreL', sym: true }, strand([seg(E, H, 0.5), seg(E, H, 0.8), seg(E, H, 1.04)], [5.4, 3.4, 4.4], { sides: 9, n: 7 }));
  for (const s of ['L', 'R']) {
    const [e, q] = [side(s, E), side(s, H)];
    m.geo({ mat: 'gold', bone: `fore${s}` }, cuff(e, q, 0.6, 12.4, 1.7, 1.2, 22), cuff(e, q, 0.5, 11.4, 0.8, 0.7, 22));
    m.geo({ mat: 'steel', bone: `hand${s}` }, cuff(e, q, 0.93, 7, 4, 1.3, 14));
    m.geo({ mat: 'gold', bone: `hand${s}` }, cuff(e, q, 0.8, 8.2, 1.2, 1.3, 14));
  }
  m.piece('hands', 0.95, 2600);
  fists(m, { mat: 'steel', s: 1.24 });

  // --- the belt, and below it the skirts of the robe: torn, and thinner with every step he took since he died
  m.part({ mat: 'grip' }, [['hips', cyl([0, 60, 0.4], [0, 68, 0.6], 17.2, 16.4, 1.6)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 60.4, 0.4], 17.2, 1), hoop([0, 67.6, 0.6], 16.5, 1), place(turned([0, 3, 4.4, 2.6, 7, 1, 8, -0.4], 6, { crease: 20 }), { at: [0, 64, 16.8], rot: [90, 0, 0] }));
  m.geo({ mat: 'sapphire', bone: 'hips' }, place(turned([0, 2, 1.8, 1.4, 2.8, 0], 6, { crease: 10 }), { at: [0, 64, 19.4], rot: [90, 0, 0], s: 1.3 }));
  const trail = (layer, mat, tip, r0, r1, bottom, folds, start) => m.geo({ mat, weights: (u, v) => chainWeights('tail', 5, v, 'hips'), color: (u, v) => (v > start + sin(u * 41 + layer) * 0.06 ? tip : mat) }, sheet(44, 14, (u, v) => {
    const a = u * PI * 2;
    const w = 1 + sin(a * folds + layer) * 0.09 * v + sin(a * 3 + layer * 2) * 0.05 * v;
    const torn = v > 0.99 ? abs(sin(a * folds * 0.8 + layer)) * 17 + abs(sin(a * 5.3)) * 6 : v > 0.9 ? abs(sin(a * folds * 0.8 + layer)) * 5 : 0;
    const q = v ** 0.8;
    return [sin(a) * (r0 + (r1 - r0) * q) * w, 64 - v * (64 - bottom) + torn, cos(a) * (r0 * 0.84 + (r1 * 0.9 - r0 * 0.84) * q) * w - v * v * 9];
  }, 1.1, { closed: true, crease: 60 }));
  trail(1, 'robe', 'wine', 16.4, 27, 17, 9, 0.72);
  trail(2, 'haze', 'haze', 14, 21, 5, 7, 2);
  trail(3, 'mist', 'mist', 10, 13, -2, 5, 2);
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => chainWeights('tail', 5, v * 0.75, 'hips'), color: (u, v) => (v > 0.92 || u < 0.12 || u > 0.88 ? 'gold' : 'team') }, sheet(6, 10, (u, v) => [(u - 0.5) * (15 - v * 1.5) * s, 63 - v * 41 - (0.5 - abs(u - 0.5)) * v * 11, s * (17.8 + v * 7) - v * v * 6], 1.1));

  // --- the collar of ermine, over it the chain of his office
  for (let r = 0; r < 2; r++) around(20, (a) => {
    const [s, c] = [sin(a), cos(a)];
    const R = 12.4 + r * 6;
    const p = [s * R * 1.32, 118 - r * 4.4 - max(0, c) * 7 - abs(s) * r * 1.6, 1 + c * R * 0.86];
    m.geo({ mat: 'ermine', bone: r === 1 && abs(s) > 0.75 ? (s > 0 ? 'padL' : 'padR') : 'chest' }, blade([p, add(p, s * 5, -2.4, c * 4), add(p, s * 8, -9.6, c * 6)], [5, 6, 1.4], 3.4, { up: [s, 0.8, c], n: 4 }));
    if (Math.round((a * 20) / (PI * 2) + r) % 2) m.geo({ mat: 'spot', bone: r === 1 && abs(s) > 0.75 ? (s > 0 ? 'padL' : 'padR') : 'chest' }, blade([add(p, s * 6.6, -2.6, c * 5.6), add(p, s * 8.4, -5, c * 6.8), add(p, s * 9.2, -8.4, c * 7.2)], [0.9, 1.4, 0.2], 0.9, { up: [s, 0.6, c], n: 3 }));
  });
  around(13, (a, i) => { const p = [sin(a) * 20, 104 - cos(a) * 11 - 2, 8 + cos(a) * 11.4]; m.geo({ mat: i % 2 ? 'gold' : 'old', bone: 'chest' }, place(turned([0, 1.6, 2.2, 1.3, 3, 0, 2.2, -1], 8, { crease: 25 }), { at: p, rot: [70, (a * 180) / PI, 0] })); }, -1.35, 1.35);
  m.geo({ mat: 'gold', bone: 'chest' }, place(turned([0, 1.8, 4.4, 1.5, 6.2, 0, 5, -1.4], 8, { crease: 25 }), { at: [0, 84.6, 20.2], rot: [82, 0, 0] }));
  m.geo({ mat: 'ruby', bone: 'chest' }, place(turned([0, 2.4, 2, 1.7, 3.2, 0], 8, { crease: 15 }), { at: [0, 84.8, 21.8], rot: [82, 0, 0] }));

  // --- the great cloak
  m.geo({ mat: 'robe', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.88 || u < 0.07 || u > 0.93 ? ((Math.floor(u * 25) + Math.floor(v * 40)) % 5 === 0 ? 'spot' : 'ermine') : v > 0.8 ? 'gold' : 'robe') }, sheet(28, 16, (u, v) => {
    const a = (u - 0.5) * (2.5 - v * 0.5);
    return [sin(a) * (21 + v * 21), 112 - v * 92 - abs(u - 0.5) * 8 * (1 - v), -1 - cos(a) * (13 + v * 9) - v * 13 + sin(u * 29) * 1.8 * v];
  }, 1.6));

  // --- the head: darkness with two eyes in it, and a beard of mist
  m.piece('head', 0.85, 1800);
  const h = m.j('head');
  m.part({ mat: 'void', k: 3 }, [['head', ell(add(h, 0, 9, 0), [9, 11, 9.4])], ['neck', cap(add(h, 0, -8, -1), add(h, 0, 2, 0), 9, 7)]]);
  m.part({ mat: 'eye', sym: true, detail: 2 }, [['head', ell(add(h, 4, 10, 8), [2.7, 1.25, 1.8], [0, 24, 16])]]);
  for (const [x, l, z] of [[0, 15, 8], [3.6, 11, 7], [-3.6, 12, 7]]) m.geo({ mat: 'mist', weights: (u, v) => ({ head: 1 - v * 0.4, chest: v * 0.4 }) }, blade([add(h, x * 0.8, 3.4, z), add(h, x * 1.15, -l * 0.4, z + 5), add(h, x * 0.7, -l, z + 7)], [2, 3.2, 0.2], 1.8, { up: [0, 0, 1], n: 6 }));
  around(7, (a) => m.geo({ mat: 'haze', bone: 'head' }, blade([add(h, sin(a) * 8.6, 12, cos(a) * 8.6), add(h, sin(a) * 11.4, 3, cos(a) * 11.4), add(h, sin(a) * 9.6, -7, cos(a) * 11.4 - 2)], [2.6, 3.8, 0.3], 1.4, { up: [sin(a), 0, cos(a)], n: 5 })), 1.7, PI * 2 - 1.7);
  // the crown floats by itself: tall points, stones between them
  const K = add(m.j('crown'), 0, -2, -1);
  const N = 8;
  m.geo({ mat: 'gold', bone: 'crown' }, place(turned([12, 5, 13.4, 4.4, 13.2, 1.6, 13.9, 0.4, 13.4, -0.8, 11.8, -0.8, 11.6, 5], 40, { crease: 32 }), { at: K }), ...around(N, (a) => place(slab(smoothOutline([-4.4, 0, -2.8, 7, -3.4, 10, 0, 19, 3.4, 10, 2.8, 7, 4.4, 0], 2), 0.9, { edge: 0.8 }), { at: add(K, sin(a) * 12.6, 4, cos(a) * 12.6), rot: [9, (a * 180) / PI, 0] })), ...around(N, (a) => bead(add(K, sin(a) * 15.6, 23.6, cos(a) * 15.6), 1.6, 7)));
  m.geo({ mat: 'sapphire', bone: 'crown' }, ...around(N, (a) => place(turned([0, 1.6, 1.4, 1.1, 2.2, 0], 6, { crease: 10 }), { at: add(K, sin(a) * 13.7, 10, cos(a) * 13.7), rot: [82, (a * 180) / PI, 0] })));
  m.geo({ mat: 'ruby', bone: 'crown' }, ...around(N, (a) => bead(add(K, sin(a + PI / N) * 13.7, 2.8, cos(a + PI / N) * 13.7), 1.5, 7)));
  m.geo({ mat: 'mist', bone: 'crown' }, ...around(5, (a, i) => blade([add(K, sin(a) * 6, 0, cos(a) * 6), add(K, sin(a + 0.5) * 7, 10, cos(a + 0.5) * 7), add(K, sin(a + 1.2) * 3, 20 + rnd(i) * 7, cos(a + 1.2) * 3)], [2.4, 3.4, 0.2], 1.4, { up: [sin(a), 0, cos(a)], n: 5 })));

  // --- the sword: along z, its flat side up and down
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  const flat = (pts, t, o = {}) => place(slab(pts, t, o), { at: w, rot: [90, 0, 0] });
  m.geo({ mat: 'steel', bone: 'weaponR', color: (u) => (u < 0.5 ? 'edge' : 'steel') }, flat([-7.4, 13, -5.6, 22, -6.4, 74, 0, 97, 6.4, 74, 5.6, 22, 7.4, 13], 1.7, { edge: 3 }));
  for (const s of [1, -1]) m.geo({ mat: 'rune', bone: 'weaponR' }, ...[24, 35, 46, 57, 68].map((z, i) => place(slab(i % 2 ? [0, -3.6, 1.7, 0, 0, 3.6, -1.7, 0] : [-1.6, -3.4, 0, -1, 1.6, -3.4, 0.7, 0, 1.6, 3.4, 0, 1, -1.6, 3.4, -0.7, 0], 0.5), { at: on(0, s * 1.7, z), rot: [90, 0, 0] })));
  m.geo({ mat: 'gold', bone: 'weaponR' }, strand([on(-19, 0, 17), on(-10, 0, 11.4), on(0, 0, 10.4), on(10, 0, 11.4), on(19, 0, 17)], [1.4, 2.7, 3.4, 2.7, 1.4], { sides: 8, n: 14 }), bead(on(-19.6, 0, 17.4), 2.7, 9), bead(on(19.6, 0, 17.4), 2.7, 9), bead(on(0, 0, -21), 4.2, 10), place(block([4.6, 3, 4], 1), { at: on(0, 0, 11) }));
  m.geo({ mat: 'grip', bone: 'weaponR' }, strand([on(0, 0, -19), on(0, 0, 9)], [2.3, 2.5], { sides: 8, n: 2 }));
  m.geo({ mat: 'sapphire', bone: 'weaponR' }, bead(on(0, 3, 11), 2.2, 8), bead(on(0, -3, 11), 2.2, 8));
  Object.assign(m.info, { stance: 'regal', grip: on(0, 0, -14), tip: on(0, 0, 92), top: 166, float: 6, ghost: 1, light: [130, 180, 255], lightY: 90, show: 0.5, above: 8 });
  return m;
}
