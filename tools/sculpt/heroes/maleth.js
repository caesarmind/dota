// Lion: a gaunt demon witch with curled horns. He gave his left hand away and took a demon's claw for it; the right one holds a staff with a skull.
import { add, arms, around, band, bead, cuff, fists, hoop, seg, skirt, torso, tufts } from '../anatomy.js';
import { blade, place, sheet, strand, turned, unit } from '../geo.js';
import { Model, chainWeights, humanoid } from '../model.js';
import { ball, cap, cut, cyl, ell, tube } from '../sdf.js';

export default function maleth() {
  const m = new Model('maleth', { height: 152, dark: 0.68 });
  m.materials({
    skin: ['#7f87b6', { pat: 'skin', rough: 0.5 }], horn: ['#cdb98e', { pat: 'bone', rough: 0.4 }], hornTip: ['#54412f', { pat: 'bone', rough: 0.4 }], mane: ['#c08a42', { pat: 'fur', rough: 0.6 }], pale: ['#e6c585', { pat: 'fur', rough: 0.6 }],
    fur: ['#5b4032', { pat: 'fur', rough: 0.8 }], furTip: ['#93704f', { pat: 'fur', rough: 0.8 }], cloth: ['#4c2c5e', { pat: 'cloth' }], rag: ['#2f1e3c', { pat: 'cloth' }], leather: ['#4a3020', { pat: 'leather' }], gold: ['#d39c3e', { pat: 'metal', rough: 0.32, metal: 0.9 }],
    demon: ['#8a2216', { pat: 'magma', rough: 0.5 }], spike: ['#2a1512', { pat: 'bone', rough: 0.35 }], glow: ['#ff7a22', { glow: 0.9 }], eye: ['#ffa030', { glow: 0.9 }], dark: ['#120c16', {}], tooth: ['#eee2c0', { pat: 'bone', rough: 0.4 }],
    wood: ['#5a4130', { pat: 'wood', rough: 0.8 }], bone: ['#ded2b0', { pat: 'bone', rough: 0.45 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 58, torso: 46, neck: 1, shoulder: 19, upper: 26, fore: 27, hipW: 9, lean: 9, foot: 8 });
  Object.assign(m.j('head'), [0, 106, 17]);
  m.bone('jaw', 'head', [0, 104, 20]).bone('flap1', 'hips', [0, 56, 12]).bone('flap2', 'flap1', [0, 40, 15]);

  m.piece('body', 1.15, 5600);
  torso(m, { mat: 'skin', chest: [16, 16, 12], waist: [10.6, 12, 9], hips: [12.6, 10, 11], neck: 7, pecs: 4, back: 6 });
  arms(m, { mat: 'skin', r: [7.6, 5.8, 4.8, 6, 4.2] });
  fists(m, { mat: 'skin', s: 1.04, side: 'R' });
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];
  // ribs show through the skin
  for (const [y, w, z] of [[81, 9.6, 11.4], [76, 8.6, 10.6], [71, 7.4, 9.8]]) m.part({ mat: 'skin', sym: true, k: 1.6 }, [['spine', cap([1.6, y + 1.6, z + 2.4], [w, y - 1.4, z - 3], 1.3, 1)]]);
  // lean legs wrapped in rags, feet with claws
  m.part({ mat: 'rag', sym: true, k: 4, soft: 5 }, [['legL', cap(add(L, 0, 1), S, 9.4, 7)], ['shinL', cap(S, seg(S, F, 0.4), 7, 6)]]);
  m.part({ mat: 'skin', sym: true, k: 2.4 }, [['shinL', cap(seg(S, F, 0.3), F, 5.8, 4.4)], ['footL', cap(add(F, 0, -1.6, -1), add(F, 1, -4, 8), 4.8, 4)], ...[-4, 0, 4].map((x) => ['footL', cap(add(F, 1 + x * 0.6, -4.4, 8), add(F, 1.4 + x, -5.4, 14), 2.4, 1.8)])]);
  for (const x of [-4, 0, 4]) m.geo({ mat: 'spike', bone: 'footL', sym: true }, strand([add(F, 1.4 + x, -5, 14.6), add(F, 1.6 + x * 1.1, -5.2, 18), add(F, 1.6 + x * 1.1, -7, 21)], [1.5, 1.2, 0.1], { sides: 5, n: 4 }));
  m.geo({ mat: 'leather', bone: 'shinL', sym: true }, cuff(S, F, 0.36, 6.4, 1.4, 0.9), cuff(S, F, 0.56, 5.8, 1.2, 0.8), cuff(S, F, 0.74, 5.4, 1.2, 0.8));
  // belt with a grinning buckle, a torn kilt
  m.part({ mat: 'leather' }, [['hips', cyl([0, 55, 0.6], [0, 62, 0.8], 14, 12.8, 1.4)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 55.4, 0.6], 14, 0.9), hoop([0, 61.6, 0.8], 12.8, 0.9), place(turned([0, 3, 3.4, 2.4, 5.4, 0.6, 6.4, -0.6, 5, -1.6], 12), { at: [0, 58, 13.6], rot: [90, 0, 0] }));
  m.geo({ mat: 'glow', bone: 'hips' }, bead([2, 59, 16], 1.1, 6), bead([-2, 59, 16], 1.1, 6));
  skirt(m, { mat: 'cloth', trim: 'gold', top: 57, bottom: 18, r0: [13.4, 11.8], r1: [20, 18], folds: 8, amp: 2, segs: 44, rows: 8, open: 0.12, ragged: 13, hem: 0.95 });
  m.geo({ mat: 'team', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (v > 0.93 || u < 0.1 || u > 0.9 ? 'gold' : 'team') }, sheet(5, 8, (u, v) => [(u - 0.5) * (12 - v * 2), 56 - v * 38 - (0.5 - Math.abs(u - 0.5)) * v * 9, 14 + v * 5.4], 1));
  // right arm: wrapped, with rings of gold
  m.part({ mat: 'leather' }, [['foreR', band(right(E), right(H), 0.3, 0.88, 6.4, 5.2, 1)]]);
  m.geo({ mat: 'gold', bone: 'foreR' }, cuff(right(E), right(H), 0.3, 6.4, 1.2, 0.9), cuff(right(E), right(H), 0.88, 5.4, 1.2, 0.9));
  m.geo({ mat: 'gold', bone: 'armR' }, cuff(right(A), right(E), 0.6, 6.4, 1.3, 0.9));

  // the demon's arm: far too big for him, cracked, with embers inside
  const d = unit([H[0] - E[0], H[1] - E[1], 0]);
  const n = [d[1], -d[0], 0]; // towards the palm
  const at = (a, b, z) => [H[0] + d[0] * a + n[0] * b, H[1] + d[1] * a + n[1] * b, H[2] + z];
  m.part({ mat: 'demon', k: 4, soft: 4, detail: 1.2 }, [['armL', cap(seg(A, E, 0.5), E, 7.2, 9)], ['foreL', cap(E, seg(E, H, 0.5), 9.2, 10.4)], ['foreL', cap(seg(E, H, 0.5), H, 10.4, 7.4)], ['handL', ell(at(6, 0, 0.6), [8.6, 8.6, 10.4])]]);
  for (const [i, z, l] of [[0, -8, 0.86], [1, -2.8, 1], [2, 2.8, 1.02], [3, 8, 0.9]]) {
    const p = [at(9, -1.4, z * 0.86), at(19 * l, -3, z * 1.1), at(27 * l, 2.6, z * 1.2), at(30 * l, 9, z * 1.16)];
    m.geo({ mat: 'demon', bone: 'handL' }, strand(p, [3.9, 3.8, 3.1, 2.5], { sides: 8, n: 9 }));
    m.geo({ mat: 'spike', bone: 'handL' }, strand([at(29.4 * l, 7, z * 1.16), at(31 * l, 13, z * 1.12), at(28 * l, 20 + (i % 2), z * 1.04)], [2.8, 2.1, 0.1], { sides: 6, n: 6 }));
    m.geo({ mat: 'glow', bone: 'handL' }, bead(at(18.6 * l, -5.6, z * 1.08), 1.3, 6));
  }
  m.geo({ mat: 'demon', bone: 'handL' }, strand([at(3, 3, 7), at(8, 7, 12.4), at(14, 11, 13)], [3.8, 3.4, 2.4], { sides: 8, n: 7 }));
  m.geo({ mat: 'spike', bone: 'handL' }, strand([at(13, 10.4, 13), at(17, 15, 12.4), at(18, 20, 10)], [2.6, 1.9, 0.1], { sides: 6, n: 5 }));
  for (const [t, l, z] of [[0.1, 11, -3], [0.38, 13, 2], [0.66, 11, -2]]) {
    const p = seg(E, H, t);
    m.geo({ mat: 'spike', bone: 'foreL' }, strand([add(p, -n[0] * 7, -n[1] * 7, z), add(p, -n[0] * (9 + l * 0.6) - d[0] * 2, -n[1] * (9 + l * 0.6) - d[1] * 2, z - 1), add(p, -n[0] * (9 + l) - d[0] * 7, -n[1] * (9 + l) - d[1] * 7, z - 2)], [3.2, 2.3, 0.1], { sides: 6, n: 6 }));
  }
  m.geo({ mat: 'gold', bone: 'armL' }, cuff(A, E, 0.46, 8.4, 1.8, 1.2));

  // the head: long and lean, heavy brow, crooked nose, fangs
  m.piece('head', 0.85, 3600);
  const h = m.j('head');
  m.part({ mat: 'skin', k: 3, detail: 1.7, name: 'skull' }, [
    ['head', ell(add(h, 0, 9, -1), [8.6, 9.4, 9.8])], ['head', ell(add(h, 0, 3, 4.4), [6.6, 6, 6.8])], ['neck', cap([0, 98, 4], add(h, 0, 3, -4), 8.6, 6.6)], ['head', cap(add(h, -5.2, 10.6, 6.6), add(h, 5.2, 10.6, 6.6), 2.2, 2.2)], ['head', ell(add(h, 5.6, 4.6, 5.6), [2.4, 1.8, 2.8])], ['head', ell(add(h, -5.6, 4.6, 5.6), [2.4, 1.8, 2.8])],
  ]);
  m.part({ mat: 'skin', k: 1, detail: 1.8 }, [['head', tube([add(h, 0, 8.6, 9), add(h, 0, 6, 13), add(h, 0, 2.8, 13.6)], [1.2, 1.7, 1.9], 0.6)]]);
  m.part({ mat: 'dark', sym: true, detail: 1.6 }, [['head', ell(add(h, 3.8, 7.6, 7.8), [2.5, 1.7, 1.7], [0, 20, 10])]]);
  m.part({ mat: 'eye', sym: true, detail: 2.2 }, [['head', ell(add(h, 3.8, 7.5, 8.9), [1.8, 1, 1], [0, 22, 12])]]);
  m.part({ mat: 'dark', detail: 1.6 }, [['head', ell(add(h, 0, -1.2, 8.2), [4.2, 1.5, 3])]]);
  m.part({ mat: 'skin', k: 2, detail: 1.6 }, [['jaw', ell(add(h, 0, -4, 6), [5.2, 2.8, 5.4])]]);
  m.geo({ mat: 'tooth', bone: 'head', sym: true }, strand([add(h, 2.8, 0.4, 10.4), add(h, 3, -3.4, 11)], [0.9, 0.1], { sides: 5, n: 2 }));
  m.geo({ mat: 'tooth', bone: 'jaw', sym: true }, strand([add(h, 1.4, -2.6, 10.6), add(h, 1.5, 0.6, 11.4)], [0.8, 0.1], { sides: 5, n: 2 }));
  m.part({ mat: 'skin', sym: true, k: 0.8 }, [['head', cut(ell(add(h, 12.6, 6.4, -2.4), [6.6, 3.2, 1.9], [0, 24, 24]), ell(add(h, 12.8, 6.4, -0.8), [4.8, 1.9, 1.4], [0, 24, 24]))]]);
  m.geo({ mat: 'gold', bone: 'head', sym: true }, hoop(add(h, 15.6, 3.2, -4), 1.9, 0.5, { rot: [90, 0, 20] }));
  // horns that curl down past the ears and forward again
  const horn = [[5, 14.6, 1], [13, 21, -4], [22, 20, -9], [27, 11, -9], [26, 1, -2], [21.4, -3, 7], [19, 0.6, 14]].map((q) => add(h, ...q));
  m.geo({ mat: 'horn', bone: 'head', sym: true, color: (u, v) => (v > 0.82 ? 'hornTip' : 'horn') }, strand(horn, [4.8, 5.2, 5, 4.4, 3.4, 2, 0.2], { sides: 10, n: 26 }));
  m.geo({ mat: 'gold', bone: 'head', sym: true }, cuff(horn[0], horn[1], 0.66, 5.1, 1.7, 1.1, 14), cuff(horn[2], horn[3], 0.3, 5, 1.4, 1, 14), cuff(horn[3], horn[4], 0.86, 3.7, 1.3, 0.9, 14));
  // mane, brows, a long goatee in a ring
  const lock = (bone, p, w, mat = 'mane') => m.geo({ mat, bone, color: (u, v) => (v > 0.66 ? 'pale' : mat) }, blade(p.map((q) => add(h, ...q)), w, w[1] * 0.6, { up: [0, 0.6, 0.8], n: 8 }));
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) / 5;
    const r = i % 2;
    lock('head', [[x * 4.6, 17.6 - Math.abs(x) * 2.4, 2 - r * 4], [x * 7.4, 21 - Math.abs(x) * 5, -6 - r * 3], [x * 10.4, 12 - Math.abs(x) * 5, -15 - r * 2], [x * 12, -3 - r * 4, -19 - r * 3]], [2.6, 4, 3.6, 0.2]);
  }
  for (const x of [-1.4, 0, 1.4]) lock('jaw', [[x * 1.6, -5, 9.6], [x * 1.8, -12, 12], [x * 1.2, -20, 12.4], [x * 1.6, -30 + Math.abs(x) * 2, 11]], [2.6, 2.7, 1.9, 0.2]);
  for (const s of [1, -1]) {
    lock('head', [[s * 1.4, 0.6, 11.8], [s * 5, -1.6, 11.4], [s * 7.6, -8, 9.6], [s * 7.4, -14, 9]], [1.3, 1.9, 1.5, 0.1]);
    lock('head', [[s * 1.8, 10.4, 9.6], [s * 6, 12.4, 8.2], [s * 11, 16.4, 3.4]], [1.5, 1.7, 0.1]);
  }
  m.geo({ mat: 'gold', bone: 'jaw' }, cuff(add(h, 0, -14, 12.3), add(h, 0, -22, 12.4), 0.2, 2.9, 1.5, 0.9, 12));

  // a mantle of fur, a cord with teeth
  tufts(m, { mat: 'fur', bone: 'chest', n: 17, rows: 4, w: 6.6, t: 2.6, bend: 3, color: (u, v) => (v > 0.74 ? 'furTip' : 'fur'), at: (a, r) => {
    const [s, c] = [Math.sin(a), Math.cos(a)];
    const q = 8 + r * 4.4;
    const front = Math.max(0, c);
    const side = Math.abs(s);
    return [[s * q * 1.16, 105 - r * 3 - front * 3, 1 + c * q * 0.8], [s * (q + 10) * (1.1 + side * 0.14), 97 - r * 6 - Math.max(0, -c) * r * 5 + front * 3, 1 + c * (q + 7) * 0.86], r > 1 && side > 0.8 ? (s > 0 ? 'armL' : 'armR') : 'chest'];
  } });
  for (let i = 0; i < 9; i++) {
    const t = i / 8 - 0.5;
    const p = [t * 25, 86 + t * t * 34, 16.4 - t * t * 20];
    m.geo({ mat: i % 2 ? 'gold' : 'tooth', bone: 'chest' }, i % 2 ? bead(p, 1.6, 7) : strand([p, add(p, t * 2, -4.6, 1.2), add(p, t * 3, -9, 0.6)], [1.6, 1.3, 0.1], { sides: 6, n: 4 }));
  }
  m.part({ mat: 'leather' }, [['chest', tube([[-14, 97, 8], [-8, 89, 14], [0, 86, 16.2], [8, 89, 14], [14, 97, 8]], [0.8, 0.8, 0.8], 0.3)]]);

  // the staff stands upright in the hand; here it lies along z and -y is its front
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([on(0, 0, -58), on(1, 0.8, -38), on(-0.6, -0.6, -16), on(0, 0, 0), on(0.8, 0.6, 20), on(0, 0, 40)], [1.4, 2, 1.9, 2.1, 2.2, 3], { sides: 7, n: 16 }));
  m.geo({ mat: 'leather', bone: 'weaponR' }, strand([on(0, 0, -9), on(0, 0, 9)], [2.6, 2.6], { sides: 8, n: 2 }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, ...[-34, 22, 37].map((z) => strand([on(0, 0, z), on(0, 0, z + 2.4)], [3.4, 3.4], { sides: 8, n: 2 })));
  m.geo({ mat: 'wood', bone: 'weaponR' }, ...around(3, (a) => strand([on(Math.sin(a) * 1.5, Math.cos(a) * 1.5, 34), on(Math.sin(a) * 9, Math.cos(a) * 9, 42), on(Math.sin(a) * 11, Math.cos(a) * 11, 54), on(Math.sin(a) * 6, Math.cos(a) * 6, 68)], [2, 2, 1.6, 0.2], { sides: 6, n: 10 }), 0, Math.PI * 1.34));
  m.piece('skull', 0.8, 1500);
  m.part({ mat: 'bone', k: 2, detail: 1.4 }, [['weaponR', cut(cut(ell(on(0, 0, 53), [6.4, 7, 6.8]), ball(on(2.9, -6, 53), 2.3)), ball(on(-2.9, -6, 53), 2.3))], ['weaponR', cap(on(0, -3, 47.4), on(0, -4.4, 45.4), 4, 3.2)]]);
  m.geo({ mat: 'glow', bone: 'weaponR' }, bead(on(2.9, -5, 53), 1.8, 8), bead(on(-2.9, -5, 53), 1.8, 8));
  m.geo({ mat: 'hornTip', bone: 'weaponR' }, ...[1, -1].map((s) => strand([on(s * 4.6, 0, 57), on(s * 10, 0, 62), on(s * 9.6, -1, 71)], [2.2, 1.8, 0.1], { sides: 6, n: 7 })));
  Object.assign(m.info, { stance: 'staff', tip: on(0, -3, 56), top: 142, stride: 0.85 });
  return m;
}
