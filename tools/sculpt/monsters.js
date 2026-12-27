// What lives in the forest, and Roshan in his pit.
import { add, around, arms, fists, legs, seg, torso, tufts } from './anatomy.js';
import { blade, place, shard, sheet, slab, strand, turned } from './geo.js';
import { Model, beast, chain, chainWeights, humanoid } from './model.js';
import { random } from './noise.js';
import { ball, box, cap, cut, cyl, ell, facet, half, ring, rough, tube } from './sdf.js';

// --- imps: big ears, big ideas -------------------------------------------------------------------------------

function impBody(m, chief) {
  humanoid(m, { hip: 20, torso: 20, neck: 0, shoulder: 10, upper: 13, fore: 13, hipW: 6, foot: 4, lean: 3 });
  m.bone('earL', 'head', [10, 53, 1]).bone('earR', 'head', [-10, 53, 1]);
  m.piece('body', 0.95, chief ? 2300 : 1900);
  torso(m, { mat: 'fur', chest: [9.6, 9, 8], waist: [10, 8.6, 9.4], hips: [9, 7, 8], neck: 5, k: 5, belly: [8.6, 8, 8.6] });
  m.paint('belly', ell([0, 28, 12], [7.4, 10, 9]), { on: ['fur'] });
  arms(m, { mat: 'fur', r: [4.4, 3.4, 3, 3.6, 2.8], k: 2 });
  fists(m, { mat: 'paw', s: 0.76 });
  legs(m, { mat: 'fur', r: [5.4, 4.6, 3.4, 3.6, 3], k: 2 });
  const F = m.j('footL');
  m.part({ mat: 'paw', sym: true, k: 1.6 }, [['footL', cap(add(F, 0, -1, -1), add(F, 1.4, -1.8, 8), 3.6, 2.9)]]);
  const h = m.j('head');
  m.part({ mat: 'fur', k: 3, detail: 1.3 }, [['head', ell(add(h, 0, 9, 1), [12.4, 10.6, 11])], ['head', ell(add(h, 0, 4.6, 9), [7, 5, 6])]]);
  m.part({ mat: 'nose', detail: 1.4 }, [['head', ell(add(h, 0, 7, 15), [2.4, 1.8, 1.8])]]);
  m.part({ mat: 'eye', sym: true, detail: 1.5 }, [['head', ell(add(h, 5.4, 11, 9.4), [3.4, 3.8, 2.6])]]);
  m.part({ mat: 'pupil', sym: true, detail: 1.5 }, [['head', ell(add(h, 5.6, 11, 11.6), [1.1, 2.4, 1])]]);
  m.part({ mat: 'tooth', sym: true }, [['head', cap(add(h, 3, 2.4, 13.4), add(h, 3.4, 6, 14.4), 1.2, 0.4)]]);
  for (const [mat, w, o] of [['fur', 6, 0], ['belly', 3.8, 1]]) m.geo({ mat, bone: 'earL', sym: true }, blade([add(h, 9, 12, o), add(h, 19, 17, o * 1.4 - 1), add(h, 33, 15, o - 5)], [w * 0.7, w, 0.3], w * 0.5, { up: [0, 0.3, 1], n: 6 }));
  tufts(m, { mat: 'mane', bone: 'head', n: 7, w: 3.4, t: 2, from: -0.9, to: 0.9, at: (a) => [add(h, Math.sin(a) * 6, 18, -2), add(h, Math.sin(a) * 10, 27 - Math.abs(a) * 3, -7)] });
  tufts(m, { mat: 'leaf', bone: 'hips', n: 12, w: 4.4, t: 1.2, at: (a) => [[Math.sin(a) * 9, 22, Math.cos(a) * 9], [Math.sin(a) * 13, 11, Math.cos(a) * 13]] });
}
const IMP = {
  fur: ['#b5563a', { pat: 'fur' }], belly: ['#e9b98a', { pat: 'fur' }], paw: ['#5f2f26', { pat: 'leather' }], nose: ['#2a1614', { rough: 0.3 }], eye: ['#ffe25a', { glow: 0.45, rough: 0.2 }], pupil: ['#1b1010', { rough: 0.2 }], tooth: ['#f5ecd8', { pat: 'bone' }],
  mane: ['#3c1f22', { pat: 'fur' }], leaf: ['#6d9a35', { pat: 'leaf' }], wood: ['#6d4a2c', { pat: 'wood' }], stone: ['#9a9a94', { pat: 'stone' }], bone: ['#e2d6b8', { pat: 'bone' }], glow: ['#7dffb0', { glow: 0.8 }], red: ['#e8443a', { pat: 'feather' }],
};
export function imp() {
  const m = new Model('imp', { height: 66, dark: 0.7 });
  m.materials(IMP);
  impBody(m, false);
  const w = m.j('weaponR');
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([add(w, 0, 0, -22), add(w, 0.6, 0.6, 4), add(w, 0, 0, 26)], [1.1, 1.3, 1.1], { sides: 5, n: 4 }));
  m.geo({ mat: 'stone', bone: 'weaponR' }, blade([add(w, 0, 0, 23), add(w, 0, 0, 28), add(w, 0, 0, 37)], [1.4, 3.4, 0.1], 1.8, { up: [1, 0, 0], n: 3 }));
  Object.assign(m.info, { stance: 'onehand', tip: add(w, 0, 0, 36), top: 72 });
  return m;
}
export function imp_chief() {
  const m = new Model('imp_chief', { height: 78, dark: 0.7 });
  m.materials({ ...IMP, fur: ['#7a4a78', { pat: 'fur' }], belly: ['#e0b6c0', { pat: 'fur' }] });
  impBody(m, true);
  const h = m.j('head');
  // a skull for a crown, with feathers
  m.part({ mat: 'bone', k: 1.2, detail: 1.3 }, [['head', cut(ell(add(h, 0, 17, 3), [9.4, 7.4, 11]), ell(add(h, 4.4, 17.4, 11.6), [2.4, 2.4, 3]))], ['head', cap(add(h, 0, 15, 11), add(h, 0, 13, 18), 4, 2.2)]]);
  m.geo({ mat: 'bone', bone: 'head', sym: true }, strand([add(h, 6, 21, 1), add(h, 15, 28, 0), add(h, 16, 39, 4)], [2.8, 2.2, 0.2], { sides: 6, n: 7 }));
  tufts(m, { mat: 'red', bone: 'head', n: 5, w: 3.4, t: 1, from: -0.7, to: 0.7, at: (a) => [add(h, Math.sin(a) * 5, 20, -5), add(h, Math.sin(a) * 17, 42 - Math.abs(a) * 8, -14)] });
  const w = m.j('weaponR');
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([add(w, 0, 0, -30), add(w, 0, 0, 34)], [1.6, 1.8], { sides: 6, n: 2 }), strand([add(w, 0, 0, 30), add(w, 8, 0, 38), add(w, 3, 0, 48)], [1.8, 1.6, 0.4], { sides: 6, n: 5 }), strand([add(w, 0, 0, 30), add(w, -8, 0, 38), add(w, -3, 0, 48)], [1.8, 1.6, 0.4], { sides: 6, n: 5 }));
  m.geo({ mat: 'glow', bone: 'weaponR' }, place(turned([0, 4.6, 3.4, 0, 0, -4.6], 6, { crease: 10 }), { at: add(w, 0, 0, 40) }));
  Object.assign(m.info, { stance: 'staff', tip: add(w, 0, 0, 40), top: 88 });
  return m;
}

// --- birds -------------------------------------------------------------------------------------------------------

