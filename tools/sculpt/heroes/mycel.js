// Necrophos: the plague doctor nobody sent for. A mask like the skull of a crow with violet lenses, a hat as wide as a table, a mantle of
// black feathers, a waxed coat down to the ground, bottles on the belt, a censer that never goes out, and the scythe for when all of that fails.
import { add, arms, around, bead, boots, cuff, fists, legs, links, seg, skirt, torso, tufts } from '../anatomy.js';
import { blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cyl, ell, half, smoothOutline } from '../sdf.js';

const { sin, cos, PI, abs, max } = Math;

export default function mycel() {
  const m = new Model('mycel', { height: 158, dark: 0.74 });
  m.materials({
    coat: ['#4b4060', { pat: 'leather', rough: 0.5 }], deep: ['#2c2539', { pat: 'leather', rough: 0.55 }], lining: ['#8a5fc4', { pat: 'cloth' }], linen: ['#d8cdb4', { pat: 'cloth' }], hat: ['#302a3e', { pat: 'cloth', rough: 0.9 }], felt: ['#453c58', { pat: 'cloth', rough: 0.9 }], feather: ['#2a2638', { pat: 'feather', rough: 0.4 }], sheen: ['#5b6fb0', { pat: 'feather', rough: 0.35 }],
    mask: ['#efe6cd', { pat: 'bone', rough: 0.36 }], beak: ['#d9c9a0', { pat: 'bone', rough: 0.4 }], seam: ['#6b5640', { pat: 'leather' }], lens: ['#c48aff', { glow: 1 }], brass: ['#d6a548', { pat: 'metal', rough: 0.28, metal: 0.92 }], iron: ['#6b7080', { pat: 'metal', rough: 0.35, metal: 0.9 }], edge: ['#eef2fb', { pat: 'metal', rough: 0.12, metal: 0.95 }],
    wood: ['#6a5140', { pat: 'wood' }], glass: ['#7ff0d4', { glow: 0.75, rough: 0.1 }], brew: ['#b46cff', { glow: 0.8, rough: 0.1 }], ember: ['#c792ff', { glow: 1 }], cork: ['#a9825a', { pat: 'wood' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 64, torso: 44, neck: 5, shoulder: 16, upper: 25, fore: 24, hipW: 7.5, lean: 6 });
  chain(m, 'cape', 'chest', [[0, 104, -8], [0, 80, -17], [0, 54, -23], [0, 28, -28]]);
  const [A, E, H] = ['armL', 'foreL', 'handL'].map((j) => m.j(j));

  // --- the coat: narrow above, wide below, buttoned to the chin
  m.piece('body', 1.05, 4800);
  torso(m, { mat: 'coat', chest: [14.4, 14.6, 10.6], waist: [10.4, 12, 8.8], hips: [12.4, 9, 10.6], neck: 5.4 });
  arms(m, { mat: 'coat', r: [7.4, 5.8, 5, 5.2, 4.2] });
  fists(m, { mat: 'deep', s: 1.02 });
  legs(m, { mat: 'deep', r: [7, 6, 5, 5.2, 4] });
  boots(m, { mat: 'deep', cuff: 'coat', w: 5.8, len: 14, h: 0.55, r: 6 });
  m.over('torso', 'deep', 0.9, half(box([0, 84, 12], [3.6, 24, 14], 1.4), [0, 84, 4], [0, 0, -1]));
  m.geo({ mat: 'brass', bone: 'chest' }, ...[104, 97, 90].map((y) => bead([0, y, 17.4 - (104 - y) * 0.06], 1.5, 8)));
  m.geo({ mat: 'brass', bone: 'spine' }, ...[82, 75].map((y) => bead([0, y, 14.6], 1.5, 8)));
  m.part({ mat: 'coat', sym: true, k: 1.4 }, [['foreL', cyl(seg(E, H, 0.18), seg(E, H, 0.82), 5.8, 8.4, 1)]]);
  m.geo({ mat: 'lining', bone: 'foreL', sym: true }, cuff(E, H, 0.8, 8.4, 1.8, 1.1, 20));
  m.geo({ mat: 'linen', bone: 'foreL', sym: true }, cuff(E, H, 0.92, 6, 1.6, 1.2, 14));
  skirt(m, { mat: 'coat', top: 69, bottom: 6, r0: [12.2, 10.4], r1: [25, 25], folds: 8, amp: 2, segs: 48, rows: 11, open: 0.1, ragged: 9, hem: 0.9, thick: 1.4, flare: 1.15 });
  m.meshes.at(-1).color = (u, v) => (v > 0.94 || u < 0.03 || u > 0.97 ? 'lining' : v > 0.82 ? 'deep' : 'coat');
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.92 || u < 0.13 || u > 0.87 ? 'brass' : 'team') }, sheet(5, 9, (u, v) => [(u - 0.5) * (11 + v * 2), 68 - v * 50 - (0.5 - abs(u - 0.5)) * v * 8, 11.8 + v * 13], 1));

  // --- the belt: bottles of what he calls medicine
  m.part({ mat: 'deep' }, [['hips', cyl([0, 65, 0.6], [0, 70.6, 1], 13.2, 12.8, 1.4)]]);
  m.geo({ mat: 'brass', bone: 'hips' }, place(turned([3, 0.9, 4.8, 0.5, 4.8, -0.7, 3, -0.9, 3, 0.9], 4, { crease: 10 }), { at: [0, 68, 13], rot: [90, 45, 0] }));
  for (const [a, mat, k] of [[0.72, 'glass', 1], [1.12, 'brew', 0.86], [-0.76, 'brew', 1.1], [-1.5, 'glass', 0.9]]) {
    const o = { at: [sin(a) * 15.6, 60.5, cos(a) * 14 + 0.6], s: k };
    m.geo({ mat, bone: 'hips' }, place(turned([1.3, 6.4, 1.3, 4.4, 3.4, 2.6, 3.7, -3.6, 2.6, -4.6, 0, -4.6], 10, { crease: 45 }), o));
    m.geo({ mat: 'cork', bone: 'hips' }, place(turned([0, 8.6, 1.5, 8.4, 1.5, 6, 0, 6], 8), o));
  }

  // --- the mantle of feathers
  tufts(m, { mat: 'feather', bone: 'chest', n: 18, rows: 4, w: 5.4, t: 1.1, bend: 2.6, color: (u, v) => (v > 0.82 ? 'sheen' : 'feather'), at: (a, r) => {
    const [s, c] = [sin(a), cos(a)];
    const q = 8 + r * 3.7;
    const front = max(0, c);
    const wide = abs(s);
    return [[s * q * 1.2, 111 - r * 3.4 - front * 5, 4 + c * q * 0.86], [s * (q + 11 + wide * 3) * 1.12, 101 - r * 6.6 - front * 4 - max(0, -c) * r * 3.4, 3 + c * (q + 10) * 0.9], r > 1 && wide > 0.7 ? (s > 0 ? 'padL' : 'padR') : 'chest'];
  }, from: 0.2, to: PI * 2 - 0.2 });
  for (const s of [1, -1]) m.geo({ mat: 'brass', bone: 'chest' }, place(turned([0, 2, 2.6, 1.6, 3.8, 0, 2.6, -1], 10), { at: [s * 6.4, 105, 15.4], rot: [72, 0, -10 * s] }));
  m.geo({ mat: 'brass', bone: 'chest' }, strand([[6.4, 105, 16.4], [0, 100.6, 18.6], [-6.4, 105, 16.4]], [0.7, 0.7], { sides: 5, n: 8 }));
  m.geo({ mat: 'coat', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.95 || u < 0.03 || u > 0.97 ? 'lining' : v > 0.8 ? 'deep' : 'coat') }, sheet(22, 12, (u, v) => {
    const a = (u - 0.5) * (2.5 - v * 0.6);
    return [sin(a) * (15 + v * 14), 102 - v * 84 - abs(u - 0.5) * 6 * (1 - v) + (v > 0.99 ? sin(u * 34) * 3.4 : 0), 1 - cos(a) * (12 + v * 8) - v * 9 + sin(u * 27) * 1.6 * v];
  }, 1.2));

  // --- the mask: a skull with a beak as long as a hand
  m.piece('head', 0.75, 3200);
  const h = m.j('head');
  m.part({ mat: 'mask', k: 3, detail: 1.6 }, [['head', ell(add(h, 0, 7.6, 1), [8.8, 9.4, 9.8])], ['head', ell(add(h, 0, 1, 4), [6.4, 6, 6.6])], ['head', cap(add(h, 0, 5, 8), add(h, 0, 3.6, 15), 5.2, 3.9)]]);
  m.part({ mat: 'deep', k: 2 }, [['neck', cyl(add(h, 0, -12, -1.4), add(h, 0, 0, 0), 9, 7.4, 1.4)], ['head', half(ell(add(h, 0, 7.4, 0), [9.8, 10.4, 10.6]), add(h, 0, 7, 1.6), [0, -0.1, 1])]]);
  m.geo({ mat: 'beak', bone: 'head', color: (u, v) => (v < 0.12 ? 'seam' : v > 0.86 ? 'deep' : 'beak') }, strand([add(h, 0, 4.6, 12), add(h, 0, 4, 20), add(h, 0, 0.4, 29), add(h, 0, -6.4, 36.4), add(h, 0, -11, 38.6)], [4.9, 4.5, 3.3, 1.7, 0.2], { sides: 12, flat: 1.12, n: 18 }));
  for (const s of [1, -1]) {
    m.geo({ mat: 'seam', bone: 'head' }, strand([add(h, s * 4.4, 3, 13), add(h, s * 4.1, 2, 20.6), add(h, s * 2.8, -1.8, 29), add(h, s * 1.2, -8, 35.8)], [0.5, 0.6, 0.5, 0.2], { sides: 5, n: 14 }));
    for (let i = 0; i < 5; i++) { const z = 15 + i * 3.6; const y = 2.7 - i * i * 0.26; m.geo({ mat: 'seam', bone: 'head' }, strand([add(h, s * (4.5 - i * 0.36), y + 1.5, z), add(h, s * (4.7 - i * 0.36), y - 1.4, z + 0.4)], [0.42, 0.42], { sides: 4, n: 2 })); }
    // goggles: a brass ring with a lens that shines
    const o = { at: add(h, s * 5.1, 8.8, 8.6), rot: [78, 0, -30 * s] };
    m.geo({ mat: 'brass', bone: 'head' }, place(turned([3, 1.7, 4, 1.9, 4.6, 1, 4.6, -1.6, 3.6, -2.4], 16, { crease: 40 }), o));
    m.geo({ mat: 'lens', bone: 'head' }, place(turned([0, 1.5, 1.8, 1.2, 3.2, 0.5], 14, { crease: 80 }), o));
    m.geo({ mat: 'deep', bone: 'head' }, strand([add(h, s * 8, 9, 5), add(h, s * 10.4, 9.4, -1), add(h, s * 6, 9.6, -9.6), add(h, 0, 9.6, -11)], [1.5, 1.5, 1.5, 1.5], { sides: 6, flat: 0.5, n: 10 }));
  }
  // the hat
  const T = { at: add(h, 0, 15, -0.6), rot: [-7, 0, 4] };
  m.geo({ mat: 'hat', bone: 'head', color: (u, v) => (v > 0.42 && v < 0.56 ? 'felt' : 'hat') }, place(turned([0, 14.4, 7.4, 14, 9.6, 12.2, 10.4, 2.6, 11.6, 0.8, 18, 0.2, 25, -1.2, 27, -2.6, 26.4, -3.4, 18, -1.6, 10, -1], 40, { crease: 42, wave: (a, v) => 1 + (sin(a * 2 + 0.7) * 0.045 + sin(a * 3) * 0.02) * v }), T));
  m.geo({ mat: 'team', bone: 'head' }, place(turned([10.6, 6.6, 11.3, 6, 11.7, 2.6, 11, 1.6], 24), T));
  m.geo({ mat: 'brass', bone: 'head' }, place(slab([-3, -2.6, 3, -2.6, 3, 2.6, -3, 2.6], 0.6, { edge: 0.6 }), { at: add(h, 0, 19.4, 11.6), rot: [-7, 0, 4] }));
  for (const [x, l, t] of [[8, 21, 0], [6, 16, 0.5]]) m.geo({ mat: 'feather', bone: 'head', color: (u, v) => (v > 0.7 ? 'sheen' : 'feather') }, blade([add(h, x, 19, -5), add(h, x + 5, 25 + t * 5, -9 - l * 0.4), add(h, x + 7, 24 + t * 7, -10 - l)], [1.2, 3.8, 0.3], 0.8, { up: [0.6, 1, 0.3], n: 8 }));

  // --- the censer on its chain, at the left hip
  links(m, { mat: 'brass', bone: 'hips', points: [[13.4, 66, 3], [18, 56, 5], [20, 47, 6]], r: 1.4, wire: 0.42, n: 9 });
  const C = [20.4, 40, 6];
  m.geo({ mat: 'brass', bone: 'hips' }, place(turned([0, 8, 1.6, 7.4, 3, 5.4, 5, 4, 5.6, 2.8, 5, 2.2], 10, { crease: 30 }), { at: C }), place(turned([5, -3, 5.6, -3.6, 4.4, -5.4, 1.8, -7, 0, -7.6], 10, { crease: 30 }), { at: C }), ...around(5, (a) => strand([add(C, sin(a) * 5, 3, cos(a) * 5), add(C, sin(a) * 5.9, 0, cos(a) * 5.9), add(C, sin(a) * 5, -3.4, cos(a) * 5)], [0.6, 0.6], { sides: 4, n: 5 })));
  m.geo({ mat: 'ember', bone: 'hips' }, bead(C, 3.7, 10));

  // --- the scythe: it lies along z, its blade reaches towards -y, that is to the front
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([on(0, 2, -66), on(0, 0, -34), on(0, 0, 0), on(0, 1, 34), on(0, 0, 74)], [1.9, 2, 2.1, 2, 2.2], { sides: 8, n: 16 }));
  m.geo({ mat: 'deep', bone: 'weaponR' }, strand([on(0, 0, -10), on(0, 0, 10)], [2.9, 2.9], { sides: 8, n: 2 }), strand([on(0, -1, -40), on(0, 0, -28)], [2.7, 2.7], { sides: 8, n: 2 }));
  m.geo({ mat: 'brass', bone: 'weaponR' }, strand([on(0, 2, -66), on(0, 2.4, -76)], [2.5, 0.3], { sides: 7, n: 2 }), strand([on(0, 0.4, 61), on(0, 0, 79)], [3.4, 3.4], { sides: 9, n: 2 }), bead(on(0, 0, 81), 3.4, 9));
  const moon = smoothOutline([62, 4, 71, 8, 78, 3, 79, -10, 75, -27, 66, -43, 52, -57, 36, -66, 47, -52, 57, -38, 63, -24, 64, -10], 3);
  m.geo({ mat: 'iron', bone: 'weaponR', color: (u) => (u < 0.5 ? 'edge' : 'iron') }, place(slab(moon, 1.3, { edge: 2.6 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'lens', bone: 'weaponR' }, ...[[74, -2, 2], [72.4, -14, 1.5], [67, -26, 1.2]].map(([z, y, r]) => place(bead([0, 0, 0], 1, 8), { at: on(0, y, z), s: [1.7, r, r] })));
  // a crow's skull where the blade meets the shaft
  m.piece('skull', 0.7, 700);
  m.part({ mat: 'mask', k: 1.6 }, [['weaponR', ball(on(0, 8, 74), 4.6)], ['weaponR', cap(on(0, 10, 76), on(0, 19, 72), 2.6, 0.9)]]);
  m.geo({ mat: 'lens', bone: 'weaponR' }, bead(on(3.4, 9.6, 76), 1.3, 7), bead(on(-3.4, 9.6, 76), 1.3, 7));
  Object.assign(m.info, { stance: 'reap', grip: on(0, 0, -34), tip: on(0, -46, 58), top: 158, stride: 0.9, light: [170, 110, 255], lightY: 45, censer: C, wide: 78 });
  return m;
}
