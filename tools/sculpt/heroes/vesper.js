// Phantom Assassin: slim, in dark leather and blue-green steel. A veil hides her face, long fins sweep back from her helm, a split cloak, a curved blade as long as her arm.
import { add, arms, band, bead, cuff, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { box, cap, cyl, ell, half, smoothOutline } from '../sdf.js';

export default function vesper() {
  const m = new Model('vesper', { height: 150, dark: 0.68 });
  m.materials({
    suit: ['#1f2d3c', { pat: 'leather', rough: 0.5 }], plate: ['#2f7480', { pat: 'metal', rough: 0.34, metal: 0.7 }], light: ['#7fc0c4', { pat: 'metal', rough: 0.26, metal: 0.75 }], silver: ['#cdd8de', { pat: 'metal', rough: 0.24, metal: 0.9 }],
    skin: ['#a9b7cc', { pat: 'skin', rough: 0.5 }], veil: ['#1d4f5c', { pat: 'cloth' }], cape: ['#17404d', { pat: 'cloth' }], under: ['#0f2630', { pat: 'cloth' }], dark: ['#10171f', { rough: 0.5 }], eye: ['#8ffcf0', { glow: 0.95 }],
    steel: ['#d3e3ea', { pat: 'metal', rough: 0.14, metal: 0.95 }], edge: ['#5fe0d8', { glow: 0.5 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 65, torso: 39, neck: 6, shoulder: 15, upper: 24, fore: 24, hipW: 8, lean: 2 });
  chain(m, 'cape', 'chest', [[0, 101, -8], [0, 78, -14], [0, 53, -18], [0, 28, -21]]);
  m.bone('flap1', 'hips', [0, 63, 9]).bone('flap2', 'flap1', [0, 46, 11]);

  m.piece('body', 1.05, 5400);
  torso(m, { mat: 'suit', chest: [13.6, 13, 9.6], waist: [9.4, 10, 7.8], hips: [12.4, 9, 9.8], neck: 4.2, pecs: 3.8 });
  arms(m, { mat: 'suit', r: [6, 4.8, 4, 4.8, 3.2] });
  fists(m, { mat: 'dark', s: 0.92 });
  legs(m, { mat: 'suit', r: [8.6, 6.8, 5.2, 5.6, 3.6] });
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  // steel over the ribs in three bands, a gem below the throat
  m.over('torso', 'plate', 1.6, half(half(box([0, 94, 8], [18, 10, 15], 3), [0, 88, 0], [0, -1, 0.3]), [0, 102, 0], [0, 1, 0.1]));
  m.over('torso', 'silver', 2, half(half(box([0, 94, 8], [18, 12, 15], 3), [0, 88, 0], [0, -1, 0.3]), [0, 89.4, 0], [0, 1, -0.3]));
  for (const y of [82, 76, 70.4]) m.over('torso', 'plate', 1.1, half(box([0, y, 10], [6.4, 1.7, 9], 0.8), [0, y, 4], [0, 0, -1]));
  m.geo({ mat: 'edge', bone: 'chest' }, bead([0, 95.6, 13.6], 2.4, 6));
  m.geo({ mat: 'silver', bone: 'hips' }, hoop([0, 65, 0.4], 12.4, 1), hoop([0, 62.4, 0.4], 12.9, 0.8), place(turned([0, 2.4, 2.6, 1.6, 3.6, 0, 2.6, -1], 6, { crease: 10 }), { at: [0, 63.6, 12.6], rot: [90, 0, 0], s: [1, 1.2, 1] }));
  // legs and forearms in steel, pointed boots
  m.part({ mat: 'plate', sym: true, k: 1 }, [['foreL', band(E, H, 0.16, 0.9, 5.7, 4.5, 1)], ['shinL', half(cyl(seg(S, F, -0.04), seg(S, F, 0.88), 7, 5.2, 1), add(S, 0, 0, -1.5), [0, 0, -1])], ['legL', half(cyl(seg(L, S, 0.44), seg(L, S, 0.84), 8.8, 7, 1), add(L, 0, 0, 0), [-0.5, 0, -1])]]);
  m.part({ mat: 'light', sym: true, k: 0.8 }, [['shinL', cap(add(S, 0.2, 7, 4), add(S, 0.2, -5, 5.4), 1.4, 2.8)]]);
  m.geo({ mat: 'silver', bone: 'foreL', sym: true }, cuff(E, H, 0.18, 5.7, 1, 0.8), cuff(E, H, 0.88, 4.7, 1, 0.8));
  m.geo({ mat: 'light', bone: 'foreL', sym: true }, blade([add(seg(E, H, 0.8), 3, 3, -1), add(seg(E, H, 0.4), 6, 7, -3), add(seg(E, H, -0.1), 8, 12, -7)], [2.4, 3, 0.2], 1, { up: [0, 0, 1], n: 5 }));
  m.geo({ mat: 'silver', bone: 'legL', sym: true }, cuff(L, S, 0.42, 8.9, 1, 0.8));
  m.part({ mat: 'dark', sym: true, k: 2 }, [['shinL', cap(seg(S, F, 0.5), F, 5, 4.6)], ['footL', cap(add(F, 0, -1, 0), add(F, 0.8, -4, 12), 4.6, 2.4)], ['footL', cap(add(F, 0, -2, -3), add(F, 0, -5.4, -3.4), 2.6, 1.5)]]);
  m.geo({ mat: 'plate', bone: 'footL', sym: true }, blade([add(F, 0.4, 2, 2), add(F, 0.8, -0.6, 9), add(F, 1, -3.6, 17)], [3.6, 3.4, 0.2], 1.6, { up: [0, 1, 0.3], n: 5 }));
  // shoulders: pointed leaves of steel, one over the other
  for (const [y, l, w, up] of [[6.4, 21, 8.6, 0], [2.6, 18, 7.6, 1], [-1.2, 14, 6.4, 0]]) m.geo({ mat: up ? 'light' : 'plate', bone: 'padL', sym: true, color: (u, v) => (v > 0.74 ? 'silver' : up ? 'light' : 'plate') }, blade([add(A, -4, y, 0), add(A, 4, y + 3, 0), add(A, l * 0.6, y + 1, -0.6), add(A, l, y - 5, -2)], [w * 0.7, w, w * 0.8, 0.2], 4.4, { up: [0.2, 1, 0], n: 9 }));
  // hip guards, the colour of the team in front
  m.geo({ mat: 'plate', bone: 'legL', sym: true, color: (u, v) => (v > 0.7 ? 'light' : 'plate') }, blade([[11.6, 65, 2], [15.4, 54, 2.4], [15.6, 38, 2]], [6, 6.4, 0.3], 2.4, { up: [1, 0, 0.2], n: 7 }), blade([[8.4, 64, -7], [11.6, 53, -9.4], [12, 40, -10]], [5, 5.4, 0.3], 2.2, { up: [0.6, 0, -1], n: 6 }));
  m.geo({ mat: 'team', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (v > 0.94 ? 'silver' : 'team') }, sheet(4, 9, (u, v) => [(u - 0.5) * (11 - v * 5), 64 - v * 42 - (0.5 - Math.abs(u - 0.5)) * v * 10, 11.6 + v * 4.4], 0.9));

  // helm, veil and fins
  m.piece('head', 0.75, 2600);
  const h = m.j('head');
  m.part({ mat: 'dark', k: 3 }, [['head', ell(add(h, 0, 8.6, -1), [8.8, 10.4, 9.6])], ['neck', cap(add(m.j('neck'), 0, -3, -0.4), add(h, 0, 4, -1), 5, 5.6)]]);
  m.part({ mat: 'skin', k: 1, detail: 1.6 }, [['head', ell(add(h, 0, 7, 1.4), [8, 5.6, 8.6])]]);
  m.part({ mat: 'eye', sym: true, detail: 2 }, [['head', ell(add(h, 3.6, 6.9, 8.4), [2.2, 0.9, 1.3], [0, 24, 14])]]);
  m.part({ mat: 'plate', k: 1.4, detail: 1.5 }, [['head', half(ell(add(h, 0, 9.4, -0.4), [10.2, 11.8, 11.2]), add(h, 0, 9.4, 6), [0, -1, 0.34])], ['head', cap(add(h, 8.8, 9, 1), add(h, 8.2, -2, 3.4), 2.2, 1.4)], ['head', cap(add(h, -8.8, 9, 1), add(h, -8.2, -2, 3.4), 2.2, 1.4)]]);
  m.geo({ mat: 'silver', bone: 'head' }, blade([add(h, 0, 20.4, 5), add(h, 0, 15, 10.6), add(h, 0, 8, 12.4)], [2.6, 2.4, 0.2], 1.4, { up: [0, 0.4, 1], n: 7 }));
  m.geo({ mat: 'light', bone: 'head', sym: true }, blade([add(h, 0.6, 9.8, 11.6), add(h, 5, 12, 10.2), add(h, 9.6, 15.6, 4.6), add(h, 12, 19, -3)], [1.2, 1.8, 1.6, 0.1], 1.2, { up: [0.4, 0.3, 1], n: 9 }));
  m.geo({ mat: 'veil', bone: 'head', color: (u, v) => (v < 0.1 ? 'silver' : 'veil') }, sheet(12, 9, (u, v) => {
    const a = (u - 0.5) * 2.7;
    return add(h, Math.sin(a) * (8.7 - v * 1.4), 5.2 - v * (18 - Math.abs(u - 0.5) * 22) + Math.cos(a) * (1 - v) * 0.6, 0.8 + Math.cos(a) * (9.3 + v * 1.6) + Math.sin(u * 24) * 0.5 * v);
  }, 0.7));
  const fin = (p, w, t = 1.5) => m.geo({ mat: 'plate', bone: 'head', sym: true, color: (u, v) => (v > 0.66 ? 'light' : 'plate') }, blade(p.map((q) => add(h, ...q)), w, t, { up: [1, 0.2, 0], n: 12 }));
  fin([[6, 14, 5], [10.6, 23, -6], [14, 29, -22], [12, 28, -42]], [3, 6, 5.2, 0.2]);
  fin([[8.6, 9, 1], [12.6, 14, -10], [15.6, 14, -22], [15, 9, -34]], [2.4, 4.4, 3.8, 0.2]);
  m.geo({ mat: 'silver', bone: 'head' }, blade([add(h, 0, 18, 6), add(h, 0, 25, -4), add(h, 0, 27, -17), add(h, 0, 22, -32)], [2, 4.4, 3.8, 0.2], 1.4, { up: [1, 0, 0], n: 11 }));

  // the cloak: two long points, two short ones above them
  const tail = (mat, trim, len, w, z, x0) => m.geo({ mat, sym: true, weights: (u, v) => chainWeights('cape', 4, v * (len / 88), 'chest'), color: (u, v) => (u < 0.06 || u > 0.93 || v > 0.95 ? trim : mat) },
    sheet(8, 14, (u, v) => {
      const q = u - 0.5;
      return [x0 + u * (w - v * w * 0.24) + v * 2.4, 104 - Math.abs(u - 0.2) * 5 * (1 - v) - v * (len - Math.abs(q) * len * 0.5), z - v * 13 * (len / 88) - Math.sin(u * Math.PI) * 2.4 + u * u * 6 * (1 - v * 0.6) + Math.sin(u * 14) * 0.9 * v];
    }, 0.8));
  tail('cape', 'light', 88, 17, -8.6, 0.6);
  tail('under', 'plate', 52, 13, -11.6, 0.4);
  m.geo({ mat: 'plate', bone: 'chest', color: (u, v) => (v < 0.2 ? 'silver' : 'plate') }, place(turned([10, 7.4, 8, 2, 9.4, -3, 13, -5], 20, { wave: (a, v) => (Math.cos(a) > 0.5 ? 0.86 + 0.14 * v : 1) }), { at: [0, 104, 0.4], rot: [-8, 0, 0] }));

  // a long curved blade on the right, a short one on the left
  for (const [side, outline, spine] of [['R', [8, 3.4, 18, 8.4, 34, 8.6, 50, 1.6, 66, -17, 48, -8, 34, -4, 20, -4.6, 8, -3.2], [14, 1.6, 32, 3.4, 46, -0.6, 32, 1.4, 14, -0.4]], ['L', [8, 2.6, 16, 4.8, 28, 3.4, 42, -6, 28, -3.6, 16, -3, 8, -2.4], [12, 1.1, 24, 1.4, 32, -1.4, 23, -0.2, 12, -0.4]]]) {
    const w = m.j(`weapon${side}`);
    const b = `weapon${side}`;
    m.geo({ mat: 'dark', bone: b }, strand([add(w, 0, 0, -11), add(w, 0, 0, 8)], [1.8, 1.8], { sides: 7, n: 2 }));
    m.geo({ mat: 'light', bone: b }, strand([add(w, 0, 0, 6), add(w, 0, 0, 10)], [2.9, 2.9], { sides: 6, n: 2 }), blade([add(w, 0, 2, 8), add(w, 0, 8, 7), add(w, 0, 13, 2)], [2, 2, 0.2], 1.4, { up: [1, 0, 0], n: 4 }), blade([add(w, 0, -1, -10), add(w, 0, -4, -15), add(w, 0, -10, -18)], [1.8, 1.6, 0.2], 1.4, { up: [1, 0, 0], n: 4 }));
    m.geo({ mat: 'steel', bone: b }, place(slab(smoothOutline(outline, 3), 1.2, { edge: 1.8 }), { at: w, rot: [0, -90, 0] }));
    m.geo({ mat: 'edge', bone: b }, place(slab(smoothOutline(spine, 3), 1.5), { at: w, rot: [0, -90, 0] }));
  }
  const w = m.j('weaponR');
  Object.assign(m.info, { stance: 'dual', tip: add(w, 0, -12, 62), top: 146 });
  return m;
}