/** Bones of something that flies: root hips chest neck head jaw, wing1-3 with L and R, leg shin, tail. */
function bird(m, { y, neck, head, span }) {
  m.bone('root', null, [0, 0, 0]).bone('hips', 'root', [0, y, -5]).bone('chest', 'hips', [0, y + 3, 5]).bone('neck', 'chest', [0, neck[0], neck[1]]).bone('head', 'neck', [0, head[0], head[1]]).bone('jaw', 'head', [0, head[0] - 2, head[1] + 4]);
  m.bone('tail1', 'hips', [0, y - 1, -13]).bone('tail2', 'tail1', [0, y - 2, -23]);
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    m.bone(`wing${s}1`, 'chest', [x * 7, y + 7, 3]).bone(`wing${s}2`, `wing${s}1`, [x * (7 + span * 0.32), y + 10, 2]).bone(`wing${s}3`, `wing${s}2`, [x * (7 + span * 0.62), y + 9, -2]);
    m.bone(`leg${s}`, 'hips', [x * 5, y - 7, -3]).bone(`shin${s}`, `leg${s}`, [x * 6, y - 14, -2]);
  }
  m.info.rig = 'bird';
}
/** Rows of feathers along the bones of a spread wing. */
function wing(m, { y, span, chord, long, mats }) {
  const W = (t) => (t < 0.32 ? { wingL1: 1 } : t < 0.62 ? { wingL2: 1 } : { wingL3: 1 });
  const lead = [[7, y + 7, 5], [7 + span * 0.32, y + 11, 7], [7 + span * 0.62, y + 10, 5], [7 + span * 0.92, y + 7, -6]];
  m.geo({ mat: mats[0], sym: true, weights: (u, v) => W(v * 0.92) }, strand(lead, [4.6, 3.6, 2.6, 0.8], { sides: 6, n: 12, flat: 0.7 }));
  const n = Math.round(span / 5);
  for (const [row, l0, l1, mat, dy] of [[0, chord, long, mats[2], -1.2], [1, chord * 0.62, long * 0.55, mats[1], 0.2], [2, chord * 0.34, long * 0.3, mats[0], 1.4]]) {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5 + row * 0.3) / n;
      if (t > 1) continue;
      const q = Math.min(2.999, t * 3);
      const p = seg(lead[Math.floor(q)], lead[Math.floor(q) + 1], q - Math.floor(q));
      const a = Math.max(0, t - 0.45) * 1.9;
      const l = l0 + (l1 - l0) * Math.max(0, t - 0.3) * 1.4;
      const d = [Math.sin(a) * l, -2 - row, -Math.cos(a) * l];
      m.geo({ mat, sym: true, weights: () => W(t) }, blade([add(p, 0, dy, 0), add(p, d[0] * 0.5, dy + d[1] * 0.3, d[2] * 0.5), add(p, d[0], dy + d[1], d[2])], [span / n * 0.8, span / n * 0.95, span / n * 0.35], 0.8, { up: [0, 1, 0], n: 3 }));
    }
  }
}

export function harpy() {
  const m = new Model('harpy', { height: 90, dark: 0.72 });
  m.materials({
    body: ['#6d5a8e', { pat: 'feather' }], pale: ['#cfc0da', { pat: 'feather' }], wing: ['#54427a', { pat: 'feather' }], mid: ['#8a70b0', { pat: 'feather' }], long: ['#2f2648', { pat: 'feather' }], beak: ['#e8a63c', { pat: 'bone', rough: 0.35 }], eye: ['#ffe04a', { glow: 0.7 }], skin: ['#d98a5a', { pat: 'scales' }], claw: ['#211a26', { rough: 0.3 }],
  });
  const y = 62;
  bird(m, { y, neck: [y + 14, 11], head: [y + 21, 15], span: 58 });
  m.piece('body', 1, 1700);
  m.part({ mat: 'body', k: 5 }, [['hips', ell([0, y, -4], [9, 9.4, 13])], ['chest', ell([0, y + 5, 6], [10, 11, 10])], ['neck', cap([0, y + 12, 9], [0, y + 22, 15], 6.4, 5.6)], ['head', ell([0, y + 24, 16.4], [7.4, 7.4, 8])]]);
  m.paint('pale', ell([0, y - 1, 16], [9, 15, 9]), { on: ['body'] });
  m.part({ mat: 'beak', detail: 1.4, k: 0.6 }, [['head', tube([[0, y + 24, 22], [0, y + 23, 29], [0, y + 17.6, 32.4]], [4, 2.7, 0.3], 0.6)], ['jaw', cap([0, y + 20.6, 21], [0, y + 18.4, 27.6], 2.4, 0.7)]]);
  m.part({ mat: 'eye', sym: true, detail: 1.4 }, [['head', ball([4.6, y + 25.6, 21], 2)]]);
  m.part({ mat: 'long', sym: true }, [['head', cap([2.4, y + 29.6, 21], [7.6, y + 27.8, 18], 1.3, 0.7)]]);
  m.part({ mat: 'skin', sym: true, k: 1 }, [['legL', cap([5, y - 6, -3], [6, y - 14, -1.6], 3.8, 2)], ['shinL', cap([6, y - 14, -1.6], [6, y - 20, 1], 1.9, 1.7)]]);
  m.geo({ mat: 'claw', bone: 'shinL', sym: true }, ...[-0.6, 0, 0.6, Math.PI].map((a) => strand([[6, y - 20, 1], [6 + Math.sin(a) * 5, y - 21.4, 1 + Math.cos(a) * 5], [6 + Math.sin(a) * 6.4, y - 26, 1 + Math.cos(a) * 6.6]], [1.5, 1.2, 0.1], { sides: 5, n: 4 })));
  wing(m, { y, span: 58, chord: 26, long: 38, mats: ['wing', 'mid', 'long'] });
  tufts(m, { mat: 'mid', bone: 'head', n: 6, w: 2.6, t: 0.9, from: -0.8, to: 0.8, at: (a) => [[Math.sin(a) * 4, y + 30, 13], [Math.sin(a) * 9, y + 39 - Math.abs(a) * 3, 2]] });
  tufts(m, { mat: 'long', bone: 'tail1', n: 6, w: 4.4, t: 1, from: -0.7, to: 0.7, up: [0, 1, 0], at: (a) => [[Math.sin(a) * 4, y - 1, -13], [Math.sin(a) * 18, y - 5, -36 + Math.abs(a) * 6]] });
  Object.assign(m.info, { tip: [0, y + 20, 32], tipBone: 'head', top: 108 });
  return m;
}

/** Brings the shopping: a pelican with saddle bags. */
export function courier() {
  const m = new Model('courier', { height: 90, dark: 0.74 });
  m.materials({
    body: ['#f3efe6', { pat: 'feather' }], wing: ['#e2ddd2', { pat: 'feather' }], mid: ['#c2c6cc', { pat: 'feather' }], long: ['#40464f', { pat: 'feather' }], beak: ['#f0a03a', { pat: 'bone', rough: 0.35 }], pouch: ['#e8794a', { pat: 'skin', rough: 0.4 }], eye: ['#1d1a18', { rough: 0.15 }], ring: ['#ffd45a', {}], leg: ['#e0893a', { pat: 'scales' }],
    team: ['#ffffff', { pat: 'team' }], leather: ['#8a5a34', { pat: 'leather' }], gold: ['#e6b23e', { pat: 'metal', rough: 0.3, metal: 0.9 }], paper: ['#efe2bd', { pat: 'cloth' }],
  });
  const y = 66;
  bird(m, { y, neck: [y + 14, 13], head: [y + 26, 15], span: 56 });
  m.piece('body', 1.05, 1900);
  m.part({ mat: 'body', k: 5 }, [['hips', ell([0, y, -5], [10, 9.6, 14])], ['chest', ell([0, y + 3, 6], [10.6, 11, 10.6])], ['neck', tube([[0, y + 8, 12], [0, y + 18, 17], [0, y + 25, 15]], [6.4, 4.4, 4.6], 1)], ['head', ell([0, y + 28, 16], [6, 6, 7])]]);
  m.part({ mat: 'beak', detail: 1.3, k: 0.6 }, [['head', tube([[0, y + 28.4, 21], [0, y + 26, 34], [0, y + 22.6, 43]], [3, 2.6, 1.6], 0.6)]]);
  m.part({ mat: 'pouch', k: 2 }, [['jaw', ell([0, y + 20.6, 29], [4, 5.4, 10.6], [14, 0, 0])]]);
  m.part({ mat: 'ring', sym: true }, [['head', ball([4.4, y + 30, 19], 2.2)]]);
  m.part({ mat: 'eye', sym: true }, [['head', ball([5.4, y + 30.2, 20.2], 1.5)]]);
  m.part({ mat: 'leg', sym: true, k: 1 }, [['legL', cap([5, y - 7, -4], [6, y - 13, -7], 3, 1.7)], ['shinL', cap([6, y - 13, -7], [6, y - 14, -14], 1.6, 1.3)], ['shinL', ell([6, y - 13.4, -17], [3.4, 0.9, 4])]]);
  m.part({ mat: 'team', k: 1.4 }, [['neck', ring([0, y + 12, 14.6], 5.4, 2.2, [38, 0, 0], 1.1)]]);
  m.part({ mat: 'leather' }, [['hips', cut(ell([0, y + 1, -2], [11.4, 11.2, 4.4]), ell([0, y + 1, -2], [10, 9.8, 9]))]]);
  m.part({ mat: 'leather', sym: true, k: 0.6 }, [['hips', box([12.6, y - 4, -2], [3.6, 6, 6.6], 1.4)]]);
  m.part({ mat: 'team', sym: true }, [['hips', box([14, y - 1.4, -2], [2.8, 3.8, 7.2], 0.9)]]);
  m.part({ mat: 'gold', sym: true }, [['hips', box([17, y - 4.6, -2], [0.7, 1.5, 1.5], 0.4)]]);
  m.geo({ mat: 'paper', bone: 'hips' }, strand([[-5, y + 12.6, -6], [5, y + 12.6, -6]], [2.3, 2.3], { sides: 8, n: 2 }), strand([[-4, y + 12.2, -1.6], [6, y + 12.2, -2.2]], [1.9, 1.9], { sides: 8, n: 2 }));
  wing(m, { y, span: 56, chord: 23, long: 34, mats: ['wing', 'mid', 'long'] });
  tufts(m, { mat: 'wing', bone: 'tail1', n: 5, w: 4.4, t: 1, from: -0.6, to: 0.6, up: [0, 1, 0], at: (a) => [[Math.sin(a) * 4, y - 1, -14], [Math.sin(a) * 12, y - 2, -28]] });
  m.geo({ mat: 'team', bone: 'neck' }, blade([[0, y + 13, 9], [4, y + 11, 0], [6, y + 12, -12]], [2.4, 3.2, 1.6], 0.9, { up: [0, 1, 0] }));
  Object.assign(m.info, { top: 112 });
  return m;
}

