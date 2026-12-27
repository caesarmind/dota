// Zeus: his own statue, come down from the pediment. White marble that broke once and was mended with gold, carved curls and beard,
// a wreath of golden oak leaves, a cloak of deep blue over one shoulder, a thundercloud around the other and the bolt in his fist.
import { add, arms, bead, cuff, face, fists, hoop, legs, seg, skirt, torso, touch } from '../anatomy.js';
import { place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, ell, half } from '../sdf.js';

const { sin, cos, PI, abs, min } = Math;

/** Two bolts run down the thundercloud he wears as a cape. */
const struck = (u, v) => [[0.33, 0.1], [0.68, 0.24]].some(([x, from]) => v > from && v < from + 0.62 && Math.abs(u - x - (Math.abs(((v * 5) % 2) - 1) - 0.5) * 0.17) < 0.034);

export default function straw() {
  const m = new Model('straw', { height: 160, dark: 0.8, light: 1.08 });
  m.materials({
    marble: ['#d9d2c8', { pat: 'skin', rough: 0.3 }], vein: ['#b3adad', { pat: 'skin', rough: 0.34 }], curl: ['#dcd6cc', { pat: 'skin', rough: 0.4 }], groove: ['#928c92', { pat: 'skin', rough: 0.5 }], gold: ['#f2bd45', { pat: 'metal', rough: 0.2, metal: 0.95 }], mend: ['#ffd161', { pat: 'metal', rough: 0.16, metal: 0.8, glow: 0.22 }],
    cape: ['#2d303b', { pat: 'cloth' }], night: ['#14161e', { pat: 'cloth' }], linen: ['#e2dbcc', { pat: 'cloth' }], cloud: ['#6a7492', { rough: 0.95 }], storm: ['#3a4260', { rough: 0.95 }], spark: ['#8fdcff', { glow: 0.8 }], bolt: ['#ffd24a', { glow: 0.45, rough: 0.2 }],
    eye: ['#8fe6ff', { glow: 1 }], white: ['#dff6ff', { glow: 0.5 }], lips: ['#d9cfc8', { pat: 'skin' }], leather: ['#8a5a30', { pat: 'leather' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 65, torso: 47, neck: 5, shoulder: 21, upper: 27, fore: 25, hipW: 9, lean: 2, foot: 7 });
  chain(m, 'cape', 'chest', [[0, 106, -10], [0, 80, -17], [0, 52, -22], [0, 26, -26]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];

  // --- the body of an old champion
  m.piece('body', 1.05, 6600);
  torso(m, { mat: 'marble', chest: [20, 16.4, 12.6], waist: [13.4, 13, 10.4], hips: [14.4, 10, 11.6], neck: 6.6, pecs: 4.6, back: 5 });
  m.part({ mat: 'marble', k: 2, sym: true }, [0, 1, 2].map((i) => ['spine', ell([3.8, 86 - i * 6.6, 9.4 - i * 0.2], [3.7, 3.1, 2.8])]));
  arms(m, { mat: 'marble', r: [9.4, 8, 6.2, 7.4, 4.8], biceps: 1.2 });
  fists(m, { mat: 'marble', s: 1.12 });
  legs(m, { mat: 'marble', r: [9.6, 8.4, 6, 6.8, 4.4] });
  // sandals
  m.part({ mat: 'marble', sym: true, k: 3 }, [['footL', cap(add(F, 0, 0, -1), add(F, 1, -2.6, 9), 5, 4.2)], ['footL', ell(add(F, 0, -2.4, -3), [4.6, 4.4, 5])]]);
  m.part({ mat: 'leather', sym: true }, [['footL', box([F[0] + 0.8, 1.3, F[2] + 3.4], [6, 1.4, 12.4], 1.3)]]);
  for (const t of [0.12, 0.3, 0.48]) m.geo({ mat: 'gold', bone: 'shinL', sym: true }, cuff(S, F, 1 - t, 6.2 + t * 3.4, 0.8, 0.7, 16));

  // --- cracks, mended with gold
  const crack = (bone, points, from, r = 0.62) => m.geo({ mat: 'mend', bone }, strand(points.map((p) => touch(m, add(p, ...from.map((v) => v * 30)), add(p, ...from.map((v) => -v * 8)), 0.05)), [r * 0.5, r, r * 0.9, r * 0.3], { sides: 5, n: 20, crease: 80 }));
  crack('chest', [[-14, 108, 4], [-9, 101, 10], [-11, 95, 12], [-4, 90, 13], [-6, 84, 13]], [0, 0.1, 1]);
  crack('chest', [[-9, 101, 10], [-3, 104, 10], [2, 101, 11]], [0, 0.1, 1], 0.5);
  crack('spine', [[-4, 88, 12], [2, 82, 11], [0, 76, 11], [5, 71, 10]], [0, 0, 1], 0.5);
  crack('armR', [right(add(seg(A, E, 0.16), 0, 4, 4)), right(add(seg(A, E, 0.42), 0, 0, 7)), right(add(seg(A, E, 0.56), 2, 2, 6)), right(add(seg(A, E, 0.86), 0, -2, 5))], [-0.35, 0.35, 0.87]);
  crack('foreR', [right(add(seg(E, H, 0.1), 0, 2, 4)), right(add(seg(E, H, 0.36), 0, -1, 6)), right(add(seg(E, H, 0.5), 1, 2, 5)), right(add(seg(E, H, 0.78), 0, 0, 5))], [-0.35, 0.35, 0.87]);
  crack('shinL', [add(S, 2, 2, 6), add(S, -1, -8, 6), add(S, 2, -14, 6), add(S, 0, -24, 5)], [0.1, 0, 1]);
  m.geo({ mat: 'gold', bone: 'foreR' }, cuff(right(E), right(H), 0.82, 6.8, 2.6, 0.9, 18));
  m.geo({ mat: 'gold', bone: 'foreL' }, cuff(E, H, 0.82, 6.8, 2.6, 0.9, 18));
  m.geo({ mat: 'gold', bone: 'armL' }, cuff(A, E, 0.62, 8.8, 1.6, 0.9, 18));

  // --- a kilt of linen under the blue cloak
  skirt(m, { mat: 'linen', top: 68, bottom: 34, r0: [14.4, 11.8], r1: [21, 18], folds: 13, amp: 1.8, segs: 78, rows: 14, flare: 0.9 });
  m.meshes.at(-1).color = (u, v) => (v > 0.93 || (v > 0.8 && v < 0.86) ? 'gold' : sin(u * PI * 26) > 0.72 ? 'vein' : 'linen');
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 68.4, 0.4], 14.2, 1.3, { s: [1, 1, 0.86] }));
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.92 || u < 0.13 || u > 0.87 ? 'gold' : 'team') }, sheet(5, 8, (u, v) => [(u - 0.5) * (10 + v * 2), 68 - v * 38 - (0.5 - abs(u - 0.5)) * v * 7, 12.6 + v * 8 + sin(min(1, v * 2) * PI) * 1.4], 1));
  // the cloak: from the left hip over the left shoulder, and long down the back
  const fold = (u) => sin(u * 34) * 0.9 + sin(u * 13 + 1) * 1.1;
  m.geo({ mat: 'cape', weights: (u, v, p) => (p[1] > 92 ? { chest: 0.7, padL: 0.3 } : { chest: max0((p[1] - 66) / 26), spine: 0.4, hips: max0((86 - p[1]) / 26) }), color: (u, v) => (v < 0.06 || v > 0.94 ? 'gold' : 'cape') }, sheet(30, 9, (u, v) => {
    // u runs from the right hip across the belly up to the left shoulder and down the back
    const w = (v - 0.5) * 17;
    const p = along([[-15, 68, 3], [-8, 74, 13.4], [3, 83, 15.4], [12, 95, 14.6], [17, 107, 8], [17, 111.6, -1], [14, 104, -11]], u);
    const s = along([[0.4, 0.9, 0], [-0.5, 0.86, 0], [-0.6, 0.8, 0.05], [-0.8, 0.55, 0.2], [-1, 0.1, 0.2], [-1, 0, 0], [-1, 0, 0]], u);
    return [p[0] + s[0] * w, p[1] + s[1] * w, p[2] + s[2] * w + fold(v * 0.8 + u * 0.1) * 0.9 + (0.25 - (v - 0.5) ** 2) * 6];
  }, 1.2));
  m.geo({ mat: 'cape', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.96 || u < 0.03 || u > 0.97 ? 'gold' : struck(u, v) ? 'bolt' : v > 0.8 ? 'night' : 'cape') }, sheet(36, 20, (u, v) => {
    const a = (u - 0.5) * (2.2 - v * 0.4);
    return [3 + sin(a) * (17 + v * 13), 111 - v * 90 - abs(u - 0.4) * 9 * (1 - v), -1 - cos(a) * (11 + v * 7) - v * 10 + fold(u) * (0.4 + v * 1.3)];
  }, 1.2));
  m.geo({ mat: 'gold', bone: 'padL' }, place(turned([0, 2.4, 3, 2, 5, 0.8, 5.6, -0.8], 14), { at: [17, 107, 9.4], rot: [66, 0, -18] }));
  m.geo({ mat: 'spark', bone: 'padL' }, bead([17.4, 108, 12], 1.7, 8));

  // --- the thundercloud: it hangs over the right shoulder and never stops flickering
  const O = right(add(A, 3, 5, -2));
  m.piece('cloud', 1.3, 1500);
  m.part({ mat: 'cloud', k: 4, detail: 0.8 }, [...[[0, 3, 0, 9.4], [-9, 0, 3, 7.4], [-7, 5, -6, 7], [6, 7, -5, 6.4], [3, 0, 9, 6.4], [-14, -3, -4, 5.4], [-4, -2, -11, 6.6], [7, 1, 5, 5.4], [-10, -4, 9, 4.8]].map(([x, y, z, r]) => ['padR', ball(add(O, x, y, z), r)])]);
  m.paint('storm', box(add(O, 0, -8, 0), [40, 9, 40], 1), { on: ['cloud'] });
  const flash = (p) => m.geo({ mat: 'spark', bone: 'padR' }, strand(p.map((q) => add(O, ...q)), [1.1, 0.9, 0.15], { sides: 4, n: 1, crease: 5 }));
  flash([[-12, -4, 6], [-16, -10, 8], [-13, -13, 9], [-17, -21, 10]]);
  flash([[2, -4, 13], [-1, -9, 15], [3, -11, 15], [0, -17, 16]]);
  flash([[-14, -5, -8], [-19, -11, -9], [-16, -14, -9], [-19, -22, -9]]);

  // --- the head, with curls in rows
  m.piece('head', 0.75, 3400);
  const h = m.j('head');
  face(m, { skin: 'marble', lips: 'lips', brow: 'curl', jaw: 1.08, nose: 1.15, s: 1.08 });
  const curls = (list, r) => { for (const [x, y, z, k = 1] of list) for (const s of x ? [1, -1] : [1]) m.geo({ mat: 'curl', bone: 'head', color: (u, v) => ((v * 5) % 1 < 0.24 ? 'groove' : 'curl') }, place(turned([0, 1.05, 0.42, 0.98, 0.5, 0.74, 0.84, 0.62, 0.96, 0.24, 1, -0.2, 0.7, -0.7, 0, -0.8], 10, { crease: 62 }), { at: add(h, x * s, y, z), rot: [z * 6 - 4, 0, -x * s * 6], s: r * k })); };
  m.part({ mat: 'curl', k: 3, detail: 1.1 }, [['head', half(ell(add(h, 0, 10.4, -1.6), [10.4, 11, 11]), add(h, 0, 11, 3), [0, -0.6, 1])], ['head', ell(add(h, 0, -5, 7), [6.6, 8, 5])], ['head', ell(add(h, 6.6, 0, 3), [3, 7, 4.6])], ['head', ell(add(h, -6.6, 0, 3), [3, 7, 4.6])], ['head', ell(add(h, 0, -12, 7.6), [4.4, 6, 3.8])]]);
  curls([[0, 21, 5], [5.4, 20, 4.6], [9.4, 16, 3], [11, 10.6, 0], [11.2, 4.6, -2], [3, 22, -1], [8.6, 19.4, -3], [11.2, 14, -6], [10.4, 7, -8.4], [0, 21.4, -7], [5.6, 19.6, -9], [8.8, 13.6, -11], [0, 17, -12.4], [4.6, 11.4, -13], [0, 7, -12.4], [7.6, 5, -11.4]], 3.4);
  curls([[8.4, -1.4, 4.6, 0.9], [7.4, -6, 6.6], [3.8, -8.4, 10], [0, -6.6, 11.4, 0.9], [5.4, -12, 8.4], [1.8, -13.6, 10.4], [3.4, -17.4, 8.6, 0.9], [0, -19.4, 9, 0.8]], 3);
  m.geo({ mat: 'curl', bone: 'head', sym: true }, strand([add(h, 0.6, 2.6, 10.6), add(h, 4, 1.6, 10), add(h, 7.6, -2, 7.6), add(h, 9, -1, 6.6)], [1.5, 1.8, 1.1, 0.3], { sides: 7, n: 8 }));
  // the wreath: golden oak leaves that point to the front
  const lobed = [0, 0, 1.2, 1.6, 2.2, 2.2, 1.6, 3.4, 2.6, 4.6, 1.8, 5.8, 1.8, 7.4, 0, 9, -1.8, 7.4, -1.8, 5.8, -2.6, 4.6, -1.6, 3.4, -2.2, 2.2, -1.2, 1.6];
  m.geo({ mat: 'gold', bone: 'head' }, place(hoop([0, 0, 0], 11.8, 0.7, { segs: 26 }), { at: add(h, 0, 15.4, -1.4), rot: [-12, 0, 0] }));
  for (const s of [1, -1]) for (let i = 0; i < 8; i++) {
    const a = PI - 0.25 - i * 0.37;
    const p = add(h, s * sin(a) * 12, 15.2 + cos(a) * 2.5, -1.4 + cos(a) * 12);
    for (const [tilt, k] of [[28, 1], [-12, 0.84]]) m.geo({ mat: 'gold', bone: 'head' }, place(place(slab(lobed, 0.4, { edge: 0.3 }), { rot: [0, 90, 0], s: k }), { at: p, rot: [84 - tilt, (s * a * 180) / PI, 0] }));
  }

  // --- the bolt: three jagged tongues at each end, gold in the middle. It lies along z, he holds it like a spear
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  const zig = [0, 0, 5.4, 12, 1.4, 13, 7, 27, 1.6, 27.4, 3.4, 47, -5.6, 25, -0.8, 24.6, -5.6, 11.4, -1.6, 11];
  for (const s of [1, -1]) for (const [turn, k] of [[0, 1], [120, 0.78], [240, 0.78]]) m.geo({ mat: 'bolt', bone: 'weaponR', color: (u) => (u < 0.5 ? 'spark' : 'bolt') }, place(place(place(slab(zig, 1.4, { edge: 1 }), { s: k, at: [turn ? 1.6 : 0, 0, 0], rot: [turn ? 9 : 0, turn, 0] }), { rot: [s * 90, 0, 0] }), { at: on(0, 0, s * 6) }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, strand([on(0, 0, -9), on(0, 0, 9)], [3, 3], { sides: 10, n: 2 }), ...[-8, 8].map((z) => place(turned([3, 1.4, 4.8, 0.9, 4.8, -0.9, 3, -1.4], 12), { at: on(0, 0, z), rot: [90, 0, 0] })));
  Object.assign(m.info, { stance: 'hurl', tip: on(0, 0, 44), top: 156, light: [140, 220, 255], lightY: 110 });
  return m;
}

const max0 = (v) => Math.max(0.001, Math.min(1, v));
/** Point on a line through several points. */
function along(p, t) {
  const q = Math.min(0.9999, Math.max(0, t)) * (p.length - 1);
  const i = Math.floor(q);
  const k = q - i;
  const at = (j) => p[Math.max(0, Math.min(p.length - 1, j))];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * k + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k ** 3));
}
