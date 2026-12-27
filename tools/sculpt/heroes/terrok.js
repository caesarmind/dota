// Earthshaker: a horned giant with hooves and a shaggy mane, and the totem he shakes the ground with: a carved tree trunk.
import { add, arms, around, band, bead, cuff, fists, hoop, seg, torso, tufts } from '../anatomy.js';
import { aim, blade, place, sheet, strand, turned } from '../geo.js';
import { Model, chainWeights, humanoid } from '../model.js';
import { ball, cap, cut, cyl, ell, tube } from '../sdf.js';

export default function terrok() {
  const m = new Model('terrok', { height: 160, dark: 0.66 });
  m.materials({
    fur: ['#7a5136', { pat: 'fur', rough: 0.85 }], belly: ['#a88460', { pat: 'fur', rough: 0.85 }], mane: ['#33211a', { pat: 'fur', rough: 0.7 }], strand: ['#5c3c28', { pat: 'fur', rough: 0.7 }], hide: ['#4d3628', { pat: 'skin', rough: 0.6 }], snout: ['#c39a78', { pat: 'skin', rough: 0.5 }],
    horn: ['#d9cba6', { pat: 'bone', rough: 0.4 }], hornTip: ['#5a4a38', { pat: 'bone', rough: 0.4 }], hoof: ['#2b2320', { rough: 0.45 }], eye: ['#ffc54a', { glow: 0.55 }], leather: ['#5a3522', { pat: 'leather' }], strap: ['#35211a', { pat: 'leather' }],
    brass: ['#cf923a', { pat: 'metal', rough: 0.35, metal: 0.88 }], wood: ['#8a5a34', { pat: 'wood', rough: 0.8 }], bark: ['#5e3c24', { pat: 'wood', rough: 0.9 }], teal: ['#2f8f88', { pat: 'wood', rough: 0.6 }], red: ['#b23a26', { pat: 'wood', rough: 0.6 }], cream: ['#e4d5ae', { pat: 'wood', rough: 0.6 }],
    glow: ['#ffb43a', { glow: 0.7 }], tooth: ['#efe4c6', { pat: 'bone', rough: 0.4 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 56, torso: 50, neck: 0, shoulder: 28, upper: 28, fore: 28, hipW: 13, lean: 10, foot: 9 });
  Object.assign(m.j('neck'), [0, 104, 11]);
  Object.assign(m.j('head'), [0, 110, 21]);
  m.bone('jaw', 'head', [0, 108, 24]).bone('flap1', 'hips', [0, 54, 15]).bone('flap2', 'flap1', [0, 39, 18]).bone('tail1', 'hips', [0, 56, -14]).bone('tail2', 'tail1', [0, 44, -21]).bone('tail3', 'tail2', [0, 30, -24]);

  m.piece('body', 1.4, 7200);
  torso(m, { mat: 'fur', chest: [27, 20, 18], waist: [20, 15, 15], hips: [19, 12, 15], neck: 13, pecs: 7, back: 8, k: 9 });
  m.over('torso', 'belly', 0.8, ell([0, 76, 26], [14, 26, 18]));
  arms(m, { mat: 'fur', r: [13.4, 10.6, 8.8, 11.6, 7.8], biceps: 1.2 });
  fists(m, { mat: 'hide', s: 1.46 });
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  m.part({ mat: 'fur', sym: true, k: 5, soft: 5 }, [['legL', cap(add(L, 0, 2), add(S, 0, 1, 2), 15, 10)], ['legL', ell(seg(L, S, 0.4), [12, 15, 14])], ['shinL', cap(add(S, 0, 1, 2), add(F, 0, 6, -3), 9.6, 7)]]);
  // cloven hooves under a fringe of long hair
  m.part({ mat: 'hoof', sym: true, k: 1.2 }, [['footL', cyl([F[0] - 3.4, 0.2, F[2] + 5], [F[0] - 2.4, 10, F[2] + 1], 6.4, 4.8, 1)], ['footL', cyl([F[0] + 4.4, 0.2, F[2] + 5], [F[0] + 3, 10, F[2] + 1], 6.4, 4.8, 1)]]);
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1;
    tufts(m, { mat: 'fur', tip: 'strand', bone: `foot${s}`, n: 13, w: 5, t: 3, bend: 2, at: (a) => [[x * F[0] + Math.sin(a) * 5, 19, F[2] + Math.cos(a) * 5], [x * F[0] + Math.sin(a) * 11, 5.4, F[2] + 1 + Math.cos(a) * 11]] });
  }
  // belt, kilt of leather strips, cloth in front
  m.part({ mat: 'strap' }, [['hips', cyl([0, 52, 1], [0, 61, 1.4], 21.6, 21.4, 2)]]);
  m.geo({ mat: 'brass', bone: 'hips' }, hoop([0, 52.6, 1], 21.6, 1), hoop([0, 60.6, 1.4], 21.4, 1), place(turned([0, 3.6, 4, 3, 5, 1.4, 8, 1, 9.4, 0, 8, -2], 16), { at: [0, 56.6, 21.4], rot: [90, 0, 0] }));
  m.geo({ mat: 'teal', bone: 'hips' }, bead([0, 56.6, 24], 3.4, 10));
  for (let i = 0; i < 12; i++) {
    const a = 0.62 + (i / 11) * (Math.PI * 2 - 1.24);
    const b = Math.sin(a) > 0.2 ? 'legL' : Math.sin(a) < -0.2 ? 'legR' : 'hips';
    m.geo({ mat: 'leather', bone: b }, blade([[Math.sin(a) * 20.6, 55, 1 + Math.cos(a) * 20], [Math.sin(a) * 24, 42, 1 + Math.cos(a) * 23.4], [Math.sin(a) * 25.6, 28 + (i % 2) * 4, 1 + Math.cos(a) * 25]], [5.4, 5.8, 3.4], 1.6, { up: [Math.sin(a), 0, Math.cos(a)], n: 4 }));
    m.geo({ mat: 'brass', bone: b }, bead([Math.sin(a) * 26, 31 + (i % 2) * 4, 1 + Math.cos(a) * 25.4], 1.5));
  }
  m.geo({ mat: 'team', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (v > 0.92 || u < 0.1 || u > 0.9 ? 'brass' : 'team') }, sheet(5, 8, (u, v) => [(u - 0.5) * (17 - v * 2), 55 - v * 36 - (0.5 - Math.abs(u - 0.5)) * v * 8, 21.4 + v * 3], 1.2));
  // arms: bands, painted bracers
  m.part({ mat: 'leather', sym: true }, [['foreL', band(E, H, 0.3, 0.9, 11.6, 9.4, 1.6)]]);
  m.geo({ mat: 'brass', bone: 'foreL', sym: true }, cuff(E, H, 0.3, 11.8, 1.8, 1.2), cuff(E, H, 0.9, 9.8, 1.8, 1.2));
  m.geo({ mat: 'teal', bone: 'foreL', sym: true }, cuff(E, H, 0.6, 10.8, 2.6, 0.7));
  m.geo({ mat: 'brass', bone: 'armL', sym: true }, cuff(A, E, 0.62, 11, 1.6, 1.2), cuff(A, E, 0.74, 10.6, 1.2, 1.1));
  // a necklace of teeth and beads
  m.part({ mat: 'strap' }, [['chest', tube([[-20, 105, 8], [-12, 95, 25], [0, 90, 29.6], [12, 95, 25], [20, 105, 8]], [1.5, 1.5, 1.5], 0.3)]]);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = (t - 0.5) * 30;
    const y = 90 + (t - 0.5) ** 2 * 40;
    const z = 30 - (t - 0.5) ** 2 * 30;
    m.geo({ mat: i % 2 ? 'teal' : 'tooth', bone: 'chest' }, i % 2 ? bead([x, y, z], 2.1) : strand([[x, y, z], [x * 1.02, y - 5, z + 2], [x * 1.04, y - 10, z + 1.4]], [1.9, 1.5, 0.1], { sides: 6, n: 4 }));
  }

  // the head of a bull
  m.piece('head', 0.95, 3600);
  const h = m.j('head');
  m.part({ mat: 'fur', k: 4.4, detail: 1.5 }, [
    ['head', ell(add(h, 0, 6.6, 0), [11, 10.4, 12])], ['head', cap(add(h, 0, 4.6, 6), add(h, 0, 0, 16), 8.2, 6.8)], ['neck', cap([0, 98, 4], add(h, 0, 3, -5), 18, 12)], ['head', cap(add(h, -6.6, 11.6, 6.6), add(h, 6.6, 11.6, 6.6), 3, 3)],
  ]);
  m.part({ mat: 'snout', k: 2, detail: 1.6 }, [['head', cut(cut(ell(add(h, 0, 0, 18.4), [7.6, 5.6, 5]), ball(add(h, 3.4, 1.2, 23), 1.7)), ball(add(h, -3.4, 1.2, 23), 1.7))]]);
  m.part({ mat: 'snout', k: 2, detail: 1.4 }, [['jaw', ell(add(h, 0, -5.6, 14.4), [6, 3, 6.6])], ['jaw', ell(add(h, 0, -4.4, 7), [7, 4, 7])]]);
  m.part({ mat: 'eye', sym: true, detail: 1.8 }, [['head', ell(add(h, 7.2, 8, 9), [2, 1.5, 2], [0, 42, 0])]]);
  m.part({ mat: 'mane', sym: true, k: 1 }, [['head', cap(add(h, 3, 11, 10.8), add(h, 10.4, 12.4, 5.4), 2.1, 1.4)]]);
  m.part({ mat: 'fur', sym: true, k: 1 }, [['head', cut(ell(add(h, 17, 5.6, -2), [8, 3.8, 2.6], [0, 14, -18]), ell(add(h, 17.6, 5.4, 0.6), [6, 2.2, 1.8], [0, 14, -18]))]]);
  m.geo({ mat: 'brass', bone: 'head' }, hoop(add(h, 0, -4.4, 23.6), 3.6, 0.9, { rot: [68, 0, 0] }));
  m.geo({ mat: 'brass', bone: 'head', sym: true }, hoop(add(h, 23, 2.4, -1), 2.2, 0.6, { rot: [90, 0, 0] }), cuff(add(h, 9, 13, 0), add(h, 20, 18, -1), 0.22, 5.8, 2, 1.1, 14), cuff(add(h, 27, 20, 1), add(h, 33, 28, 5), 0, 4.6, 1.2, 0.9, 14));
  m.geo({ mat: 'horn', bone: 'head', sym: true, color: (u, v) => (v > 0.8 ? 'hornTip' : 'horn') }, strand([add(h, 8, 12.6, 0), add(h, 19, 16.4, -1), add(h, 29, 22, 1.6), add(h, 34, 33, 6.4), add(h, 31, 45, 11)], [5.6, 5.4, 4.6, 3, 0.2], { sides: 9, n: 18 }));
  // the mane: over the neck and shoulders, braids in front, a beard
  const lock = (bone, p, q, r, w) => m.geo({ mat: 'mane', bone, color: (u, v) => (v > 0.62 ? 'strand' : 'mane') }, blade([p, q, r], [w * 0.8, w, 0.2], w * 0.62, { up: [0, 0.6, 0.8], n: 6 }));
  for (let i = 0; i < 24; i++) {
    const a = 1.25 + (i / 23) * 3.8;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const row = i % 3;
    lock('chest', [s * (10 + row * 4), 116 - row * 6, 4 + c * (9 + row * 3)], [s * (18 + row * 5), 111 - row * 8, 2 + c * (16 + row * 4)], [s * (24 + row * 4), 96 - row * 10, 1 + c * (20 + row * 4)], 5.4);
  }
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 2.4;
    const z = -4 + Math.abs(i - 4) * 0.6;
    lock('head', add(h, x, 15, z + 6), add(h, x * 1.3, 22 - Math.abs(x) * 0.5, z - 3), add(h, x * 1.6, 15, z - 14), 4.4);
    if (i % 2 === 0) lock('head', add(h, x * 0.8, 14, 7), add(h, x * 1.1, 15.4, 12.4), add(h, x * 1.3, 8.8, 14.6), 3);
  }
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 1.9;
    lock('jaw', add(h, x, -7, 14 - Math.abs(x) * 0.7), add(h, x * 1.15, -15, 16 - Math.abs(x) * 0.6), add(h, x * 0.7, -25 + Math.abs(x) * 1.6, 13), 3);
  }
  for (const s of [1, -1]) {
    const B = [[s * 13, 106, 18], [s * 17, 96, 26], [s * 17.4, 84, 29], [s * 16.4, 72, 28.4]];
    m.geo({ mat: 'mane', bone: 'chest' }, strand(B, [3.4, 3.6, 3, 2.2], { sides: 7, n: 12 }), blade([B[3], add(B[3], 0, -7, 0.6), add(B[3], 0, -14, -1)], [2.4, 3, 0.2], 2.2, { up: [0, 0, 1], n: 4 }));
    m.geo({ mat: 'brass', bone: 'chest' }, cuff(B[1], B[2], 0.5, 3.7, 1.3, 0.9, 12), cuff(B[2], B[3], 0.9, 3, 1.3, 0.9, 12));
  }
  const T = [1, 2, 3].map((i) => m.j(`tail${i}`));
  m.geo({ mat: 'fur', weights: (u, v) => chainWeights('tail', 3, v, 'hips') }, strand([[0, 58, -10], T[1], T[2], [0, 20, -25]], [3, 2.2, 1.8, 1.8], { sides: 7, n: 9 }));
  m.geo({ mat: 'mane', bone: 'tail3' }, ...around(5, (a) => blade([[Math.sin(a), 22, -25 + Math.cos(a)], [Math.sin(a) * 4, 13, -26 + Math.cos(a) * 3], [Math.sin(a) * 1.6, 4, -26]], [2, 2.6, 0.2], 1.8, { up: [Math.sin(a), 0, Math.cos(a)], n: 4 })));

  // the totem: a shaft to hold, then the trunk with two faces, bands of paint and wings
  const w = m.j('weaponR');
  const at = (y, z, x = 0) => add(w, x, y, z);
  const R = 11;
  m.geo({ mat: 'bark', bone: 'weaponR' }, strand([at(0, -46), at(0, 30)], [3.2, 3.6], { sides: 9, n: 3 }));
  m.geo({ mat: 'strap', bone: 'weaponR' }, strand([at(0, -14), at(0, 14)], [4, 4], { sides: 9, n: 2 }), strand([at(0, -42), at(0, -26)], [4, 4], { sides: 9, n: 2 }));
  const trunk = (z0, z1, r0, r1, mat) => m.geo({ mat, bone: 'weaponR' }, strand([at(0, z0), at(0, z1)], [r0, r1], { sides: 12, n: 2, crease: 40 }));
  trunk(24, 34, 7, R, 'bark');
  trunk(34, 88, R, R + 1, 'wood');
  for (const [z, l, mat] of [[32, 3, 'brass'], [58, 3.4, 'red'], [62, 2, 'cream'], [85, 4, 'brass']]) trunk(z, z + l, R + 1.2, R + 1.4, mat);
  // a face looks along +y, which is outwards when he holds the shaft
  for (const [z0, k] of [[35, 1], [66, 0.86]]) {
    for (const s of [1, -1]) {
      m.geo({ mat: 'cream', bone: 'weaponR' }, place(turned([0, 1.8, 3.4, 1.4, 4.2, 0, 4.2, -2], 10), { at: at(R - 0.6, z0 + 16 * k, s * 5), rot: [0, 0, -s * 22], s: k }));
      m.geo({ mat: 'glow', bone: 'weaponR' }, bead(at(R + 1.6, z0 + 16 * k, s * 5.5), 2 * k));
      m.geo({ mat: 'teal', bone: 'weaponR' }, strand([at(R + 1, z0 + 20 * k, s * 1), at(R, z0 + 22.4 * k, s * 9)], [2.2 * k, 1.2 * k], { sides: 6, n: 2 }));
    }
    m.geo({ mat: 'red', bone: 'weaponR' }, aim(turned([0, 9, 2.4, 4, 3.4, 0, 0, -1], 6), at(R - 1, z0 + 12 * k), at(R + 9 * k, z0 + 9 * k)));
    m.geo({ mat: 'red', bone: 'weaponR' }, strand([at(R - 1.4, z0 + 5 * k, -7.4 * k), at(R + 1, z0 + 4 * k, 0), at(R - 1.4, z0 + 5 * k, 7.4 * k)], [1.8 * k, 3 * k, 1.8 * k], { sides: 7, n: 6 }));
    m.geo({ mat: 'tooth', bone: 'weaponR' }, ...[-4.6, -1.6, 1.6, 4.6].map((x) => aim(turned([0, 4, 1.3, 0], 5), at(R + 1.6, z0 + 3 * k, x * k), at(R + 2.6, z0 + 8 * k, x * k))));
  }
  for (const s of [1, -1]) {
    m.geo({ mat: 'teal', bone: 'weaponR', color: (u, v) => (v > 0.72 ? 'cream' : v > 0.5 ? 'red' : 'teal') }, ...[0, 1, 2].map((i) => blade([at(0, 80 - i * 6, s * (R - 1)), at(1, 86 - i * 7, s * (R + 9)), at(2, 96 - i * 11, s * (R + 22 - i * 3))], [4, 5, 1.2], 2, { up: [0, 1, 0], n: 5 })));
    m.geo({ mat: 'horn', bone: 'weaponR' }, strand([at(3, 88, s * 6), at(7, 97, s * 11), at(6, 108, s * 10)], [3, 2.2, 0.2], { sides: 7, n: 7 }));
  }
  m.geo({ mat: 'glow', bone: 'weaponR' }, place(turned([0, 5, 3.4, 3, 4.4, 0, 3, -3], 8, { crease: 10 }), { at: at(0, 90), rot: [90, 0, 0] }));
  Object.assign(m.info, { stance: 'twohand', grip: at(0, -33), tip: at(0, 90), top: 156, stride: 0.8 });
  return m;
}
