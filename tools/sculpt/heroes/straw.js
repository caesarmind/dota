// Zeus: a scarecrow stuffed with copper wire. A sack for a face with two glowing buttons, a crooked hat with a weathervane,
// a beam with insulators across his back and a lightning rod in his glove.
import { add, arms, around, band, bead, boots, cuff, fists, hoop, legs, seg, skirt, torso } from '../anatomy.js';
import { aim, blade, block, place, slab, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { box, cap, cyl, ell, half, tube } from '../sdf.js';

const { sin, cos, PI } = Math;

export default function straw() {
  const m = new Model('straw', { height: 158, dark: 0.72 });
  m.materials({
    sack: ['#d9b26e', { pat: 'cloth', rough: 0.9 }], seam: ['#5a3a20', { pat: 'cloth' }], coat: ['#3f807c', { pat: 'cloth' }], deep: ['#25504f', { pat: 'cloth' }], lining: ['#b98a4a', { pat: 'cloth' }], pants: ['#6a5138', { pat: 'cloth' }], patch: ['#b4632c', { pat: 'cloth' }], plaid: ['#8a3a3a', { pat: 'cloth' }],
    copper: ['#d9803c', { pat: 'metal', rough: 0.3, metal: 0.92 }], wire: ['#f0a052', { pat: 'metal', rough: 0.34, metal: 0.8 }], green: ['#6fb8a4', { pat: 'metal', rough: 0.6, metal: 0.4 }], iron: ['#4c515b', { pat: 'metal', rough: 0.45, metal: 0.85 }], hat: ['#7b5228', { pat: 'cloth', rough: 0.9 }], brim: ['#5b3a1c', { pat: 'cloth', rough: 0.9 }],
    wood: ['#7f6145', { pat: 'wood' }], glass: ['#e8f1f2', { rough: 0.15 }], leather: ['#6b4427', { pat: 'leather' }], dark: ['#2e1f16', { pat: 'leather' }], rope: ['#c9a968', { pat: 'cloth' }], spark: ['#9fe9ff', { glow: 0.95 }], eye: ['#8fe8ff', { glow: 1 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 66, torso: 42, neck: 5, shoulder: 17, upper: 26, fore: 25, hipW: 7.5, lean: 3, foot: 7 });
  const [A, E, H, S, F] = ['armL', 'foreL', 'handL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];

  m.piece('body', 1.05, 4600);
  torso(m, { mat: 'coat', chest: [13.4, 14, 9.6], waist: [9.4, 12, 7.6], hips: [11, 9, 9], neck: 4.6 });
  arms(m, { mat: 'coat', r: [6.6, 5.2, 4.8, 5, 4.4] });
  fists(m, { mat: 'leather', s: 1.04 });
  legs(m, { mat: 'pants', r: [7, 6, 5.4, 5.4, 4.8] });
  boots(m, { mat: 'dark', sole: 'seam', cuff: 'leather', w: 6, len: 15, h: 0.5, r: 6 });
  m.over('torso', 'lining', 0.8, half(box([0, 86, 12], [4.6, 24, 12], 1.4), [0, 86, 3], [0, 0, -1]));
  m.over('torso', 'patch', 1, box([9.6, 82, 6], [4.4, 5, 10], 1));
  m.over('torso', 'plaid', 1, box([-7, 98, -8], [6, 6, 10], 1));
  m.part({ mat: 'patch', sym: true }, [['shinL', ell(add(S, 0.6, 0, 4.6), [4.4, 5, 2.6])]]);
  m.part({ mat: 'plaid' }, [['armR', band(right(A), right(E), 0.44, 0.7, 6.4, 6.1, 1)]]);
  m.part({ mat: 'coat', sym: true, k: 1.4 }, [['foreL', cyl(seg(E, H, 0.2), seg(E, H, 0.86), 5.2, 7, 1)]]);
  // rope for a belt and a tie, big stitches on every seam
  m.geo({ mat: 'rope', bone: 'hips' }, hoop([0, 70, 0.4], 11, 1.3), hoop([0, 72.4, 0.4], 10.6, 1.3), strand([[3, 70, 11], [5, 60, 12.6], [4, 50, 13]], [1.2, 1.1], { sides: 6, n: 5 }), strand([[4, 71, 11], [9, 63, 11.6], [10, 56, 12]], [1.2, 1.1], { sides: 6, n: 5 }), bead([4, 71, 11.4], 2.4, 8));
  const stitch = (bone, a, b, n = 4, w = 1.6) => { for (let i = 0; i < n; i++) { const p = seg(a, b, (i + 0.5) / n); m.geo({ mat: 'seam', bone }, strand([add(p, -w, 0.7, 0), add(p, w, -0.7, 0.2)], [0.45, 0.45], { sides: 4, n: 2 })); } };
  stitch('chest', [5.4, 102, 11.6], [5, 72, 9.4], 6);
  stitch('chest', [-5.4, 102, 11.6], [-5, 72, 9.4], 6);

  // copper wire sticks out wherever a scarecrow has a hole
  const bristle = (bone, c, dir, r, l, n, spread = 0.7) => {
    const side = [dir[1], -dir[0], 0];
    around(n, (a, i) => {
      const o = [side[0] * cos(a) * r, side[1] * cos(a) * r, sin(a) * r];
      const k = l * (0.75 + ((i * 7) % 5) * 0.12);
      const q = [0, 1, 2].map((j) => c[j] + o[j] + dir[j] * k + o[j] * spread * (0.8 + (i % 3) * 0.3));
      m.geo({ mat: i % 3 ? 'wire' : 'copper', bone }, blade([add(c, ...o), seg(add(c, ...o), q, 0.55), q], [1.1, 1.2, 0.2], 0.8, { up: [0, 0.3, 1], n: 3 }));
    });
  };
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    const f = (p) => (x > 0 ? p : right(p));
    const d = [x * 0.66, -0.75, 0.1];
    bristle(`fore${s}`, f(seg(E, H, 0.8)), d, 5.4, 9, 13, 0.55);
    bristle(`shin${s}`, f(seg(S, F, 0.3)), [0, 1, 0], 5, 7, 11, 0.6);
    m.geo({ mat: 'rope', bone: `fore${s}` }, cuff(f(E), f(H), 0.78, 7, 1, 0.9));
  }
  bristle('chest', [0, 105, 2], [0, 1, 0.1], 5.4, 6, 15, 0.9);
  bristle('hips', [0, 68, 0], [0, -1, 0], 9.6, 9, 17, 0.35);

  // the coat: long tails, torn, open in front; a scarf in the colour of the team
  skirt(m, { mat: 'coat', trim: 'deep', top: 70, bottom: 19, r0: [11.4, 9.6], r1: [21, 20], folds: 7, amp: 2, segs: 44, rows: 9, open: 0.16, ragged: 15, hem: 0.86, thick: 1.1 });
  m.geo({ mat: 'team', bone: 'chest', color: (u, v) => (v > 0.8 ? 'lining' : 'team') }, blade([[5, 103, 9], [7, 96, 13], [6, 82, 13.6], [9, 71, 13]], [2.4, 3.6, 3.8, 3.4], 1.4, { up: [0.2, 0, 1], n: 8 }), blade([[3, 103, 10], [2, 95, 13.4], [0, 84, 14]], [2.4, 3.2, 3], 1.4, { up: [-0.2, 0, 1], n: 6 }));
  m.part({ mat: 'team', k: 1 }, [['chest', tube([[-8, 107, -4], [-9, 104, 5], [0, 100.6, 11], [9, 104, 5], [8, 107, -4]], [2.6, 3, 2.6], 0.6)], ['chest', tube([[-8, 107, -4], [0, 108, -8], [8, 107, -4]], [2.6, 2.8, 2.6], 0.6)]]);
  // lapels
  m.geo({ mat: 'deep', bone: 'chest', sym: true }, place(slab([0, 12, 5, 8, 7, 2, 4, 1, 6, -2, 0.6, -12, -1.6, -6], 0.8, { edge: 0.4 }), { at: [5.4, 92, 11.6], rot: [-8, 22, 0], s: 1 }));

  // the beam he hung on: insulators, a drooping cable, a spark at each end
  m.geo({ mat: 'wood', bone: 'chest' }, place(block([37, 2.6, 2.3], 0.8), { at: [0, 104, -11.4], rot: [0, 0, 4] }), place(block([2.6, 19, 2.1], 0.8), { at: [0, 92, -10], rot: [3, 0, 2] }));
  m.geo({ mat: 'rope', bone: 'chest' }, ...[-1.4, 0, 1.4].map((q) => place(hoop([0, 0, 0], 4, 0.8, { segs: 14 }), { at: [q, 104, -11], rot: [0, 0, 90 + q * 8] })));
  for (const [x, y] of [[33, 106.4], [23, 105.8], [-33, 101.6], [-23, 102.4]]) {
    const o = { at: [x, y, -11.4], rot: [0, 0, 4] };
    m.geo({ mat: 'glass', bone: 'chest' }, place(turned([0, 12.6, 2, 12, 2.6, 10.6, 1.8, 9.6, 4.2, 8.4, 4.4, 7, 2.6, 6.4, 5, 4.8, 5.2, 3.2, 3, 2.6, 3, 0], 12, { crease: 40 }), o));
    m.geo({ mat: 'copper', bone: 'chest' }, place(turned([2.7, 11.6, 3.5, 11, 2.7, 10.2], 10), o));
  }
  for (const [a, b, d] of [[[33, 117, -11], [23, 116, -11], -5], [[23, 116, -11], [-23, 113, -11], -12], [[-23, 113, -11], [-33, 112.6, -11], -5]]) m.geo({ mat: 'copper', bone: 'chest' }, strand([a, add(seg(a, b, 0.25), 0, d * 0.75, -1), add(seg(a, b, 0.5), 0, d, -1.4), add(seg(a, b, 0.75), 0, d * 0.75, -1), b], [0.75, 0.75], { sides: 5, n: 12 }));
  m.geo({ mat: 'copper', bone: 'chest' }, strand([[33, 117, -11], [39, 112, -10], [37, 103, -9], [40, 97, -8]], [0.75, 0.7], { sides: 5, n: 9 }), strand([[-33, 112.6, -11], [-39, 108, -10], [-37, 99, -9], [-40, 94, -8]], [0.75, 0.7], { sides: 5, n: 9 }));
  m.geo({ mat: 'spark', bone: 'chest' }, bead([40, 96, -8], 1.9, 7), bead([-40, 93, -8], 1.9, 7));

  // the head: a sack with button eyes and a sewn grin
  m.piece('head', 0.8, 2600);
  const h = m.j('head');
  m.part({ mat: 'sack', k: 3.4, detail: 1.3 }, [['head', ell(add(h, 0, 9, 0), [9.8, 11, 10.2])], ['head', ell(add(h, 0, 0, 1.4), [7, 6, 7])], ['neck', cap(add(h, 0, -8, -1), add(h, 0, 0, 0), 5.4, 5)], ['head', ell(add(h, 0, 5.4, 9.4), [2, 2.6, 2.2])]]);
  m.part({ mat: 'patch', detail: 1.4 }, [['head', ell(add(h, -5.4, 2.4, 7.2), [3, 2.4, 2], [10, -30, 14])]]);
  m.geo({ mat: 'rope', bone: 'head' }, hoop(add(h, 0, -4, 0.6), 6.4, 1.4), hoop(add(h, 0, -6.2, 0.4), 6.6, 1.3));
  const button = (at, r, yaw) => {
    const o = { at, rot: [84, yaw, 0] };
    m.geo({ mat: 'dark', bone: 'head' }, place(turned([r * 0.7, 0.5, r, 1, r * 1.16, 0.2, r * 1.1, -0.8], 14), o));
    m.geo({ mat: 'eye', bone: 'head' }, place(turned([0, 0.7, r * 0.8, 0.5, r * 0.86, -0.2], 12), o));
    m.geo({ mat: 'seam', bone: 'head' }, place(place(block([r * 0.62, 0.3, 0.28]), { rot: [0, 45, 0], at: [0, 0.9, 0] }), o), place(place(block([r * 0.62, 0.3, 0.28]), { rot: [0, -45, 0], at: [0, 0.9, 0] }), o));
  };
  button(add(h, 4.2, 9.6, 9.1), 3, 22);
  button(add(h, -4, 9.2, 9.2), 2.3, -22);
  const grin = [[-6, 1.8, 7], [-3.4, -0.6, 8.7], [0, -1.4, 9.2], [3.6, -0.4, 8.6], [6.6, 2.6, 6.8]].map((q) => add(h, ...q));
  m.geo({ mat: 'seam', bone: 'head' }, strand(grin, [0.6, 0.8, 0.6], { sides: 5, n: 14 }), ...around(8, (a, i) => { const p = seg(grin[Math.min(3, Math.floor(i / 2))], grin[Math.min(3, Math.floor(i / 2)) + 1], (i % 2) * 0.5 + 0.25); return strand([add(p, 0.2, 1.6, 0.2), add(p, -0.2, -1.5, 0.5)], [0.42, 0.42], { sides: 4, n: 2 }); }));
  m.geo({ mat: 'seam', bone: 'head' }, strand([add(h, 0.6, 19, 5), add(h, 0.4, 14, 9), add(h, 0.2, 8.6, 10.6)], [0.4, 0.4], { sides: 4, n: 5 }));
  // hair of wire
  around(17, (a, i) => {
    if (cos(a) > 0.62) return;
    const l = 8 + ((i * 5) % 4) * 2.4;
    const p = add(h, sin(a) * 8.6, 14, cos(a) * 9);
    m.geo({ mat: i % 3 ? 'wire' : 'copper', bone: 'head' }, blade([p, add(p, sin(a) * 4, -l * 0.4, cos(a) * 4), add(p, sin(a) * 6.4, -l, cos(a) * 6)], [1.6, 1.8, 0.2], 1, { up: [sin(a), 0.4, cos(a)], n: 4 }));
  });

  // the hat, and on its bent tip the weathervane
  const T = { at: add(h, 0, 15.6, -0.6), rot: [-9, 0, 5] };
  m.geo({ mat: 'hat', bone: 'head', color: (u, v) => (v > 0.88 ? 'brim' : 'hat') }, place(turned([10.4, 2.4, 11.4, 0.4, 17, -0.6, 23, -2.8, 22.6, -3.6, 16, -2, 10, -1.4], 34, { crease: 60, wave: (a, v) => 1 + (sin(a * 2 + 0.6) * 0.06 + sin(a * 5) * 0.03) * v }), T));
  m.geo({ mat: 'hat', bone: 'head' }, place(strand([[0, -2, 0], [0, 8, 0], [1, 17, -1.6], [4, 25, -5], [9, 30, -9]], [10.8, 9.6, 7, 4.2, 1.8], { sides: 14, n: 14, crease: 60 }), T));
  m.geo({ mat: 'team', bone: 'head' }, place(turned([10.7, 5.4, 11.6, 4.8, 11.9, 1.6, 11, 0.6], 20), T));
  m.geo({ mat: 'patch', bone: 'head' }, place(slab([-4, -4, 4, -3.4, 3.6, 4, -3.4, 3.6], 0.6, { edge: 0.3 }), { at: add(h, 5.6, 27, 6.4), rot: [-26, 34, 10] }));
  const V = add(h, 7, 44, -12);
  m.geo({ mat: 'iron', bone: 'head' }, strand([V, add(V, 0, 17, 0)], [0.85, 0.7], { sides: 6, n: 2 }), place(block([8, 0.55, 0.55]), { at: add(V, 0, 5, 0), rot: [0, 45, 0] }), place(block([8, 0.55, 0.55]), { at: add(V, 0, 5, 0), rot: [0, -45, 0] }));
  m.geo({ mat: 'copper', bone: 'head' }, ...around(4, (a) => bead(add(V, sin(a + PI / 4) * 8, 5, cos(a + PI / 4) * 8), 1.3, 6)));
  // a cock that has gone a little green, on an arrow
  m.geo({ mat: 'green', bone: 'head' }, place(slab([-9, 1, -11, 7, -8, 10.6, -5, 7, -2, 5, 2, 6, 4, 11, 7, 12.6, 8, 10.6, 10.4, 9.6, 8, 8.6, 6.6, 4, 3.6, 0.6, 0, -0.4, -5, 0], 0.7, { edge: 0.4 }), { at: add(V, 0, 14.4, 0), rot: [0, -62, 0] }));
  m.geo({ mat: 'copper', bone: 'head' }, place(slab([-13, -0.6, -13, -3, -9, -0.6, 9, -0.6, 9, -2.6, 14.6, 0, 9, 2.6, 9, 0.6, -9, 0.6, -13, 3, -13, 0.6], 0.6, { edge: 0.3 }), { at: add(V, 0, 12.6, 0), rot: [0, -62, 0] }));

  // the lightning rod: it lies along z here, -y is its front
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([on(0, 0, -60), on(0, 0, 22)], [1.9, 2], { sides: 7, n: 2 }));
  m.geo({ mat: 'dark', bone: 'weaponR' }, strand([on(0, 0, -9), on(0, 0, 9)], [2.6, 2.6], { sides: 8, n: 2 }));
  m.geo({ mat: 'copper', bone: 'weaponR' }, strand([on(0, 0, 20), on(0, 0, 72)], [1.6, 1.2], { sides: 7, n: 2 }), strand(Array.from({ length: 37 }, (_, i) => on(cos((i / 6) * PI) * 3.6, sin((i / 6) * PI) * 3.6, 20 + i * 0.52)), [0.75, 0.75], { sides: 5, n: 36 }), strand([on(0, 0, -60), on(0, 0, -72)], [2.1, 0.2], { sides: 6, n: 2 }));
  m.geo({ mat: 'glass', bone: 'weaponR' }, aim(turned([2, 7, 4.4, 5.4, 4.8, 4, 3, 3, 5.4, 1.4, 5.6, -0.6, 3, -1.6], 12, { crease: 40 }), on(0, 0, 42), on(0, 0, 60)));
  m.geo({ mat: 'copper', bone: 'weaponR' }, ...around(4, (a) => strand([on(0, 0, 54), on(sin(a) * 7, cos(a) * 7, 58), on(sin(a) * 9.4, cos(a) * 9.4, 66), on(sin(a) * 8, cos(a) * 8, 77)], [1.1, 1.1, 0.9, 0.1], { sides: 5, n: 8 })), strand([on(0, 0, 70), on(0, 0, 88)], [1.3, 0.1], { sides: 6, n: 2 }));
  m.geo({ mat: 'spark', bone: 'weaponR' }, bead(on(0, 0, 72), 3, 9), ...around(4, (a) => bead(on(sin(a) * 8, cos(a) * 8, 78), 1.1, 6)));
  Object.assign(m.info, { stance: 'staff', tip: on(0, 0, 76), top: 168, stride: 1.05 });
  return m;
}