// --- four legs ---------------------------------------------------------------------------------------------------------

function wolfBody(m, alpha) {
  beast(m, { back: [7.6, 41, -23], front: [8.4, 43, 14], neck: [51, 21], head: [59, 31], jaw: [-3, 5] });
  chain(m, 'tail', 'hips', [[0, 44, -30], [0, 41, -41], [0, 35, -51]]);
  m.piece('body', 1.1, alpha ? 3600 : 2900);
  m.part({ mat: 'fur', k: 6, soft: 5, name: 'torso' }, [['hips', ell([0, 41, -22], [9.6, 11, 12])], ['spine', ell([0, 43, -5], [9, 10, 15])], ['chest', ell([0, 43, 13], [11.4, 14.4, 13])], ['neck', cap([0, 47, 18], [0, 58, 29], 9.6, 7.4)]]);
  m.part({ mat: 'fur', k: 3, sym: true, soft: 4 }, [
    ['flegL', cap([8.4, 41, 14], [9.4, 23, 16], 6.6, 4.2)], ['fshinL', cap([9.4, 23, 16], [9.4, 7, 12.6], 3.8, 2.8)], ['ffootL', ell([9.4, 3.6, 15.6], [4, 3.4, 6])],
    ['legL', ell([8, 34, -23], [6.6, 11, 9], [-14, 0, 0])], ['legL', cap([8, 33, -20], [8.6, 21, -20], 5.4, 3.6)], ['shinL', tube([[8.6, 21, -20], [8.6, 14, -27.6], [8.6, 6, -28]], [3.6, 2.9, 2.6], 1)], ['footL', ell([8.6, 3.4, -25], [3.8, 3.2, 6])],
  ]);
  const h = m.j('head');
  m.part({ mat: 'fur', k: 2.4, detail: 1.6 }, [['head', ell(add(h, 0, 2, 0), [7.8, 7.6, 9])], ['head', cap(add(h, 0, 0, 7), add(h, 0, -2, 17), 4.4, 3.1)]]);
  m.part({ mat: 'pale', k: 1, detail: 1.4 }, [['jaw', cap(add(h, 0, -4, 5), add(h, 0, -5.4, 15), 2.8, 1.9)]]);
  m.part({ mat: 'nose', detail: 1.4 }, [['head', ball(add(h, 0, -0.6, 19.4), 1.9)]]);
  m.part({ mat: 'eye', sym: true, detail: 1.6 }, [['head', ell(add(h, 4.2, 3.4, 7), [1.8, 1.4, 1.8], [0, 24, -18])]]);
  m.part({ mat: 'dark', sym: true }, [['head', cap(add(h, 2, 5.6, 8), add(h, 6.4, 6.2, 4), 1.4, 0.8)]]);
  m.geo({ mat: 'tooth', bone: 'head', sym: true }, strand([add(h, 2.4, -3, 15), add(h, 2.5, -7, 15.6)], [0.9, 0.1], { sides: 4, n: 2 }));
  m.geo({ mat: 'fur', bone: 'head', sym: true, color: (u, v) => (v > 0.55 ? 'dark' : 'fur') }, blade([add(h, 4.4, 7, -2), add(h, 6.4, 13, -3), add(h, 7, 19, -4)], [3.6, 3.2, 0.2], 1.8, { up: [0, 0, 1], n: 3 }));
  m.paint('pale', ell([0, 28, 6], [10, 9, 26]), { on: ['fur'] });
  tufts(m, { mat: 'mane', bone: 'chest', n: 13, rows: 3, w: 4.6, t: 2.2, bend: 2, at: (a, r) => [[Math.sin(a) * (7.4 + r), 53 - r * 3 + Math.cos(a) * 6, 24 - r * 6], [Math.sin(a) * (14 + r * 2), 50 - r * 3 + Math.cos(a) * (12 + r), 10 - r * 9]], up: null });
  tufts(m, { mat: 'mane', bone: 'spine', n: 7, w: 3.4, t: 2, from: 0, to: 6, at: (a, r, i) => [[0, 53 - i * 0.4, 10 - i * 5.4], [0, 58 - i * 0.6, 0 - i * 5.8], i < 3 ? 'chest' : i < 5 ? 'spine' : 'hips'] });
  m.geo({ mat: 'fur', weights: (u, v) => chainWeights('tail', 3, v, 'hips'), color: (u, v) => (v > 0.75 ? 'dark' : 'mane') }, strand([[0, 44, -30], [0, 42, -40], [0, 36, -51], [0, 32, -62]], [3, 6, 5.4, 0.4], { sides: 7, n: 9 }));
  Object.assign(m.info, { tip: add(h, 0, -2, 18), tipBone: 'head', top: 76 });
}
export function wolf() {
  const m = new Model('wolf', { height: 72, dark: 0.66 });
  m.materials({ fur: ['#7d8794', { pat: 'fur' }], pale: ['#c9cdd0', { pat: 'fur' }], mane: ['#4a525f', { pat: 'fur' }], dark: ['#2b303a', { pat: 'fur' }], nose: ['#15151a', { rough: 0.25 }], eye: ['#ffd04a', { glow: 0.6 }], tooth: ['#f4f0e4', {}] });
  wolfBody(m, false);
  return m;
}
export function wolf_alpha() {
  const m = new Model('wolf_alpha', { height: 78, dark: 0.68 });
  m.materials({ fur: ['#3c4358', { pat: 'fur' }], pale: ['#8f9ab5', { pat: 'fur' }], mane: ['#e2e8f2', { pat: 'fur' }], dark: ['#1b2030', { pat: 'fur' }], nose: ['#15151a', { rough: 0.25 }], eye: ['#7df0ff', { glow: 0.95 }], tooth: ['#f4f0e4', {}], ice: ['#8feaff', { pat: 'crystal', glow: 0.35 }], bone: ['#e2d6b8', { pat: 'bone' }] });
  wolfBody(m, true);
  m.geo({ mat: 'ice', bone: 'chest', sym: true }, ...[[5, 53, 14, 15, 24], [8, 50, 5, 11, 44], [4, 54, 4, 12, 16]].map(([x, y, z, l, r]) => place(shard(l, 2.6, { sides: 5, seed: l }), { at: [x, y, z], rot: [-26, 0, -r] })));
  return m;
}

