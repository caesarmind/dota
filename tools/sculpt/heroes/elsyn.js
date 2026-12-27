// Crystal Maiden: golden hair, a blue cloak with a thick white fur collar over a pale dress, and a staff that holds a crystal of ice.
import { add, arms, around, bead, boots, cuff, face, fists, hoop, legs, seg, skirt, torso } from '../anatomy.js';
import { blade, place, shard, sheet, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cyl, ell, half } from '../sdf.js';

export default function elsyn() {
  const m = new Model('elsyn', { height: 144, dark: 0.74 });
  m.materials({
    skin: ['#efc3a2', { pat: 'skin', rough: 0.5 }], hair: ['#e9bf55', { pat: 'fur', rough: 0.45 }], shine: ['#f8e29a', { pat: 'fur', rough: 0.45 }], blue: ['#2a6cc4', { pat: 'cloth' }], deep: ['#1b4488', { pat: 'cloth' }], sky: ['#a8d4f4', { pat: 'cloth' }], white: ['#f3f6fa', { pat: 'cloth' }],
    fur: ['#f8fafd', { pat: 'fur' }], silver: ['#cfdbe8', { pat: 'metal', rough: 0.24, metal: 0.88 }], gold: ['#e0b04a', { pat: 'metal', rough: 0.28, metal: 0.9 }], leather: ['#7d5a43', { pat: 'leather' }],
    ice: ['#7fd4ff', { pat: 'crystal', glow: 0.35 }], glow: ['#a8f0ff', { glow: 0.85 }], eye: ['#2f86d8', { rough: 0.12 }], pearl: ['#faf7f2', {}], lips: ['#c9606a', { rough: 0.4 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 60, torso: 40, neck: 6, shoulder: 14, upper: 22, fore: 22, hipW: 7.5, lean: 1 });
  chain(m, 'cape', 'chest', [[0, 97, -9], [0, 74, -15], [0, 49, -20], [0, 24, -24]]);
  chain(m, 'hair', 'head', [[0, 114, -9], [0, 101, -13], [0, 86, -16]]);

  m.piece('body', 1, 4800);
  torso(m, { mat: 'sky', chest: [12.6, 13, 9.2], waist: [9, 10, 7.6], hips: [12, 9, 9.8], neck: 4, pecs: 3.4 });
  arms(m, { mat: 'white', r: [5.8, 4.7, 4, 4.4, 3.2] });
  fists(m, { mat: 'skin', s: 0.86 });
  legs(m, { mat: 'white', r: [6.4, 5.6, 5, 5.2, 3.8] });
  boots(m, { mat: 'leather', cuff: 'fur', w: 5.2, len: 11.5, h: 0.6, r: 6 });
  const [E, H] = ['foreL', 'handL'].map((j) => m.j(j));
  m.part({ mat: 'skin', k: 2 }, [['chest', cap([0, 97, 2], [0, 105, 1.4], 6.4, 4.2)]]);
  // bodice: blue at the sides, silver laces in front, a belt with a crystal
  m.over('torso', 'blue', 1.1, half(box([0, 79, 2], [15, 17, 14], 2), [0, 93, 6], [0, 1, 0.5]));
  m.over('torso', 'white', 1.6, half(box([0, 78, 12], [3.4, 17, 9], 1.4), [0, 78, 5], [0, 0, -1]));
  for (const y of [86, 80, 74]) m.over('torso', 'silver', 2, half(box([0, y, 11], [4.4, 0.7, 8], 0.3), [0, y, 6], [0, 0, -1]));
  m.over('torso', 'silver', 1.5, half(half(box([0, 91.6, 4], [16, 5, 16], 2), [0, 90.4, 0], [0, -1, 0.5]), [0, 91.8, 0], [0, 1, -0.5]));
  m.part({ mat: 'silver' }, [['hips', cyl([0, 61.4, 0.3], [0, 65.4, 0.3], 11.6, 10.8, 1.2)]]);
  m.geo({ mat: 'glow', bone: 'hips' }, bead([0, 63.4, 11.6], 2.7, 6));
  // wide sleeves lined with fur
  m.part({ mat: 'blue', sym: true, k: 1.6 }, [['foreL', cyl(seg(E, H, 0.16), seg(E, H, 0.92), 4.9, 8.6, 1.2)]]);
  m.part({ mat: 'fur', sym: true, k: 2.4, detail: 1.3 }, around(12, (a) => ['foreL', ball(add(seg(E, H, 0.94), Math.cos(a) * 6, Math.cos(a) * 5.6, Math.sin(a) * 8), 2.7)]));
  m.geo({ mat: 'silver', bone: 'foreL', sym: true }, cuff(E, H, 0.2, 5.2, 1, 0.7));

  m.piece('head', 0.75, 3600);
  const h = m.j('head');
  face(m, { skin: 'skin', white: 'pearl', lips: 'lips', brow: 'hair', jaw: 0.94, nose: 0.85 });
  m.part({ mat: 'hair', k: 2.2, detail: 1.2 }, [['head', half(ell(add(h, 0, 10, -1), [9.8, 10.4, 10.8]), add(h, 0, 10, 4), [0, -0.55, 1])], ['head', ball(add(h, 0, 6, -8), 7.6)], ['head', ell(add(h, 8.4, 6, 1), [2.4, 7.6, 4.2])], ['head', ell(add(h, -8.4, 6, 1), [2.4, 7.6, 4.2])]]);
  const lock = (p, w, bones, sym = true) => m.geo({ mat: 'hair', sym, weights: bones, color: (u, v) => (u > 0.4 && u < 0.6 ? 'shine' : v > 0.75 ? 'shine' : 'hair') }, blade(p.map((q) => add(h, ...q)), w, w[1] * 0.6, { up: [0.3, 0, 1], n: 12 }));
  const front = (u, v) => ({ head: 1 - v * 0.75, chest: v * 0.75 });
  // parted in the middle, two long locks in front, the rest falls down the back
  lock([[0.4, 19, 5.6], [5.8, 17, 9], [9, 10.4, 7.8], [9.6, 3, 6.6]], [2, 3.8, 3.4, 0.3], front);
  lock([[7.6, 13, 6], [10, 4, 5.8], [10.4, -7, 6.6], [9, -17, 10.6], [9.6, -29, 11.6], [8, -36, 11.4]], [2.4, 3.8, 4, 3.6, 2.8, 0.2], front);
  lock([[8.8, 11, 1], [11.4, 0, 1.4], [12.2, -10, 3.4], [12.8, -20, 7.4]], [2.6, 3.8, 3.4, 0.2], front);
  for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) m.geo({ mat: 'hair', weights: (u, v) => chainWeights('hair', 3, v, 'head'), color: (u, v) => (v > 0.7 ? 'shine' : 'hair') }, blade([add(h, x * 0.7, 13, -8.4), add(h, x * 1.1, 0, -14.4), add(h, x * 1.5, -12, -17.4), add(h, x * 1.4, -27 + Math.abs(x), -18)], [3.4, 4.6, 4, 0.3], 2.8, { up: [x * 0.05, 0, -1], n: 9 }));
  // a silver band with three points of ice
  m.geo({ mat: 'silver', bone: 'head' }, hoop(add(h, 0, 13.4, 0.2), 10.2, 0.8, { rot: [-14, 0, 0], s: [0.98, 1.5, 1.04] }));
  for (const [a, l] of [[0, 9], [0.46, 6], [-0.46, 6]]) m.geo({ mat: a ? 'ice' : 'glow', bone: 'head' }, place(shard(l, 1.6, { sides: 5, seed: l }), { at: add(h, Math.sin(a) * 10.2, 14.6 + Math.cos(a) * 1.4, 0.2 + Math.cos(a) * 10.6), rot: [12, 0, -20 * Math.sin(a)] }));

  // dress: pale below, blue panels above it, open in front
  skirt(m, { mat: 'white', trim: 'sky', top: 62, bottom: 6, r0: [10.8, 9.2], r1: [22, 20.4], folds: 10, amp: 1.8, segs: 44, rows: 10, flare: 1.1 });
  skirt(m, { mat: 'sky', trim: 'silver', top: 63, bottom: 20, r0: [11.4, 9.8], r1: [21, 19.4], folds: 8, amp: 1.8, segs: 40, rows: 8, open: 0.14, flare: 1.05, hem: 0.92 });
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.5, legL: v * 0.25, legR: v * 0.25 }), color: (u, v) => (v > 0.93 ? 'silver' : 'team') }, sheet(4, 8, (u, v) => [(u - 0.5) * (7 + v * 1.4), 62 - v * 45 - (0.5 - Math.abs(u - 0.5)) * v * 7, 11.6 + v * 9.4], 0.9));

  // the cloak with its collar of fur, and fur all along the hem
  m.geo({ mat: 'blue', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.9 || u < 0.07 || u > 0.93 ? 'fur' : v > 0.82 ? 'deep' : 'blue') },
    sheet(18, 14, (u, v) => {
      const a = (u - 0.5) * (3.2 - v * 0.9);
      return [Math.sin(a) * (14.6 + v * 15), 100 - v * 88 - Math.abs(u - 0.5) * 5 * (1 - v), 0 - Math.cos(a) * (9 + v * 9) - v * 7 + Math.sin(u * 28) * 1.6 * v];
    }, 1.3));
  m.piece('collar', 1.15, 2600);
  m.part({ mat: 'fur', k: 2.6 }, [...around(17, (a) => {
    const c = Math.cos(a);
    return ['chest', ball([Math.sin(a) * 13.6, 100.6 - Math.max(0, c) * 5.4 + Math.max(0, -c) * 3, 1 + c * 9.6], 5.2)];
  }, 0.34, Math.PI * 2 - 0.34), ...around(13, (a) => ['chest', ball([Math.sin(a) * 18.4, 95.6 - Math.max(0, Math.cos(a)) * 3, -1 + Math.cos(a) * 11.4], 4.2)], 0.9, Math.PI * 2 - 0.9)]);
  m.geo({ mat: 'silver', bone: 'chest' }, place(turned([0, 2.4, 2.8, 1.6, 4, 0, 2.8, -1], 6, { crease: 10 }), { at: [0, 93, 13.6], rot: [78, 0, 0] }));
  m.geo({ mat: 'glow', bone: 'chest' }, bead([0, 93.2, 15.4], 1.9, 6));

  // the staff: it stands upright while the arm is bent, so its length runs from back to front here
  const w = m.j('weaponR');
  const at = (y, z, x = 0) => add(w, x, y, z);
  m.geo({ mat: 'silver', bone: 'weaponR' }, strand([at(0, -60), at(0, 42)], [1.5, 1.7], { sides: 8, n: 2 }), place(turned([0, 8, 1.4, 4, 1.9, 0, 0, -2], 8), { at: at(0, -61), rot: [-90, 0, 0] }));
  m.geo({ mat: 'blue', bone: 'weaponR' }, strand([at(0, -11), at(0, 11)], [2.1, 2.1], { sides: 8, n: 2 }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, ...[-40, -13, 12, 34].map((z) => strand([at(0, z), at(0, z + 1.4), at(0, z + 2.8)], [1.9, 2.8, 1.9], { sides: 8, n: 4 })));
  m.geo({ mat: 'silver', bone: 'weaponR' }, ...around(4, (a) => {
    const p = (r, z) => at(Math.cos(a) * r, z, Math.sin(a) * r);
    return strand([p(1, 40), p(7, 45), p(9.4, 54), p(6, 64)], [1.9, 1.8, 1.4, 0.2], { sides: 6, n: 10 });
  }));
  m.geo({ mat: 'ice', bone: 'weaponR' }, place(shard(32, 5.8, { sides: 6, seed: 3, base: 0.4 }), { at: at(0, 43), rot: [90, 0, 0] }), ...around(4, (a, i) => place(shard(13 + (i % 2) * 4, 2.4, { sides: 5, seed: i + 5 }), { at: at(Math.cos(a + 0.78) * 2.6, 45, Math.sin(a + 0.78) * 2.6), rot: [90 - Math.cos(a + 0.78) * 30, Math.sin(a + 0.78) * 30, 0] })));
  Object.assign(m.info, { stance: 'frost', tip: at(0, 62), top: 142, stride: 0.75 });
  return m;
}
