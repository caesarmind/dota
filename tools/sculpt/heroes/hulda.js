// Ogre Magi: an ogre who once won a magic book at dice and has been a wizard ever since. Tusks, a belly like a drum, a pointed hat three
// sizes too small, a robe full of stars that does not close in front, the book on a chain and a tree trunk with candles on it for a wand.
import { add, arms, around, bead, cuff, fists, hoop, legs, links, seg, skirt, torso, touch } from '../anatomy.js';
import { blade, block, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, humanoid } from '../model.js';
import { ball, box, cap, cut, cyl, ell, half } from '../sdf.js';

const { sin, cos, PI, abs } = Math;
const rnd = (i) => (((sin(i * 52.9) * 43758.5453) % 1) + 1) % 1;
const STAR = around(10, (a, i) => { const r = i % 2 ? 0.44 : 1; return [sin(a) * r, cos(a) * r]; }).flat();

export default function hulda() {
  const m = new Model('hulda', { height: 172, dark: 0.76 });
  m.materials({
    skin: ['#d08a4c', { pat: 'skin', rough: 0.5 }], blush: ['#c0603c', { pat: 'skin', rough: 0.5 }], belly: ['#e8b47c', { pat: 'skin', rough: 0.5 }], nail: ['#5a3626', { pat: 'bone' }], tusk: ['#fbf2d8', { pat: 'bone', rough: 0.24 }], gum: ['#7a2f34', {}], eye: ['#fff2a0', { glow: 0.7 }], pupil: ['#1a0f16', {}], hair: ['#3a2430', { pat: 'fur', rough: 0.5 }],
    robe: ['#7b3fa0', { pat: 'cloth' }], plum: ['#4a2468', { pat: 'cloth' }], star: ['#ffd65a', { pat: 'metal', rough: 0.25, metal: 0.6, glow: 0.3 }], gold: ['#eeb33e', { pat: 'metal', rough: 0.24, metal: 0.94 }], leather: ['#7a4a2c', { pat: 'leather' }], dark: ['#38241c', { pat: 'leather' }], page: ['#f6ead0', { pat: 'cloth' }], cover: ['#2f7a74', { pat: 'leather' }],
    bark: ['#7d5c40', { pat: 'wood' }], heart: ['#d9a868', { pat: 'wood' }], iron: ['#60646e', { pat: 'metal', rough: 0.4, metal: 0.88 }], wax: ['#f8efd6', { pat: 'skin', rough: 0.35 }], flame: ['#ffb02e', { glow: 1 }], core: ['#fff6cc', { glow: 1 }], ivory: ['#f8f0dc', { pat: 'bone', rough: 0.3 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 52, torso: 58, neck: -4, shoulder: 31, upper: 31, fore: 30, hipW: 15, lean: 9, foot: 8 });
  Object.assign(m.j('head'), [0, 108, 21]);
  m.bone('jaw', 'head', [0, 106, 24]);
  chain(m, 'hair', 'head', [[1, 142, 12], [3, 154, 8], [8, 164, 2], [14, 170, -4]]); // the tip of the hat
  const [A, E, H, S, F] = ['armL', 'foreL', 'handL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];

  // --- the body
  m.piece('body', 1.4, 6200);
  torso(m, { mat: 'skin', chest: [30, 22, 21], waist: [27, 20, 21], hips: [25, 13, 20], neck: 15, pecs: 6, back: 7, belly: [27, 22, 19] });
  m.paint('belly', ell([0, 74, 40], [21, 24, 22]), { on: ['skin'] });
  m.part({ mat: 'blush', k: 1 }, [['spine', ell([0, 68, 41.4], [2.4, 2.8, 1.6])]]);
  arms(m, { mat: 'skin', r: [15.4, 13, 11, 13.6, 9.6], biceps: 1.2 });
  fists(m, { mat: 'skin', s: 1.72 });
  legs(m, { mat: 'skin', r: [16, 14, 11, 11, 8.6] });
  // bare feet
  m.part({ mat: 'skin', sym: true, k: 3.4 }, [['footL', cap(add(F, 0, 0.6, -4), add(F, 1.6, -2, 11), 9, 8.4)], ...[-7, -2.6, 1.6, 5.6].map((x, i) => ['footL', ball(add(F, 2.6 + x, -4, 19 - i * 1.1), 4.4 - i * 0.4)])]);
  m.geo({ mat: 'nail', bone: 'footL', sym: true }, ...[-7, -2.6, 1.6, 5.6].map((x, i) => place(bead([0, 0, 0], 1, 8), { at: add(F, 2.6 + x, -2.4, 22 - i * 1.3), s: [2.5 - i * 0.2, 1.8, 1.7] })));

  // --- the robe: open over the belly, full of stars
  m.over('torso', 'robe', 1.8, half(box([0, 88, -6], [44, 33, 44], 4), [0, 88, 10], [0, 0, 1]));
  for (const x of [1, -1]) m.over('torso', 'robe', 1.8, half(box([x * 29, 92, 14], [15, 30, 30], 3), [x * 14, 92, 14], [-x, -0.24, 0.1]));
  m.part({ mat: 'robe', sym: true, k: 4 }, [['armL', ball(add(A, 0.6, -0.6), 17)], ['armL', cyl(seg(A, E, 0.1), seg(A, E, 0.96), 15.6, 17.4, 2)]]);
  m.geo({ mat: 'gold', bone: 'armL', sym: true }, cuff(A, E, 0.95, 17.4, 1.7, 1.2, 26));
  skirt(m, { mat: 'robe', top: 62, bottom: 19, r0: [27.6, 24], r1: [36, 33], folds: 9, amp: 2, segs: 60, rows: 9, open: 0.17, hem: 0.9, thick: 1.6 });
  m.meshes.at(-1).color = (u, v) => (v > 0.93 || u < 0.03 || u > 0.97 ? 'gold' : v > 0.84 ? 'plum' : 'robe');
  // stars, sewn on wherever there was room. They follow the surface
  const sew = (bone, p, from, s) => { const c = touch(m, add(p, from[0] * 40, from[1] * 40, from[2] * 40), add(p, -from[0] * 24, -from[1] * 24, -from[2] * 24), 0.5); const yaw = (Math.atan2(from[0], from[2]) * 180) / PI; const pitch = (-Math.asin(from[1]) * 180) / PI; m.geo({ mat: 'star', bone }, place(slab(STAR.map((v) => v * s), 0.8, { edge: 0.5 }), { at: c, rot: [pitch, yaw, 0] })); };
  for (const [x, y, s, n] of [[0, 104, 6.4, 0.3], [-17, 100, 4, 0.36], [17, 98, 4.6, 0.36], [8, 86, 3.8, 0.1], [-10, 84, 4.6, 0.1], [22, 80, 3.4, 0], [-23, 78, 4, 0], [2, 70, 3.8, 0]]) sew(y > 88 ? 'chest' : 'spine', [x, y, 0], [0, n, -Math.sqrt(1 - n * n)], s);
  for (const s of [1, -1]) for (const [t, k, a] of [[0.2, 4.2, 0.9], [0.62, 3.4, 0.3], [0.66, 3.2, 1.7]]) { const p = seg(A, E, t); sew(s > 0 ? 'armL' : 'armR', [p[0] * s, p[1], p[2]], [s * 0.62 * sin(a), 0.62, cos(a) * 0.5].map((v, i, q) => v / Math.hypot(...q)), k); }
  for (const a of [1.2, 1.9, 2.6, 3.4, 4.1, 4.9]) { const q = 0.55 + rnd(a) * 0.2; m.geo({ mat: 'star', bone: a < PI ? 'legL' : 'legR' }, place(slab(STAR.map((v) => v * (3.2 + rnd(a + 2) * 2)), 0.8, { edge: 0.5 }), { at: [sin(a) * (28.6 + 8 * q), 62 - q * 43, cos(a) * (25 + 9 * q)], rot: [-8, (a * 180) / PI, 0] })); }

  // --- the belt under the belly: a buckle, a cloth in the colour of the team, the book, the dice that began it all
  m.part({ mat: 'dark' }, [['hips', cyl([0, 50, 1.4], [0, 59, 2.4], 28.6, 29.4, 2)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, place(slab([-8, -6, 8, -6, 8, 6, -8, 6], 1.6, { edge: 1.4 }), { at: [0, 54, 31.6] }));
  m.geo({ mat: 'dark', bone: 'hips' }, place(slab(STAR.map((v) => v * 4.6), 0.8, { edge: 0.4 }), { at: [0, 54, 33.4] }));
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.9 || u < 0.09 || u > 0.91 ? 'gold' : 'team') }, sheet(7, 8, (u, v) => [(u - 0.5) * (25 - v * 3) * s, 51 - v * 29 - (0.5 - abs(u - 0.5)) * v * 8, s * (29.6 + sin(v * 2) * 3.4) + (s < 0 ? -v * 5 : 0)], 1.4));
  const K = { at: [35, 40, 11], rot: [8, 62, 6] };
  m.geo({ mat: 'cover', bone: 'hips' }, place(block([9.4, 11.4, 1.1], 0.6), { ...K, at: [35, 40, 11] }), place(block([9.4, 11.4, 1.1], 0.6), { ...K, at: [31, 40, 8.6] }));
  m.geo({ mat: 'page', bone: 'hips' }, place(block([8.4, 10.6, 1.7], 0.3), { ...K, at: [33, 40, 9.8] }));
  m.geo({ mat: 'gold', bone: 'hips' }, place(slab(STAR.map((v) => v * 5), 0.7, { edge: 0.4 }), { at: [36.2, 40.4, 11.8], rot: [8, 62, 6] }));
  links(m, { mat: 'iron', bone: 'hips', points: [[25, 55, 16], [31, 55, 14], [34, 51, 10.6]], r: 1.6, wire: 0.6, n: 7 });
  for (const [x, y, z, r] of [[-30, 45, 12, 20], [-33, 38, 7, 60]]) { m.geo({ mat: 'ivory', bone: 'hips' }, place(block([4.2, 4.2, 4.2], 1), { at: [x, y, z], rot: [r, r * 2, 14] })); m.geo({ mat: 'leather', bone: 'hips' }, strand([[x * 0.96, 54, z * 1.1], [x, y + 3, z]], [0.6, 0.6], { sides: 5, n: 2 })); }
  m.geo({ mat: 'gold', bone: 'foreL', sym: true }, cuff(E, H, 0.74, 13, 3, 1.5, 22));

  // --- the head: small eyes, a large jaw
  m.piece('head', 0.95, 3800);
  const h = m.j('head');
  m.part({ mat: 'skin', k: 5, detail: 1.3 }, [['head', ell(add(h, 0, 11, -1), [14, 13, 13.6])], ['neck', cap([0, 100, 8], add(h, 0, 3, -6), 18, 15)], ['head', cap(add(h, -8, 14.4, 10), add(h, 8, 14.4, 10), 3.8, 3.8)], ['head', ell(add(h, 9, 5, 7), [5.4, 5, 5.4])], ['head', ell(add(h, -9, 5, 7), [5.4, 5, 5.4])]]);
  m.part({ mat: 'blush', k: 2.6, detail: 1.5 }, [['head', ell(add(h, 0, 6.8, 14.6), [5.6, 4.4, 5])], ['head', ball(add(h, 4.4, 5.8, 13), 3)], ['head', ball(add(h, -4.4, 5.8, 13), 3)]]);
  m.part({ mat: 'skin', k: 4, detail: 1.3 }, [['jaw', ell(add(h, 0, -4, 7), [16, 8, 12.4])], ['jaw', ell(add(h, 0, -6.4, 13), [10, 5.4, 6.6])]]);
  m.part({ mat: 'gum', detail: 1.3 }, [['jaw', ell(add(h, 0, 1.4, 13), [11, 2, 6.4])]]);
  m.geo({ mat: 'tusk', bone: 'jaw', sym: true }, strand([add(h, 8, 0, 14.6), add(h, 10.4, 7, 18), add(h, 9.8, 15, 17.6)], [3.1, 2.5, 0.2], { sides: 8, n: 9 }), strand([add(h, 3, 0.6, 18), add(h, 3.2, 4.4, 18.4)], [1.7, 0.6], { sides: 6, n: 2 }));
  m.part({ mat: 'eye', sym: true, detail: 2 }, [['head', ell(add(h, 5.6, 11.4, 11.4), [2.6, 1.9, 1.8], [0, 22, 0])]]);
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, bead(add(h, 5.6, 11.2, 13.2), 1, 8));
  m.geo({ mat: 'hair', bone: 'head', sym: true }, blade([add(h, 1.6, 15.4, 14.4), add(h, 7, 18, 13), add(h, 13, 17, 8)], [1.6, 2.6, 0.4], 1.8, { up: [0, 0.4, 1], n: 7 }), ...[0, 1, 2, 3].map((i) => blade([add(h, 13 - i * 0.7, 10 - i, -2 - i * 3), add(h, 18 - i, 3 - i * 2, -4 - i * 3), add(h, 17 - i, -6 - i * 2, -5 - i * 3)], [3.4, 4, 0.3], 2, { up: [1, 0.2, 0], n: 5 })));
  m.part({ mat: 'skin', sym: true, k: 1.4, detail: 1.3 }, [['head', cut(cap(add(h, 13, 9, -1), add(h, 24, 13, -5), 4.4, 1.2), ell(add(h, 19, 11.6, -0.4), [6, 2.4, 2.4], [0, 20, 20]))]]);
  m.geo({ mat: 'gold', bone: 'head' }, hoop(add(h, -20, 7.6, -3.4), 3, 0.8, { rot: [90, 0, 0], segs: 14 }));
  // the hat, held by a strap under the chin
  const T = { at: add(h, 1, 22, -1), rot: [-10, 0, -5] };
  m.geo({ mat: 'plum', bone: 'head', color: (u, v) => (v > 0.7 ? 'gold' : 'plum') }, place(turned([10.4, 2, 14, 0.8, 19, -0.6, 21.6, -2, 21, -3, 12, -1.4], 32, { crease: 44, wave: (a, v) => 1 + (sin(a * 2) * 0.05 + sin(a * 5 + 1) * 0.025) * v }), T));
  m.geo({ mat: 'robe', weights: (u, v) => (v < 0.34 ? { head: 1 } : v < 0.55 ? { head: 0.4, hair1: 0.6 } : v < 0.7 ? { hair2: 1 } : v < 0.86 ? { hair3: 1 } : { hair4: 1 }) }, strand([add(h, 1, 20, -1), add(h, 1.4, 30, -4), add(h, 3, 41, -9), add(h, 8, 51, -16), add(h, 15, 56, -25)], [11.6, 10, 7, 4, 1], { sides: 16, n: 22, crease: 60 }));
  m.geo({ mat: 'team', bone: 'head' }, place(turned([11.6, 6, 12.5, 5, 12.8, 1.4, 11.8, 0.6], 24), T));
  for (const [a, y, r, s] of [[0.1, 30, 9.8, 3.8], [1.5, 34, 9, 2.8], [2.7, 30, 10.4, 3.4], [4.2, 33, 9.4, 3], [5.4, 37, 8, 2.6]]) m.geo({ mat: 'star', bone: y > 35 ? 'hair1' : 'head' }, place(slab(STAR.map((v) => v * s), 0.7, { edge: 0.4 }), { at: add(h, 1.6 + sin(a) * r, y, -4 - (y - 30) * 0.4 + cos(a) * r), rot: [-16, (a * 180) / PI, 0] }));
  m.geo({ mat: 'star', bone: 'hair4' }, place(slab(STAR.map((v) => v * 5.4), 1.4, { edge: 1 }), { at: add(h, 17, 54, -27), rot: [0, 20, 10] }));
  m.geo({ mat: 'leather', bone: 'head', sym: true }, strand([add(h, 12, 20, 2), add(h, 15.4, 8, 5), add(h, 14, -4, 7), add(h, 7, -12, 11), add(h, 0, -13, 12)], [0.8, 0.8], { sides: 5, n: 14 }));

  // --- the wand: a tree trunk with its roots still on. It lies along z
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.piece('club', 1.3, 2400);
  m.part({ mat: 'bark', k: 5 }, [['weaponR', cap(on(0, 0, -22), on(0, 0, 26), 4.4, 5.6)], ['weaponR', cap(on(0, 0, 26), on(1, -1, 70), 7, 14)], ['weaponR', ball(on(1, 9, 54), 6)], ['weaponR', ball(on(-9, -4, 64), 6)], ['weaponR', cap(on(4, -8, 50), on(10, -16, 58), 4.4, 2.4)], ['weaponR', cap(on(-4, 8, 40), on(-11, 13, 43), 3.4, 1.8)]]);
  m.geo({ mat: 'heart', bone: 'weaponR', color: (u, v) => ((v * 5) % 1 < 0.3 ? 'bark' : 'heart') }, place(turned([0, 0.8, 4, 0.8, 8, 0.7, 12.4, 0.2, 13, -1], 18), { at: on(1, -1, 83.4), rot: [90, 0, 0] }));
  m.geo({ mat: 'iron', bone: 'weaponR' }, place(hoop([0, 0, 0], 9.4, 1.7, { segs: 20 }), { at: on(0, 0, 36), rot: [90, 0, 0] }), place(hoop([0, 0, 0], 13.8, 1.8, { segs: 22 }), { at: on(0.6, -0.6, 62), rot: [90, 0, 0] }));
  m.geo({ mat: 'leather', bone: 'weaponR' }, strand([on(0, 0, -14), on(0, 0, 14)], [5.7, 5.7], { sides: 10, n: 2 }));
  // candles that burn whichever way he swings it, and runes cut into the bark
  for (const [a, z, r, l] of [[0.2, 72, 3.4, 10], [1.5, 68, 2.8, 8], [2.6, 74, 3, 12], [4.3, 70, 2.6, 8], [5.3, 75, 3.2, 9]]) {
    const d = [sin(a), cos(a)];
    const p = on(1 + d[0] * 12, -1 + d[1] * 12, z);
    const q = add(p, d[0] * l * 0.8, d[1] * l * 0.8, l * 0.5);
    m.geo({ mat: 'wax', bone: 'weaponR' }, strand([p, q], [r * 1.15, r], { sides: 9, n: 3 }));
    m.geo({ mat: 'flame', bone: 'weaponR' }, strand([q, add(q, d[0] * 3.4, d[1] * 3.4, 3), add(q, d[0] * 7, d[1] * 7, 8.6)], [r * 0.5, r * 0.86, 0.1], { sides: 7, n: 6 }));
    m.geo({ mat: 'core', bone: 'weaponR' }, bead(add(q, d[0] * 2, d[1] * 2, 1.8), r * 0.5, 7));
  }
  for (const [y, s] of [[1, 1], [-1, -1]]) m.geo({ mat: 'flame', bone: 'weaponR' }, ...[44, 53].map((z, i) => place(slab(i ? [0, 4, 1.4, 0, 0, -4, -1.4, 0] : [-2, -3.4, 0, -1, 2, -3.4, 0.8, 0, 2, 3.4, 0, 1, -2, 3.4, -0.8, 0], 0.6), { at: on(0, y * (z * 0.2 + 1.6), z), rot: [90 * s, 0, 0] })));
  Object.assign(m.info, { stance: 'club', tip: on(1, -1, 80), top: 160, back: 10, stride: 0.8, light: [255, 190, 90], lightY: 90 });
  return m;
}
