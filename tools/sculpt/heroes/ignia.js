// Lina: a red dress with golden edges, hair like a long flame that no wind can put out, and fire in both her hands.
import { add, arms, bead, cuff, face, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, place, sheet, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cyl, ell, half } from '../sdf.js';

export default function ignia() {
  const m = new Model('ignia', { height: 148, dark: 0.74 });
  m.materials({
    skin: ['#dc9a72', { pat: 'skin', rough: 0.55 }], red: ['#b3201f', { pat: 'cloth' }], dark: ['#6f1218', { pat: 'cloth' }], orange: ['#e8641c', { pat: 'cloth' }], gold: ['#efb041', { pat: 'metal', rough: 0.24, metal: 0.92 }],
    root: ['#8c1a10', { pat: 'fur', rough: 0.45 }], hair: ['#cf3410', { pat: 'fur', rough: 0.45, glow: 0.06 }], bright: ['#f2641a', { pat: 'fur', rough: 0.45, glow: 0.16 }], tip: ['#ffae3c', { pat: 'fur', rough: 0.45, glow: 0.4 }],
    eye: ['#e8821c', { glow: 0.3, rough: 0.12 }], white: ['#fdf6ec', {}], lips: ['#b8242c', { rough: 0.35 }], hot: ['#ff5a14', { pat: 'spirit', glow: 0.6 }], fire: ['#ff9a24', { pat: 'spirit', glow: 0.75 }], core: ['#ffe08a', { glow: 0.95 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 64, torso: 38, neck: 6, shoulder: 14.4, upper: 23, fore: 23, hipW: 8, lean: 1 });
  chain(m, 'hair', 'head', [[0, 121, -6], [0, 124, -20], [0, 116, -33], [0, 105, -43]]);
  chain(m, 'tail', 'hips', [[0, 62, -8], [0, 44, -13], [0, 26, -17]]);
  m.bone('flap1', 'hips', [0, 62, 8]).bone('flap2', 'flap1', [0, 44, 11]);

  m.piece('body', 1, 5200);
  torso(m, { mat: 'skin', chest: [12.8, 13, 9.2], waist: [8.8, 10.6, 7.4], hips: [12.4, 9, 9.8], neck: 4, pecs: 3.6 });
  arms(m, { mat: 'skin', r: [5.7, 4.5, 3.9, 4.4, 3.1] });
  fists(m, { mat: 'skin', s: 0.86 });
  legs(m, { mat: 'skin', r: [8.4, 6.6, 5, 5.4, 3.5] });
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  // the dress: a laced bodice with a golden edge, a broad belt
  m.over('torso', 'red', 1.2, half(half(box([0, 78, 1], [20, 21, 20], 3), [0, 95, 8], [0, 1, 0.42]), [0, 56, 0], [0, -1, 0]));
  m.over('torso', 'gold', 1.7, half(half(box([0, 90, 2], [18, 8, 18], 3), [0, 93.2, 8], [0, -1, -0.42]), [0, 95.2, 8], [0, 1, 0.42]));
  m.over('torso', 'dark', 1.8, half(box([0, 78, 11], [3, 13, 8], 1), [0, 78, 4], [0, 0, -1]));
  for (const y of [86, 81, 76, 71]) m.over('torso', 'gold', 2.3, half(box([0, y, 11], [3.8, 0.6, 8], 0.3), [0, y, 6], [0, 0, -1]));
  m.part({ mat: 'gold' }, [['hips', cyl([0, 61.6, 0.3], [0, 67, 0.3], 12.2, 11, 1.4)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, place(turned([0, 2, 3, 1.6, 5, 0, 3, -1], 8, { crease: 20 }), { at: [0, 64, 12.6], rot: [90, 0, 0], s: [1, 1, 1.25] }));
  m.geo({ mat: 'core', bone: 'hips' }, bead([0, 64, 14.4], 2.3, 8));
  // golden collar, bracelets, long gloves
  m.geo({ mat: 'gold', bone: 'chest' }, hoop([0, 101.6, 1.6], 5.6, 1.2, { rot: [12, 0, 0], s: [1, 1.7, 1] }), place(turned([0, 1.6, 2, 1, 2.8, -0.6, 0, -4.6], 6, { crease: 10 }), { at: [0, 97.6, 9.4], rot: [-10, 0, 0] }));
  m.part({ mat: 'dark', sym: true }, [['foreL', cyl(seg(E, H, 0.14), seg(E, H, 0.94), 5.1, 4.3, 1)]]);
  m.geo({ mat: 'gold', bone: 'foreL', sym: true }, cuff(E, H, 0.14, 5.1, 1.1, 0.9), cuff(E, H, 0.7, 4.7, 0.9, 0.8), cuff(E, H, 0.94, 4.4, 1.2, 0.9));
  m.geo({ mat: 'gold', bone: 'armL', sym: true }, cuff(A, E, 0.56, 5, 1.1, 0.8), cuff(A, E, 0.68, 4.9, 0.8, 0.7));
  // shoulders: three tongues of red with golden points
  for (const [y, l, w, r] of [[5.6, 17, 7.6, 7], [2, 15, 6.8, 0], [-1.6, 11, 5.6, -6]]) m.geo({ mat: 'red', bone: 'padL', sym: true, color: (u, v) => (v > 0.76 ? 'gold' : v > 0.5 ? 'orange' : 'red') }, blade([add(A, -4, y, 0), add(A, 4, y + 3, 0), add(A, l * 0.66, y + 2 + r * 0.5, -1), add(A, l, y + r, -3)], [w * 0.7, w, w * 0.7, 0.2], 3, { up: [0.2, 1, 0], n: 8 }));
  // boots to the knee
  m.part({ mat: 'red', sym: true, k: 2 }, [['shinL', cap(add(S, 0, -4, 0.4), F, 6.4, 4.4)], ['footL', cap(add(F, 0, -1.4, 0), add(F, 0.8, -4, 12), 4.6, 2.4)], ['footL', cap(add(F, 0, -2, -3), add(F, 0, -5.2, -3.6), 2.7, 1.6)]]);
  m.geo({ mat: 'gold', bone: 'shinL', sym: true }, cuff(S, F, 0.1, 6.5, 1.2, 0.9), cuff(S, F, 0.84, 4.9, 1, 0.8));
  m.geo({ mat: 'gold', bone: 'legL', sym: true }, cuff(L, S, 0.5, 7.7, 1, 0.8));

  m.piece('head', 0.78, 3000);
  const h = m.j('head');
  face(m, { skin: 'skin', lips: 'lips', brow: 'root', jaw: 0.92, nose: 0.85 });
  m.part({ mat: 'hair', k: 2.2, detail: 1.2 }, [['head', half(ell(add(h, 0, 10, -1), [9.6, 10.4, 10.8]), add(h, 0, 10, 4), [0, -0.55, 1])], ['head', ball(add(h, 0, 9, -8), 7.4)]]);
  // a band of gold with one red-hot stone
  m.geo({ mat: 'gold', bone: 'head' }, hoop(add(h, 0, 13, 0.2), 10, 0.8, { rot: [-16, 0, 0], s: [0.98, 1.6, 1.05] }), ...[[0.36, 6.4], [-0.36, 6.4], [0.7, 4.6], [-0.7, 4.6]].map(([a, l]) => blade([add(h, Math.sin(a) * 9.8, 14.8, Math.cos(a) * 10.2), add(h, Math.sin(a) * 10.8, 14.8 + l * 0.6, Math.cos(a) * 10.8), add(h, Math.sin(a) * 11.4, 14.8 + l, Math.cos(a) * 9.6)], [1.7, 1.6, 0.1], 0.9, { up: [Math.sin(a), 0, Math.cos(a)], n: 4 })), place(turned([0, 3.4, 1.8, 1, 2.4, -0.8, 0, -3.4], 6, { crease: 10 }), { at: add(h, 0, 16.4, 9.9), rot: [-10, 0, 0] }));
  m.geo({ mat: 'core', bone: 'head' }, bead(add(h, 0, 16.2, 11.4), 1.5, 6));
  // the hair: dark at the roots, bright at the ends, streaming back
  const flame = (u, v) => (v < 0.16 ? 'root' : v < 0.52 ? 'hair' : v < 0.8 ? 'bright' : 'tip');
  const stream = (p, w, sym = false) => m.geo({ mat: 'hair', sym, weights: (u, v) => chainWeights('hair', 4, v, 'head'), color: flame }, blade(p.map((q) => add(h, ...q)), w, w[1] * 0.62, { up: [0.2, 1, 0.2], n: 14 }));
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4;
    const q = Math.sqrt((i + 0.5) / 19);
    const [x, r] = [Math.sin(a) * q, (i * 0.618) % 1];
    const y = Math.cos(a) * q;
    const l = 0.84 + r * 0.34;
    stream([[x * 8, 14 + y * 5, -1 - (1 - q) * 5], [x * 10.4, 19 + y * 7, -13 * l], [x * 12.6 + y * 2, 13 + y * 10, -26 * l], [x * 14 - y * 2, 1 + y * 13, -38 * l], [x * 12, -8 + y * 15 + r * 9, -51 * l]], [3.4, 5.4, 5.2, 3.8, 0.2]);
  }
  // two locks along the face, one over the forehead
  stream([[1, 19.4, 5.4], [6.6, 17.4, 8.2], [9.6, 10, 5.4], [11, 3, -3], [13, 2, -14]], [2.2, 3.6, 3.4, 2.8, 0.2], true);
  m.geo({ mat: 'hair', sym: true, weights: (u, v) => ({ head: 1 - v * 0.6, chest: v * 0.6 }), color: flame }, blade([[7.4, 14, 5.6], [9.8, 6, 5.6], [10, -4, 6.4], [8.8, -14, 9.6], [10.4, -24, 9.2]].map((q) => add(h, ...q)), [2, 3.2, 3.2, 2.6, 0.2], 1.9, { up: [0.3, 0, 1], n: 12 }));

  // the skirt: long at the back, a narrow panel in front, open at the sides
  const silk = (name, n, s, w, len, mat, r = 0) => m.geo({ mat, weights: (u, v) => chainWeights(name, n, v, 'hips'), color: (u, v) => (v > 0.94 || u < 0.05 || u > 0.95 ? 'gold' : v > 0.8 ? 'orange' : mat) },
    sheet(12, 13, (u, v) => {
      const a = (u - 0.5) * w * (1 - v * 0.1);
      return [Math.sin(a) * (12.6 + r + v * 11) * s, 64 - v * len + Math.abs(u - 0.5) * v * 14 - 7 * v, Math.cos(a) * (10.8 + r + v * 10) * s + Math.sin(u * 19 + v * 2) * v * 1.7];
    }, 0.9));
  silk('tail', 3, -1, 3.6, 50, 'red');
  silk('tail', 3, -1, 2.1, 36, 'dark', 1.4);
  silk('flap', 2, 1, 1.7, 40, 'red');
  m.geo({ mat: 'team', weights: (u, v) => chainWeights('flap', 2, v, 'hips') }, sheet(3, 8, (u, v) => [(u - 0.5) * (5.6 - v * 1.6), 62 - v * 34 - (0.5 - Math.abs(u - 0.5)) * v * 8, 13.4 + v * 9.6], 0.8));

  // flames in the hands
  for (const s of ['L', 'R']) {
    const w = m.j(`weapon${s}`);
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * 6.28;
      const r = i === 6 ? 0 : 1;
      m.geo({ mat: 'fire', bone: `weapon${s}`, color: (u, v) => (v < 0.3 ? 'core' : v < 0.66 ? 'fire' : 'hot') }, blade([add(w, Math.sin(a) * 2 * r, Math.cos(a) * 2 * r, 1), add(w, Math.sin(a) * 5 * r, Math.cos(a) * 5 * r, 7), add(w, Math.sin(a + 0.9) * 2.2 * r, Math.cos(a + 0.9) * 2.2 * r, 16 + (i % 2) * 4 + (1 - r) * 6)], [2.4, 3.4, 0.1], 2.4, { up: [Math.sin(a), Math.cos(a), 0.01], n: 6 }));
    }
    m.geo({ mat: 'core', bone: `weapon${s}` }, bead(add(w, 0, 0, 5), 3, 8));
  }
  Object.assign(m.info, { stance: 'magic', tip: add(m.j('weaponR'), 0, 0, 10), top: 148 });
  return m;
}
