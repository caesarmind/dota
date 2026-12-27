// Riki: a chameleon who steals for a living. Turret eyes, a tall crest, a rolled tail, a waistcoat full of other people's things and two sickles.
import { add, arms, around, band, bead, cuff, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { box, cap, cyl, ell, half, smoothOutline, tube } from '../sdf.js';

const { sin, cos, abs } = Math;

export default function zilk() {
  const m = new Model('zilk', { height: 128, dark: 0.7 });
  m.materials({
    green: ['#6cc24e', { pat: 'scales', rough: 0.42 }], deep: ['#3f8f45', { pat: 'scales', rough: 0.45 }], pale: ['#d3e88a', { pat: 'scales', rough: 0.5 }], orange: ['#f08a34', { pat: 'scales', rough: 0.42 }], teal: ['#2fa39a', { pat: 'scales', rough: 0.42 }], night: ['#28323a', { pat: 'scales', rough: 0.5 }], mouth: ['#4a1a28', {}],
    iris: ['#ffd23a', { glow: 0.4, rough: 0.1 }], pupil: ['#141014', { rough: 0.1 }], vest: ['#51406e', { pat: 'cloth' }], silk: ['#7d62a6', { pat: 'cloth' }], pants: ['#3a3342', { pat: 'cloth' }], leather: ['#7a4c2a', { pat: 'leather' }], dark: ['#38241a', { pat: 'leather' }], wrap: ['#c4b08a', { pat: 'cloth' }],
    gold: ['#f0bd45', { pat: 'metal', rough: 0.24, metal: 0.94 }], steel: ['#aab4c0', { pat: 'metal', rough: 0.28, metal: 0.92 }], edge: ['#eef4fa', { pat: 'metal', rough: 0.16, metal: 0.95 }], pearl: ['#f6efe4', { rough: 0.15 }], ruby: ['#e0304a', { glow: 0.2, rough: 0.1 }], tooth: ['#f4ecd2', { pat: 'bone' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 50, torso: 38, neck: 1, shoulder: 14.5, upper: 23, fore: 23, hipW: 8.5, lean: 13, foot: 6 });
  Object.assign(m.j('head'), [0, 91, 21]);
  chain(m, 'tail', 'hips', [[0, 49, -10], [0, 42, -24], [0, 41, -39], [0, 50, -52], [0, 66, -56]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));

  m.piece('body', 1.05, 5200);
  torso(m, { mat: 'green', chest: [14, 13, 10.6], waist: [10.6, 11, 9], hips: [12, 9, 10.6], neck: 5.6, back: 4.6, belly: [8.6, 9, 7] });
  arms(m, { mat: 'green', r: [6.4, 5.2, 4.6, 5, 3.8] });
  fists(m, { mat: 'deep', s: 1 });
  legs(m, { mat: 'pants', shin: 'green', r: [8.6, 7.8, 5.6, 5.4, 4] });
  // feet with two toes in front and one behind
  m.part({ mat: 'deep', sym: true, k: 2 }, [['footL', cap(add(F, 0, 0, -1), add(F, 1, -2.4, 6), 4.6, 4)], ['footL', cap(add(F, 2, -2.6, 5), add(F, 5.4, -4, 15), 3.4, 2.4)], ['footL', cap(add(F, 0, -2.6, 5), add(F, -3.4, -4, 14), 3.4, 2.4)], ['footL', cap(add(F, 0, -2, -2), add(F, 0.4, -4, -9), 3.2, 2.2)]]);
  m.geo({ mat: 'tooth', bone: 'footL', sym: true }, ...[[5.6, 16, 6.4, 20], [-3.6, 15, -4.4, 19], [0.4, -9.6, 0.6, -13.4]].map(([x, z, a, b]) => strand([add(F, x, -3.4, z), add(F, a, -5, b)], [1.4, 0.2], { sides: 5, n: 2 })));
  m.paint('orange', ell(add(A, 3, -2, 0), [5, 4, 12], [0, 0, 40]), { sym: true, on: ['green'] });
  m.paint('teal', ell(seg(A, E, 0.62), [3, 9, 12], [0, 0, 43]), { sym: true, on: ['green'] });
  m.paint('orange', ell(seg(E, H, 0.3), [2.4, 9, 12], [0, 0, 43]), { sym: true, on: ['green'] });
  m.paint('teal', ell(seg(S, F, 0.35), [12, 3, 12]), { sym: true, on: ['green'] });
  m.paint('orange', ell(seg(S, F, 0.65), [12, 2, 12]), { sym: true, on: ['green'] });
  // rolled trousers, wrapped wrists
  m.part({ mat: 'pants', sym: true }, [['shinL', band(L, S, 0.9, 1.04, 7.4, 7.8, 1.6)]]);
  m.part({ mat: 'wrap', sym: true, k: 0.6 }, [['foreL', band(E, H, 0.52, 0.94, 5.6, 5, 1)]]);
  m.geo({ mat: 'dark', bone: 'foreL', sym: true }, cuff(E, H, 0.6, 5.7, 0.7, 0.5), cuff(E, H, 0.84, 5.4, 0.7, 0.5));
  // the waistcoat, open over a pale belly
  m.over('torso', 'pale', 0.5, half(box([0, 70, 16], [6, 24, 14], 2), [0, 70, 8], [0, 0, -1]));
  m.over('torso', 'vest', 1.5, half(box([0, 73, 0], [30, 17, 40], 3), [0, 73, 10], [0, 0, 1]));
  for (const x of [1, -1]) m.over('torso', 'vest', 1.5, box([x * 12, 73, 14], [6.4, 17, 14], 2));
  for (const x of [1, -1]) m.over('torso', 'silk', 2.2, box([x * 6.6, 77, 16], [1.6, 15, 12], 0.8));
  m.geo({ mat: 'gold', bone: 'chest', sym: true }, ...[[8.6, 79, 21], [8.8, 71, 19.4]].map((q) => bead(q, 1.2, 7)));

  // the belt and what he found on his way
  m.part({ mat: 'dark' }, [['hips', cyl([0, 50, 0.8], [0, 55.6, 1.4], 13.6, 13, 1.4)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, place(turned([3, 0.8, 4.4, 0.4, 4.4, -0.6, 3, -0.8, 3, 0.8], 12), { at: [0, 53, 14.6], rot: [90, 0, 0] }));
  for (const [x, z, r, s] of [[11, 9, 50, 1], [-10.6, 9.4, -48, 1.1], [14.6, -2, 96, 0.9]]) {
    m.part({ mat: 'leather', k: 1 }, [['hips', box([x, 48, z], [3.6 * s, 4.4 * s, 2.6 * s], 1.4, [0, r, 0])]]);
    m.geo({ mat: 'gold', bone: 'hips' }, bead([x * 1.24, 49, z * 1.24], 1, 6));
  }
  // a purse too full to close, a ring of keys, a watch on a chain, pearls
  m.part({ mat: 'leather', k: 1.6 }, [['hips', ell([-15.6, 44, 0], [4.8, 6, 5])]]);
  m.geo({ mat: 'gold', bone: 'hips' }, ...[[-16, 50.4, 1], [-13.4, 50, 3], [-17.6, 49.6, -2], [-15, 51.4, -1.4]].map((q, i) => place(turned([0, 0.6, 2, 0.6, 2.2, 0, 2, -0.6, 0, -0.6], 9), { at: q, rot: [40 + i * 34, i * 50, 20] })), hoop([13, 43, 9.6], 3, 0.5, { rot: [0, 50, 90], segs: 12 }), ...[0, 1, 2].map((i) => strand([[13.4, 40.4, 9 + i], [13.8 + i * 0.4, 33 + i, 8.6 + i * 1.6]], [0.6, 0.5], { sides: 4, n: 2 })));
  m.geo({ mat: 'gold', bone: 'chest' }, place(turned([0, 1, 2.6, 0.9, 3.2, 0, 2.6, -0.9, 0, -1], 14), { at: [10, 62, 16.6], rot: [78, 30, 0] }), strand([[8.6, 71, 19.4], [11, 66, 18.6], [10.4, 64.6, 17.4]], [0.45, 0.45], { sides: 4, n: 5 }));
  m.geo({ mat: 'pearl', bone: 'chest' }, ...around(11, (a, i) => { const t = i / 10 - 0.5; return bead([t * 19, 82 + t * t * 30, 22.4 - t * t * 20], 1.4, 7); }, 0, 1));
  m.geo({ mat: 'ruby', bone: 'chest' }, place(turned([0, 3, 2, 1, 2, -1, 0, -4], 6, { crease: 10 }), { at: [0, 78.4, 23.6] }));

  // the head: a wedge with a crest behind it
  m.piece('head', 0.8, 3800);
  const h = m.j('head');
  m.part({ mat: 'green', k: 4, detail: 1.4 }, [
    ['head', ell(add(h, 0, 7.4, -1), [8.6, 8, 10])], ['head', ell(add(h, 0, 4.6, 9), [6.6, 4.8, 9], [8, 0, 0])], ['neck', cap([0, 84, 9], add(h, 0, 3, -5), 7, 7)], ['head', ell(add(h, 0, 16, -7.4), [3.4, 13, 8], [-30, 0, 0])], ['head', cap(add(h, 0, 10, 7), add(h, 0, 24, -10), 2.4, 1.8)],
  ]);
  m.part({ mat: 'pale', k: 2, detail: 1.4 }, [['head', ell(add(h, 0, 0.2, 7), [5.8, 3.2, 9])], ['neck', ell(add(h, 0, -3.6, 1), [6, 5, 7])]]);
  m.geo({ mat: 'mouth', bone: 'head' }, strand([[-7.4, 3.6, 1], [-6.8, 2, 8], [-4, 1.6, 15], [0, 1.8, 18], [4, 1.6, 15], [6.8, 2, 8], [7.4, 3.6, 1]].map((q) => add(h, ...q)), [0.3, 0.9, 1, 0.9, 0.3], { sides: 6, n: 24 }));
  m.part({ mat: 'night', sym: true, k: 1.6, detail: 1.6 }, [['head', cap(add(h, 5, 8.8, 3.4), add(h, 9, 9.8, 5.4), 5.4, 5)]]);
  m.part({ mat: 'pale', sym: true, k: 0.6, detail: 1.8 }, [['head', cyl(add(h, 9, 9.8, 5.4), add(h, 12.6, 10.6, 7.6), 4.4, 2.8, 0.9)]]);
  m.geo({ mat: 'iris', bone: 'head', sym: true }, bead(add(h, 11.6, 10.4, 7), 2.9, 12));
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, bead(add(h, 13.4, 10.8, 8.2), 1.5, 9));
  m.paint('orange', ell(add(h, 0, 21, -12), [8, 3, 16], [-40, 0, 0]), { on: ['green'] });
  m.paint('orange', ell(add(h, 0, 9.4, 12), [2, 5, 9], [10, 0, 0]), { on: ['green'] });
  m.paint('teal', ell(add(h, 0, 14, -4), [12, 2.2, 14], [-34, 0, 0]), { on: ['green'] });
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, bead(add(h, 2.4, 6.6, 16.6), 0.7, 5));
  // a row of spikes from the forehead down to the tail
  const spine = [[0, 14, 6], [0, 19, 1.4], [0, 24, -4], [0, 28, -9.4], [0, 26, -15.4], [0, 19, -16]].map((q) => add(h, ...q));
  spine.forEach((p, i) => m.geo({ mat: 'orange', bone: 'head' }, blade([p, add(p, 0, 3 - i * 0.6, -1 - i * 0.7), add(p, 0, 5.4 - i * 1.5, -2 - i * 1.5)], [2.6, 2, 0.1], 1.6, { up: [1, 0, 0], n: 3 })));
  for (const [y, z, b] of [[92, 0, 'chest'], [86, -5, 'chest'], [79, -8.6, 'chest'], [71, -9.6, 'spine'], [63, -10, 'spine'], [55, -11, 'hips']]) m.geo({ mat: 'orange', bone: b }, blade([[0, y, z + 1], [0, y + 1.4, z - 3], [0, y - 1, z - 7]], [3, 2.2, 0.1], 1.8, { up: [1, 0, 0], n: 3 }));

  // the tail ends in a roll
  const tail = [[0, 50, -7], [0, 42, -20], [0, 40, -36], [0, 47, -51], [0, 62, -58], [0, 75, -51], [0, 76, -39], [0, 66, -35], [0, 60, -42], [0, 64, -48], [0, 68, -45]];
  m.geo({ mat: 'green', weights: (u, v) => chainWeights('tail', 5, Math.min(1, v * 1.5), 'hips'), color: (u, v) => { const q = (v * 9) % 1; return q < 0.22 ? 'orange' : q < 0.36 ? 'teal' : 'green'; } }, strand(tail, [6.6, 5.8, 5, 4.2, 3.5, 2.8, 2.2, 1.7, 1.3, 0.9, 0.5], { sides: 9, n: 50, up: [1, 0, 0] }));

  // a scarf in the colour of the team, and a torn half-cloak
  m.part({ mat: 'team', k: 1.4 }, [['chest', tube([[-9, 91, 4], [-8, 87, 14], [0, 84, 19], [8, 87, 14], [9, 91, 4]], [3, 3.2, 3], 0.6)], ['chest', tube([[-9, 91, 4], [0, 93, -3], [9, 91, 4]], [3, 3, 3], 0.6)]]);
  m.geo({ mat: 'silk', bone: 'chest', weights: (u, v) => ({ chest: 1 - v * 0.6, spine: v * 0.6 }), color: (u, v) => (v > 0.86 ? 'team' : (Math.floor(u * 7) + Math.floor(v * 5)) % 3 ? 'vest' : 'silk') }, sheet(12, 9, (u, v) => {
    const a = (u - 0.5) * 2.4;
    return [sin(a) * (13 + v * 7), 90 - v * 36 + (v > 0.99 ? abs(sin(u * 23)) * 7 : 0) - abs(u - 0.5) * 7, 1 - cos(a) * (9 + v * 6) - v * 5];
  }, 1));

  // the sickles
  const moon = smoothOutline([9, -2.6, 11, 3, 18, 9.6, 28, 12, 38, 8.4, 45, -1, 46.6, -15, 45, -17, 41, -6, 34, 2.4, 26, 5.4, 18, 3.4, 13, -2.6], 3);
  for (const side of ['L', 'R']) {
    const w = m.j(`weapon${side}`);
    const at = (y, z) => add(w, 0, y, z);
    m.geo({ mat: 'dark', bone: `weapon${side}` }, strand([at(0, -14), at(0, 9)], [2, 2], { sides: 7, n: 2 }));
    m.geo({ mat: 'wrap', bone: `weapon${side}` }, strand([at(0, -8), at(0, 5)], [2.4, 2.4], { sides: 7, n: 2 }));
    m.geo({ mat: 'gold', bone: `weapon${side}` }, bead(at(0, -15), 2.8, 8), strand([at(0, 8), at(0, 12)], [3, 2.6], { sides: 8, n: 2 }));
    m.geo({ mat: 'steel', bone: `weapon${side}`, color: (u) => (u < 0.5 ? 'edge' : 'steel') }, place(slab(moon, 1, { edge: 1.7 }), { at: w, rot: [0, -90, 0] }));
  }
  Object.assign(m.info, { stance: 'dual', tip: add(m.j('weaponR'), 0, -14, 45), top: 122 });
  return m;
}