export function bear() {
  const m = new Model('bear', { height: 88, dark: 0.64 });
  m.materials({ fur: ['#8a5a34', { pat: 'fur' }], pale: ['#c08a52', { pat: 'fur' }], dark: ['#4f311e', { pat: 'fur' }], nose: ['#17120f', { rough: 0.25 }], eye: ['#ffc24a', { glow: 0.5 }], tooth: ['#f4f0e4', { pat: 'bone' }], claw: ['#2a2220', { rough: 0.3 }], moss: ['#7aa63a', { pat: 'leaf' }], rock: ['#8f8c84', { pat: 'stone' }], cap: ['#d8553a', { rough: 0.5 }], dot: ['#f6ecd6', {}] });
  beast(m, { back: [12, 44, -25], front: [13, 49, 16], neck: [57, 26], head: [60, 38], foot: 7, jaw: [-5, 6] });
  m.piece('body', 1.35, 3600);
  m.part({ mat: 'fur', k: 8, soft: 6, name: 'torso' }, [['hips', ell([0, 45, -24], [17, 17.4, 17])], ['spine', ell([0, 48, -4], [17, 17, 18])], ['chest', ell([0, 52, 14], [18.4, 20, 17])], ['neck', cap([0, 56, 22], [0, 61, 36], 14, 11)]]);
  m.part({ mat: 'fur', k: 4, sym: true, soft: 5 }, [
    ['flegL', cap([13, 46, 16], [15, 26, 18], 10.4, 8)], ['fshinL', cap([15, 26, 18], [15, 8, 16], 7.6, 6.6)], ['ffootL', ell([15, 4.6, 20.6], [7.4, 4.8, 9.4])], ['legL', ell([12, 34, -24], [10.4, 15, 12.6])], ['shinL', cap([13, 23, -22], [13, 8, -28], 7.4, 6)], ['footL', ell([13, 4.6, -23.6], [7, 4.6, 9.6])],
  ]);
  for (const [b, z, x] of [['ffootL', 29, 15], ['footL', -14.6, 13]]) m.geo({ mat: 'claw', bone: b, sym: true }, ...[-4.6, -1.6, 1.6, 4.6].map((d) => strand([[x + d, 5, z - 2], [x + d * 1.1, 5, z + 2.4], [x + d * 1.15, 1.4, z + 5]], [1.5, 1.2, 0.1], { sides: 5, n: 4 })));
  const h = m.j('head');
  m.part({ mat: 'fur', k: 3, detail: 1.5 }, [['head', ell(add(h, 0, 4, 1), [12.4, 11.4, 12])], ['head', ball(add(h, 10, 13, -3), 4.2)], ['head', ball(add(h, -10, 13, -3), 4.2)]]);
  m.part({ mat: 'pale', k: 2, detail: 1.4 }, [['head', cap(add(h, 0, 0, 9), add(h, 0, -1.4, 17), 6.4, 4.8)], ['jaw', cap(add(h, 0, -5.6, 7), add(h, 0, -6.6, 15), 4.2, 3)]]);
  m.part({ mat: 'nose', detail: 1.4 }, [['head', ell(add(h, 0, 1.6, 21), [3, 2.2, 1.9])]]);
  m.part({ mat: 'eye', sym: true, detail: 1.6 }, [['head', ball(add(h, 5.4, 6.4, 11.4), 1.7)]]);
  m.part({ mat: 'dark', sym: true }, [['head', cap(add(h, 2.6, 9.6, 12), add(h, 8.4, 9.6, 8), 1.9, 1.2)]]);
  m.geo({ mat: 'tooth', bone: 'jaw', sym: true }, strand([add(h, 3.4, -5, 15), add(h, 3.8, -0.6, 16.6)], [1.3, 0.1], { sides: 5, n: 2 }));
  // it carries a piece of the hill
  const rng = random(6);
  m.part({ mat: 'rock', k: 0.6 }, [['spine', facet(ell([0, 63, -8], [11, 8, 13]), 16, 0.3, rng)], ['chest', facet(ell([-3, 70, 9], [8, 6.4, 8]), 12, 0.3, rng)], ['hips', facet(ell([4, 60, -27], [8, 6, 8]), 12, 0.3, rng)]]);
  m.part({ mat: 'moss', k: 1.6 }, [['spine', rough(ell([3, 69, -9], [9, 3.4, 10]), 1.2, 4)], ['chest', rough(ell([-4, 75, 8], [6, 2.4, 6]), 1, 4)], ['hips', rough(ell([4, 64, -27], [6, 2.6, 6]), 1, 4)]]);
  for (const [x, y, z, s, b] of [[7, 71, -5, 1, 'spine'], [1, 72, -14, 0.7, 'spine'], [-7, 77, 10, 0.8, 'chest']]) m.geo({ mat: 'cap', bone: b, color: (u, v) => (v > 0.78 ? 'dot' : Math.sin(u * 31) > 0.86 && v > 0.2 && v < 0.6 ? 'dot' : 'cap') }, place(turned([0, 10, 3, 9, 5, 6.4, 5.2, 5, 1.6, 5, 1.6, -1], 10, { crease: 50 }), { at: [x, y, z], s }));
  Object.assign(m.info, { tip: add(h, 0, -2, 18), tipBone: 'head', top: 96, heavy: 1, swipe: 1 });
  return m;
}

