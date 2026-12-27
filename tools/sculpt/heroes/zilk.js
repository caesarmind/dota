// Riki: a chameleon who took up the trade his skin was made for. A hood with holes for the turret eyes, a long scarf, belts full of smoke and
// needles, two curved daggers held the wrong way round. His colour runs from violet to sea green and has never been the same twice.
import { add, arms, band, bead, cuff, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { box, cap, cyl, ell, half, smoothOutline, tube } from '../sdf.js';

const { sin, cos, PI, abs, max, min } = Math;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * min(1, max(0, t)));

export default function zilk() {
  const m = new Model('zilk', { height: 128, dark: 0.78 });
  m.materials({
    skin: ['#2fb7a6', { pat: 'scales', rough: 0.3 }], pale: ['#c9f0c2', { pat: 'scales', rough: 0.42 }], mouth: ['#2a1230', {}], cloth: ['#3b3358', { pat: 'cloth' }], dark: ['#241f38', { pat: 'cloth' }], wrap: ['#6a5f8c', { pat: 'cloth' }], leather: ['#5a3a44', { pat: 'leather' }], iris: ['#ffc22e', { glow: 0.42, rough: 0.06 }], pupil: ['#0f0c14', { rough: 0.08 }],
    steel: ['#8b96b0', { pat: 'metal', rough: 0.24, metal: 0.94 }], edge: ['#eafcff', { pat: 'metal', rough: 0.08, metal: 0.95 }], venom: ['#9affd0', { glow: 0.55 }], brass: ['#d2a24a', { pat: 'metal', rough: 0.3, metal: 0.92 }], smoke: ['#2c2a3c', { rough: 0.45 }], fuse: ['#c79bff', { glow: 0.9 }], claw: ['#e6e0f2', { pat: 'bone', rough: 0.3 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 48, torso: 38, neck: 0, shoulder: 15, upper: 24, fore: 24, hipW: 9, lean: 17, foot: 6 });
  Object.assign(m.j('head'), [0, 88, 27]);
  chain(m, 'tail', 'hips', [[0, 47, -11], [0, 41, -25], [0, 41, -40], [0, 51, -52], [0, 66, -55]]);
  chain(m, 'cape', 'chest', [[4, 88, 2], [7, 84, -16], [9, 78, -32], [10, 70, -47]]); // the ends of the scarf
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  // the skin changes along the body
  const stops = [[0.42, 0.2, 0.72], [0.2, 0.42, 0.82], [0.12, 0.7, 0.64], [0.5, 0.86, 0.34]];
  m.tone = (p, n, q) => {
    if (q.name !== 'skin') return null;
    const t = min(2.999, max(0, (p[1] / 112 + sin(p[0] * 0.13 + p[2] * 0.17) * 0.11 + sin(p[1] * 0.31) * 0.05) * 3));
    return mix(stops[Math.floor(t)], stops[Math.floor(t) + 1], (t % 1) ** 1.6);
  };

  m.piece('body', 1, 5200);
  torso(m, { mat: 'skin', chest: [14.4, 13, 10.8], waist: [10, 11, 8.6], hips: [11.6, 9, 10], neck: 5.6, back: 4 });
  arms(m, { mat: 'skin', r: [6.8, 5.6, 4.8, 5.2, 3.9] });
  fists(m, { mat: 'skin', s: 1.02 });
  legs(m, { mat: 'cloth', shin: 'skin', r: [8.8, 8, 5.6, 5.4, 4] });
  m.part({ mat: 'skin', sym: true, k: 2 }, [['footL', cap(add(F, 0, 0, -1), add(F, 1, -2.4, 6), 4.6, 4)], ['footL', cap(add(F, 2, -2.6, 5), add(F, 5.4, -4, 15), 3.4, 2.4)], ['footL', cap(add(F, 0, -2.6, 5), add(F, -3.4, -4, 14), 3.4, 2.4)], ['footL', cap(add(F, 0, -2, -2), add(F, 0.4, -4, -9), 3.2, 2.2)]]);
  m.geo({ mat: 'claw', bone: 'footL', sym: true }, ...[[5.6, 16, 6.6, 21], [-3.6, 15, -4.6, 20], [0.4, -9.6, 0.6, -14]].map(([x, z, a, b]) => strand([add(F, x, -3.2, z), add(F, a, -5, b)], [1.5, 0.2], { sides: 5, n: 2 })));
  // a jacket without sleeves, wraps around wrists and shins
  m.over('torso', 'cloth', 1.4, box([0, 76, 4], [30, 19, 40], 3));
  m.over('torso', 'dark', 2.1, half(box([0, 78, 14], [5, 20, 16], 2), [0, 78, 6], [0, 0, -1]));
  m.part({ mat: 'wrap', sym: true, k: 0.6 }, [['foreL', band(E, H, 0.4, 0.95, 5.9, 5.1, 1)], ['shinL', band(S, F, 0.3, 0.86, 5.8, 5, 1)], ['shinL', band(L, S, 0.9, 1.04, 7.2, 7.4, 1.4)]]);
  for (const t of [0.5, 0.66, 0.82]) m.geo({ mat: 'dark', bone: 'foreL', sym: true }, cuff(E, H, t, 5.8 - t * 0.6, 0.6, 0.5, 12));
  for (const t of [0.42, 0.58, 0.74]) m.geo({ mat: 'dark', bone: 'shinL', sym: true }, cuff(S, F, t, 5.9 - t * 0.8, 0.6, 0.5, 12));
  // steel on the forearms
  for (const s of [1, -1]) m.geo({ mat: 'steel', bone: s > 0 ? 'foreL' : 'foreR' }, blade([add(seg(E, H, 0.1), 4, 5, 0), add(seg(E, H, 0.45), 6.4, 6.6, 0), add(seg(E, H, 0.95), 4.4, 4.6, 0)].map((p) => [p[0] * s, p[1], p[2]]), [3, 4.4, 2.2], 1.4, { up: [s * 0.7, 0.7, 0], n: 5 }));

  // --- belts: smoke bombs in front, needles across the chest
  m.part({ mat: 'leather' }, [['hips', cyl([0, 48, 0.8], [0, 53.6, 1.4], 13.4, 12.8, 1.4)]]);
  m.geo({ mat: 'brass', bone: 'hips' }, place(turned([2.6, 0.9, 4.4, 0.5, 4.4, -0.7, 2.6, -0.9, 2.6, 0.9], 6, { crease: 10 }), { at: [0, 51, 14.2], rot: [90, 0, 0] }));
  for (const [a, k] of [[0.62, 1], [1.16, 0.92], [-0.66, 1], [-1.2, 0.9], [2.3, 0.9]]) {
    const p = [sin(a) * 15.4, 46.4, cos(a) * 14.6 + 0.8];
    m.geo({ mat: 'smoke', bone: 'hips' }, bead(p, 4 * k, 12));
    m.geo({ mat: 'brass', bone: 'hips' }, place(turned([1.3, 0.8, 1.8, 0, 1.3, -0.8], 8), { at: add(p, 0, 4 * k, 0) }));
    m.geo({ mat: 'fuse', bone: 'hips' }, bead(add(p, 0, 5.8 * k, 0), 0.9, 6));
  }
  m.part({ mat: 'leather' }, [['chest', tube([[14, 88, 10], [9, 82, 20], [-2, 70, 20], [-11, 57, 11]], [1.9, 1.9, 1.9], 0.4)]]);
  for (let i = 0; i < 6; i++) { const p = seg([11, 85, 18], [-7, 63, 18], i / 5); m.geo({ mat: 'steel', bone: i < 4 ? 'chest' : 'spine' }, blade([add(p, 2, 3, 1.6 + sin((i / 5) * PI) * 1.8), add(p, -2.4, -4, 1.6 + sin((i / 5) * PI) * 1.8)], [1, 0.3], 0.7, { up: [0, 0, 1], n: 2 })); }
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.9 ? 'dark' : 'team') }, sheet(4, 7, (u, v) => [(u - 0.5) * (10 - v * 2) * s, 50 - v * 25 + (v > 0.99 ? abs(sin(u * 9)) * 5 : 0), s * (13.4 + v * 3)], 0.9));

  // --- the tail, rolled up at the end
  const tail = [[0, 49, -7], [0, 42, -20], [0, 40, -36], [0, 47, -51], [0, 62, -58], [0, 75, -51], [0, 76, -39], [0, 66, -35], [0, 60, -42], [0, 64, -48], [0, 68, -45]];
  m.geo({ mat: 'skin', weights: (u, v) => chainWeights('tail', 5, min(1, v * 1.5), 'hips'), color: (u, v) => mix(stops[0], v < 0.5 ? stops[1] : stops[2], v < 0.5 ? v * 2 : v * 2 - 1).map((q, i) => ((v * 11) % 1 < 0.2 ? [0.72, 0.96, 0.5][i] : q)) }, strand(tail, [6.4, 5.8, 5, 4.2, 3.5, 2.8, 2.2, 1.7, 1.3, 0.9, 0.5], { sides: 9, n: 50, up: [1, 0, 0] }));

  // --- the head, in its hood
  m.piece('head', 0.75, 4000);
  const h = m.j('head');
  m.part({ mat: 'skin', k: 4, detail: 1.4 }, [['head', ell(add(h, 0, 6.8, -1), [9, 8, 10])], ['head', ell(add(h, 0, 4.4, 10), [6.8, 4.6, 9.4], [9, 0, 0])], ['head', cap(add(h, 0, 9, 8), add(h, 0, 14, -2), 2.8, 3)], ['neck', cap([0, 80, 12], add(h, 0, 3, -5), 7.4, 7.2)]]);
  m.part({ mat: 'pale', k: 2, detail: 1.4 }, [['head', ell(add(h, 0, 0, 8), [5.8, 3, 9])]]);
  m.geo({ mat: 'mouth', bone: 'head' }, strand([[-7.6, 3.4, 1], [-7, 1.8, 8], [-4, 1.2, 16], [0, 1.4, 19.4], [4, 1.2, 16], [7, 1.8, 8], [7.6, 3.4, 1]].map((q) => add(h, ...q)), [0.3, 0.8, 0.9, 0.8, 0.3], { sides: 6, n: 24 }));
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, bead(add(h, 2.2, 6.4, 18), 0.7, 5));
  // the hood: tight around the crest, drawn out to a point behind
  m.part({ mat: 'cloth', k: 3, detail: 1.2 }, [['head', half(ell(add(h, 0, 8, -2.4), [12, 11, 12.6]), add(h, 0, 9, 4.4), [0, -0.25, 1])], ['head', cap(add(h, 0, 15, -3), add(h, 0, 24, -17), 6.6, 2.4)], ['head', cap(add(h, 0, 11, -8), add(h, 0, 18, -20), 7.6, 2)], ['neck', cap([0, 82, 7], add(h, 0, 2, -9), 9.4, 9.6)]]);
  m.geo({ mat: 'wrap', bone: 'head' }, strand([[-10.8, -1, 2.6], [-11.6, 8, 4], [-7, 16.6, 5.2], [0, 19, 5.6], [7, 16.6, 5.2], [11.6, 8, 4], [10.8, -1, 2.6]].map((q) => add(h, ...q)), [1.2, 1.4, 1.4, 1.2], { sides: 7, n: 26 }));
  m.geo({ mat: 'venom', bone: 'head' }, place(slab([0, 3.4, 2, 0, 0, -3.4, -2, 0], 0.7, { edge: 0.5 }), { at: add(h, 0, 17.4, 7), rot: [-24, 0, 0] }));
  // turret eyes that look out at the sides
  m.part({ mat: 'skin', sym: true, k: 1.4, detail: 1.6 }, [['head', cap(add(h, 6, 8.6, 4), add(h, 11.4, 9.8, 6.4), 5.8, 5.2)]]);
  m.part({ mat: 'pale', sym: true, k: 0.6, detail: 1.8 }, [['head', cyl(add(h, 11.4, 9.8, 6.4), add(h, 15.4, 10.6, 8.8), 4.4, 2.9, 0.9)]]);
  m.geo({ mat: 'iris', bone: 'head', sym: true }, bead(add(h, 14.4, 10.4, 8.2), 3.1, 12));
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, bead(add(h, 16.4, 10.8, 9.5), 1.5, 9));

  // --- the scarf in the colour of the team: around the neck, two ends in the wind
  m.part({ mat: 'team', k: 1.4 }, [['chest', tube([[-10, 87, 8], [-9, 83, 18], [0, 79, 23], [9, 83, 18], [10, 87, 8]], [3.3, 3.7, 3.3], 0.6)], ['chest', tube([[-10, 87, 8], [0, 91, -1], [10, 87, 8]], [3.3, 3.4, 3.3], 0.6)]]);
  for (const [o, y, l] of [[0, 0, 1], [-7, 3, 0.8]]) m.geo({ mat: 'team', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.9 ? 'dark' : 'team') }, blade([[4 + o * 0.4, 89 + y, 1], [7 + o, 86 + y, -15 * l], [10 + o * 1.6, 79 + y, -33 * l], [8 + o * 2, 71 + y, -52 * l]], [2.6, 5, 5.6, 4.4], 0.9, { up: [0.2, 1, 0.3], n: 12 }));

  // --- the daggers: curved, held with the blade down along the arm
  const fang = smoothOutline([-6, -2.6, -12, -3.9, -25, -3.4, -39, 1.6, -53, 12.4, -39, 7.8, -25, 4.8, -12, 3.6, -6, 3], 3);
  for (const side of ['L', 'R']) {
    const w = m.j(`weapon${side}`);
    const at = (y, z) => add(w, 0, y, z);
    m.geo({ mat: 'dark', bone: `weapon${side}` }, strand([at(0, -6), at(0, 9)], [1.9, 1.9], { sides: 7, n: 2 }));
    m.geo({ mat: 'brass', bone: `weapon${side}` }, hoop(at(0, 12.6), 3, 0.8, { rot: [0, 0, 90], segs: 14 }), strand([at(-5, -6), at(0, -7), at(5, -6)], [0.9, 1.7, 0.9], { sides: 6, n: 4 }));
    m.geo({ mat: 'steel', bone: `weapon${side}`, color: (u) => (u < 0.5 ? 'edge' : 'steel') }, place(slab(fang, 1.1, { edge: 1.6 }), { at: w, rot: [0, -90, 0] }));
    m.geo({ mat: 'venom', bone: `weapon${side}` }, ...[-16, -25, -34].map((z, i) => place(bead([0, 0, 0], 1, 6), { at: at(0.4 + i * i * 0.8, z), s: [1.7, 0.7, 2.2] })));
  }
  Object.assign(m.info, { stance: 'shadow', tip: add(m.j('weaponR'), 0, 11, -51), top: 118, flow: { cape: -0.7 } });
  return m;
}
