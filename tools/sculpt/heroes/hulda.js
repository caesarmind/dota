// Ogre Magi: a giantess in a coat of many patches, with copper braids down to her belt, dice for earrings,
// a horseshoe for a buckle and a mallet whose head is a die as big as a barrel.
import { add, arms, band, bead, boots, cuff, face, fists, hoop, legs, skirt, torso } from '../anatomy.js';
import { blade, block, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { ball, box, cap, cyl, ell, half, smoothOutline, spline } from '../sdf.js';

const { sin, cos, floor, abs } = Math;
const PATCH = ['moss', 'mustard', 'plum', 'moss', 'brick', 'moss', 'mustard', 'fern'];
const patch = (i, j) => PATCH[abs(floor(sin(i * 12.9 + j * 78.2) * 43758.5)) % PATCH.length];

export default function hulda() {
  const m = new Model('hulda', { height: 164, dark: 0.72 });
  m.materials({
    skin: ['#e0a27c', { pat: 'skin', rough: 0.52 }], cheek: ['#d98068', { pat: 'skin', rough: 0.5 }], hair: ['#b8541f', { pat: 'fur', rough: 0.5 }], shine: ['#e08a3e', { pat: 'fur', rough: 0.45 }],
    moss: ['#71843c', { pat: 'cloth' }], fern: ['#4f6a35', { pat: 'cloth' }], mustard: ['#d9a93a', { pat: 'cloth' }], plum: ['#7a4474', { pat: 'cloth' }], brick: ['#b04c34', { pat: 'cloth' }], cream: ['#efe3c8', { pat: 'cloth' }], thread: ['#f4e6b8', { pat: 'cloth' }],
    leather: ['#6b4127', { pat: 'leather' }], dark: ['#3b2519', { pat: 'leather' }], gold: ['#e2ab3e', { pat: 'metal', rough: 0.27, metal: 0.92 }], iron: ['#5c616b', { pat: 'metal', rough: 0.4, metal: 0.86 }], wood: ['#8a5a32', { pat: 'wood' }],
    ivory: ['#f5ecd4', { pat: 'bone', rough: 0.35 }], pip: ['#2c1730', { rough: 0.3 }], red: ['#c8322c', { rough: 0.4 }], leaf: ['#5fae3e', { pat: 'leaf' }], white: ['#fbf6ea', {}], eye: ['#4a7a3a', { rough: 0.12 }], lips: ['#b0534a', {}], crust: ['#d59a4c', { pat: 'cloth' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 54, torso: 54, neck: 0, shoulder: 27, upper: 28, fore: 28, hipW: 13, lean: 5, foot: 8.5 });
  const [A, E, H, S, F] = ['armL', 'foreL', 'handL', 'shinL', 'footL'].map((j) => m.j(j));

  m.piece('body', 1.35, 6200);
  torso(m, { mat: 'moss', chest: [25, 19, 17.4], waist: [23.6, 16, 18.4], hips: [23, 13, 18.6], neck: 10, pecs: 6, back: 6, belly: [19, 15, 12] });
  arms(m, { mat: 'moss', fore: 'skin', r: [12.6, 10.8, 8.8, 9.8, 7.2], biceps: 1.1 });
  fists(m, { mat: 'skin', s: 1.36 });
  legs(m, { mat: 'plum', r: [13.6, 11.8, 9.4, 9.8, 7.4] });
  boots(m, { mat: 'leather', sole: 'dark', cuff: 'cream', w: 10, len: 20, h: 0.72, r: 9.8 });
  m.geo({ mat: 'mustard', bone: 'shinL', sym: true }, cuff(S, F, 0.02, 10, 2.2, 1.2), cuff(S, F, 0.2, 9.8, 1.4, 1));
  // patches sewn onto the coat, a shirt with a lace, buttons that do not match
  m.over('torso', 'cream', 0.9, half(box([0, 98, 14], [8, 20, 20], 3), [0, 98, 6], [0, 0, -1]));
  for (const [mat, c, r] of [['mustard', [15, 84, 14], [7, 8, 14]], ['plum', [-16, 92, 12], [8, 9, 14]], ['brick', [-14, 72, 14], [6, 6, 14]], ['fern', [16, 100, 8], [6, 6, 12]], ['mustard', [-8, 98, -16], [9, 9, 12]], ['plum', [10, 86, -16], [8, 10, 12]], ['brick', [4, 104, -14], [6, 6, 12]]]) m.over('torso', mat, 1, box(c, r, 1.6));
  m.part({ mat: 'mustard', sym: true }, [['armL', band(A, E, 0.52, 0.72, 11.6, 10.8, 1.4)]]);
  m.part({ mat: 'cream', sym: true, k: 1 }, [['foreL', band(A, E, 0.9, 1.06, 10.6, 11, 2)]]);
  m.geo({ mat: 'gold', bone: 'chest' }, ...[[92, 21.8], [84, 24], [76, 25]].map(([y, z], i) => place(turned([0, 1.4, 1.6, 1.2, 2.6, 0.2, 2, -0.6, 0, -0.8], i === 1 ? 5 : 10), { at: [8.4, y, z - 2.4], rot: [80, 0, 0] })));
  m.geo({ mat: 'leather', bone: 'foreL', sym: true }, cuff(E, H, 0.72, 8.6, 3.4, 1.2));
  m.geo({ mat: 'gold', bone: 'foreL', sym: true }, cuff(E, H, 0.6, 9, 0.8, 1), cuff(E, H, 0.86, 8.4, 0.8, 1));
  // the belt: a horseshoe, open side up so that the luck stays in
  m.part({ mat: 'dark' }, [['hips', cyl([0, 55, 1.4], [0, 63.4, 1.4], 26, 25.4, 2)]]);
  const shoe = smoothOutline([-6.4, 7.6, -8, 1, -5.6, -5.6, 0, -8, 5.6, -5.6, 8, 1, 6.4, 7.6, 3.4, 7, 4.6, 0.6, 3, -3.2, 0, -4.6, -3, -3.2, -4.6, 0.6, -3.4, 7], 2);
  m.geo({ mat: 'gold', bone: 'hips' }, place(slab(shoe, 1.6, { edge: 0.7 }), { at: [0, 59.6, 27.4], rot: [4, 0, 0], s: 1.15 }), hoop([0, 55.6, 1.4], 26, 0.9), hoop([0, 62.8, 1.4], 25.4, 0.9));
  // a string of firecrackers, a purse, half a pie
  for (let i = 0; i < 6; i++) {
    const a = 1.1 + i * 0.14;
    const [x, z] = [sin(a) * 27.6, 1.4 + cos(a) * 27.6];
    m.geo({ mat: i % 2 ? 'mustard' : 'red', bone: 'hips' }, strand([[x, 56, z], [x * 1.04, 43 + (i % 2) * 2, z * 1.04]], [2, 2], { sides: 8, n: 2 }));
    m.geo({ mat: 'dark', bone: 'hips' }, strand([[x, 56, z], [x * 1.02, 59.6, z * 1.03]], [0.5, 0.4], { sides: 4, n: 2 }));
  }
  m.geo({ mat: 'crust', bone: 'hips', color: (u, v) => (v < 0.35 ? 'brick' : 'crust') }, place(turned([0, 2.4, 6, 2.4, 7.4, 3.4, 8.6, 2.4, 7, -2.6, 0, -2.6], 16, { crease: 40 }), { at: [-25, 49, 13], rot: [66, -60, 0] }));
  m.part({ mat: 'leather', k: 1 }, [['hips', ell([-26.6, 48, -4], [4.6, 6.6, 6])]]);
  m.geo({ mat: 'gold', bone: 'hips' }, bead([-30.6, 50, -4], 1.6));

  // the tails of the coat, open in front
  skirt(m, { mat: 'moss', top: 62, bottom: 20, r0: [25.6, 20.4], r1: [35, 32], z: 1, folds: 7, amp: 1.8, segs: 48, rows: 12, open: 0.13, thick: 1.6, stiff: 0.7 });
  m.meshes.at(-1).color = (u, v) => {
    if (v > 0.95 || u < 0.03 || u > 0.97) return 'thread';
    const [i, j] = [u * 12, v * 4];
    return (i % 1 < 0.14 || j % 1 < 0.1) && v > 0.05 ? 'fern' : patch(floor(i), floor(j));
  };
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.5, legL: v * 0.25, legR: v * 0.25 }), color: (u, v) => (v > 0.9 || u < 0.1 || u > 0.9 ? 'thread' : 'team') }, sheet(6, 8, (u, v) => [(u - 0.5) * (19 + v * 3), 60 - v * 36 - (0.5 - abs(u - 0.5)) * v * 6, 25 + v * 3.4 - abs(u - 0.5) * 7], 1.4));

  // the face: broad, freckled, very pleased
  m.piece('head', 0.95, 3600);
  const h = m.j('head');
  const s = 1.46;
  const p = (x, y, z) => add(h, x * s, y * s, z * s);
  face(m, { skin: 'skin', jaw: 1.3, nose: 1.35, s, lips: 'lips', brow: 'hair' });
  m.part({ mat: 'skin', k: 5 }, [['head', ell(p(0, -1, 3), [7.6 * s, 4 * s, 5.4 * s])], ['neck', cap([0, 104, 4], p(0, 0, -1), 13, 11)]]);
  m.part({ mat: 'cheek', sym: true, k: 1.6, detail: 1.4 }, [['head', ell(p(5, 2.8, 6.6), [2.6 * s, 2 * s, 2.2 * s])]]);
  m.part({ mat: 'cheek', k: 1, detail: 1.4 }, [['head', ball(p(0, 3.6, 10.8), 2.2 * s)]]);
  m.part({ mat: 'white', detail: 2 }, [['head', box(p(0, 0.9, 8.9), [1.5 * s, 0.6 * s, 0.7 * s], 0.4)]]);
  m.geo({ mat: 'hair', bone: 'head', sym: true }, ...[[3.4, 4.6, 8.8], [4.6, 5, 8.2], [4, 3.6, 8.9], [5.6, 4.2, 7.6], [1.6, 5.6, 9.4]].map((q) => bead(p(...q), 0.5, 5)));
  m.part({ mat: 'hair', k: 2.6, detail: 1.1 }, [['head', half(ell(p(0, 9.6, -1), [9.6 * s, 10.6 * s, 10.6 * s]), p(0, 10.4, 4.4), [0, -0.62, 1])], ['head', ell(p(7.8, 5, 1), [2.4 * s, 6 * s, 4.4 * s])], ['head', ell(p(-7.8, 5, 1), [2.4 * s, 6 * s, 4.4 * s])]]);
  // braids: three strands that take turns
  for (const x of [1, -1]) {
    const path = spline([p(x * 8.4, 2, 1.6), p(x * 11.4, -6, 5), add([x * 19, 0, 0], 0, 96, 23), [x * 17, 80, 28], [x * 15.4, 66, 29]], 5);
    const n = 17;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const q = path[Math.round(t * (path.length - 1))];
      const r = 4.6 - t * 1.6;
      const off = [[1, 0.6], [-1, 0.6], [0, -0.9]][i % 3];
      m.geo({ mat: i % 3 ? 'hair' : 'shine', weights: () => (t < 0.3 ? { head: 1 - t * 2.4, chest: t * 2.4 } : { chest: 1 }) }, place(turned([0, 1.5, 0.7, 1, 1, 0, 0.7, -1, 0, -1.5], 9, { crease: 80 }), { at: add(q, off[0] * r * 0.5, 0, off[1] * r * 0.5), rot: [0, 0, off[0] * 24], s: [r, r * 1.05, r] }));
    }
    const e = path.at(-1);
    m.geo({ mat: 'team', bone: 'chest' }, place(turned([3.4, 1.6, 4, 0, 3.4, -1.6], 10), { at: add(e, 0, -1, 0) }), blade([e, add(e, x * 5, 3, 3), add(e, x * 10, 1, 3)], [1, 3.4, 0.4], 1, { up: [0, 0, 1], n: 4 }), blade([e, add(e, -x * 5, 3, 3), add(e, -x * 9, 1, 3)], [1, 3.4, 0.4], 1, { up: [0, 0, 1], n: 4 }));
    for (const a of [-1.6, 0, 1.6]) m.geo({ mat: 'shine', bone: 'chest' }, blade([e, add(e, a, -5, 1), add(e, a * 1.7, -12, 0)], [2, 2.6, 0.2], 2, { up: [0, 0, 1], n: 4 }));
  }
  // dice for earrings
  const die = (bone, at, r, o = {}) => {
    const put = (x) => place(x, { at, ...o });
    m.geo({ mat: 'ivory', bone }, put(block([r, r, r], r * 0.2)));
    const k = r * 0.5;
    const pips = { z: [[0, 0], [k, k], [-k, -k], [k, -k], [-k, k]], x: [[k, k], [-k, -k], [0, 0]], y: [[k, k], [-k, -k], [k, -k], [-k, k], [k, 0], [-k, 0]], nz: [[k, k], [-k, -k]], nx: [[k, k], [-k, -k], [k, -k], [-k, k]], ny: [[0, 0]] };
    for (const [f, list] of Object.entries(pips)) {
      const dir = f.at(-1);
      const q = f.length > 1 ? -1 : 1;
      for (const [a, b] of list) {
        const c = dir === 'x' ? [q * r, a, b] : dir === 'y' ? [a, q * r, b] : [a, b, q * r];
        m.geo({ mat: 'pip', bone }, put(place(turned([0, 0.24, 0.7, 0.18, 1, 0, 1, -0.2], 9), { at: c, rot: dir === 'x' ? [0, 0, -90 * q] : dir === 'y' ? [q > 0 ? 0 : 180, 0, 0] : [90 * q, 0, 0], s: r * (list.length === 1 ? 0.32 : 0.2) })));
      }
    }
  };
  for (const x of [1, -1]) {
    m.geo({ mat: 'gold', bone: 'head' }, strand([p(x * 8.8, 2.4, 0), p(x * 9.6, -0.4, 0.4)], [0.6, 0.6], { sides: 5, n: 2 }));
    die('head', p(x * 10, -2.8, 0.4), 3.7, { rot: [18, 30 * x, 22 * x] });
  }
  // a small cap with a clover that has all four leaves
  m.geo({ mat: 'plum', bone: 'head', color: (u, v) => (v > 0.72 ? 'mustard' : floor(u * 8) % 2 ? 'plum' : 'brick') }, place(turned([0, 9, 5, 8.6, 9.4, 6.4, 11.8, 2.4, 12.4, -1.6, 13, -2.4, 13, -5, 11.6, -5.4], 24, { crease: 50 }), { at: p(1.4, 17, -1.4), rot: [-8, 0, -13] }));
  const heart = smoothOutline([0, 0, 3.6, 3.4, 5.2, 7.2, 3.4, 9.6, 0.6, 8.2, -0.6, 8.2, -3.4, 9.6, -5.2, 7.2, -3.6, 3.4], 2);
  for (let i = 0; i < 4; i++) m.geo({ mat: 'leaf', bone: 'head' }, place(place(slab(heart, 0.8, { edge: 0.5 }), { rot: [0, 0, 45 + i * 90], s: 0.92 }), { at: p(6.6, 22, 3.4), rot: [-42, 26, 0] }));
  m.geo({ mat: 'leaf', bone: 'head' }, strand([p(6.4, 21.6, 3.2), p(4.6, 19, 5), p(2.4, 17.6, 7)], [0.7, 0.8], { sides: 5, n: 4 }));

  // the mallet
  const w = m.j('weaponR');
  const at = (z) => add(w, 0, 0, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([at(-46), at(70)], [2.9, 3.2], { sides: 9, n: 2, up: [0, 1, 0] }));
  m.geo({ mat: 'leather', bone: 'weaponR' }, strand([at(-13), at(12)], [3.7, 3.7], { sides: 9, n: 2 }), strand([at(-40), at(-24)], [3.7, 3.7], { sides: 9, n: 2 }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, strand([at(-50), at(-45)], [2.6, 4.2], { sides: 9, n: 2 }), strand([at(52), at(56)], [5.4, 6.4], { sides: 9, n: 2 }), strand([at(88), at(91)], [6, 3.6], { sides: 9, n: 2 }));
  die('weaponR', at(72), 16.4, { rot: [0, 0, 0] });
  for (const z of [57.4, 86.6]) m.geo({ mat: 'iron', bone: 'weaponR' }, ...[[0, 1], [90, 1], [180, 1], [270, 1]].map(([a]) => place(place(block([17.2, 1, 2], 0.6), { at: [0, 16.2, 0] }), { at: at(z), rot: [0, 0, a] })));
  Object.assign(m.info, { stance: 'twohand', grip: at(-30), tip: at(78), top: 162, stride: 0.9 });
  return m;
}