export function dragon() {
  const m = new Model('dragon', { height: 110, dark: 0.66 });
  m.materials({ scale: ['#3a3947', { pat: 'scales', rough: 0.4 }], belly: ['#a4543e', { pat: 'scales', rough: 0.5 }], dark: ['#1e1d28', { pat: 'scales', rough: 0.4 }], horn: ['#efe0bd', { pat: 'bone', rough: 0.4 }], claw: ['#2b2620', { rough: 0.3 }], skin: ['#8c2a2c', { pat: 'skin', rough: 0.5 }], eye: ['#ffb52a', { glow: 0.95 }], fire: ['#ff8a2a', { glow: 0.8 }] });
  beast(m, { back: [12, 46, -26], front: [13, 50, 16], neck: [66, 26], head: [92, 40], foot: 7, jaw: [-3, 5] });
  m.bone('neck2', 'neck', [0, 80, 32]);
  m.bones.find((b) => b.name === 'head').parent = 'neck2';
  m.bones.sort((a, b) => (a.name === 'neck2' && b.name === 'head' ? -1 : 0));
  const list = m.bones;
  list.splice(list.findIndex((b) => b.name === 'head'), 0, ...list.splice(list.findIndex((b) => b.name === 'neck2'), 1));
  chain(m, 'tail', 'hips', [[0, 46, -38], [0, 38, -56], [0, 27, -74], [0, 18, -92], [0, 14, -108]]);
  for (const [s, x] of [['L', 1], ['R', -1]]) m.bone(`wing${s}1`, 'chest', [x * 11, 66, 8]).bone(`wing${s}2`, `wing${s}1`, [x * 34, 90, -8]).bone(`wing${s}3`, `wing${s}2`, [x * 48, 78, -40]);
  m.piece('body', 1.35, 4600);
  m.part({ mat: 'scale', k: 7, soft: 6 }, [
    ['hips', ell([0, 47, -25], [15, 15.4, 17])], ['spine', ell([0, 50, -4], [15.4, 16, 18])], ['chest', ell([0, 53, 15], [16, 18, 16])], ['neck', cap([0, 58, 22], [0, 78, 32], 11, 7.6)], ['neck2', cap([0, 78, 32], [0, 91, 39], 7.6, 6.6)],
    ['tail1', cap([0, 46, -36], [0, 38, -56], 11.4, 8.4)], ['tail2', cap([0, 38, -56], [0, 27, -74], 8.4, 6)], ['tail3', cap([0, 27, -74], [0, 18, -92], 6, 4)], ['tail4', cap([0, 18, -92], [0, 14, -108], 4, 2.4)],
  ]);
  m.paint('belly', cap([0, 32, -30], [0, 38, 24], 11), { on: ['scale'] });
  m.paint('belly', cap([0, 48, 34], [0, 80, 43], 8), { on: ['scale'] });
  m.part({ mat: 'scale', k: 3, sym: true, soft: 5 }, [
    ['flegL', cap([13, 48, 16], [15.4, 26, 14], 9, 6)], ['fshinL', cap([15.4, 26, 14], [15.4, 8, 17], 5.6, 4.6)], ['ffootL', ell([15.4, 4.4, 20.4], [6, 4.4, 8])], ['legL', ell([13, 38, -24], [9.6, 15, 12.6], [-16, 0, 0])], ['shinL', tube([[14, 25, -20], [14, 16, -31], [14, 7, -30]], [6, 4.6, 4.2], 1)], ['footL', ell([14, 4.4, -26], [6, 4.4, 8.4])],
  ]);
  for (const [b, z, x] of [['ffootL', 27, 15.4], ['footL', -18.4, 14]]) m.geo({ mat: 'claw', bone: b, sym: true }, ...[-3.8, 0, 3.8].map((d) => strand([[x + d, 4.6, z - 2], [x + d * 1.1, 5, z + 3], [x + d * 1.2, 1, z + 6]], [1.7, 1.4, 0.1], { sides: 5, n: 4 })));
  const h = m.j('head');
  m.part({ mat: 'scale', k: 2.4, detail: 1.5 }, [['head', ell(add(h, 0, 2, 2), [7.8, 7, 9.4])], ['head', cap(add(h, 0, 0.6, 8), add(h, 0, -1.4, 22), 5.6, 3.8)], ['head', ball(add(h, 2.4, 1, 24), 1.9)], ['head', ball(add(h, -2.4, 1, 24), 1.9)]]);
  m.part({ mat: 'belly', k: 1.2, detail: 1.3 }, [['jaw', cap(add(h, 0, -5, 5), add(h, 0, -5.6, 20), 4, 2.6)]]);
  m.part({ mat: 'dark', sym: true, k: 0.8, detail: 1.3 }, [['head', cap(add(h, 3, 6.6, 11), add(h, 8, 7.6, 2), 2, 1.3)]]);
  m.part({ mat: 'eye', sym: true, detail: 1.6 }, [['head', ell(add(h, 5.4, 3.8, 8.6), [2, 1.6, 2.4], [0, 20, -14])]]);
  m.geo({ mat: 'horn', bone: 'head', sym: true }, strand([add(h, 5, 7, -3), add(h, 9, 14, -13), add(h, 8, 15, -26), add(h, 11, 21, -35)], [2.8, 2.4, 1.6, 0.1], { sides: 7, n: 10 }), strand([add(h, 7.4, 1, -3), add(h, 13, 1, -11), add(h, 15, 4, -18)], [1.9, 1.4, 0.1], { sides: 6, n: 6 }), ...[10, 15, 20].map((z) => strand([add(h, 3.6, -3, z), add(h, 3.8, -6.6, z + 0.6)], [0.9, 0.1], { sides: 4, n: 2 })));
  // plates down the spine
  const back = [[0, 97, 30, 'head'], [0, 88, 25, 'neck2'], [0, 77, 19, 'neck'], [0, 73, 9, 'chest'], [0, 68, -3, 'spine'], [0, 65, -15, 'spine'], [0, 61, -28, 'hips'], [0, 56, -41, 'tail1'], [0, 46, -54, 'tail2'], [0, 36, -67, 'tail2'], [0, 27, -80, 'tail3'], [0, 20, -93, 'tail4']];
  back.forEach(([x, y, z, b], i) => m.geo({ mat: 'skin', bone: b, color: (u, v) => (v > 0.6 ? 'fire' : 'skin') }, blade([[x, y - 4, z], [x, y + 5, z - 4], [x, y + 13 - Math.abs(i - 4) * 0.7, z - 12]], [5, 4.4, 0.2], 1.6, { up: [1, 0, 0], n: 3 })));
  m.geo({ mat: 'skin', bone: 'tail5' }, place(slab([0, -4, 9, 6, 0, 22, -9, 6], 0.9, { edge: 1.4 }), { at: [0, 14, -108], rot: [-90, 0, 0] }));
  // wings: arm, finger bones and skin between them, half folded
  const [A, B, C] = ['wingL1', 'wingL2', 'wingL3'].map((n) => m.j(n));
  const tips = [[52, 62, -66], [40, 50, -62], [26, 44, -48]];
  m.geo({ mat: 'scale', bone: 'wingL1', sym: true }, strand([A, seg(A, B, 0.5), B], [4.4, 3.4, 2.8], { sides: 7, n: 5 }));
  m.geo({ mat: 'scale', bone: 'wingL2', sym: true }, strand([B, add(seg(B, C, 0.5), 3, 2, 0), C], [2.8, 2.2, 1.8], { sides: 7, n: 5 }), strand([B, add(B, 3, 6, 3), add(B, 6, 8, 8)], [1.6, 1.1, 0.1], { sides: 5, n: 4 }));
  tips.forEach((t, i) => m.geo({ mat: 'scale', sym: true, weights: (u, v) => (i ? { wingL2: 1 - v * 0.5, wingL3: v * 0.5 } : { wingL3: 1 }) }, strand([i ? B : C, seg(i ? B : C, t, 0.5), t], [1.8, 1.3, 0.3], { sides: 5, n: 5 })));
  const edge = [C, ...tips, [12, 50, -20]];
  for (let i = 0; i < 4; i++) {
    m.geo({ mat: 'skin', sym: true, weights: (u, v, p) => { const k = Math.min(1, Math.max(0, (Math.abs(p[0]) - 12) / 34)); return { wingL1: Math.max(0, 1 - k * 1.7), wingL2: 1 - Math.abs(k - 0.6) * 1.2 > 0 ? 1 - Math.abs(k - 0.6) * 1.2 : 0, wingL3: Math.max(0, k * 1.6 - 0.8) }; }, color: (u, v) => (v > 0.94 ? 'dark' : 'skin') }, sheet(4, 6, (u, v) => {
      const o = i === 0 ? seg(B, C, 0.2) : i === 3 ? seg(A, B, 0.35) : B;
      const [p, q] = [seg(o, edge[i], v), seg(i === 3 ? seg(A, B, 0.1) : o, edge[i + 1], v)];
      const r = seg(p, q, u);
      const dip = Math.sin(u * Math.PI) * v;
      return [r[0] - dip * 1.5, r[1] + dip * 5 * (i === 0 ? 0.6 : 1), r[2] + dip * 6];
    }, 0.6));
  }
  Object.assign(m.info, { tip: add(h, 0, -2, 24), tipBone: 'head', top: 122, heavy: 1, wings: 1 });
  return m;
}

// --- big folk -------------------------------------------------------------------------------------------------------------

