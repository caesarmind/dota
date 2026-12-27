// Juggernaut: a bare-chested swordsman behind a white mask with red stripes. A long tail of auburn hair, wooden beads, an orange sash, a broad curved blade.
import { add, arms, around, band, bead, cuff, dome, fists, hoop, seg, torso } from '../anatomy.js';
import { blade, place, sheet, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cut, cyl, ell, half } from '../sdf.js';

export default function ryuken() {
  const m = new Model('ryuken', { height: 150, dark: 0.7 });
  m.materials({
    skin: ['#b4714a', { pat: 'skin', rough: 0.55 }], mask: ['#f1ebdc', { rough: 0.35 }], paint: ['#c0261b', { rough: 0.45 }], hollow: ['#140d0c', {}], eye: ['#ffcf55', { glow: 0.45 }],
    hair: ['#6b2412', { pat: 'fur', rough: 0.6 }], tip: ['#b04a1c', { pat: 'fur', rough: 0.6 }], sash: ['#e06f1c', { pat: 'cloth' }], deep: ['#93370f', { pat: 'cloth' }], pants: ['#d3bf95', { pat: 'cloth' }], wrap: ['#e4d9bf', { pat: 'cloth' }],
    lacquer: ['#8c2f14', { rough: 0.32 }], leather: ['#55311d', { pat: 'leather' }], dark: ['#2f1d15', { pat: 'leather' }], wood: ['#84431f', { pat: 'wood', rough: 0.35 }], gold: ['#e3a63c', { pat: 'metal', rough: 0.3, metal: 0.9 }],
    steel: ['#e4eaf0', { pat: 'metal', rough: 0.17, metal: 0.95 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 61, torso: 43, neck: 6, shoulder: 20, upper: 25, fore: 24, hipW: 8.5, lean: 2 });
  chain(m, 'hair', 'head', [[0, 131, -6], [0, 129, -19], [0, 112, -28], [0, 93, -31]]);
  chain(m, 'tail', 'hips', [[0, 60, -10], [0, 43, -14], [0, 27, -17]]);
  m.bone('flap1', 'hips', [0, 60, 9]).bone('flap2', 'flap1', [0, 42, 13]);

  m.piece('body', 1.15, 6400);
  torso(m, { mat: 'skin', chest: [18, 16, 12], waist: [12, 12, 9.6], hips: [13, 9, 10.6], neck: 6.2, pecs: 4.6, back: 4 });
  for (const [y, z] of [[84, 10.4], [77.6, 9], [71.4, 8.4]]) m.part({ mat: 'skin', sym: true, k: 1.4 }, [['spine', ell([3.3, y, z], [3.5, 3, 2])]]);
  arms(m, { mat: 'skin', r: [8.6, 6.8, 5.3, 6.6, 4.3], biceps: 1.1 });
  fists(m, { mat: 'skin', s: 1.02 });
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  m.part({ mat: 'wrap', sym: true, k: 0.4 }, [0.2, 0.36, 0.52, 0.68].map((t) => ['foreL', band(E, H, t, t + 0.17, 7.2 - t * 1.8, 6.9 - t * 1.8, 0.9)]));
  m.part({ mat: 'lacquer', sym: true }, [['foreL', half(band(E, H, 0.3, 0.84, 8, 6.6, 1), add(seg(E, H, 0.5), 0, 0, 0), [-0.7, -0.7, 0])]]);
  m.geo({ mat: 'gold', bone: 'foreL', sym: true }, cuff(E, H, 0.24, 7), cuff(E, H, 0.88, 5.8));
  // wide trousers tied at the shins, wrapped feet in sandals
  m.part({ mat: 'pants', k: 5, sym: true, soft: 5 }, [['legL', cap(add(L, 0.6, 1), add(S, 1, 0), 9.8, 9.6)], ['shinL', cap(add(S, 1, 0), seg(S, F, 0.36), 9.6, 10.2)], ['shinL', cyl(seg(S, F, 0.22), seg(S, F, 0.56), 10, 6.4, 1.5)]]);
  m.part({ mat: 'wrap', k: 1, sym: true }, [0.56, 0.7, 0.84].map((t) => ['shinL', band(S, F, t, t + 0.17, 6.2 - t, 6 - t, 0.9)]).concat([['footL', cap(add(F, 0, -1, -1), add(F, 1, -2.4, 9), 4.8, 3.8)]]));
  m.geo({ mat: 'gold', bone: 'shinL', sym: true }, cuff(S, F, 0.55, 6.7));
  m.part({ mat: 'wood', sym: true }, [['footL', box([F[0] + 0.6, 1.5, F[2] + 4.4], [5.8, 1.5, 11.4], 1.2)]]);
  m.part({ mat: 'dark', sym: true }, [['footL', cap(add(F, -3.4, -2.6, 4), add(F, 4.6, -2.6, 4), 2.6, 2.6)]]);
  // the sash, with a knot and a cord around it
  m.part({ mat: 'sash' }, [['spine', cyl([0, 61, 0.4], [0, 72, 0.6], 13.8, 13, 1.8)]]);
  m.part({ mat: 'deep', k: 1 }, [['spine', ball([5, 66, 13.4], 3.4)], ['spine', ell([10, 67, 11.6], [4.6, 3, 2.6], [0, 30, 12])], ['spine', ell([0.6, 67.4, 14], [4.4, 2.8, 2.4], [0, 0, -12])]]);
  m.geo({ mat: 'gold', bone: 'spine' }, hoop([0, 69.4, 0.6], 13.4, 0.8), hoop([0, 63.6, 0.5], 14, 0.8));
  // shoulders: three lacquered plates, bigger on the left
  for (const [side, k] of [['L', 0.9], ['R', 0.76]]) {
    const x = side === 'L' ? 1 : -1;
    const O = m.j(`arm${side}`);
    for (const [dx, dy, r, up] of [[1.4, 4.6, 9.4, 20], [3.2, 0.4, 11.4, 5.4], [5, -4.2, 12.8, 5]]) {
      const c = [O[0] + x * dx * k, O[1] + dy * k, O[2]];
      m.part({ mat: 'lacquer', detail: 1.2 }, [[`pad${side}`, half(dome(c, [r * k, r * 0.72 * k, r * 0.94 * k], [0, 0, -24 * x], 0.9, c, [-0.42 * x, -1, 0]), add(c, 0, up * k, 0), [0.42 * x, 1, 0])]]);
      m.geo({ mat: 'gold', bone: `pad${side}` }, hoop(add(c, 0, 0.4, 0), r * k + 0.7, 0.95, { rot: [0, 0, -23 * x], s: [1, 1, 0.94] }));
    }
  }
  m.part({ mat: 'dark' }, [['chest', cyl([-17, 104, 10], [15, 80, 13], 2.6, 2.6, 0.9)]]);
  // prayer beads
  m.geo({ mat: 'wood', bone: 'chest' }, ...around(22, (a) => {
    const c = Math.cos(a);
    return bead([Math.sin(a) * 14.4, 104 - Math.max(0, c) * 15 + Math.min(0, c) * -2, 2 + c * (c > 0 ? 16 : 10)], 2.5);
  }));
  m.geo({ mat: 'gold', bone: 'chest' }, bead([0, 85.4, 18], 3.4));

  // the mask
  m.piece('head', 0.68, 3400);
  const h = m.j('head');
  m.part({ mat: 'skin', k: 2.4 }, [['head', ell(add(h, 0, 8, -0.6), [7.8, 9.4, 8.6])], ['neck', cap(add(m.j('neck'), 0, -3, -0.6), add(h, 0, 2, -0.6), 5.2, 5)]]);
  const slit = (x) => box(add(h, x * 4, 7.6, 11), [3.1, 0.95, 5], 0.6, [0, 0, x * 14]);
  m.part({ mat: 'mask', k: 1.6, detail: 2, name: 'mask' }, [
    ['head', cut(cut(half(ell(add(h, 0, 6.4, 1.6), [9, 13.4, 10.6]), add(h, 0, 0, 2.6), [0, 0, -1]), slit(1)), slit(-1))], ['head', cap(add(h, 0, 9, 11.4), add(h, 0, 2.6, 13), 0.9, 1.5)], ['head', ell(add(h, 0, -4.4, 6.6), [4.6, 3.4, 4])],
  ]);
  m.part({ mat: 'hollow' }, [['head', ell(add(h, 0, 7.4, 1.6), [8.2, 5, 8.6])]]);
  m.part({ mat: 'eye', sym: true }, [['head', ell(add(h, 4, 7.6, 8.4), [1.7, 0.7, 1.2])]]);
  // stripes follow the curve of the mask: x and width at the start, x and width at the end, from height to height
  const stripe = (x0, w0, x1, w1, y0, y1) => sheet(4, 9, (u, v) => {
    const x = x0 + (x1 - x0) * v + (u - 0.5) * (w0 + (w1 - w0) * v);
    const y = y0 + (y1 - y0) * v;
    return add(h, x, y, 1.9 + 10.7 * Math.sqrt(Math.max(0.02, 1 - (x / 9.1) ** 2 - ((y - 6.4) / 13.5) ** 2)));
  }, 0.5);
  m.geo({ mat: 'paint', bone: 'head', sym: true }, stripe(3.4, 1.2, 4.6, 3, 18.2, 9.4), stripe(4.9, 3, 4.2, 0.9, 5.6, -4.4), stripe(7.6, 1, 7.9, 1.2, 9.6, 1));
  m.geo({ mat: 'paint', bone: 'head' }, stripe(0, 0.7, 0, 2.2, 19, 11.4));
  m.part({ mat: 'hollow', detail: 2 }, [['head', cap(add(h, -2.7, -1.2, 10.9), add(h, 2.7, -1.2, 10.9), 0.6, 0.6)]]);
  // hair: tied up high, then a long tail
  m.part({ mat: 'hair', k: 2 }, [['head', half(ell(add(h, 0, 9.4, -0.8), [9.2, 10.4, 10]), add(h, 0, 8, 2.6), [0, -0.35, 1])], ['head', cap(add(h, 0, 17, -4), add(h, 0, 20.6, -7), 4.6, 3.6)]]);
  m.geo({ mat: 'gold', bone: 'head' }, cuff(add(h, 0, 17, -4), add(h, 0, 23, -9), 0.5, 4.4, 1.8, 0.8));
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const [x, z] = [Math.sin(a) * 3, Math.cos(a) * 2.4];
    const l = 1 - (i % 3) * 0.09;
    m.geo({ mat: 'hair', weights: (u, v) => chainWeights('hair', 4, v, 'head'), color: (u, v) => (v > 0.7 ? 'tip' : 'hair') },
      blade([add(h, x * 0.6, 21, -7.4 + z * 0.5), add(h, x * 1.4, 23.4 + z * 0.4, -16 - z * 0.6), add(h, x * 2.2, 12, -28 - z), add(h, x * 2, 20 - 28 * l, -33 - z), add(h, x * 0.9, 20 - 46 * l, -33)], [2.2, 3.6, 3.8, 3, 0.2], 2.6, { up: [x, 0.4, z + 0.01], n: 12 }));
  }
  for (const s of [1, -1]) m.geo({ mat: 'hair', bone: 'head' }, blade([add(h, s * 8, 9, 2.6), add(h, s * 10, 1, 4.4), add(h, s * 9.4, -8, 4)], [2, 2.2, 0.2], 1.4, { up: [s, 0, 0.3], n: 5 }));

  // cloth: a long tail behind, two panels at the sides, the colour of the team in the middle
  const flap = (s, bones, n, mat, x0, w0, w1, len, trim) => m.geo({ mat, weights: (u, v) => chainWeights(bones, n, v, 'hips'), color: (u, v) => (v > 0.9 || u < 0.07 || u > 0.93 ? trim : mat) },
    sheet(7, 9, (u, v) => {
      const a = x0 + (u - 0.5) * (w0 + (w1 - w0) * v);
      return [Math.sin(a) * (14 + v * 6) * s, 63 - v * len - (0.5 - Math.abs(u - 0.5)) * v * 6, Math.cos(a) * (12.4 + v * 7) * s + Math.sin(u * 15) * v];
    }, 0.9));
  flap(-1, 'tail', 3, 'sash', 0, 2.2, 1.9, 44, 'deep');
  flap(1, 'flap', 2, 'sash', 0.98, 0.8, 0.66, 32, 'deep');
  flap(1, 'flap', 2, 'sash', -0.98, 0.8, 0.66, 32, 'deep');
  m.geo({ mat: 'team', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (v > 0.92 ? 'gold' : 'team') }, sheet(4, 8, (u, v) => [(u - 0.5) * (12 - v * 2), 63 - v * 40, 14.6 + v * 6.4 - Math.abs(u - 0.5) * 3], 1));

  // the sword: long, broad towards the end, curved
  const w = m.j('weaponR');
  const at = (y, z) => add(w, 0, y, z);
  m.geo({ mat: 'dark', bone: 'weaponR' }, strand([at(0, -23), at(0, 7)], [2.2, 2.1], { sides: 8, n: 6, flat: 1.2 }));
  m.geo({ mat: 'sash', bone: 'weaponR' }, ...[-18, -12, -6, 0].map((z) => strand([at(0, z), at(0, z + 2.4)], [2.6, 2.6], { sides: 6, n: 2, flat: 1.2 })), strand([at(0, -24), at(-6, -28), at(-14, -27)], [0.7, 0.7, 1.9], { sides: 5 }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, place(turned([0, 1.2, 6.2, 0.9, 6.2, -0.9, 0, -1.2], 12), { at: at(0, 8), rot: [90, 0, 0] }), strand([at(0, -26), at(0, -22)], [2.9, 2.7], { sides: 6, n: 2 }), strand([at(0, 8), at(-0.3, 15)], [3.6, 3.2], { sides: 6, n: 2, flat: 0.6, up: [1, 0, 0] }));
  m.geo({ mat: 'steel', bone: 'weaponR' }, blade([at(0, 12), at(-1.4, 42), at(1.4, 74), at(10, 106)], [3.1, 3.5, 4.2, 0.2], 1.3, { up: [1, 0, 0], n: 14 }));
  Object.assign(m.info, { stance: 'katana', grip: at(0, -16), tip: at(8, 100), top: 150 });
  return m;
}
