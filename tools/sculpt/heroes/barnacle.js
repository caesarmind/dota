// Tidehunter: a hammerhead who learned to walk because the harbour would not come to him. Eyes at both ends of a head as wide as his shoulders,
// a fin on the back like a sail, a fisherman's net he took along with the boat, and that boat's anchor.
import { add, arms, around, bead, cuff, fists, hoop, legs, links, seg, torso, touch } from '../anatomy.js';
import { aim, blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, humanoid } from '../model.js';
import { box, cap, ell, smoothOutline, tube } from '../sdf.js';

const { sin, cos, PI, abs, max, min } = Math;
const rnd = (i) => (((sin(i * 127.1) * 43758.5453) % 1) + 1) % 1;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * min(1, max(0, t)));

export default function barnacle() {
  const m = new Model('barnacle', { height: 152, dark: 0.74 });
  m.materials({
    hide: ['#5f7f9c', { pat: 'skin', rough: 0.3 }], dark: ['#33475f', { pat: 'skin', rough: 0.34 }], pale: ['#e6ece6', { pat: 'skin', rough: 0.42 }], gill: ['#a8465a', { pat: 'skin', rough: 0.4 }], gum: ['#7c2c3e', { rough: 0.3 }], tooth: ['#fbf6e6', { pat: 'bone', rough: 0.25 }], eye: ['#ffd23c', { glow: 0.9, rough: 0.1 }], pupil: ['#15121a', { rough: 0.1 }],
    iron: ['#5a606c', { pat: 'metal', rough: 0.42, metal: 0.86 }], bright: ['#a9b2c0', { pat: 'metal', rough: 0.24, metal: 0.92 }], rust: ['#b0602e', { pat: 'metal', rough: 0.6, metal: 0.5 }], rope: ['#d9b878', { pat: 'cloth' }], cork: ['#e8582f', { rough: 0.5 }], white: ['#f6f2e6', { rough: 0.5 }], lime: ['#ece5d3', { pat: 'bone', rough: 0.7 }], hole: ['#2a2024', {}], leather: ['#6a4630', { pat: 'leather' }], wood: ['#7d5a3c', { pat: 'wood' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 48, torso: 48, neck: -7, shoulder: 30, upper: 28, fore: 27, hipW: 14, lean: 14, foot: 7 });
  Object.assign(m.j('head'), [0, 97, 24]);
  m.bone('jaw', 'head', [0, 94, 26]);
  chain(m, 'tail', 'hips', [[0, 46, -14], [0, 40, -25], [0, 34, -36], [0, 31, -46], [0, 31, -55]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];
  // dark from above, pale from below, as sharks are
  const [deep, sky] = [[0.17, 0.25, 0.36], [0.5, 0.66, 0.79]];
  m.tone = (p, n, q) => (q.name === 'hide' ? mix(mix(sky, q.c, 0.5 + n[1] * 0.8), deep, (n[1] - 0.45) * 0.9 - max(0, p[2]) * 0.008) : null);

  // --- the body: a barrel on two pillars
  m.piece('body', 1.35, 6800);
  torso(m, { mat: 'hide', chest: [29, 20, 21], waist: [24, 17, 19], hips: [21, 12, 17], neck: 15, back: 7, belly: [20, 16, 13] });
  m.part({ mat: 'hide', k: 9 }, [['chest', ell([0, 99, 4], [23, 12, 19], [22, 0, 0])]]);
  m.paint('pale', ell([0, 68, 34], [17, 33, 24]), { on: ['hide'] });
  arms(m, { mat: 'hide', r: [14.6, 12, 10, 12.4, 8.4], biceps: 1.2 });
  fists(m, { mat: 'dark', s: 1.56 });
  legs(m, { mat: 'hide', r: [15, 13, 10, 10, 8] });
  // the root of the tail
  m.part({ mat: 'hide', k: 5 }, [['hips', cap([0, 50, -8], [0, 42, -20], 14, 9)], ['tail1', cap([0, 42, -20], [0, 35, -34], 8.4, 5.4)], ['tail2', cap([0, 35, -34], [0, 31, -46], 5.2, 3.2)]]);
  // webbed feet
  m.part({ mat: 'dark', sym: true, k: 3 }, [['footL', cap(add(F, 0, 0, -3), add(F, 1, -2, 7), 7.6, 6.4)], ...[-6.4, 0, 6.4].map((x) => ['footL', cap(add(F, 1 + x * 0.4, -3, 7), add(F, 1.4 + x * 1.2, -4.6, 18), 3.6, 2)]), ['footL', ell(add(F, 1.2, -5, 11), [7.6, 1.5, 7.6])]]);
  // gills
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const p = [0, 1, 2, 3].map((q) => touch(m, [s * (15 + i * 3.4 + q * 0.9) * 1.3, 90 - q * 4.6, 80], [s * (15 + i * 3.4 + q * 0.9), 88 - q * 4.6, 0], 0.1));
    m.geo({ mat: 'gill', bone: 'chest' }, strand(p, [0.4, 1.2, 1.1, 0.3], { sides: 5, n: 9 }));
  }
  // fins: a sail on the back, blades on the forearms, a tail
  const sail = smoothOutline([-15, -4, -9, 12, 2, 27, 15, 37, 23, 39, 18, 28, 17, 14, 19, -3], 3);
  m.geo({ mat: 'dark', bone: 'chest', color: (u, v) => (u > 0.5 ? 'dark' : 'hide') }, place(slab(sail, 2.4, { edge: 2 }), { at: [0, 97, -13], rot: [0, 90, 0] }));
  m.geo({ mat: 'dark', weights: (u, v, p) => ({ tail3: max(0.01, (52 + p[2]) / 14), tail4: max(0.01, (-p[2] - 40) / 14) }) }, place(slab(smoothOutline([-4, 0, 4, 9, 12, 25, 21, 34, 17, 17, 14, 4, 17, -8, 20, -18, 10, -12, 2, -5], 3), 1.6, { edge: 1.4 }), { at: [0, 32, -41], rot: [0, 90, 0] }));
  for (const s of ['L', 'R']) {
    const f = s === 'L' ? (p) => p : right;
    m.geo({ mat: 'dark', bone: `fore${s}` }, blade([f(add(seg(E, H, 0.08), 7, 7, -3)), f(add(seg(E, H, 0.3), 19, 17, -8)), f(add(seg(E, H, 0.86), 16, 13, -9)), f(add(seg(E, H, 0.8), 9, 6, -3))], [3, 6, 4, 0.6], 2.2, { up: [0, 0.3, 1], n: 10 }));
  }

  // --- scars, and two harpoons that did not stop him
  const scar = (bone, pts, from) => m.geo({ mat: 'pale', bone }, strand(pts.map((p) => touch(m, add(p, ...from.map((v) => v * 34)), add(p, ...from.map((v) => -v * 14)), 0.1)), [0.2, 1.1, 0.2], { sides: 5, n: 9 }));
  scar('armL', [add(A, 4, 6, 9), add(A, 10, 1, 9), add(A, 15, -6, 8)], [0.3, 0.4, 0.9]);
  scar('armL', [add(A, 1, 1, 10), add(A, 7, -4, 10), add(A, 11, -11, 8)], [0.3, 0.3, 0.9]);
  for (const [a, b] of [[[-15, 104, -10], [-25, 141, -31]], [[-22, 95, -13], [-39, 122, -41]]]) {
    m.geo({ mat: 'wood', bone: 'chest' }, strand([a, b], [1.5, 1.3], { sides: 6, n: 2 }));
    m.geo({ mat: 'rope', bone: 'chest' }, strand([seg(a, b, 0.86), seg(a, b, 0.96)], [2.1, 2.1], { sides: 6, n: 2 }));
  }

  // --- the net: slung over one shoulder, corks along the edge
  const knots = [];
  for (let i = 0; i <= 7; i++) for (let j = 0; j <= 4; j++) {
    const t = i / 7;
    const x = 25 - t * 44 + (j - 2) * 5.2;
    const y = 99 - t * 45 - (j - 2) * 5.2;
    knots.push(touch(m, [x * 1.3, y + 3, 80], [x * 0.5, y - 4, -8], 0.6));
  }
  const at = (i, j) => knots[i * 5 + j];
  const rope = (a, b, r = 0.55) => m.geo({ mat: 'rope', weights: (u, v, p) => (p[1] > 74 ? { chest: 1 } : p[1] > 58 ? { spine: 1 } : { hips: 1 }) }, strand([a, add(seg(a, b, 0.5), 0, 0, 0.5), b], [r, r], { sides: 4, n: 4 }));
  for (let i = 0; i <= 7; i++) for (let j = 0; j <= 4; j++) {
    if (i < 7 && j < 4) { if ((i + j) % 2) rope(at(i, j + 1), at(i + 1, j)); else rope(at(i, j), at(i + 1, j + 1)); }
    if (i < 7 && (j === 0 || j === 4)) rope(at(i, j), at(i + 1, j), 1.2);
  }
  for (const [i, j] of [[1, 0], [3, 0], [5, 0], [2, 4], [4, 4], [6, 4]]) {
    const p = at(i, j);
    m.geo({ mat: i % 2 ? 'cork' : 'white', bone: p[1] > 74 ? 'chest' : 'spine' }, place(turned([0, 3, 2.4, 2.7, 3.7, 1.2, 3.7, -1.2, 2.4, -2.7, 0, -3], 10, { crease: 40 }), { at: add(p, 0, 0, 1.8), rot: [0, 0, 44] }));
  }
  m.part({ mat: 'rope', k: 0.6 }, [['chest', tube([[27, 104, 12], [28, 110, -2], [16, 100, -20], [-2, 82, -22], [-18, 64, -16]], [2.1, 2.1, 2.1], 0.4)]]);
  // a lifebelt he wears as a bracelet
  m.geo({ mat: 'white', bone: 'foreL', color: (u) => ((u * 4) % 1 < 0.42 ? 'cork' : 'white') }, cuff(E, H, 0.72, 13.4, 3.2, 3.4, 32));

  // --- a girdle of rope, and the cloth in the colour of the team
  m.geo({ mat: 'rope', bone: 'hips' }, hoop([0, 51, 1], 23.4, 1.8, { segs: 32, s: [1, 1, 0.94] }), hoop([0, 47.6, 1], 23, 1.8, { segs: 32, s: [1, 1, 0.94] }));
  m.geo({ mat: 'bright', bone: 'hips' }, place(turned([4.4, 1.2, 7, 0.8, 7.4, -0.4, 4.4, -1.2, 4.4, 1.2], 8, { crease: 12 }), { at: [0, 49.6, 25], rot: [90, 0, 0] }));
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.88 || u < 0.08 || u > 0.92 ? 'leather' : 'team') }, sheet(7, 8, (u, v) => [(u - 0.5) * (22 - v * 2) * s, 49 - v * 27 + (v > 0.99 ? abs(sin(u * 19)) * 4 : 0), s * (23 + sin(v * 2) * 3)], 1.2));

  // --- the hammer
  m.piece('head', 0.95, 4200);
  const h = m.j('head');
  m.part({ mat: 'hide', k: 6, detail: 1.3 }, [['head', ell(add(h, 0, 5, -1), [15, 10, 14])], ['neck', cap([0, 92, 4], add(h, 0, 3, -8), 18, 14)], ['head', ell(add(h, 0, 7, 10), [14, 6.4, 12])], ['head', cap(add(h, 6, 7.4, 9), add(h, 27, 8.4, 6), 7, 5.8)], ['head', cap(add(h, -6, 7.4, 9), add(h, -27, 8.4, 6), 7, 5.8)], ['head', ell(add(h, 29, 8.4, 5.4), [6, 6.6, 7.2])], ['head', ell(add(h, -29, 8.4, 5.4), [6, 6.6, 7.2])]]);
  m.paint('pale', box(add(h, 0, -6, 12), [60, 9.6, 30], 1), { on: ['hide'] });
  m.geo({ mat: 'eye', bone: 'head', sym: true }, bead(add(h, 33.4, 9, 8), 3.5, 14));
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, place(bead([0, 0, 0], 1, 9), { at: add(h, 35.8, 9.1, 10.2), rot: [0, 42, 0], s: [0.8, 2.6, 1] }));
  m.geo({ mat: 'dark', bone: 'head', sym: true }, strand([add(h, 28, 14.4, 11.6), add(h, 34, 14, 10), add(h, 37, 11.6, 4)], [0.8, 2, 0.6], { sides: 6, n: 7 }));
  m.geo({ mat: 'hole', bone: 'head', sym: true }, strand([add(h, 19, 5.4, 14.6), add(h, 23, 6, 13.8)], [0.9, 0.5], { sides: 6, n: 2 }));
  // the mouth below: too wide, too many teeth
  m.part({ mat: 'gum', k: 1.4, detail: 1.4 }, [['head', ell(add(h, 0, -0.6, 10), [12, 3.4, 10.4])]]);
  m.part({ mat: 'pale', k: 3, detail: 1.3 }, [['jaw', ell(add(h, 0, -6.4, 8), [11.6, 4.4, 10.4])]]);
  for (let r = 0; r < 2; r++) around(15, (a) => {
    const [x, z] = [sin(a) * (11.2 - r * 1.8), 10 + cos(a) * (9.8 - r * 1.8)];
    const l = 4 + (1 - abs(a) / 1.5) * 1.6;
    m.geo({ mat: 'tooth', bone: 'head' }, place(slab([-1.5, 0, 1.5, 0, 0, -l], 0.5, { edge: 0.3 }), { at: add(h, x, 1.8, z), rot: [r * -14, (a * 180) / PI, 0] }));
    m.geo({ mat: 'tooth', bone: 'jaw' }, place(slab([-1.3, 0, 1.3, 0, 0, l * 0.84], 0.5, { edge: 0.3 }), { at: add(h, x * 0.94, -5, z * 0.97), rot: [r * 14, (a * 180) / PI, 0] }));
  }, -1.45, 1.45);
  // barnacles, where nobody scratches him
  const limpet = (bone, p, d, r) => { m.geo({ mat: 'lime', bone }, aim(turned([0.42, 1.15, 0.62, 1.2, 0.8, 0.7, 1.2, 0, 1.24, -0.3].map((v) => v * r), 7, { crease: 20 }), p, add(p, ...d))); m.geo({ mat: 'hole', bone }, aim(turned([0, 0.95 * r, 0.44 * r, 1.05 * r], 7), p, add(p, ...d))); };
  for (let i = 0; i < 15; i++) {
    const [x, z] = [(rnd(i) - 0.5) * 46, -22 + rnd(i + 30) * 24];
    const p = touch(m, [x * 1.1, 160, z - 14], [x * 0.7, 60, z + 6], -0.2);
    limpet(abs(p[0]) > 24 ? (p[0] > 0 ? 'padL' : 'padR') : 'chest', p, [x * 0.02, 1, -0.3], 1.5 + rnd(i + 60) * 1.9);
  }

  // --- the anchor. The shank lies along z, the flukes are at the far end
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'iron', bone: 'weaponR' }, strand([on(0, 0, -34), on(0, 0, 30), on(0, 0, 76)], [2.9, 3.3, 5], { sides: 8, flat: 0.9, n: 10 }), place(turned([5, 2, 7.6, 0, 5, -2, 2.4, 0, 5, 2], 18), { at: on(0, 0, -41), rot: [0, 0, 90] }));
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([on(-23, 0, -26), on(0, 0, -26), on(23, 0, -26)], [2, 3.2, 2], { sides: 7, n: 8 }));
  m.geo({ mat: 'rust', bone: 'weaponR' }, bead(on(-23.6, 0, -26), 3, 8), bead(on(23.6, 0, -26), 3, 8), strand([on(0, 0, -30), on(0, 0, -22)], [4.4, 4.4], { sides: 8, n: 2 }), strand([on(0, 0, 60), on(0, 0, 66)], [5.4, 5.4], { sides: 8, n: 2 }));
  m.geo({ mat: 'rope', bone: 'weaponR' }, strand([on(0, 0, -13), on(0, 0, 13)], [4.1, 4.1], { sides: 9, n: 2 }));
  for (const s of [1, -1]) {
    m.geo({ mat: 'iron', bone: 'weaponR' }, strand([on(0, 0, 76), on(0, s * 14, 74), on(0, s * 27, 64), on(0, s * 34, 48)], [5.4, 5.2, 4.4, 2.6], { sides: 8, flat: 0.8, n: 14, up: [1, 0, 0] }));
    m.geo({ mat: 'bright', bone: 'weaponR' }, place(slab([-8.6, -8, 0, -12, 8.6, -8, 5.4, 4, 0, 15, -5.4, 4], 2, { edge: 2 }), { at: on(0, s * 32, 48), rot: s > 0 ? [-108, 0, 0] : [108, 180, 0] }));
  }
  m.geo({ mat: 'iron', bone: 'weaponR' }, bead(on(0, 0, 80), 6, 9));
  links(m, { mat: 'iron', bone: 'weaponR', points: [on(0, 0, -47), on(4, -7, -54), on(3, -17, -55), on(6, -27, -52)], r: 2.6, wire: 1, n: 8 });
  m.geo({ mat: 'lime', bone: 'weaponR' }, bead(on(3, 2, 44), 2, 6), bead(on(-2.4, 3, 52), 1.6, 6));
  Object.assign(m.info, { stance: 'anchor', grip: on(0, 0, -15), tip: on(0, -36, 58), top: 140, back: 10, stride: 0.75, sail: 1 });
  return m;
}
