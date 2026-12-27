// Viper: a huntress who grew in a hedge. Hair and dress of leaves, a flower behind her ear, thorns wherever you would like to touch her,
// and a blowpipe of bamboo.
import { add, arms, around, bead, boots, cuff, face, fists, hoop, legs, seg, torso, tufts } from '../anatomy.js';
import { aim, blade, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { cap, cyl, ell, half } from '../sdf.js';

const { sin, cos, PI, abs, max } = Math;

export default function bryony() {
  const m = new Model('bryony', { height: 144, dark: 0.74 });
  m.materials({
    skin: ['#b9d68a', { pat: 'skin', rough: 0.5 }], shade: ['#8fb562', { pat: 'skin', rough: 0.52 }], leaf: ['#4f9440', { pat: 'leaf' }], lime: ['#9ccf4e', { pat: 'leaf' }], pine: ['#2f6a38', { pat: 'leaf' }], vine: ['#456b30', { pat: 'wood', rough: 0.6 }], bark: ['#6d4f38', { pat: 'wood' }], moss: ['#87a24a', { pat: 'leaf' }],
    thorn: ['#f0dcae', { pat: 'bone', rough: 0.3 }], barb: ['#c22f74', { pat: 'bone', rough: 0.3 }], petal: ['#ee4fa4', { pat: 'leaf', rough: 0.5 }], heart: ['#b01f6c', { pat: 'leaf' }], pollen: ['#ffd84a', { glow: 0.35 }], berry: ['#ff3f5e', { glow: 0.22, rough: 0.12 }], bamboo: ['#d4be68', { pat: 'wood', rough: 0.45 }], knot: ['#8e7434', { pat: 'wood' }],
    eye: ['#ff6ac0', { glow: 0.6 }], white: ['#f4fbe6', {}], lips: ['#c2457e', { rough: 0.35 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 64, torso: 41, neck: 7, shoulder: 13.5, upper: 22, fore: 22, hipW: 8, lean: 1, foot: 7 });
  chain(m, 'hair', 'head', [[0, 121, -8], [0, 106, -14], [0, 88, -18], [0, 70, -20]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const side = (x, p) => [p[0] * x, p[1], p[2]];

  m.piece('body', 1, 4800);
  torso(m, { mat: 'skin', chest: [12.4, 13, 9], waist: [8.4, 10, 7.2], hips: [12.2, 9, 10], neck: 4, pecs: 3.8 });
  arms(m, { mat: 'skin', r: [5.8, 4.7, 4, 4.4, 3.2] });
  fists(m, { mat: 'shade', s: 0.88 });
  legs(m, { mat: 'skin', r: [7.8, 7, 5, 5.2, 3.6] });
  boots(m, { mat: 'bark', sole: 'bark', cuff: 'moss', w: 5.4, len: 12, h: 0.62, r: 6 });
  // vines climb over her arms and legs, with thorns on the outside
  const vine = (bone, a, b, r0, r1, turns, x) => {
    const n = 15;
    const p = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); const c = seg(a, b, t); const q = t * turns * PI * 2; const r = r0 + (r1 - r0) * t; return side(x, add(c, cos(q) * r, cos(q) * r * 0.35, sin(q) * r)); });
    m.geo({ mat: 'vine', bone }, strand(p, [1.1, 1.2, 0.9], { sides: 5, n: 28 }));
    p.forEach((q, i) => {
      if (i % 3 !== 1) return;
      const c = side(x, seg(a, b, i / (n - 1)));
      const o = [q[0] - c[0], q[1] - c[1], q[2] - c[2]];
      m.geo({ mat: i % 2 ? 'thorn' : 'barb', bone }, strand([q, add(q, o[0] * 0.5, o[1] * 0.5 + 1, o[2] * 0.5), add(q, o[0] * 0.9, o[1] * 0.9 + 3, o[2] * 0.9)], [1.3, 0.8, 0.1], { sides: 5, n: 3 }));
    });
  };
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    vine(`leg${s}`, seg(L, S, 0.2), seg(L, S, 0.96), 8.4, 6.2, 1.6, x);
    vine(`fore${s}`, seg(E, H, 0.1), seg(E, H, 0.92), 4.9, 4.4, 2, x);
  }
  m.part({ mat: 'bark', sym: true, k: 1 }, [['foreL', half(cyl(seg(E, H, 0.22), seg(E, H, 0.9), 5.6, 4.9, 1), seg(E, H, 0.5), [-0.7, -0.7, 0])], ['shinL', ell(add(S, 0.4, 0.6, 3.4), [5, 6.4, 4])]]);
  m.geo({ mat: 'thorn', bone: 'foreL', sym: true }, ...[0.34, 0.54, 0.74].map((t) => strand([add(seg(E, H, t), 4, 4, 0), add(seg(E, H, t), 9, 10, -1), add(seg(E, H, t), 11, 15, -3)], [1.9, 1.2, 0.1], { sides: 6, n: 4 })));

  // a dress of leaves: three rows over the chest, long ones around the hips
  tufts(m, { mat: 'leaf', bone: 'chest', n: 17, rows: 3, w: 3.9, t: 1.2, bend: 1.2, color: (u, v) => (u > 0.4 && u < 0.6 ? 'lime' : v < 0.35 ? 'pine' : 'leaf'), at: (a, r) => {
    const y = 95 - r * 8;
    const k = [1, 0.94, 0.8][r];
    return [[sin(a) * 12.4 * k, y, 1 + cos(a) * 9.8 * k + max(0, cos(a)) * 2.6], [sin(a) * 12.6 * k, y - 14, 1 + cos(a) * 10 * k + max(0, cos(a)) * 1.6], r > 1 ? 'spine' : 'chest'];
  } });
  m.geo({ mat: 'vine', bone: 'hips' }, hoop([0, 70, 0.4], 10.6, 1.3), hoop([0, 67.4, 0.4], 11.4, 1.2, { rot: [5, 0, 4] }));
  tufts(m, { mat: 'leaf', bone: 'hips', n: 17, rows: 3, w: 5, t: 1.3, bend: 3, color: (u, v) => (v > 0.76 ? 'barb' : u > 0.42 && u < 0.58 ? 'lime' : v < 0.3 ? 'pine' : 'leaf'), at: (a, r) => {
    const l = 20 + r * 8;
    const q = 9 + r * 5;
    return [[sin(a) * 11.4, 70 - r * 1.4, 0.4 + cos(a) * 10], [sin(a) * (11.4 + q), 70 - l, 0.4 + cos(a) * (10 + q)], r > 0 && abs(sin(a)) > 0.3 ? (sin(a) > 0 ? 'legL' : 'legR') : 'hips'];
  } });
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.9 ? 'barb' : 'team') }, blade([[0, 70, 11.4], [0, 56, 18], [0, 38, 21]], [3, 6.4, 0.4], 1.2, { up: [0, 0, 1], n: 7 }));
  m.geo({ mat: 'berry', bone: 'hips' }, ...[[2.4, 70.4, 12], [-1.2, 69, 12.6], [0.8, 72, 11.8]].map((q) => bead(q, 1.7, 8)));

  // shoulders: big leaves, one with a rose hip of thorns
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    const O = m.j(`arm${s}`);
    [[2, 5, 0, 15, 2], [0, 5, 6, 12, 9], [0, 5, -6, 13, -10]].forEach(([dx, dy, dz, l, z], i) => m.geo({ mat: 'leaf', bone: `pad${s}`, color: (u, v) => (u > 0.42 && u < 0.58 ? 'lime' : v > 0.74 ? 'barb' : i ? 'pine' : 'leaf') }, blade([add(O, -x * 3, 4, dz * 0.5), add(O, x * (dx + 5), dy + 3, dz), add(O, x * (l + 2), -3, z), add(O, x * (l + 5), -13, z * 1.2)], [2, 6.4, 5.6, 0.3], 1.6, { up: [0, 1, 0.01], n: 8 })));
    m.geo({ mat: 'thorn', bone: `pad${s}` }, ...[[4, 8, 2, 3], [8, 5, -3, 5], [1, 9, -4, 0]].map(([a, b, c, d]) => strand([add(O, x * a, b - 2, c), add(O, x * (a + d * 0.6), b + 4, c), add(O, x * (a + d), b + 10, c - 1)], [2, 1.3, 0.1], { sides: 6, n: 4 })));
  }
  // a quiver of darts on her hip
  m.geo({ mat: 'bamboo', bone: 'hips', color: (u, v) => (v < 0.12 || (v > 0.5 && v < 0.6) ? 'knot' : 'bamboo') }, aim(turned([3.4, 16, 3.8, 15, 3.6, 8, 3.9, 7, 3.6, 1, 3, 0, 0, 0], 10, { crease: 40 }), [-13, 54, -7], [-17, 74, -11]));
  m.geo({ mat: 'petal', bone: 'hips' }, ...[[-15.4, 70, -9], [-17, 70, -10.4], [-16, 70.6, -8]].map((q, i) => blade([q, add(q, -1.4 - i * 0.4, 6, -1), add(q, -2.6 - i, 11, -2 + i)], [0.8, 1.8, 0.2], 0.7, { up: [0, 0, 1], n: 3 })));

  // the face, and leaves for hair
  m.piece('head', 0.75, 3400);
  const h = m.j('head');
  face(m, { skin: 'skin', lips: 'lips', brow: 'pine', jaw: 0.9, nose: 0.85 });
  m.part({ mat: 'skin', sym: true, k: 0.8, detail: 1.4 }, [['head', cap(add(h, 8, 6, -0.6), add(h, 15, 10.4, -4), 1.7, 0.4)]]);
  m.part({ mat: 'shade', sym: true, k: 1, detail: 1.6 }, [['head', ell(add(h, 5, 4, 6.4), [1.9, 1.2, 1.2])]]);
  m.part({ mat: 'pine', k: 2.4 }, [['head', half(ell(add(h, 0, 9.6, -1.2), [9.2, 10, 10]), add(h, 0, 10.6, 4), [0, -0.6, 1])]]);
  const lock = (p, w, weights, sym = true, c = 0) => m.geo({ mat: 'leaf', sym, weights, color: (u, v) => (u > 0.42 && u < 0.58 ? 'lime' : v > 0.82 ? 'barb' : c ? 'pine' : 'leaf') }, blade(p.map((q) => add(h, ...q)), w, w[1] * 0.4, { up: [0.3, 0.3, 1], n: 9 }));
  const front = (u, v) => ({ head: 1 - v * 0.6, chest: v * 0.6 });
  lock([[0.6, 19, 5], [5, 18.4, 9.4], [9.4, 12, 8.6], [11, 4, 6.4]], [2, 4.4, 4, 0.2], front);
  lock([[6, 16, 5], [11, 9, 5], [12, -1, 5], [10.4, -13, 8.4]], [2.4, 4.6, 4.2, 0.2], front, true, 1);
  lock([[7, 14, 0], [13, 6, -1], [15, -5, 0], [15.4, -17, 3.4]], [2.6, 5, 4.4, 0.2], front);
  // the back: rows of long narrow leaves
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9 - (r % 2); i++) {
    const n = 9 - (r % 2);
    const x = ((i + 0.5) / n - 0.5) * 2;
    const y0 = 18 - r * 10;
    const l = 21 + r * 2 - abs(x) * 5 + ((i * 7) % 3) * 2;
    const z = -8.4 - r * 2.9 + abs(x) * abs(x) * 7;
    const tone = (r + i) % 3;
    m.geo({ mat: 'leaf', weights: (u, v) => chainWeights('hair', 4, (r * 10 + v * l) / 60, 'head'), color: (u, v) => (v > 0.86 ? 'barb' : u > 0.4 && u < 0.6 ? 'lime' : tone ? (tone > 1 ? 'leaf' : 'pine') : 'moss') }, blade([add(h, x * 8.4, y0, z + 3), add(h, x * 12.6, y0 - l * 0.42, z - 4.6), add(h, x * 13.4 + (i % 2 ? 1 : -1), y0 - l, z - 3)], [2, 4, 0.2], 2, { up: [x * 0.7, 0.2, -1], n: 5 }));
  }
  // a crown of thorns and one flower
  around(9, (a, i) => { const p = add(h, sin(a) * 9.6, 14.6 + cos(a) * 1.6, -0.4 + cos(a) * 9.8); m.geo({ mat: i % 2 ? 'thorn' : 'barb', bone: 'head' }, strand([p, add(p, sin(a) * 3, 4, cos(a) * 2), add(p, sin(a) * 4, 9 + (i % 2) * 3, cos(a) * 2)], [1.5, 1, 0.1], { sides: 5, n: 4 })); }, -1.5, 1.5);
  m.geo({ mat: 'vine', bone: 'head' }, hoop(add(h, 0, 14, -0.2), 9.8, 1, { rot: [-9, 0, 0], s: [0.98, 1, 1.04] }));
  const O = add(h, -9.6, 13, 3.6);
  const q = [-0.72, 0.28, 0.62];
  const [t1, t2] = [[0.65, 0, 0.76], [0.21, 0.95, -0.2]];
  for (const [n, r, w, lift, mat] of [[7, 9.4, 3.9, 1.6, 'petal'], [6, 6.4, 3, 4, 'petal'], [5, 3.8, 1.9, 5, 'heart']]) around(n, (a) => { const d = [0, 1, 2].map((k) => t1[k] * cos(a) + t2[k] * sin(a)); m.geo({ mat, bone: 'head', color: (u, v) => (v < 0.3 ? 'heart' : mat) }, blade([O, add(O, d[0] * r * 0.6 + q[0] * lift, d[1] * r * 0.6 + q[1] * lift, d[2] * r * 0.6 + q[2] * lift), add(O, d[0] * r + q[0] * lift * 0.9, d[1] * r + q[1] * lift * 0.9, d[2] * r + q[2] * lift * 0.9)], [0.8, w, 0.5], 0.9, { up: q, n: 4 })); });
  m.geo({ mat: 'pollen', bone: 'head' }, bead(add(O, q[0] * 4, q[1] * 4, q[2] * 4), 2, 8));

  // the blowpipe: z runs from the mouthpiece to the muzzle
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'bamboo', bone: 'weaponR' }, strand([on(0, 0, -8), on(0, 0, 76)], [1.9, 2.1], { sides: 9, n: 2 }));
  m.geo({ mat: 'knot', bone: 'weaponR' }, ...[10, 28, 46, 62].map((z) => strand([on(0, 0, z), on(0, 0, z + 1.6)], [2.6, 2.6], { sides: 9, n: 2 })));
  m.geo({ mat: 'bark', bone: 'weaponR' }, aim(turned([2, 5, 2.4, 3.4, 3.4, 1, 3.6, 0, 2.4, -0.4], 12), on(0, 0, -8), on(0, 0, -30)), strand([on(0, 0, 74), on(0, 0, 79)], [2.4, 3], { sides: 9, n: 2 }));
  m.geo({ mat: 'vine', bone: 'weaponR' }, strand(Array.from({ length: 25 }, (_, i) => on(cos(i * 0.62) * 2.6, sin(i * 0.62) * 2.6, 36 + i * 1.3)), [0.8, 0.7], { sides: 5, n: 24 }));
  for (const [z, a, mat] of [[44, 0.6, 'leaf'], [50, 2.4, 'lime'], [58, 4.2, 'leaf'], [64, 5.6, 'petal']]) m.geo({ mat, bone: 'weaponR' }, blade([on(cos(a) * 2, sin(a) * 2, z), on(cos(a) * 6, sin(a) * 6, z + 4), on(cos(a) * 11, sin(a) * 11, z + 3)], [0.8, 3, 0.2], 0.8, { up: [0, 0, 1], n: 4 }));
  m.geo({ mat: 'team', bone: 'weaponR' }, blade([on(0, -2, 27), on(1, -8, 26), on(0, -16, 27)], [1.6, 2.6, 1.8], 0.8, { up: [0, 0, 1], n: 4 }), strand([on(0, 0, 25), on(0, 0, 29)], [2.8, 2.8], { sides: 9, n: 2 }));
  m.geo({ mat: 'barb', bone: 'weaponR' }, strand([on(0, 0, 78), on(0, 0, 86)], [1.2, 0.1], { sides: 5, n: 2 }));
  Object.assign(m.info, { stance: 'pipe', grip: on(0, 0, 17), mouth: on(0, 0, -13), tip: on(0, 0, 80), top: 142 });
  return m;
}