function ogreBody(m, mage) {
  humanoid(m, { hip: 40, torso: 44, neck: 0, shoulder: 23, upper: 26, fore: 25, hipW: 11, foot: 7, lean: 6 });
  m.bone('jaw', 'head', [0, 86, 12]);
  m.piece('body', 1.35, 3400);
  torso(m, { mat: 'skin', chest: [22, 17, 15], waist: [21, 15, 18], hips: [18, 12, 15], neck: 10, k: 9, belly: [19, 15, 17] });
  m.paint('belly', ell([0, 54, 24], [15, 19, 14]), { on: ['skin'] });
  arms(m, { mat: 'skin', r: [11, 8.6, 7, 8.6, 6], k: 4 });
  fists(m, { mat: 'skin', s: 1.4 });
  legs(m, { mat: 'skin', r: [11.4, 9.6, 7.6, 8, 6.6], k: 4 });
  const F = m.j('footL');
  m.part({ mat: 'skin', sym: true, k: 2 }, [['footL', cap(add(F, 0, -1.6, -1), add(F, 1.4, -2.8, 11), 7, 5.6)], ...[-5, 0, 5].map((d) => ['footL', ball(add(F, 1.4 + d, -4, 16 - Math.abs(d) * 0.4), 2.8)])]);
  m.part({ mat: 'hide', k: 2 }, [['hips', cyl([0, 34, 1], [0, 44, 1.6], 20, 20.6, 2)]]);
  tufts(m, { mat: 'hide', tip: 'dark', bone: 'hips', n: 14, w: 7, t: 2, at: (a) => [[Math.sin(a) * 18, 37, 1 + Math.cos(a) * 17], [Math.sin(a) * 24, 19 + (a % 1) * 5, 1 + Math.cos(a) * 22]] });
  const h = m.j('head');
  m.part({ mat: 'skin', k: 3, detail: 1.5 }, [['head', ell(add(h, 0, 9, 3), [11.4, 11.6, 11.4])], ['head', cap(add(h, -6, 13, 11), add(h, 6, 13, 11), 2.8, 2.8)], ['head', ball(add(h, 0, 8, 15), 3.4)], ['head', ell(add(h, 11, 9, 2), [2, 4, 3])], ['head', ell(add(h, -11, 9, 2), [2, 4, 3])]]);
  m.part({ mat: 'skin', k: 2, detail: 1.4 }, [['jaw', ell(add(h, 0, 0.6, 9), [10, 5.4, 8.4])]]);
  m.part({ mat: 'eye', sym: true, detail: 1.6 }, [['head', ball(add(h, 4.6, 10.4, 12.6), 1.6)]]);
  m.geo({ mat: 'tusk', bone: 'jaw', sym: true }, strand([add(h, 5.6, 2, 15), add(h, 7, 7, 18), add(h, 6, 12, 18)], [2.1, 1.7, 0.1], { sides: 6, n: 5 }));
}
const OGRE = { skin: ['#c9805a', { pat: 'skin', rough: 0.6 }], belly: ['#e6b48c', { pat: 'skin', rough: 0.6 }], hide: ['#7a5232', { pat: 'fur' }], dark: ['#432c1c', { pat: 'fur' }], tusk: ['#f0e4c6', { pat: 'bone' }], eye: ['#ffe06a', { glow: 0.5 }], wood: ['#6d4a2c', { pat: 'wood' }], iron: ['#6b6b76', { pat: 'metal', rough: 0.45, metal: 0.85 }], leather: ['#5c3a24', { pat: 'leather' }], glow: ['#7ae0ff', { glow: 0.85 }], ice: ['#8feaff', { pat: 'crystal', glow: 0.35 }], bone: ['#e2d6b8', { pat: 'bone' }], hair: ['#d8492a', { pat: 'fur' }], paint: ['#f2f4f4', {}] };
export function ogre() {
  const m = new Model('ogre', { height: 106, dark: 0.66 });
  m.materials(OGRE);
  ogreBody(m, false);
  const h = m.j('head');
  tufts(m, { mat: 'hair', bone: 'head', n: 6, w: 4, t: 3, from: -0.5, to: 0.5, at: (a) => [add(h, Math.sin(a) * 4, 19, 2), add(h, Math.sin(a) * 9, 32, -8)] });
  m.part({ mat: 'iron', k: 1 }, [['padL', half(ell(add(m.j('armL'), 3, 2, 0), [15, 13, 14.4]), add(m.j('armL'), 3, 1, 0), [-0.2, -1, 0])]]);
  m.part({ mat: 'leather' }, [['chest', cyl([-22, 78, 12], [20, 46, 22], 2.6, 2.6, 0.8)]]);
  const w = m.j('weaponR');
  m.piece('club', 1.2, 900);
  m.part({ mat: 'wood', k: 2 }, [['weaponR', tube([add(w, 0, 0, -12), add(w, 0, 0, 16), add(w, 1, 1, 38), add(w, 0, 0, 52)], [2.8, 3.4, 8, 6.4], 1)]]);
  m.part({ mat: 'iron' }, [['weaponR', cyl(add(w, 0, 0, 26), add(w, 0.6, 0.6, 30), 7.6, 8.4, 0.8)], ['weaponR', cyl(add(w, 0.8, 0.8, 42), add(w, 0.4, 0.4, 46), 9, 8.4, 0.8)]]);
  m.geo({ mat: 'iron', bone: 'weaponR' }, ...around(5, (a) => strand([add(w, Math.sin(a) * 6, Math.cos(a) * 6, 36), add(w, Math.sin(a) * 15, Math.cos(a) * 15, 37)], [2.2, 0.1], { sides: 5, n: 2 })), ...around(4, (a) => strand([add(w, Math.sin(a) * 4, Math.cos(a) * 4, 49), add(w, Math.sin(a) * 9, Math.cos(a) * 9, 57)], [2, 0.1], { sides: 5, n: 2 })));
  Object.assign(m.info, { stance: 'onehand', tip: add(w, 0, 0, 50), top: 116, stride: 0.8 });
  return m;
}
export function ogre_mage() {
  const m = new Model('ogre_mage', { height: 110, dark: 0.66 });
  m.materials({ ...OGRE, skin: ['#6f93b8', { pat: 'skin', rough: 0.6 }], belly: ['#b4cfe0', { pat: 'skin', rough: 0.6 }], hide: ['#d9dfe6', { pat: 'fur' }], dark: ['#8a96a8', { pat: 'fur' }] });
  ogreBody(m, true);
  const h = m.j('head');
  m.geo({ mat: 'tusk', bone: 'head', sym: true }, strand([add(h, 7, 16, 1), add(h, 18, 20, -1), add(h, 24, 32, 2)], [4, 3, 0.2], { sides: 7, n: 8 }));
  m.geo({ mat: 'ice', bone: 'chest' }, ...[[-12, 15, 20], [0, 20, -2], [12, 15, -24]].map(([x, l, r]) => place(shard(l, 4, { sides: 6, seed: l + x }), { at: [x, 80, -9], rot: [-28, 0, r] })));
  tufts(m, { mat: 'hide', tip: 'dark', bone: 'chest', n: 13, rows: 2, w: 6, t: 3, at: (a, r) => [[Math.sin(a) * 15, 84 - r * 2, 4 + Math.cos(a) * 11], [Math.sin(a) * (26 + r * 2), 73 - r * 7, 5 + Math.cos(a) * (19 + r * 2)]] });
  const w = m.j('weaponR');
  const at = (y, z, x = 0) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([at(0, -42), at(0, 8), at(0, 40)], [2.4, 2.8, 2.4], { sides: 7, n: 4 }), ...[1, -1].map((s) => strand([at(0, 38), at(0, 48, s * 12), at(0, 62, s * 8)], [2.6, 2.4, 0.4], { sides: 7, n: 6 })));
  m.geo({ mat: 'ice', bone: 'weaponR' }, place(shard(24, 5.4, { sides: 6, seed: 5 }), { at: at(0, 41), rot: [90, 0, 0] }));
  m.geo({ mat: 'bone', bone: 'weaponR' }, place(turned([0, 5, 4, 3, 4.6, -1, 2.6, -5, 0, -5], 8, { crease: 60 }), { at: at(-7, 34) }));
  Object.assign(m.info, { stance: 'staff', tip: at(0, 56), top: 118, stride: 0.75 });
  return m;
}

