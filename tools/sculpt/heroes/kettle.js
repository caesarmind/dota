// Techies: a mole who digs, plants, lights and runs. Helmet with a lamp, goggles he does not need because he cannot see, a barrel of powder on
// his back with three rockets strapped to it, dynamite wherever there is room, and always a bomb in his paw with the fuse already burning.
import { add, arms, around, band, bead, cuff, hoop, legs, seg, torso } from '../anatomy.js';
import { aim, blade, block, place, slab, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { box, cap, cyl, ell, half, tube } from '../sdf.js';

const { sin, cos, PI, abs } = Math;

export default function kettle() {
  const m = new Model('kettle', { height: 122, dark: 0.76 });
  m.materials({
    fur: ['#6b5a66', { pat: 'fur', rough: 0.6 }], soft: ['#9a8790', { pat: 'fur', rough: 0.65 }], pink: ['#f0a0a0', { pat: 'skin', rough: 0.4 }], nose: ['#ff7f8a', { pat: 'skin', rough: 0.2 }], claw: ['#f6ead2', { pat: 'bone', rough: 0.3 }], tooth: ['#fbf6e6', { pat: 'bone', rough: 0.25 }], whisker: ['#f4ece4', {}],
    denim: ['#3f6286', { pat: 'cloth' }], seam: ['#d9a648', { pat: 'cloth' }], hazard: ['#ffc21f', { rough: 0.45 }], black: ['#26242a', { rough: 0.5 }], helmet: ['#ffb61e', { rough: 0.24 }], leather: ['#7a4c2e', { pat: 'leather' }], dark: ['#3a2820', { pat: 'leather' }],
    lamp: ['#fff3b8', { glow: 1 }], glass: ['#4ac8c0', { glow: 0.22, rough: 0.05 }], brass: ['#dca446', { pat: 'metal', rough: 0.26, metal: 0.92 }], iron: ['#50535e', { pat: 'metal', rough: 0.4, metal: 0.86 }], wood: ['#96643a', { pat: 'wood' }], red: ['#dc3a2c', { rough: 0.42 }], paper: ['#f2e2be', { pat: 'cloth' }], cord: ['#e8d6a6', { pat: 'cloth' }], ember: ['#ff9a2a', { glow: 1 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 34, torso: 42, neck: -4, shoulder: 20, upper: 20, fore: 21, hipW: 10, lean: 7, foot: 6 });
  Object.assign(m.j('head'), [0, 74, 14]);
  m.bone('arrow', 'handR', add(m.j('handR'), -4, -9, 4)); // the bomb he is about to throw
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const side = (s, p) => (s === 'L' ? p : [-p[0], p[1], p[2]]);

  // --- a round body in overalls
  m.piece('body', 1.05, 5200);
  torso(m, { mat: 'fur', chest: [19, 15, 15], waist: [18, 14, 16], hips: [17.6, 10, 15], neck: 11, belly: [15, 13, 9] });
  arms(m, { mat: 'fur', r: [8.6, 7.4, 6.6, 7.4, 6] });
  legs(m, { mat: 'denim', r: [10.4, 9, 8, 8, 6.8] });
  m.over('torso', 'denim', 1.5, box([0, 40, 0], [34, 17, 40], 3));
  m.over('torso', 'denim', 1.5, half(box([0, 62, 14], [11, 13, 20], 2), [0, 62, 8], [0, 0, -1]));
  m.paint('soft', ell([0, 76, 22], [10, 8, 10]), { on: ['fur'] });
  for (const s of [1, -1]) {
    m.part({ mat: 'denim' }, [['chest', tube([[s * 9, 71, 17], [s * 12.4, 80, 9], [s * 12.6, 80, -5], [s * 9, 66, -14.6]], [2.3, 2.3, 2.3], 0.4)]]);
    m.geo({ mat: 'brass', bone: 'chest' }, place(turned([0, 1, 1.9, 0.8, 2.5, 0], 10), { at: [s * 9, 71.4, 19.4], rot: [76, 0, 0] }));
  }
  // a pocket with a striped warning on it
  const Pk = { at: [0, 60, 23.4], rot: [-6, 0, 0] };
  m.geo({ mat: 'hazard', bone: 'chest' }, place(slab([-7.6, -5, 7.6, -5, 7.6, 5, -7.6, 5], 1, { edge: 0.6 }), Pk));
  m.geo({ mat: 'black', bone: 'chest' }, ...[-4.6, 0.4, 5.4].map((x) => place(place(slab([-1.3, -4.6, 1, -4.6, 1.6, 4.6, -0.7, 4.6], 0.4), { at: [x - 1, 0, 1], rot: [0, 0, -14] }), Pk)));
  // boots
  m.part({ mat: 'dark', sym: true, k: 3 }, [['footL', cap(add(F, 0, 0.4, -2), add(F, 1.4, -1.4, 9), 7, 6.6)], ['shinL', cyl(add(F, 0, 0, -0.6), seg(F, S, 0.62), 7, 7.6, 1.4)]]);
  m.part({ mat: 'iron', sym: true }, [['footL', half(ell(add(F, 1.6, -1.6, 9.4), [7.4, 6.4, 7.6]), add(F, 0, 0, 9), [0, 0, -1])]]);
  m.part({ mat: 'black', sym: true }, [['footL', box([F[0] + 1, 1.4, F[2] + 4], [7.2, 1.5, 12.6], 1.3)]]);
  m.geo({ mat: 'denim', bone: 'shinL', sym: true }, cuff(S, F, 0.36, 8.2, 2.2, 1.4, 18));
  m.part({ mat: 'leather', sym: true }, [['shinL', ell(add(S, 0.8, 0.6, 6.4), [6, 6, 3.4])]]);

  // --- paws made for digging: broad, pink, five claws like shovels. d: along the arm, n: towards the palm
  for (const s of ['L', 'R']) {
    const [e, q] = [side(s, E), side(s, H)];
    const l = Math.hypot(q[0] - e[0], q[1] - e[1]);
    const d = [(q[0] - e[0]) / l, (q[1] - e[1]) / l];
    const n = s === 'L' ? [d[1], -d[0]] : [-d[1], d[0]];
    const at = (a, b, z) => [q[0] + d[0] * a + n[0] * b, q[1] + d[1] * a + n[1] * b, q[2] + z];
    const bone = `hand${s}`;
    m.part({ mat: 'pink', k: 2.6 }, [[bone, ell(at(6, 0, 1), [8, 8, 10.4])], ...[-7.6, -3.8, 0, 3.8, 7.6].map((z) => [bone, cap(at(9, -0.6, z + 1), at(13.6 - abs(z) * 0.22, 1.6, z * 1.16 + 1), 2.9, 2.5)])]);
    for (const z of [-7.6, -3.8, 0, 3.8, 7.6]) m.geo({ mat: 'claw', bone }, blade([at(13 - abs(z) * 0.22, 0.8, z * 1.14 + 1), at(19 - abs(z) * 0.3, 2.6, z * 1.26 + 1), at(24 - abs(z) * 0.5, 7.6, z * 1.3 + 1)], [2.1, 2.3, 0.3], 1.4, { up: [-n[0], -n[1], 0], n: 6 }));
    m.part({ mat: 'leather' }, [[`fore${s}`, band(e, q, 0.5, 0.96, 7.8, 7, 1.4)]]);
    m.geo({ mat: 'brass', bone: `fore${s}` }, cuff(e, q, 0.54, 8, 0.9, 0.7, 16), cuff(e, q, 0.92, 7.4, 0.9, 0.7, 16));
  }

  // --- things that go off
  const stick = (bone, a, b, r = 2.1) => { m.geo({ mat: 'red', bone, color: (u, v) => (v > 0.36 && v < 0.62 ? 'paper' : 'red') }, strand([a, b], [r, r], { sides: 9, n: 12 })); };
  const fuse = (bone, p, dir, l = 7, lit = false) => { const q = add(p, dir[0] * l, dir[1] * l, dir[2] * l); m.geo({ mat: 'cord', bone }, strand([p, add(seg(p, q, 0.5), 1.4, 1, 0), q], [0.6, 0.55], { sides: 5, n: 6 })); if (lit) m.geo({ mat: 'ember', bone }, bead(q, 1.6, 7)); };
  m.part({ mat: 'dark' }, [['hips', cyl([0, 36, 0.4], [0, 42, 0.8], 20.6, 20.2, 1.6)]]);
  for (const a of [0.7, 1.15, -0.7, -1.15, -1.6]) {
    const c = [sin(a) * 21.8, 39, 0.6 + cos(a) * 19.6];
    for (const o of [-2.4, 2.4]) { const p = [c[0] + cos(a) * o, c[1], c[2] - sin(a) * o]; stick('hips', add(p, 0, -7, 0), add(p, 0, 5.4, 0)); fuse('hips', add(p, 0, 5.4, 0), [o * 0.1, 0.8, 0.1], 4); }
    m.geo({ mat: 'dark', bone: 'hips' }, place(hoop([0, 0, 0], 4.8, 0.7, { segs: 14, s: [1, 1, 0.62] }), { at: add(c, 0, -1, 0), rot: [0, (a * 180) / PI, 0] }));
  }
  // the barrel with its hoops; three rockets on it; a coil of fuse
  const B = { at: [0, 66, -25], rot: [-6, 0, 0] };
  const on = (x) => place(x, B);
  m.geo({ mat: 'wood', bone: 'chest', color: (u) => ((u * 12) % 1 < 0.1 ? 'dark' : 'wood') }, on(turned([0, 21, 11.6, 21, 12.6, 20, 14.6, 10, 15.2, 0, 14.6, -10, 12.6, -20, 11.6, -21, 0, -21], 36, { crease: 34 })));
  m.geo({ mat: 'iron', bone: 'chest' }, ...[[13.4, 16], [15, 6], [15, -6], [13.4, -16]].map(([r, y]) => on(turned([r - 0.4, 1.7, r + 1.1, 1.5, r + 1.1, -1.5, r - 0.4, -1.7], 26))));
  m.geo({ mat: 'hazard', bone: 'chest' }, on(place(slab([0, 7.4, 7.4, -5, -7.4, -5], 0.8, { edge: 0.7 }), { at: [0, 0.4, -15.8], rot: [0, 180, 0] })));
  m.geo({ mat: 'black', bone: 'chest' }, on(place(slab([-0.8, 3.8, 0.8, 3.8, 0.5, -0.6, -0.5, -0.6], 0.5), { at: [0, 0.6, -16.6], rot: [0, 180, 0] })), on(bead([0, -1.8, -16.8], 0.9, 7)));
  for (const s of [1, -1]) m.part({ mat: 'leather' }, [['chest', tube([[s * 13, 84, -18], [s * 16.6, 86, -4], [s * 17, 78, 11], [s * 15, 60, 14], [s * 14, 50, -10]], [2, 2, 2], 0.4)]]);
  for (const [x, z, y, t] of [[-10, -18, 0, 10], [0, -14, 5, 0], [10, -18, 1, -10]]) {
    const T = { at: [x, 88 + y, z], rot: [-8, 0, t] };
    m.geo({ mat: 'red', bone: 'chest', color: (u, v) => (v < 0.36 ? 'red' : v < 0.5 ? 'paper' : v < 0.86 ? 'red' : 'hazard') }, place(turned([0, 22, 2, 17, 4.6, 11, 4.7, 5, 4.7, -10, 4.4, -13, 0, -13], 14, { crease: 40 }), T));
    m.geo({ mat: 'hazard', bone: 'chest' }, ...around(4, (a) => place(place(slab([0, 0, 5, -5, 5, -10, 0, -7], 0.5, { edge: 0.3 }), { at: [4, -4, 0] }), { rot: [0, (a * 180) / PI, 0] })).map((q) => place(q, T)));
  }
  m.geo({ mat: 'cord', bone: 'chest' }, ...[0, 1, 2, 3].map((i) => place(hoop([0, 0, 0], 6.4 - (i % 2) * 0.6, 0.9, { segs: 16 }), { at: [18.4, 60 + i * 1.6, -15], rot: [i * 5, 0, 88] })));

  // --- the head: a cone of fur that ends in the pinkest nose under the earth
  m.piece('head', 0.8, 3800);
  const h = m.j('head');
  m.part({ mat: 'fur', k: 5, detail: 1.4 }, [['head', ell(add(h, 0, 6, -1), [14, 13, 13.4])], ['head', cap(add(h, 0, 4, 8), add(h, 0, 2.4, 20), 9, 4.6)], ['neck', cap([0, 68, 5], add(h, 0, 0, -4), 14, 13)], ['head', ell(add(h, 7.6, 0, 6), [6, 6, 7])], ['head', ell(add(h, -7.6, 0, 6), [6, 6, 7])]]);
  m.paint('soft', ell(add(h, 0, -5, 14), [13, 7, 13]), { on: ['fur'] });
  m.part({ mat: 'nose', k: 1.4, detail: 1.6 }, [['head', ell(add(h, 0, 2.8, 24.4), [4, 3.4, 3.4])]]);
  // the star of a star-nosed mole
  m.geo({ mat: 'nose', bone: 'head' }, ...around(11, (a, i) => strand([add(h, sin(a) * 2.6, 2.8 + cos(a) * 2.4, 25.6), add(h, sin(a) * 5.6, 2.8 + cos(a) * 5.4, 28), add(h, sin(a) * (7.8 + (i % 2)), 2.8 + cos(a) * (7.4 + (i % 2)), 27.4)], [1.4, 1.2, 0.7], { sides: 6, n: 6 })));
  m.geo({ mat: 'tooth', bone: 'head' }, ...[1.5, -1.5].map((x) => place(block([1.35, 3.2, 0.7], 0.4), { at: add(h, x, -5.4, 18), rot: [-14, 0, 0] })));
  m.geo({ mat: 'whisker', bone: 'head', sym: true }, ...[[3, 2], [0.6, 0], [-2, -2.4]].map(([y, o]) => strand([add(h, 4.4, y - 1, 19), add(h, 14, y + 1 + o, 20), add(h, 21, y - 3 + o * 2, 17)], [0.45, 0.4, 0.1], { sides: 4, n: 7 })));
  // goggles
  for (const s of [1, -1]) {
    const o = { at: add(h, s * 6.4, 8.6, 11.6), rot: [80, 0, -24 * s] };
    m.geo({ mat: 'brass', bone: 'head' }, place(turned([4.2, 2.6, 5.4, 2.8, 6, 1.6, 6, -2, 4.8, -3], 18, { crease: 40 }), o));
    m.geo({ mat: 'glass', bone: 'head' }, place(turned([0, 2.4, 2.6, 2, 4.4, 1], 16, { crease: 80 }), o));
  }
  m.part({ mat: 'dark' }, [['head', tube([add(h, 12, 8.6, 8), add(h, 14.8, 8, 0), add(h, 9, 8, -11.6), add(h, 0, 8, -14.6), add(h, -9, 8, -11.6), add(h, -14.8, 8, 0), add(h, -12, 8.6, 8)], [1.7, 1.7, 1.7, 1.7], 0.4)]]);
  // the helmet and its lamp
  const T = { at: add(h, 0, 12, -1.4), rot: [-10, 0, 0] };
  m.geo({ mat: 'helmet', bone: 'head' }, place(turned([0, 14, 5, 13.2, 10, 10.6, 13.6, 6, 15, 0.6, 18.4, -0.6, 18.8, -1.8, 15, -1.4], 30, { crease: 44, wave: (a, v) => 1 + (v > 0.6 ? 0.1 * Math.max(0, cos(a)) : 0) }), T), place(strand([[0, 0, 15], [0, 9, 11.6], [0, 14.8, 0], [0, 9, -11.6], [0, 0, -15]], [1.8, 2.2, 1.8], { sides: 7, flat: 0.8, n: 16, up: [1, 0, 0] }), T));
  m.geo({ mat: 'team', bone: 'head' }, place(turned([14.8, 4, 15.3, 3.4, 15.7, 1.2, 15.2, 0.4], 30), T));
  m.geo({ mat: 'brass', bone: 'head' }, aim(turned([0, -4, 4, -3.6, 5, 0, 6.4, 3, 6.4, 4.2, 5, 4.2], 16, { crease: 40 }), add(h, 0, 21, 14), add(h, 0, 21.6, 20)));
  m.geo({ mat: 'lamp', bone: 'head' }, aim(turned([0, 4.2, 3, 3.8, 5.2, 3], 14, { crease: 80 }), add(h, 0, 21, 14), add(h, 0, 21.6, 20)));

  // --- the bomb: round, black, with a face painted on it that is not nice
  const C = add(m.j('arrow'), -1, -3, 3);
  m.geo({ mat: 'black', bone: 'arrow' }, bead(C, 9.6, 18));
  m.geo({ mat: 'iron', bone: 'arrow' }, place(turned([2.6, 2.4, 3.6, 1.6, 3.6, -1.6, 2.8, -2], 12), { at: add(C, 0, 10, 0) }));
  m.geo({ mat: 'hazard', bone: 'arrow' }, ...[1, -1].map((s) => place(slab([-2.4, 1.8, 2.4, 0.2 + s, 2, -1.4, -2, -1.4], 0.4), { at: add(C, s * 3.6, 1.8, 9), rot: [-8, s * 20, 0], s: [s, 1, 1] })));
  m.geo({ mat: 'hazard', bone: 'arrow' }, strand([add(C, -5, -3, 7.6), add(C, -2.4, -4.8, 8.4), add(C, 0, -3.4, 9.2), add(C, 2.4, -4.8, 8.4), add(C, 5, -3, 7.6)], [0.7, 0.7], { sides: 5, n: 12 }));
  fuse('arrow', add(C, 0, 11.6, 0), [0.4, 0.9, 0.1], 9, true);
  Object.assign(m.info, { stance: 'lob', arrow: 'hold', tip: C, tipBone: 'arrow', top: 112, stride: 0.72, steam: add(C, 4, 20, 1), light: [255, 236, 170], lightY: 80, wide: 54 });
  return m;
}
