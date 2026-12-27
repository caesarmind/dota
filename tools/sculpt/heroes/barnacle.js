// Tidehunter: a crab who walks upright and lives in the stump of a watchtower. The lamp in its window still burns.
import { add, around, bead, seg } from '../anatomy.js';
import { aim, blade, block, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { ball, cap, ell, tube } from '../sdf.js';

const { sin, cos, PI, abs } = Math;
const rnd = (i) => (((sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;

export default function barnacle() {
  const m = new Model('barnacle', { height: 152, dark: 0.68 });
  m.materials({
    shell: ['#cf5a3c', { pat: 'skin', rough: 0.36 }], deep: ['#94352a', { pat: 'skin', rough: 0.4 }], belly: ['#f0c79a', { pat: 'skin', rough: 0.5 }], claw: ['#e2744c', { pat: 'skin', rough: 0.32 }], tip: ['#33201f', { pat: 'bone', rough: 0.3 }], tooth: ['#f4e6c8', { pat: 'bone', rough: 0.4 }],
    stone: ['#9aa39a', { pat: 'stone' }], dark: ['#6d766f', { pat: 'stone' }], hole: ['#241d1c', {}], moss: ['#6a8a4a', { pat: 'leaf' }], weed: ['#4c7a4e', { pat: 'leaf' }], lime: ['#ece5d3', { pat: 'bone', rough: 0.7 }], wood: ['#6e5038', { pat: 'wood' }], iron: ['#4c4f56', { pat: 'metal', rough: 0.5, metal: 0.8 }], rust: ['#8a5233', { pat: 'metal', rough: 0.65, metal: 0.6 }],
    lamp: ['#ffce62', { glow: 0.85 }], eye: ['#ffe48a', { glow: 0.35, rough: 0.1 }], pupil: ['#1c1412', { rough: 0.1 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 48, torso: 44, neck: -5, shoulder: 28, upper: 26, fore: 26, hipW: 15, lean: 12, foot: 7 });
  Object.assign(m.j('head'), [0, 84, 22]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));

  // the crab: a wide carapace over a pale belly
  m.piece('body', 1.35, 6400);
  m.part({ mat: 'shell', k: 6, detail: 1.1 }, [['chest', ell([0, 81, 2], [31, 16, 20], [12, 0, 0])], ['chest', ell([18, 86, 4], [15, 11, 15])], ['chest', ell([-18, 86, 4], [15, 11, 15])], ['spine', ell([0, 62, 0], [23, 14, 16])], ['hips', ell([0, 49, 0], [21, 11, 15])]]);
  for (const [bone, y, w, z] of [['spine', 68, 17, 15.4], ['spine', 60, 16.4, 15.6], ['spine', 52, 15.4, 14.6], ['hips', 44, 12.6, 13]]) m.part({ mat: 'belly', k: 1.4 }, [[bone, ell([0, y, z - 6], [w, 4.7, 9])]]);
  m.part({ mat: 'deep', sym: true, k: 2 }, [['chest', tube([[29, 80, 12], [18, 77, 22], [6, 75, 25]], [3.4, 3.2, 2.6], 0.6)], ['chest', ball([25, 92, 10], 4)], ['chest', ball([31, 86, 4], 3.6)], ['chest', ball([14, 95, 13], 3.4)]]);
  // legs in segments, two pointed toes
  const joint = (bone, p, r) => [bone, ball(p, r), 'deep'];
  m.part({ mat: 'shell', sym: true, k: 2.2 }, [['legL', cap(add(L, 1, 0), seg(L, S, 0.86), 12, 8.6)], joint('legL', seg(L, S, 0.95), 7.6), ['shinL', cap(seg(S, F, 0.14), seg(S, F, 0.86), 9.4, 6.6)], joint('shinL', seg(S, F, 0.98), 6.4), ['footL', cap(add(F, 0, -1, 0), add(F, 1, -3.6, 9), 7, 5)], ['footL', cap(add(F, 3, -3, 6), add(F, 7, -5.4, 17), 4.6, 1.9)], ['footL', cap(add(F, -1, -3, 6), add(F, -3.4, -5.4, 17), 4.6, 1.9)], ['footL', cap(add(F, 0, -3, -2), add(F, 0.4, -5.4, -10), 4.4, 1.9)]]);
  m.geo({ mat: 'tip', bone: 'footL', sym: true }, ...[[7, 16, 8.4, 24], [-3.4, 16, -4.6, 24], [0.4, -9, 0.6, -16]].map(([x, z, a, b]) => strand([add(F, x, -5, z), add(F, a, -6, b)], [2.2, 0.2], { sides: 6, n: 2 })));
  // two thin legs on each side that no longer do much
  for (const [z, up, out] of [[7, 60, 40], [-9, 56, 42]]) {
    m.geo({ mat: 'shell', bone: null, sym: true, weights: (u, v) => ({ hips: 1 - v * 0.5, legL: v * 0.5 }), color: (u, v) => (v > 0.82 ? 'tip' : (v * 6) % 1 < 0.16 ? 'deep' : 'shell') }, strand([[17, 46, z], [27, up, z * 1.3], [out, 40, z * 1.8], [out + 4, 16, z * 2.2], [out + 1, 3, z * 2.4]], [4.4, 3.8, 3, 2, 0.3], { sides: 8, n: 18 }));
  }
  // arms like a crab's: shells that slide into each other
  m.part({ mat: 'shell', sym: true, k: 1.6 }, [['armL', ell(add(A, 2, 0, 0), [12.6, 11.6, 12])], joint('armL', seg(A, E, 0.42), 7.4), ['armL', ell(seg(A, E, 0.7), [9.4, 11, 9.6], [0, 0, 43])], joint('foreL', E, 7.6), ['foreL', ell(seg(E, H, 0.42), [11, 13.6, 11], [0, 0, 43])]]);

  // claws. d: along the arm, n: towards the body
  const claw = (side, k) => {
    const [e, q] = [m.j(`fore${side}`), m.j(`hand${side}`)];
    const l = Math.hypot(q[0] - e[0], q[1] - e[1]);
    const d = [(q[0] - e[0]) / l, (q[1] - e[1]) / l];
    const n = side === 'L' ? [d[1], -d[0]] : [-d[1], d[0]];
    const at = (a, b, z) => [q[0] + (d[0] * a + n[0] * b) * k, q[1] + (d[1] * a + n[1] * b) * k, q[2] + z * k];
    const bone = `hand${side}`;
    m.part({ mat: 'claw', k: 3, detail: 1.1 }, [[bone, ell(at(6, 0, 1), [11 * k, 11.4 * k, 9.6 * k])], [bone, cap(at(10, -5, 1), at(20, -6, 2), 8 * k, 5.4 * k)], [bone, cap(at(9, 7, 1), at(16, 9, 2), 5.6 * k, 4.2 * k)], [bone, ball(at(2, -8.6, 2), 3 * k), 'deep'], [bone, ball(at(9, -11, 2), 2.6 * k), 'deep'], [bone, ball(at(16, -11.4, 2), 2.2 * k), 'deep']]);
    const finger = (p, w) => m.geo({ mat: 'claw', bone, color: (u, v) => (v > 0.72 ? 'tip' : 'claw') }, strand(p.map((o) => at(...o)), w.map((o) => o * k), { sides: 9, flat: 0.86, n: 14 }));
    finger([[16, -6, 1.6], [27, -7.6, 2.4], [36, -3, 3], [41, 4, 3]], [7, 6.2, 4, 0.3]);
    finger([[13, 8.6, 1.6], [22, 11.6, 2.4], [31, 11, 3], [38, 6, 3]], [5, 4.6, 3, 0.3]);
    for (let i = 0; i < 5; i++) m.geo({ mat: 'tooth', bone }, bead(at(20 + i * 3.6, -1.4 + i * 0.9, 2.4), (2.2 - i * 0.24) * k, 7), bead(at(19 + i * 3.6, 7.6 - abs(i - 2) * 0.4, 2.4), (1.8 - i * 0.2) * k, 7));
  };
  claw('L', 1.24);
  claw('R', 0.96);

  // the face: eyes on stalks, a moustache of mouth parts, eyebrows of weed
  m.piece('head', 0.95, 2600);
  const h = m.j('head');
  m.part({ mat: 'shell', k: 3, detail: 1.4 }, [['head', ell(add(h, 0, 3, 0), [13, 9.4, 11])], ['head', ell(add(h, 0, -3, 5), [10, 6, 8]), 'belly'], ['head', ball(add(h, 6.4, 9, 5), 4)], ['head', ball(add(h, -6.4, 9, 5), 4)]]);
  m.part({ mat: 'hole', detail: 1.4 }, [['head', ell(add(h, 0, -2.4, 11.6), [5, 1.4, 2])]]);
  m.geo({ mat: 'shell', bone: 'head', sym: true }, strand([add(h, 6, 9, 6), add(h, 8, 16, 8), add(h, 8.6, 21, 9.4)], [2.8, 2.1, 2.6], { sides: 8, n: 7 }));
  m.geo({ mat: 'eye', bone: 'head', sym: true }, place(turned([0, 1, 0.5, 0.87, 0.87, 0.5, 1, 0, 0.87, -0.5, 0.5, -0.87, 0, -1], 14, { crease: 80 }), { at: add(h, 8.8, 23.4, 10), s: 4.6 }));
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, place(turned([0, 0.6, 1, 0.3, 1.2, -0.2], 10), { at: add(h, 9.2, 23, 14.2), rot: [84, 8, 0], s: [1.9, 1, 1.2] }));
  m.geo({ mat: 'deep', bone: 'head', sym: true }, place(turned([0, 1.05, 0.6, 0.9, 1.04, 0.34, 1.12, 0.1], 12, { crease: 80 }), { at: add(h, 8.8, 23.8, 9.8), rot: [-22, 0, -8], s: 4.8 }));
  for (const [x, l, z] of [[2, 15, 13], [4.6, 18, 12], [7.4, 14, 10.4]]) m.geo({ mat: 'belly', bone: 'head', sym: true, color: (u, v) => ((v * 5) % 1 < 0.2 ? 'deep' : 'belly') }, strand([add(h, x, 0, z - 2), add(h, x * 1.3, -5, z + 2), add(h, x * 1.5, -l * 0.7, z + 1), add(h, x * 1.2, -l, z - 1)], [1.9, 1.7, 1.2, 0.2], { sides: 6, n: 10 }));
  m.geo({ mat: 'shell', bone: 'head', sym: true }, strand([add(h, 3, 8, 10), add(h, 7, 14, 17), add(h, 14, 15, 23), add(h, 20, 11, 27)], [1.1, 0.9, 0.7, 0.1], { sides: 5, n: 10 }));
  around(5, (a, i) => m.geo({ mat: i % 2 ? 'moss' : 'weed', bone: 'head', sym: true }, blade([add(h, 8.6, 27.4, 9), add(h, 8.6 + (i - 2) * 1.7, 28.4 - abs(i - 2) * 0.5, 13), add(h, 8.6 + (i - 2) * 2.6, 24.6 - (i % 2) * 3, 15.6)], [1, 1.6, 0.2], 0.7, { up: [0, 1, 0], n: 4 })));

  // the watchtower: a ruin with crenels, a door, a window with a lamp and a flag
  const T = { at: [0, 58, -27], rot: [-9, 0, 0] };
  const put = (x) => place(x, T);
  const R = (y) => 22.6 - y * 0.055 + (y < 6 ? (6 - y) * 0.5 : 0);
  m.geo({ mat: 'dark', bone: 'chest' }, put(turned([18.6, 66, 19.6, 60, 20.4, 40, 21.6, 20, 23, 6, 25, -6, 24, -14, 12, -20, 0, -21], 18, { crease: 22 })));
  m.geo({ mat: 'hole', bone: 'chest' }, put(turned([0, 58, 15.6, 58.4, 18.6, 65], 18)));
  let id = 0;
  for (let r = 0; r < 11; r++) {
    const y = -8 + r * 6.6;
    const n = 13;
    for (let i = 0; i < n; i++) {
      id++;
      const a = ((i + (r % 2) * 0.5) / n) * PI * 2;
      if (rnd(id) < 0.16 || (r > 3 && r < 7 && abs(a - PI) < 0.36) || (r < 3 && abs(abs(a) - PI * 1.5) < 0.34)) continue;
      const c = R(y) + 0.5 + rnd(id + 90) * 0.7;
      m.geo({ mat: rnd(id + 40) < 0.3 ? 'dark' : rnd(id + 41) < 0.12 ? 'moss' : 'stone', bone: 'chest' }, put(place(block([R(y) * 0.225, 2.9, 1.3], 0.8), { at: [sin(a) * c, y, cos(a) * c], rot: [0, (a * 180) / PI, 0] })));
    }
  }
  m.geo({ mat: 'stone', bone: 'chest' }, put(turned([20.4, 62, 23, 61, 23.4, 57.6, 20.6, 56], 18, { crease: 22 })), ...around(8, (a, i) => (i === 2 || i === 5 ? null : put(place(block([5.4, i === 3 ? 2.6 : 5.2, 2.4], 0.9), { at: [sin(a) * 20.6, i === 3 ? 64.6 : 67.4, cos(a) * 20.6], rot: [0, (a * 180) / PI + (i === 6 ? 7 : 0), 0] })))).filter(Boolean));
  // window at the back, a little door on the left
  const arch = [-4.6, -7, 4.6, -7, 4.6, 2, 3.4, 5.4, 0, 7.4, -3.4, 5.4, -4.6, 2];
  m.geo({ mat: 'lamp', bone: 'chest' }, put(place(slab(arch, 0.8), { at: [0, 26, -21.4], rot: [0, 180, 0] })), put(place(slab(arch, 0.8), { at: [16.4, 34, 13.6], rot: [0, 50, 0], s: 0.66 })), put(place(slab(arch, 0.8), { at: [-16.4, 38, 13.6], rot: [0, -50, 0], s: 0.66 })));
  m.geo({ mat: 'stone', bone: 'chest' }, ...around(7, (a, i) => put(place(block([1.9, 2.7, 1.8], 0.6), { at: [-sin(a) * 6.4, 27.6 + cos(a) * 7.6, -22.6], rot: [0, 180, (a * 180) / PI] })), -1.7, 1.7), put(place(block([7, 1.4, 2.6], 0.5), { at: [0, 17.6, -23] })));
  m.geo({ mat: 'iron', bone: 'chest' }, put(place(block([0.5, 7, 0.5]), { at: [0, 26, -22.8] })), put(place(block([4.8, 0.5, 0.5]), { at: [0, 26, -22.8] })));
  m.geo({ mat: 'wood', bone: 'chest' }, put(place(slab([-5.4, -8, 5.4, -8, 5.4, 4, 3.6, 7.4, 0, 9, -3.6, 7.4, -5.4, 4], 1.2, { edge: 0.4 }), { at: [22.6, -1, 0], rot: [0, 90, 0] })));
  m.geo({ mat: 'rust', bone: 'chest' }, ...[-4, 3].map((y) => put(place(block([5, 0.8, 0.4]), { at: [24, y, 0], rot: [0, 90, 0] }))), put(bead([24.4, -1, -3.4], 1, 6)));
  // the flag, on a pole that has seen better days
  m.geo({ mat: 'wood', bone: 'chest' }, put(strand([[-13, 56, -9], [-14, 80, -10], [-12.4, 104, -9]], [1.4, 1.2, 0.9], { sides: 6, n: 5 })));
  m.geo({ mat: 'team', bone: 'chest' }, put(sheet(9, 5, (u, v) => [-13 + (0.4 + u * 25), 102 - v * 15 - u * 3 + (u > 0.99 ? sin(v * 19) * 1.6 : 0), -9.4 + sin(u * 7) * 2.4 * u], 0.8)));
  // weed over the wall, barnacles wherever they liked it
  around(9, (a, i) => m.geo({ mat: i % 2 ? 'moss' : 'weed', bone: 'chest' }, put(blade([[sin(a) * 21, 60, cos(a) * 21], [sin(a) * 24.6, 52, cos(a) * 24.6], [sin(a + 0.08) * 24.4, 38 - rnd(i) * 14, cos(a + 0.08) * 24.4]], [2, 3.2, 0.4], 0.8, { up: [sin(a), 0, cos(a)], n: 6 }))), 0.5, 5.4);
  const limpet = (bone, at, dir, r, mapper = (x) => x) => {
    const tip = add(at, dir[0] * 4, dir[1] * 4, dir[2] * 4);
    m.geo({ mat: 'lime', bone }, mapper(aim(turned([0.42, 1.15, 0.62, 1.2, 0.8, 0.7, 1.2, 0, 1.24, -0.3].map((v) => v * r), 7, { crease: 20 }), at, tip)));
    m.geo({ mat: 'hole', bone }, mapper(aim(turned([0, 0.95 * r, 0.44 * r, 1.05 * r], 7), at, tip)));
  };
  for (let i = 0; i < 17; i++) {
    const a = rnd(i + 300) * PI * 2;
    const y = rnd(i + 330) * 50 - 6;
    limpet('chest', [sin(a) * (R(y) + 1), y, cos(a) * (R(y) + 1)], [sin(a), 0.1, cos(a)], 1.9 + rnd(i + 360) * 1.7, put);
  }
  for (const [p, d, r] of [[[20, 96, 10], [0.4, 1, 0.3], 3.2], [[25, 93, 13], [0.6, 0.9, 0.6], 2.4], [[17, 95, 16], [0.2, 0.9, 0.8], 2.2], [[-23, 95, 6], [-0.5, 1, 0.2], 3], [[-28, 91, 10], [-0.8, 0.8, 0.4], 2.2], [[-18, 96, 12], [-0.2, 1, 0.5], 2.4]]) limpet('chest', p, d, r);
  limpet('foreL', add(seg(E, H, 0.4), 9, 7, 2), [0.7, 0.7, 0.2], 3);
  limpet('foreL', add(seg(E, H, 0.55), 7, 7, 7), [0.5, 0.5, 0.7], 2.2);
  limpet('head', add(h, 0, 11.4, 3), [0.1, 1, 0.4], 2.4);
  // ropes that hold the tower
  m.part({ mat: 'wood', sym: true }, [['chest', tube([[17, 96, -12], [22, 96, 4], [20, 86, 18], [23, 72, 14], [22, 60, -4]], [1.7, 1.7, 1.7], 0.4)]]);
  Object.assign(m.info, { stance: 'fists', tip: add(H, 20, -20, 4), tipBone: 'handL', top: 140, back: 26, stride: 0.75 });
  return m;
}
