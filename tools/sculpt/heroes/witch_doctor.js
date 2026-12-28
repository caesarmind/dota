// Witch Doctor: a very old bog frog who has cured everything at least once, sometimes on purpose. A toadstool for a hat, as wide as a table and
// bright enough to warn anybody with eyes; a coat that is more patch than cloth; casks and flasks on a rope; and a crooked staff with a turnip
// lantern on it, whose face he carved himself and which has been looking back ever since.
import { add, arms, around, bead, cuff, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, earcut, place, sheet, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { ball, box, cap, cut, cyl, ell } from '../sdf.js';

const { sin, cos, PI, abs, max, min, floor } = Math;
const DEG = 180 / PI;

/**
 * A turnip with a face cut into it and a green light inside, radius r, its middle at c. It looks along -y and its top is at +z (that is forward
 * for a staff held upright). rot: turned like this around its middle; [-90, 0, 0] makes it look along +z, with its top at +y.
 */
export function lantern(m, bone, c, r, { turnip = 'turnip', blush = 'blush', wisp = 'wisp', leaf = 'moss', rot = null } = {}) {
  const at = (x, y, z) => [x * r, y * r, z * r];
  const geo = (o, ...list) => m.geo({ ...o, bone }, ...list.map((g) => place(g, { at: c, rot })));
  geo({ mat: turnip, color: (u, v) => (v < 0.4 ? blush : turnip) }, place(turned([0, 0.86, 0.3, 0.9, 0.7, 0.72, 0.98, 0.3, 1.02, -0.1, 0.86, -0.5, 0.5, -0.84, 0.16, -1.02, 0.05, -1.5], 22, { crease: 60, wave: (a) => 1 + sin(a * 5) * 0.025 }), { rot: [90, 0, 0], s: r }));
  // eyes that lean towards each other, a nose, a grin full of teeth
  const cutout = (pts) => {
    const pos = pts.flatMap(([x, z]) => at(x, -Math.sqrt(max(0.05, 1.12 - x * x - z * z)), z));
    return { pos, tri: earcut(pts.flat()), uv: new Array(pts.length * 2).fill(0), crease: 80 };
  };
  geo({ mat: wisp }, ...[1, -1].map((s) => cutout([[0.14, 0.12], [0.24, 0.36], [0.44, 0.5], [0.66, 0.52], [0.66, 0.26], [0.46, 0.08]].map(([x, z]) => [x * s, z]))));
  geo({ mat: wisp }, cutout([[-0.09, -0.08], [0.09, -0.08], [0, 0.08]]), cutout([[-0.74, -0.04], [-0.52, -0.2], [-0.4, -0.16], [-0.34, -0.3], [-0.2, -0.24], [-0.1, -0.34], [0.1, -0.34], [0.2, -0.24], [0.34, -0.3], [0.4, -0.16], [0.52, -0.2], [0.74, -0.04], [0.62, -0.38], [0.4, -0.54], [0.32, -0.46], [0.14, -0.62], [0, -0.52], [-0.14, -0.62], [-0.32, -0.46], [-0.4, -0.54], [-0.62, -0.38]]));
  geo({ mat: leaf }, ...around(5, (a, i) => blade([at(sin(a) * 0.1, cos(a) * 0.1, 0.84), at(sin(a) * 0.42, cos(a) * 0.42, 1.24 + (i % 2) * 0.16), at(sin(a) * 0.86, cos(a) * 0.86, 1.3 + (i % 2) * 0.2)], [r * 0.14, r * 0.24, r * 0.03], r * 0.08, { up: [sin(a), cos(a), 0.3], n: 5 })));
}

/** A cask of the kind he throws, 17 units long along +y, its middle at the origin. T: where it goes (see place). */
export function cask(m, bone, T, { stave = 'stave', seam = 'wood', iron = 'iron', bung = 'potion' } = {}) {
  m.geo({ mat: stave, bone, color: (u) => ((u * 10) % 1 < 0.13 ? seam : stave) }, place(turned([0, 8.4, 5.4, 8.4, 6, 7.8, 7.6, 3, 7.9, 0, 7.6, -3, 6, -7.8, 5.4, -8.4, 0, -8.4], 20, { crease: 34 }), T));
  m.geo({ mat: iron, bone }, ...[5, -5].map((y) => place(place(turned([6.6, 1.2, 7.9, 1, 7.9, -1, 6.6, -1.2], 20), { at: [0, y, 0] }), T)));
  m.geo({ mat: bung, bone }, place(turned([0, 9.4, 1.5, 9, 1.7, 8], 8), T));
}

/** A small toadstool, foot at p, leaning along d. */
function toadstool(m, bone, p, r, rot = [0, 0, 0]) {
  const T = { at: p, rot, s: r };
  m.geo({ mat: 'stalk', bone }, place(turned([0.2, 1.3, 0.24, 0.6, 0.34, 0, 0, -0.1], 9, { crease: 60 }), T));
  m.geo({ mat: 'cap', bone, color: (u, v) => (v > 0.72 ? 'gill' : 'cap') }, place(turned([0, 2.1, 0.45, 1.98, 0.86, 1.6, 1, 1.14, 0.9, 1.06, 0.2, 1.26], 16, { crease: 50 }), T));
  m.geo({ mat: 'spot', bone }, ...around(4, (a, i) => { const f = 0.62 + (i % 2) * 0.34; return place(place(bead([0, 0, 0], 0.18, 7), { s: [1, 0.4, 1], rot: [f * DEG * 0.9, a * DEG, 0], at: [sin(a) * sin(f) * 0.92, 1.16 + cos(f) * 0.94, cos(a) * sin(f) * 0.92] }), T); }));
}

export default function witchDoctor() {
  const m = new Model('witch_doctor', { height: 132, dark: 0.78 });
  m.materials({
    skin: ['#67ad38', { pat: 'skin', rough: 0.3 }], blotch: ['#3f7f22', { pat: 'skin', rough: 0.32 }], pale: ['#e4ec9a', { pat: 'skin', rough: 0.34 }], sac: ['#f0e27a', { pat: 'skin', rough: 0.24 }], mouth: ['#3a1226', { rough: 0.4 }], tongue: ['#e8628a', { pat: 'skin', rough: 0.25 }],
    iris: ['#ffc21c', { glow: 0.5, rough: 0.04 }], pupil: ['#120e12', { rough: 0.05 }], cap: ['#d61f74', { rough: 0.42, glow: 0.05 }], rim: ['#a8155c', { rough: 0.32 }], spot: ['#fff0dc', { rough: 0.6, glow: 0.08 }], gill: ['#ffd2c4', { pat: 'skin', rough: 0.6 }], groove: ['#d98a8c', { pat: 'skin', rough: 0.7 }], stalk: ['#f6e6cc', { pat: 'skin', rough: 0.6 }],
    coat: ['#6b4a9a', { pat: 'cloth' }], dark: ['#3d2a5c', { pat: 'cloth' }], ochre: ['#d8922e', { pat: 'cloth' }], teal: ['#2f9a94', { pat: 'cloth' }], brick: ['#b84a3a', { pat: 'cloth' }], thread: ['#f2e2c0', { pat: 'cloth' }], rope: ['#c9a666', { pat: 'cloth' }],
    wood: ['#7a5636', { pat: 'wood' }], stave: ['#a8713c', { pat: 'wood' }], iron: ['#6b6f7c', { pat: 'metal', rough: 0.35, metal: 0.9 }], bone: ['#f0e6cc', { pat: 'bone', rough: 0.4 }], cork: ['#a9825a', { pat: 'wood' }], brew: ['#8dff3a', { glow: 0.8, rough: 0.08 }], tonic: ['#ffb02e', { glow: 0.65, rough: 0.08 }], potion: ['#ff5ab4', { glow: 0.7, rough: 0.08 }],
    turnip: ['#f2e6cf', { pat: 'skin', rough: 0.45 }], blush: ['#a83f8a', { pat: 'skin', rough: 0.4 }], wisp: ['#a4ff4a', { glow: 1 }], moss: ['#5a9a2c', { pat: 'leaf' }], gold: ['#e0b04a', { pat: 'metal', rough: 0.28, metal: 0.92 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 52, torso: 37, neck: -1, shoulder: 15, upper: 25, fore: 25, hipW: 11, lean: 15, foot: 6 });
  const h = m.j('head');
  m.bone('jaw', 'head', add(h, 0, 2, 0));
  m.bone('sac', 'jaw', add(h, 0, -4, 7));
  const [A, E, H, S, F] = ['armL', 'foreL', 'handL', 'shinL', 'footL'].map((j) => m.j(j));

  // --- the frog: narrow shoulders, a belly, thighs that could still jump over a house
  m.piece('body', 1, 5000);
  torso(m, { mat: 'skin', chest: [13.6, 13, 11.4], waist: [13, 12, 11.4], hips: [13.4, 9.6, 11], neck: 8.4, belly: [12.4, 12, 8.6] });
  m.paint('pale', ell([0, 66, 20], [9.4, 26, 14]), { on: ['skin'] });
  arms(m, { mat: 'skin', r: [6.6, 5, 4.2, 4.7, 3.4] });
  fists(m, { mat: 'skin', s: 1, side: 'R' });
  legs(m, { mat: 'skin', r: [10.4, 9.8, 5.8, 5.6, 3.6] });
  m.part({ mat: 'skin', k: 2.4 }, [['handL', ell(add(H, 2.6, -3, 0.6), [4.6, 4.6, 5.4])], ...[[4.6, -14.6, 9.4], [7.6, -16.6, 3], [7.8, -15.6, -4], [-1.4, -9.4, 10]].flatMap(([x, y, z]) => [['handL', cap(add(H, 2.6, -4.4, z * 0.3), add(H, x, y, z), 2.1, 1.5)], ['handL', ball(add(H, x, y, z), 2.6)]])]);
  // feet: three long toes with a web between them
  const toes = [[-7.6, 17], [1.4, 22], [10.6, 18]];
  m.part({ mat: 'skin', sym: true, k: 2.2 }, [['footL', ell(add(F, 0.6, -1.4, 1), [5, 4.4, 7])], ...toes.flatMap(([x, z]) => [['footL', cap(add(F, x * 0.2, -2.4, 3), add(F, x, -4, z), 2.5, 1.7)], ['footL', ball(add(F, x, -3.8, z), 2.5)]])]);
  for (const [p, q] of [[toes[0], toes[1]], [toes[1], toes[2]]]) m.geo({ mat: 'pale', bone: 'footL', sym: true }, sheet(4, 5, (u, v) => { const [a, b] = [add(F, p[0] * (0.2 + v * 0.74), -3.6, 3 + (p[1] - 4) * v), add(F, q[0] * (0.2 + v * 0.74), -3.6, 3 + (q[1] - 4) * v)]; const c = seg(a, b, u); return [c[0], c[1] + sin(u * PI) * 1.2 * v, c[2] - sin(u * PI) * 3.4 * v]; }, 0.7));
  // blotches, like ink on a wet page
  for (const [x, y, z, r] of [[24, 72, 6, 4.4], [31, 64, 12, 3.4], [42, 51, 5, 3.6], [15, 36, 10, 5], [18, 27, 5, 3.4], [21, 38, 0, 4.6], [16, 16, 6, 2.8]]) m.paint('blotch', ell([x, y, z], [r, r * 1.3, r * 1.2]), { on: ['skin'], sym: true });

  // --- the coat: open in front, no two patches the same
  m.over('torso', 'coat', 1.7, cut(box([0, 76, 4], [32, 23, 40], 3), box([0, 70, 30], [5.4, 40, 18], 2)));
  m.part({ mat: 'coat', sym: true, k: 1.4 }, [['armL', cyl(seg(A, E, -0.04), seg(A, E, 0.86), 8.2, 7.8, 1.4)]]);
  m.geo({ mat: 'dark', bone: 'armL', sym: true }, cuff(A, E, 0.84, 8, 1.9, 1.3, 18));
  // u: from his left knee around the back to the right one, v: from the belt down, lift: above the cloth
  const tails = (u, v, lift = 0) => {
    const a = PI * (0.3 + u * 1.4);
    const w = 1 + (sin(a * 7) * 2.2 * v) / 20;
    const hem = v > 0.99 ? abs(sin(a * 10.5 + 1) * cos(a * 5)) * 7 : 0;
    return [sin(a) * ((15 + 9.4 * v ** 1.1) * w + lift), 57 - v * 34 + hem, -1 + cos(a) * ((13.4 + 13.6 * v ** 1.1) * w + lift)];
  };
  const hang = (v, x) => ({ hips: 1 - v * 0.16, [x > 0 ? 'legL' : 'legR']: v * 0.16 });
  m.geo({ mat: 'coat', weights: (u, v, p) => hang(v, p[0]), color: (u, v) => (v > 0.93 || u < 0.03 || u > 0.97 ? 'dark' : 'coat') }, sheet(60, 14, tails, 1.5, { crease: 60 }));
  for (const [a, b, mat, w, l, slope] of [[0.13, 0.4, 'ochre', 0.052, 0.13, 0.02], [0.27, 0.68, 'teal', 0.05, 0.12, -0.03], [0.44, 0.38, 'brick', 0.044, 0.13, 0.03], [0.58, 0.7, 'ochre', 0.05, 0.12, 0.02], [0.75, 0.42, 'teal', 0.052, 0.14, -0.02], [0.9, 0.7, 'brick', 0.046, 0.12, 0.03]]) {
    const on = (x, y, lift) => tails(a + x * w + y * slope, b + y * l + x * slope, lift);
    m.geo({ mat, weights: (u, v, p) => hang(b, p[0]) }, sheet(5, 5, (u, v) => on(u * 2 - 1, v * 2 - 1, 1.3), 0.7));
    m.geo({ mat: 'thread', weights: (u, v, p) => hang(b, p[0]) }, ...[-0.6, 0, 0.6].flatMap((o) => [[[-1.25, o], [-0.72, o + 0.08]], [[0.72, o], [1.25, o - 0.08]], [[o, -1.25], [o + 0.08, -0.72]], [[o, 0.72], [o - 0.08, 1.25]]]).map(([p, q]) => strand([on(...p, 1.6), on(...q, 1.9)], [0.45, 0.45], { sides: 4, n: 2 })));
  }
  for (const [x, y, z, mat, rot] of [[-9, 80, 17.6, 'teal', [-10, -26, 8]], [10.4, 72, 16.4, 'brick', [0, 32, -6]], [2, 84, -11.4, 'ochre', [20, 184, 5]]]) {
    const T = { at: [x, y, z], rot };
    m.geo({ mat, bone: 'chest', color: (u, v) => mat }, place(blade([[0, -4.4, 0], [0, 4.4, 0]], [4.6, 4.6], 1.2, { up: [0, 0, 1], n: 2 }), T));
    m.geo({ mat: 'thread', bone: 'chest' }, ...[-3, 0, 3].map((o) => place(strand([[-4.8, o, 0.7], [-3, o + 0.6, 1]], [0.4, 0.4], { sides: 4, n: 2 }), T)));
  }

  // --- the rope around the belly and what hangs on it
  m.geo({ mat: 'rope', bone: 'hips' }, ...[0, 1].map((i) => place(hoop([0, 0, 0], 15.8, 1.6, { segs: 30, s: [1, 1, 0.9] }), { at: [0, 55.4 + i * 2.8, 1.4], rot: [2 - i * 3, 0, i * 3] })), strand([[7, 56, 14.4], [9, 50, 16.6], [8, 43, 17.4]], [1.4, 1.2, 1.6], { sides: 6, n: 6 }));
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.9 || u < 0.12 || u > 0.88 ? 'gold' : 'team') }, sheet(5, 9, (u, v) => [(u - 0.5) * (12 + v * 3), 56 - v * 38 - (0.5 - abs(u - 0.5)) * v * 7, 15.8 + v * 7 + sin(v * PI) * 3], 1));
  // the medicine: on a strap across the chest, out of the way of his knees
  const strap = [[-13.4, 86, 10], [-9.6, 81, 19.4], [-2, 74, 23], [6.4, 66.6, 22.6], [12.6, 60, 17.6], [15.6, 56, 9]];
  m.geo({ mat: 'dark', bone: 'chest' }, strand(strap, [1.9, 1.9], { sides: 6, flat: 0.4, up: [0, 0.3, 1], n: 18 }));
  for (const [[x, y, z], mat, k] of [[[-6.6, 78.6, 23], 'brew', 0.74], [[1, 71.6, 25.2], 'potion', 0.7], [[8.6, 64.6, 23.4], 'tonic', 0.78]]) {
    const o = { at: [x, y - 3, z], s: k };
    m.geo({ mat, bone: 'chest' }, place(turned([1.3, 6.4, 1.3, 4.6, 3.6, 2.4, 4.2, -1.6, 3.4, -4.6, 0, -5.2], 12, { crease: 60 }), o));
    m.geo({ mat: 'cork', bone: 'chest' }, place(turned([0, 8.6, 1.6, 8.4, 1.6, 6, 0, 6], 8), o));
  }
  // the casks: two on the back of the belt
  for (const s of [1, -1]) cask(m, 'hips', { at: [s * 13.4, 50, -15], rot: [0, s * -28, 86], s: 1.02 });
  // a string of odds and ends around the neck
  const N = (a) => [sin(a) * 13.4, 84 - cos(a) * 9 - 2, 10 + cos(a) * 13.6];
  m.geo({ mat: 'rope', bone: 'chest' }, strand(around(13, N, -1.7, 1.7), [0.7, 0.7], { sides: 5, n: 24 }));
  around(7, (a, i) => { const p = N(a); if (i % 2) m.geo({ mat: 'bone', bone: 'chest' }, strand([add(p, 0, 0.6, 0.6), add(p, 0, -3, 1.6), add(p, 0.6, -7, 1.2)], [1.5, 1.3, 0.2], { sides: 6, n: 5 })); else m.geo({ mat: ['ochre', 'teal', 'brick', 'gold'][i / 2], bone: 'chest' }, bead(add(p, 0, -0.6, 0.8), 1.9, 8)); }, -1.15, 1.15);

  // --- the head: wide, flat and mostly mouth
  m.piece('head', 0.8, 4200);
  m.part({ mat: 'skin', k: 4, detail: 1.5, name: 'skull' }, [
    ['head', ell(add(h, 0, 6.4, 1), [15.4, 9, 13])], ['head', ell(add(h, 0, 5, 9), [12.8, 5.8, 9])], ['head', ball(add(h, 8.8, 13, 4.6), 6)], ['head', ball(add(h, -8.8, 13, 4.6), 6)], ['neck', cap([0, 80, 9], add(h, 0, 2, -2), 12, 12)],
  ]);
  for (const [x, y, z, r] of [[5, 15, -5, 3.6], [-9, 12, -6, 4.4], [0, 13, 4, 2.6], [13.6, 7, 0, 3], [-14, 8, 3, 2.8]]) m.paint('blotch', ell(add(h, x, y, z), [r, r, r * 1.3]), { on: ['skin'] });
  m.part({ mat: 'pale', k: 3, detail: 1.3 }, [['jaw', ell(add(h, 0, 0.2, 4.6), [14.4, 4.4, 11.8])], ['jaw', ell(add(h, 0, -0.4, 9.4), [11, 3.8, 7.6])]]);
  m.part({ mat: 'mouth', detail: 1.1 }, [['jaw', ell(add(h, 0, 3, 5.4), [12.8, 2.6, 11])]]);
  m.part({ mat: 'tongue', k: 1.4, detail: 1.1 }, [['jaw', ell(add(h, 0, 4.4, 8), [6.4, 1.9, 8.4])]]);
  m.part({ mat: 'sac', k: 2, detail: 1.1 }, [['sac', ell(add(h, 0, -5, 8), [9, 6.4, 7.6])]]);
  m.geo({ mat: 'mouth', bone: 'head' }, strand([add(h, -15, 6.2, 1.6), add(h, -13.4, 3, 8), add(h, -8, 1.8, 15.4), add(h, 0, 2.6, 18.4), add(h, 8, 1.8, 15.4), add(h, 13.4, 3, 8), add(h, 15, 6.2, 1.6)], [0.6, 1, 1.05, 1, 1.05, 1, 0.6], { sides: 6, n: 26 }));
  m.geo({ mat: 'bone', bone: 'jaw' }, ...[[5.4, 16.2, 1.3], [-3.6, 17.2, 1]].map(([x, z, r]) => strand([add(h, x, 1, z), add(h, x, 3.6, z + 0.9), add(h, x, 6 + r, z + 0.6)], [r, r, 0.2], { sides: 6, n: 4 }))); // the last two teeth of a frog who never had any
  m.geo({ mat: 'mouth', bone: 'head' }, ...[2.4, -2.4].map((x) => bead(add(h, x, 9.2, 16.4), 0.85, 6)));
  for (const s of [1, -1]) {
    const c = add(h, s * 9.8, 13.8, 6.6);
    m.geo({ mat: 'iris', bone: 'head' }, bead(c, 5.4, 16));
    m.geo({ mat: 'pupil', bone: 'head' }, place(bead([0, 0, 0], 1, 10), { at: add(c, s * 1.5, 0.3, 4.4), rot: [0, s * 20, 0], s: [2.7, 1.25, 1.3] }));
    // heavy lids, one of them always half shut
    m.geo({ mat: 'blotch', bone: 'head' }, place(turned([0, 6.3, 3.2, 5.5, 5.4, 3.3, 6.2, s > 0 ? 1.4 : 0, 5.7, s > 0 ? 1.2 : -0.2], 16, { crease: 70 }), { at: c, rot: [s > 0 ? -22 : 2, 0, s * -14] }));
  }

  // --- the hat
  const T = { at: add(h, 0, 17.6, -7.4), rot: [-27, 0, 5] };
  const on = (x) => place(x, T);
  const R = [[0, 23], [7.4, 22.2], [15, 19.4], [22, 14.2], [27.2, 7.2], [30, 0.4], [30.2, -2.8]]; // the outside, from the top to the rim
  const lump = (a) => 1 + sin(a * 3 + 1) * 0.024 + sin(a * 5) * 0.012;
  m.geo({ mat: 'cap', bone: 'head', color: (u, v) => (v > 0.88 ? 'rim' : 'cap') }, on(turned(R.flat(), 52, { crease: 75, wave: lump })));
  m.geo({ mat: 'gill', bone: 'head', color: (u) => (floor(u * 104 + 0.5) % 2 ? 'groove' : 'gill') }, on(turned([30.2, -2.8, 28.6, -4.2, 22, -1.2, 13, 1.4, 8, 1.6], 104, { crease: 70, wave: lump })));
  m.geo({ mat: 'stalk', bone: 'head' }, on(turned([10.4, 1.6, 11, -2, 12.6, -5.4], 24)), on(turned([11, 0, 15, -2.6, 17.4, -6.4, 16.4, -6.8, 11.4, -3.4], 30, { crease: 50, wave: (a, v) => 1 + sin(a * 9) * 0.05 * v })));
  m.geo({ mat: 'team', bone: 'head' }, on(turned([11.6, -3.4, 13.6, -4, 14.6, -7, 13, -7.6], 26)));
  // warts: every one lies flat on the cap
  for (const [a, t, r] of [[0.5, 0.2, 4.6], [2.3, 0.26, 3.6], [4.3, 0.24, 4.2], [0, 0.52, 3.8], [0.95, 0.6, 5.2], [1.8, 0.5, 3.4], [2.75, 0.62, 5], [3.6, 0.52, 3.6], [4.6, 0.6, 5.4], [5.5, 0.54, 3.8], [0.45, 0.8, 3.2], [1.4, 0.82, 3.8], [2.25, 0.8, 3], [3.2, 0.82, 3.9], [4.05, 0.8, 3], [5.1, 0.82, 3.6], [5.95, 0.8, 3.4]]) {
    const q = t * (R.length - 1);
    const i = min(R.length - 2, floor(q));
    const [r0, y0] = R[i]; const [r1, y1] = R[i + 1];
    const [rr, y] = [r0 + (r1 - r0) * (q - i), y0 + (y1 - y0) * (q - i)];
    const tilt = Math.atan2(y0 - y1, r1 - r0) * DEG;
    m.geo({ mat: 'spot', bone: 'head' }, on(place(turned([0, 0.34, 0.6, 0.28, 0.94, 0.1, 1, -0.12], 10, { crease: 70, wave: (b) => 1 + sin(b * 3 + a * 7) * 0.09 }), { at: [sin(a) * rr * lump(a), y, cos(a) * rr * lump(a)], rot: [tilt, a * DEG, 0], s: r })));
  }
  // relatives of the hat grow on his shoulder and his back
  toadstool(m, 'padL', add(A, 1, 6.4, -2), 4.6, [-8, 0, -16]);
  toadstool(m, 'padL', add(A, 6.6, 5, 2.4), 3, [16, 0, -34]);
  toadstool(m, 'chest', [-7, 84, -4], 4, [-34, 0, 14]);
  m.part({ mat: 'moss', k: 1 }, [['padL', ell(add(A, 2.6, 5.4, -0.6), [8, 3.4, 7], [0, 0, -20])]]);

  // --- the staff: a branch with a mind of its own, and the lantern in its crook
  const w = m.j('weaponR');
  const st = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([st(0.6, 0, -47), st(-1.4, 0.8, -30), st(0.8, -0.6, -12), st(0, 0, 4), st(-1, 1, 20), st(1, 3, 34), st(0.4, 8, 46), st(0, 6, 60), st(0, -4, 67), st(0, -13, 63), st(0, -15, 57)], [1.7, 2, 2.2, 2.1, 2.3, 2.4, 2.6, 2.4, 2, 1.5, 0.5], { sides: 8, n: 44 }), strand([st(0, 1, 22), st(4, 4, 28), st(7, 4, 36)], [1.5, 1, 0.2], { sides: 5, n: 5 }), strand([st(0.4, 7, 45), st(-3, 12, 50), st(-3.6, 13, 57)], [1.6, 1, 0.2], { sides: 5, n: 5 }));
  m.geo({ mat: 'rope', bone: 'weaponR' }, ...[-3.6, -1.2, 1.2, 3.6].map((z) => place(hoop([0, 0, 0], 2.5, 0.8, { segs: 10 }), { at: st(0, 0, 12 + z), rot: [90, 0, 0] })), strand([st(0, -12.6, 63), st(0, -10.6, 59.4)], [0.6, 0.6], { sides: 5, n: 2 }));
  lantern(m, 'weaponR', st(0, -8.4, 47.6), 9.2);
  // beads on a string, a bell, a ribbon
  for (const [x, l, mat] of [[2.6, 13, 'teal'], [-2.6, 10, 'ochre']]) {
    const p = st(x, 7.4, 44);
    m.geo({ mat: 'rope', bone: 'weaponR' }, strand([p, add(p, x * 0.6, 2.4, -l * 0.5), add(p, x * 0.7, 2.8, -l)], [0.45, 0.45], { sides: 4, n: 4 }));
    m.geo({ mat, bone: 'weaponR' }, ...[0.45, 0.72].map((t) => bead(add(p, x * 0.64, 2.6, -l * t), 1.5, 7)));
    m.geo({ mat: 'gold', bone: 'weaponR' }, place(turned([0, 1.6, 1.2, 1.2, 1.7, -0.6, 2.4, -1.6, 0, -1.4], 9, { crease: 50 }), { at: add(p, x * 0.7, 2.8, -l - 1), rot: [90, 0, 0] }));
  }
  Object.assign(m.info, { stance: 'croak', tip: st(0, -8.4, 48), top: 134, stride: 1, light: [150, 255, 90], lightY: 40, wide: 48 });
  return m;
}