export function golem() {
  const m = new Model('golem', { height: 116, dark: 0.62 });
  m.materials({ rock: ['#8d8f97', { pat: 'stone' }], dark: ['#5d6069', { pat: 'stone' }], moss: ['#7f9f48', { pat: 'leaf' }], rune: ['#55e0ff', { glow: 0.9 }], core: ['#aef4ff', { glow: 1 }] });
  humanoid(m, { hip: 36, torso: 50, neck: -2, shoulder: 28, upper: 28, fore: 27, hipW: 13, foot: 8, lean: 8 });
  const rng = random(12);
  const R = (c, r, n = 18, d = 0.3) => facet(ell(c, r), n, d, rng);
  m.piece('body', 1.5, 4200);
  m.part({ mat: 'rock' }, [['chest', R([0, 80, 5], [27, 19, 19], 26)], ['spine', R([0, 56, 2], [15, 12, 13])], ['hips', R([0, 41, 0], [18, 12, 15])], ['chest', R([0, 91, -9], [18, 14, 15])]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  m.part({ mat: 'rock', sym: true }, [['padL', R(add(A, 2, 5, 0), [16, 14, 15])], ['armL', R(seg(A, E, 0.6), [9.4, 12, 9.4])], ['foreL', R(seg(E, H, 0.5), [13, 16, 13])], ['legL', R(seg(L, S, 0.5), [11, 12, 11])], ['shinL', R(seg(S, F, 0.55), [11.6, 11, 11.6])]]);
  m.part({ mat: 'dark', sym: true }, [['handL', R(add(H, 4, -7, 2), [11, 11, 12], 14)], ['footL', R(add(F, 1, -2, 3), [11.6, 7, 15], 14)], ['armL', ball(E, 6.4)], ['legL', ball(S, 6.6)]]);
  const h = m.j('head');
  m.part({ mat: 'dark', detail: 1.3 }, [['head', cut(R(add(h, 0, 7, 8), [11, 11, 11.4], 18, 0.24), box(add(h, 0, 8, 20), [8.6, 1.9, 7], 0.4))], ['head', R(add(h, 0, 16, 6), [7, 5, 7], 10)]]);
  m.part({ mat: 'core' }, [['head', ell(add(h, 0, 8, 13), [8.4, 2, 4])]]);
  m.part({ mat: 'core' }, [['chest', ball([0, 76, 21.6], 5.2)]]);
  m.part({ mat: 'dark' }, [['chest', ring([0, 76, 23], 7, 2.2, [80, 0, 0], 1.2)]]);
  m.part({ mat: 'moss', k: 2 }, [['padL', rough(ell(add(A, 2, 17, -1), [12, 4, 11]), 1.5, 5)], ['chest', rough(ell([-10, 103, -8], [12, 4, 11]), 1.5, 5)], ['foreR', rough(ell(add([-E[0], E[1], E[2]], -4, 4, 0), [8, 4, 8]), 1.4, 5)]]);
  const glyph = (mesh, bone) => m.geo({ mat: 'rune', bone }, mesh);
  for (const s of [1, -1]) {
    const b = s > 0 ? 'foreL' : 'foreR';
    const p = seg(E, H, 0.5);
    glyph(place(slab([-1, 0, 1, 0, 1, 12, 5, 16, 3.6, 17.4, -1, 13], 1, { edge: 0.4 }), { at: [s * (p[0] + 2), p[1] - 6, p[2] + 12.6], rot: [0, 0, 0] }), b);
    glyph(place(slab([-6, 0, 6, 0, 0, 9], 1, { edge: 0.4 }), { at: [s * 15, 78, 20.6], rot: [0, s * 24, 0] }), 'chest');
  }
  Object.assign(m.info, { stance: 'fists', tip: add(H, 4, -7, 2), tipBone: 'handL', top: 126, stride: 0.7 });
  return m;
}

/** Roshan: nearly as wide as he is tall. Arms like tree trunks, horns, tusks and a back full of stone spikes. */
export function behemoth() {
  const m = new Model('behemoth', { height: 190, dark: 0.6, light: 1.05 });
  m.materials({ hide: ['#7d5539', { pat: 'skin', rough: 0.6 }], belly: ['#b98f66', { pat: 'skin', rough: 0.55 }], plate: ['#4c4349', { pat: 'stone' }], spike: ['#7f746c', { pat: 'stone' }], horn: ['#eadbb6', { pat: 'bone', rough: 0.4 }], tip: ['#7a5a3a', { pat: 'bone', rough: 0.4 }], claw: ['#2a2228', { rough: 0.35 }], tooth: ['#f2e8cc', { pat: 'bone' }], mouth: ['#6a1c20', { rough: 0.4 }], eye: ['#ffa02e', { glow: 1 }] });
  humanoid(m, { hip: 60, torso: 76, neck: -6, shoulder: 52, upper: 46, fore: 46, hipW: 23, foot: 13, lean: 42 });
  const h = m.j('head');
  m.bone('jaw', 'head', add(h, 0, -2, 8));
  chain(m, 'tail', 'hips', [[0, 58, -24], [0, 42, -48], [0, 24, -68]]);
  const rng = random(21);
  m.piece('body', 2.5, 9000);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  // one skin from the head to the toes, so that nothing opens when he lifts his arms
  const limbs = ['L', 'R'].flatMap((q) => {
    const at = ([x, y, z]) => [q === 'L' ? x : -x, y, z];
    const turn = q === 'L' ? 43 : -43;
    return [
      [`arm${q}`, ball(at(A), 25)], [`arm${q}`, cap(at(A), at(E), 20, 15)], [`arm${q}`, ell(at(seg(A, E, 0.5)), [18, 25, 18], [0, 0, turn])], [`fore${q}`, cap(at(E), at(H), 15, 14)], [`fore${q}`, ell(at(seg(E, H, 0.34)), [18, 27, 18], [0, 0, turn])],
      [`leg${q}`, cap(at(add(L, 0, 1)), at(S), 21, 15)], [`shin${q}`, cap(at(S), at(F), 15, 14)], [`foot${q}`, ell(at(add(F, 2, -3, 8)), [17, 10, 23])],
    ];
  });
  m.part({ mat: 'hide', k: 12, soft: 9 }, [
    ['hips', ell([0, 62, -2], [34, 25, 28])], ['spine', ell([0, 90, 8], [40, 32, 32])], ['chest', ell([0, 120, 18], [50, 36, 36])], ['chest', ell([0, 138, 0], [42, 26, 32])], ['neck', cap([0, 128, 34], [0, 134, 52], 27, 23)],
    ['tail1', cap([0, 58, -22], [0, 42, -48], 20, 13)], ['tail2', cap([0, 42, -48], [0, 24, -68], 13, 7)], ['tail3', cap([0, 24, -68], [0, 14, -82], 7, 3)], ...limbs,
  ]);
  fists(m, { mat: 'hide', s: 3 });
  m.part({ mat: 'belly', k: 1.5 }, [['chest', ell([0, 114, 46], [28, 10, 15], [-20, 0, 0])], ['spine', ell([0, 98, 38], [30, 10, 13], [-6, 0, 0])], ['spine', ell([0, 82, 33], [28, 10, 12], [8, 0, 0])], ['hips', ell([0, 67, 27], [23, 10, 11], [18, 0, 0])]]);
  m.geo({ mat: 'claw', bone: 'footL', sym: true }, ...[-10, 0, 10].map((d) => strand([add(F, 2 + d, -3, 25 - Math.abs(d) * 0.3), add(F, 2 + d * 1.1, -3, 33 - Math.abs(d) * 0.3), add(F, 2 + d * 1.2, -11, 39 - Math.abs(d) * 0.3)], [5.4, 4.4, 0.3], { sides: 6, n: 5 })));
  // stone grows on him: shoulders, forearms and shins
  const rock = (c, r, down = [0, -1, 0], n = 18) => facet(half(ell(c, r), add(c, 0, -r[1] * 0.1, 0), down), n, 0.24, rng);
  m.part({ mat: 'plate', sym: true, detail: 0.9 }, [['padL', rock(add(A, 6, 6, -4), [27, 24, 28], [-0.5, -1, 0])]]);
  m.part({ mat: 'plate', detail: 0.9 }, [['chest', rock([0, 150, -4], [30, 18, 26])], ['chest', rock([0, 134, -22], [32, 20, 18], [0, -0.6, 1])], ['spine', rock([0, 104, -20], [28, 20, 15], [0, 0, 1])], ['hips', rock([0, 76, -22], [23, 17, 13], [0, 0, 1])]]);
  m.part({ mat: 'plate', sym: true, detail: 0.9 }, [['foreL', facet(half(ell(add(seg(E, H, 0.42), 6, 2, 0), [15, 21, 18], [0, 0, 43]), seg(E, H, 0.42), [-0.7, -0.7, 0]), 16, 0.24, rng)]]);
  const horn = (u, v) => (v > 0.68 ? 'tip' : 'horn');
  const spikes = (bone, list) => list.forEach(([x, y, z, l, r, rx, rz]) => m.geo({ mat: 'spike', bone }, place(shard(l, r, { sides: 6, seed: l + r + x, cut: 0.4 }), { at: [x, y, z], rot: [rx, 0, rz] })));
  spikes('chest', [[0, 160, 10, 34, 9, -12, 0], [0, 160, -8, 40, 10, -28, 0], [0, 150, -26, 38, 10, -52, 0], [19, 154, 4, 27, 8, -14, -30], [-19, 154, 4, 27, 8, -14, 30], [22, 146, -16, 29, 8, -42, -28], [-22, 146, -16, 29, 8, -42, 28]]);
  spikes('spine', [[0, 118, -32, 34, 9, -68, 0], [18, 112, -28, 24, 7, -66, -26], [-18, 112, -28, 24, 7, -66, 26]]);
  spikes('hips', [[0, 82, -32, 27, 8, -80, 0]]);
  spikes('tail1', [[0, 60, -40, 18, 6, -60, 0]]);
  spikes('tail2', [[0, 42, -58, 14, 5, -64, 0]]);
  for (const s of [1, -1]) {
    spikes(s > 0 ? 'padL' : 'padR', [[s * (A[0] + 8), A[1] + 24, A[2] - 4, 34, 10, -10, s * -26], [s * (A[0] + 24), A[1] + 14, A[2] - 2, 26, 8, -6, s * -58], [s * (A[0] - 2), A[1] + 22, A[2] - 20, 24, 8, -44, s * -12]]);
    const p = seg(E, H, 0.4);
    spikes(s > 0 ? 'foreL' : 'foreR', [[s * (p[0] + 14), p[1] + 14, p[2] - 4, 22, 7, -14, s * -50], [s * (p[0] + 20), p[1] - 4, p[2] - 2, 18, 6, -10, s * -66]]);
  }
  // head: a wide skull with a heavy lower jaw
  m.piece('head', 1.7, 4400);
  m.part({ mat: 'hide', k: 5, detail: 1.3 }, [
    ['head', ell(add(h, 0, 9, 16), [25, 20, 22])], ['head', cap(add(h, -8, 3, 31), add(h, 8, 3, 31), 12, 12)], ['head', ell(add(h, 17, 2, 18), [9, 11, 13])], ['head', ell(add(h, -17, 2, 18), [9, 11, 13])],
  ]);
  m.part({ mat: 'hide', k: 3, sym: true, detail: 1.3 }, [['head', cap(add(h, 3, 14, 36), add(h, 20, 21, 28), 5.4, 5)]]);
  m.part({ mat: 'plate', detail: 1.1 }, [['head', facet(half(ell(add(h, 0, 13, 8), [25, 19, 22]), add(h, 0, 21, 0), [0, -1, 0.3]), 20, 0.2, rng)]]);
  m.part({ mat: 'hide', k: 5, detail: 1.3 }, [['jaw', cap(add(h, -11, -15, 30), add(h, 11, -15, 30), 10, 10)], ['jaw', ell(add(h, 0, -13, 16), [22, 9, 17])]]);
  m.part({ mat: 'mouth' }, [['jaw', ell(add(h, 0, -7, 30), [16, 4, 13])]]);
  m.part({ mat: 'eye', sym: true, detail: 1.6 }, [['head', ell(add(h, 11, 12.6, 36), [4.6, 2.5, 3], [0, 22, 20])]]);
  m.part({ mat: 'claw', sym: true, detail: 1.6 }, [['head', ell(add(h, 4.6, 6.4, 42), [1.3, 2.8, 1.6], [0, 0, -34])]]);
  m.geo({ mat: 'horn', bone: 'head', sym: true, color: horn }, strand([add(h, 19, 19, 10), add(h, 42, 28, 4), add(h, 58, 32, 24), add(h, 54, 42, 50)], [10.4, 9, 6, 0.3], { sides: 9, n: 13 }), strand([add(h, 11, 27, 4), add(h, 18, 43, -6), add(h, 17, 54, -20)], [6.6, 5, 0.3], { sides: 8, n: 8 }));
  m.geo({ mat: 'tooth', bone: 'jaw', sym: true }, strand([add(h, 15, -10, 37), add(h, 19, 1, 42), add(h, 17, 14, 42)], [5, 4, 0.3], { sides: 7, n: 7 }), strand([add(h, 8, -9, 40), add(h, 8.6, -2, 43)], [3, 0.2], { sides: 5, n: 2 }), strand([add(h, 2.8, -9, 41), add(h, 2.8, -4, 43)], [2.4, 0.2], { sides: 5, n: 2 }));
  m.geo({ mat: 'tooth', bone: 'head', sym: true }, strand([add(h, 11.4, -4, 39), add(h, 11.8, -14, 41)], [3.2, 0.2], { sides: 5, n: 2 }));
  Object.assign(m.info, { stance: 'fists', tip: add(H, 8, -16, 4), tipBone: 'handL', top: 206, heavy: 1, back: 30 });
  return m;
}

/** What hexed heroes turn into. */
export function toad() {
  const m = new Model('toad', { height: 44, dark: 0.7 });
  m.materials({ skin: ['#7fb33a', { pat: 'skin', rough: 0.35 }], belly: ['#efe3a0', { pat: 'skin', rough: 0.35 }], wart: ['#4f7a26', { pat: 'skin', rough: 0.4 }], eye: ['#ffce3a', { rough: 0.12, glow: 0.2 }], pupil: ['#16120c', { rough: 0.1 }], mouth: ['#8a3a3a', {}], crown: ['#f0b83e', { pat: 'metal', rough: 0.25, metal: 0.95 }], gem: ['#c06aff', { glow: 0.6 }] });
  m.bone('root', null, [0, 0, 0]).bone('hips', 'root', [0, 14, 0]).bone('head', 'hips', [0, 24, 6]).bone('jaw', 'head', [0, 18, 6]).bone('legL', 'hips', [13, 12, -8]).bone('legR', 'hips', [-13, 12, -8]);
  m.info.rig = 'toad';
  m.piece('body', 0.9, 2200);
  m.part({ mat: 'skin', k: 4 }, [['hips', ell([0, 15, -3], [16, 13, 17], [-14, 0, 0])], ['head', ell([0, 23, 8], [15, 9.4, 11.4])], ['head', ball([8.4, 31, 8], 5.8)], ['head', ball([-8.4, 31, 8], 5.8)]]);
  m.paint('belly', ell([0, 10, 13], [14, 13, 12]), { on: ['skin'] });
  m.part({ mat: 'skin', sym: true, k: 2.4 }, [['legL', ell([15, 11, -9], [6.6, 7.4, 12], [0, 14, 0])], ['legL', cap([17, 5, -4], [19, 3, 6], 4, 2.8)], ['hips', cap([10, 12, 10], [13.6, 3, 15], 3.8, 2.8)], ['hips', ell([14, 1.8, 18], [4.6, 1.6, 5])]]);
  m.part({ mat: 'eye', sym: true, detail: 1.6 }, [['head', ball([9.4, 32, 11], 4.4)]]);
  m.part({ mat: 'pupil', sym: true, detail: 1.6 }, [['head', ell([10, 32.2, 14.6], [2.9, 1.5, 1.6])]]);
  m.part({ mat: 'mouth' }, [['head', cut(ring([0, 21, 6], 13.4, 0.7, [4, 0, 0]), box([0, 20, -8], [20, 6, 10]))]]);
  m.part({ mat: 'wart' }, [[7, 27, -9, 2], [-5, 28, -7, 2.4], [1, 27, -13, 2], [-10, 23, -11, 1.8], [11, 21, -13, 1.7]].map(([x, y, z, r]) => ['hips', ball([x, y, z], r)]));
  m.geo({ mat: 'crown', bone: 'head' }, place(turned([5.4, 3, 5.6, 0, 5, 0, 5, 3], 12), { at: [0, 32, 4] }), ...around(6, (a) => place(turned([0, 5, 1.6, 0], 4), { at: [Math.sin(a) * 5.2, 34, 4 + Math.cos(a) * 5.2] })));
  m.geo({ mat: 'gem', bone: 'head' }, ...around(3, (a) => place(turned([0, 1.7, 1.4, 0, 0, -1.7], 6, { crease: 10 }), { at: [Math.sin(a) * 5.8, 33.6, 4 + Math.cos(a) * 5.8] })));
  Object.assign(m.info, { top: 56 });
  return m;
}

