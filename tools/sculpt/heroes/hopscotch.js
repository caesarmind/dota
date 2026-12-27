// Luna: a hare from the circus. Half red, half gold, a white ruff, a hat that is too small and rings, rings, rings.
import { add, arms, around, band, bead, cuff, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cyl, ell } from '../sdf.js';

const { sin, cos, PI } = Math;

export default function hopscotch() {
  const m = new Model('hopscotch', { height: 134, dark: 0.74 });
  m.materials({
    fur: ['#cba67c', { pat: 'fur', rough: 0.7 }], cream: ['#f4e8d2', { pat: 'fur', rough: 0.7 }], brown: ['#7a5638', { pat: 'fur', rough: 0.7 }], inner: ['#eeaa9e', { pat: 'skin', rough: 0.55 }], nose: ['#c8606a', { rough: 0.3 }], tooth: ['#fdf8ea', {}], eye: ['#3a2114', { rough: 0.08 }], white: ['#fbf5e8', {}], shine: ['#ffffff', { glow: 0.4 }],
    red: ['#c8323f', { pat: 'cloth' }], wine: ['#7d1f30', { pat: 'cloth' }], yellow: ['#f0bb3c', { pat: 'cloth' }], ruff: ['#fbf6ec', { pat: 'cloth' }], black: ['#2a2432', { pat: 'cloth', rough: 0.5 }], leather: ['#5d3a26', { pat: 'leather' }],
    gold: ['#f2c14a', { pat: 'metal', rough: 0.22, metal: 0.94, glow: 0.06 }], bright: ['#ffe9a6', { pat: 'metal', rough: 0.16, metal: 0.9, glow: 0.22 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 57, torso: 37, neck: 5, shoulder: 13, upper: 21, fore: 21, hipW: 8.5, lean: 3, foot: 6.5 });
  const top = m.j('head');
  chain(m, 'earL', 'head', [add(top, 4, 17, -2), add(top, 6.4, 30, -4), add(top, 8, 43, -7)]);
  chain(m, 'earR', 'head', [add(top, -4, 17, -2), add(top, -6.4, 30, -4), add(top, -8, 43, -7)]);
  chain(m, 'cape', 'spine', [[0, 72, -8], [0, 60, -13], [0, 48, -17], [0, 36, -19]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));

  m.piece('body', 1, 5200);
  torso(m, { mat: 'red', chest: [12.6, 12.4, 9.4], waist: [8.6, 10, 7.4], hips: [12.4, 9, 10.4], neck: 4.6, pecs: 3 });
  arms(m, { mat: 'red', fore: 'fur', r: [6, 5, 4.2, 4.6, 3.4] });
  fists(m, { mat: 'fur', s: 0.92 });
  legs(m, { mat: 'yellow', shin: 'fur', r: [9.4, 9, 5.8, 5.4, 3.8] });
  // one side red, the other one yellow; the legs are the other way round
  m.paint('yellow', box([-30, 80, 0], [30, 40, 40], 0.1), { on: ['red'] });
  m.paint('red', box([-30, 40, 0], [30, 40, 40], 0.1), { on: ['yellow'] });
  m.part({ mat: 'cream', k: 1.4 }, [['foreL', band(A, E, 0.84, 1, 5.6, 6.2, 1.6)], ['foreR', band([-A[0], A[1], A[2]], [-E[0], E[1], E[2]], 0.84, 1, 5.6, 6.2, 1.6)]]);
  // long feet: she stands on them like on springs
  m.part({ mat: 'fur', sym: true, k: 2.6 }, [['footL', cap(add(F, 0, 0, -3), add(F, 0.8, -2.4, 8), 4.8, 4.6)], ['footL', ell(add(F, 1, -2.8, 12), [5.4, 3.6, 9])], ['shinL', cap(seg(S, F, 0.2), F, 5.4, 4.2)]]);
  m.part({ mat: 'cream', sym: true, k: 1.4 }, [['footL', ball(add(F, 4, -3, 19), 2.6)], ['footL', ball(add(F, 0.8, -3, 20), 2.8)], ['footL', ball(add(F, -2.4, -3, 19), 2.6)]]);
  m.part({ mat: 'wine', sym: true, k: 1 }, [['shinL', band(L, S, 0.86, 1, 7, 6.8, 1.6)], ['shinL', band(S, F, 0.72, 0.94, 4.8, 5, 1)]]);
  m.geo({ mat: 'gold', bone: 'shinL', sym: true }, cuff(S, F, 0.72, 5, 0.9, 0.7), cuff(S, F, 0.95, 5.2, 0.9, 0.7));
  // diamonds down her front and buttons as big as biscuits
  const diamond = [0, 5, 3, 0, 0, -5, -3, 0];
  for (const [x, y, z, c, r] of [[5.6, 88, 9.6, 'yellow', 24], [-5.6, 88, 9.6, 'red', -24], [4.6, 78, 8.6, 'ruff', 22], [-4.6, 78, 8.6, 'ruff', -22], [5, 68, 8, 'yellow', 24], [-5, 68, 8, 'red', -24]]) m.geo({ mat: c, bone: y > 80 ? 'chest' : 'spine' }, place(slab(diamond, 0.6, { edge: 0.3 }), { at: [x, y, z + 1.4], rot: [-4, r, 0] }));
  for (const [x, y, z, c] of [[11, 50, 9, 'yellow'], [-11, 50, 9, 'red'], [12.4, 40, 7.6, 'yellow'], [-12.4, 40, 7.6, 'red']]) m.geo({ mat: c, bone: x > 0 ? 'legL' : 'legR' }, place(slab(diamond, 0.6, { edge: 0.3 }), { at: [x, y, z], rot: [0, x > 0 ? 34 : -34, 0] }));
  for (const [y, z] of [[90, 13], [82, 11], [74, 9.4]]) m.geo({ mat: 'gold', bone: y > 80 ? 'chest' : 'spine' }, place(turned([0, 1, 1.8, 0.8, 2.4, 0, 2, -0.8, 0, -1], 11), { at: [0, y, z], rot: [84, 0, 0] }));
  m.part({ mat: 'team' }, [['hips', cyl([0, 60, 0.4], [0, 66, 0.4], 12.2, 10.8, 1.6)]]);
  m.geo({ mat: 'team', bone: 'hips', sym: true }, blade([[9, 62, 7], [15, 64, 9], [18, 60, 9]], [2, 4, 2.6], 1.4, { up: [0, 0, 1], n: 4 }));
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.6 }) }, blade([[10, 62, 8], [13, 50, 12], [12, 38, 13]], [1.6, 3.6, 3], 1, { up: [0.6, 0, 1], n: 5 }));

  // the ruff: stiff pleats around the neck
  const pleat = (r0, r1, y, amp, n) => sheet(n * 4, 3, (u, v) => { const a = u * PI * 2; const r = r0 + (r1 - r0) * v; return [sin(a) * r, y + sin(a * n) * amp * v - v * 2.4, 3 + cos(a) * r * 0.94]; }, 0.8, { closed: true, crease: 50 });
  m.geo({ mat: 'ruff', bone: 'chest', color: (u, v) => (v > 0.8 ? 'red' : 'ruff') }, pleat(5, 16.4, 98, 2.4, 15));
  m.geo({ mat: 'ruff', bone: 'chest', color: (u, v) => (v > 0.8 ? 'yellow' : 'ruff') }, pleat(4.6, 12.6, 101.4, 2, 13));
  m.geo({ mat: 'ruff', bone: 'foreL', sym: true }, cuff(E, H, 0.9, 5.6, 1.6, 1.4, 14));

  // the head
  m.piece('head', 0.75, 3600);
  const h = m.j('head');
  m.part({ mat: 'fur', k: 3.2, detail: 1.5 }, [['head', ell(add(h, 0, 9, -0.6), [8.4, 9.4, 9.4])], ['head', ell(add(h, 0, 5, 6), [5.8, 5, 6])], ['neck', cap([0, 96, 2], add(h, 0, 3, -2), 5, 5)], ['head', ell(add(h, 5.6, 4.4, 2.6), [3.6, 4.4, 4.6])], ['head', ell(add(h, -5.6, 4.4, 2.6), [3.6, 4.4, 4.6])]]);
  m.part({ mat: 'cream', k: 1.2, detail: 1.6 }, [['head', ball(add(h, 2, 3.4, 10), 2.7)], ['head', ball(add(h, -2, 3.4, 10), 2.7)], ['head', ell(add(h, 0, 0.6, 7.6), [3, 2.2, 3.2])]]);
  m.paint('cream', ell(add(h, 5, 8.6, 7), [4.2, 3.8, 3]), { sym: true, on: ['fur'] });
  m.paint('brown', ell(add(h, 0, 18, 1), [3, 8, 9]), { on: ['fur'] });
  m.part({ mat: 'nose', k: 0.6, detail: 1.8 }, [['head', ell(add(h, 0, 6.2, 11.8), [1.7, 1.2, 1.2])]]);
  m.geo({ mat: 'tooth', bone: 'head', sym: true }, place(slab([-0.9, 1.6, 0.9, 1.6, 0.8, -1.8, -0.8, -1.8], 0.5, { edge: 0.2 }), { at: add(h, 0.95, 0.4, 11.5) }));
  m.part({ mat: 'white', sym: true, detail: 2 }, [['head', ell(add(h, 5, 9.4, 6), [2.7, 3, 2.2], [0, 40, 0])]]);
  m.geo({ mat: 'eye', bone: 'head', sym: true }, place(bead([0, 0, 0], 1, 10), { at: add(h, 5.7, 9.4, 7.2), s: [1.9, 2.4, 1.5], rot: [0, 40, 0] }));
  m.geo({ mat: 'shine', bone: 'head', sym: true }, bead(add(h, 6, 10.4, 8.7), 0.6, 6));
  m.geo({ mat: 'brown', bone: 'head', sym: true }, strand([add(h, 2.6, 13, 7.8), add(h, 5.6, 14.6, 6.6), add(h, 8, 13, 4)], [0.4, 0.8, 0.3], { sides: 5, n: 5 }), strand([add(h, 3.6, 12, 8.2), add(h, 6.6, 12.2, 7.4), add(h, 9, 10.6, 5.6)], [0.3, 0.55, 0.2], { sides: 4, n: 5 }));
  for (const y of [4.4, 3, 1.8]) m.geo({ mat: 'cream', bone: 'head', sym: true }, strand([add(h, 3.6, y, 10.6), add(h, 10, y + 0.8, 10), add(h, 15.4, y - 0.8, 8)], [0.24, 0.2, 0.06], { sides: 3, n: 5 }));
  // ears as long as her arms; they fly behind her when she runs
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    const path = [[4, 15, -1.6], [6, 25, -3], [7.8, 36, -5], [9.4, 47, -8], [10, 55, -11]].map(([a, b, c]) => add(h, a * x, b, c));
    const w = (u, v) => chainWeights(`ear${s}`, 3, v, 'head');
    m.geo({ mat: 'fur', weights: w, color: (u, v) => (v > 0.84 ? 'brown' : 'fur') }, strand(path, [2.6, 5, 6, 4.6, 0.5], { sides: 10, flat: 0.42, up: [0, 0.2, -1], n: 16, crease: 70 }));
    m.geo({ mat: 'inner', weights: w }, blade(path.slice(0, 4).map((p, i) => add(p, 0, 0, 1.6 - i * 0.1)), [1, 3.2, 3.9, 0.4], 1.6, { up: [0, 0.2, 1], n: 12 }));
  }
  // the hat of the ringmaster, two sizes too small
  const hat = { at: add(h, -1.2, 17.4, 3.4), rot: [14, 0, 14] };
  m.geo({ mat: 'black', bone: 'head' }, place(turned([0, 9, 5, 9.2, 5.6, 8.6, 4.4, 1, 8, 0.6, 8.6, -0.2, 8, -0.8, 0, -0.8], 18, { crease: 40 }), hat));
  m.geo({ mat: 'team', bone: 'head' }, place(turned([4.8, 3.8, 5.3, 3.4, 5, 1.2, 4.4, 1], 18), hat));
  m.geo({ mat: 'yellow', bone: 'head' }, place(slab([0, 3.4, 2.2, 0, 0, -3.4, -2.2, 0], 0.4, { edge: 0.2 }), { at: add(h, 1.6, 21, 9), rot: [0, 20, 12] }));

  // swallow tails of a coat, and a tail of her own
  for (const x of [1, -1]) m.geo({ mat: 'wine', weights: (u, v) => chainWeights('cape', 4, v, 'spine'), color: (u, v) => (v > 0.92 || u < 0.08 || u > 0.92 ? 'gold' : 'wine') }, sheet(6, 9, (u, v) => { const a = PI + x * (0.12 + u * (1.02 - v * 0.5)); return [sin(a) * (9.4 + v * 9), 72 - v * 40 - (u < 0.5 ? v * v * 6 * (1 - u * 2) : 0), 0.6 + cos(a) * (8.4 + v * 11)]; }, 1));
  m.part({ mat: 'cream', k: 2 }, [['hips', ball([0, 57, -14], 5)], ['hips', ball([2.6, 59, -16], 3.4)], ['hips', ball([-2.6, 58, -16.4], 3.4)], ['hips', ball([0, 61, -15], 3.2)]]);

  // rings: one in each hand, a big one over the shoulder, three at the hip
  const ringAt = (bone, c, R, r, rot, mat = 'gold') => m.geo({ mat, bone, color: (u, v) => (v > 0.3 && v < 0.7 ? 'bright' : mat) }, hoop(c, R, r, { rot, segs: 26 }));
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    const w = m.j(`weapon${s}`);
    ringAt(`weapon${s}`, add(w, 0, 0, 12.6), 12.4, 1.5, [0, 0, 90]);
    ringAt(`weapon${s}`, add(w, x * 2.4, -1.4, 9.4), 9, 1.2, [0, 0, 78 * x]);
    m.geo({ mat: 'team', bone: `weapon${s}` }, ...around(3, (a) => strand([add(w, 0, sin(a) * 12.4, 12.6 + cos(a) * 12.4), add(w, 0, sin(a + 0.34) * 12.4, 12.6 + cos(a + 0.34) * 12.4)], [2, 2], { sides: 7, n: 3 }), 0.8, 0.8 + PI * 2));
  }
  m.geo({ mat: 'gold', bone: 'chest', color: (u, v) => (v > 0.3 && v < 0.7 ? 'bright' : 'gold') }, hoop([-1, 78, 0.6], 20.6, 1.5, { rot: [6, 0, 58], s: [1, 1, 0.8], segs: 34 }));
  for (let i = 0; i < 3; i++) ringAt('hips', [-15.4 - i * 0.8, 50 - i * 1.6, 4 - i * 3.4], 7.4, 0.95, [0, 16 - i * 14, 84]);
  Object.assign(m.info, { stance: 'toss', tip: add(m.j('weaponR'), 0, 0, 14), top: 146, stride: 1.12 });
  return m;
}
