// Ursa: the Great Bear, come down from the night sky. Fur the colour of midnight, silver on the muzzle, the chest and the claws, and on
// the back the seven stars of the constellation, joined by lines of light. That is what the player sees most: the camera looks down.
import { add, arms, around, bead, cuff, hoop, legs, seg, torso, touch, tufts } from '../anatomy.js';
import { blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { ball, cap, cut, cyl, ell } from '../sdf.js';

const { sin, cos, PI, abs, max, min } = Math;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export default function grimbrok() {
  const m = new Model('grimbrok', { height: 146, dark: 0.74 });
  m.materials({
    fur: ['#262a3c', { pat: 'fur', rough: 0.72 }], deep: ['#14161f', { pat: 'fur', rough: 0.75 }], silver: ['#cdd8f4', { pat: 'fur', rough: 0.7 }], pad: ['#2a2440', { pat: 'skin', rough: 0.5 }], nose: ['#11101c', { rough: 0.16 }], gum: ['#6a2f58', {}], tooth: ['#f4f2e6', { pat: 'bone', rough: 0.3 }],
    claw: ['#e6eefc', { pat: 'metal', rough: 0.18, metal: 0.7 }], star: ['#fff1b4', { glow: 1 }], line: ['#ffc861', { glow: 0.7 }], eye: ['#ffe48a', { glow: 0.95 }], bronze: ['#c08f4a', { pat: 'metal', rough: 0.32, metal: 0.9 }], strap: ['#6e4526', { pat: 'leather' }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 48, torso: 48, neck: -4, shoulder: 28, upper: 28, fore: 27, hipW: 13.5, lean: 15, foot: 7 });
  Object.assign(m.j('head'), [0, 95, 27]);
  m.bone('jaw', 'head', [0, 95, 31]);
  const [A, E, H, S, F] = ['armL', 'foreL', 'handL', 'shinL', 'footL'].map((j) => m.j(j));
  const side = (s, p) => (s === 'L' ? p : [-p[0], p[1], p[2]]);
  // moonlight from above: the back is paler than the belly side
  const [night, moon] = [[0.05, 0.055, 0.085], [0.3, 0.31, 0.36]];
  m.tone = (p, n, q) => (q.name === 'fur' ? mix(mix(night, q.c, min(1, p[1] / 70)), moon, max(0, n[1]) * 0.55 * min(1, p[1] / 90)) : null);

  // --- a mountain of a back, thick arms, short legs
  m.piece('body', 1.35, 6400);
  torso(m, { mat: 'fur', chest: [27, 20, 21], waist: [22, 16, 18], hips: [21, 12, 17], neck: 14, pecs: 5, back: 9, belly: [18, 14, 12] });
  m.part({ mat: 'fur', k: 9 }, [['chest', ell([0, 97, -3], [19, 13, 17], [24, 0, 0])]]); // the hump of a bear
  m.paint('silver', ell([0, 88, 30], [13, 5.6, 14], [0, 0, 0]), { on: ['fur'] });
  m.paint('silver', ell([12, 92, 27], [9, 4.4, 14], [0, 0, 32]), { sym: true, on: ['fur'] });
  arms(m, { mat: 'fur', r: [14, 12, 10.4, 12.4, 10], biceps: 1.2 });
  legs(m, { mat: 'fur', r: [15, 13, 10.6, 10.4, 8.6] });
  // hind paws
  m.part({ mat: 'deep', sym: true, k: 3 }, [['footL', cap(add(F, 0, 0.4, -4), add(F, 1.4, -1.8, 9), 8.6, 8)], ...[-5.4, 0, 5.4].map((x) => ['footL', ball(add(F, 1.6 + x, -3, 15.4), 3.9)])]);
  for (const x of [-5.4, 0, 5.4]) m.geo({ mat: 'claw', bone: 'footL', sym: true }, strand([add(F, 1.6 + x, -2, 18), add(F, 1.6 + x * 1.1, -2, 23), add(F, 1.6 + x * 1.1, -5.6, 27)], [2, 1.6, 0.1], { sides: 6, n: 5 }));

  // --- the fore paws, as big as shields, with claws of silver. d: along the arm, n: towards the palm
  for (const s of ['L', 'R']) {
    const [e, q] = [side(s, E), side(s, H)];
    const l = Math.hypot(q[0] - e[0], q[1] - e[1]);
    const d = [(q[0] - e[0]) / l, (q[1] - e[1]) / l];
    const n = s === 'L' ? [d[1], -d[0]] : [-d[1], d[0]];
    const at = (a, b, z) => [q[0] + d[0] * a + n[0] * b, q[1] + d[1] * a + n[1] * b, q[2] + z];
    const bone = `hand${s}`;
    m.part({ mat: 'deep', k: 3.4 }, [[bone, ell(at(5, 0, 0.5), [9.6, 10.4, 11.6])], ...[-8.4, -2.8, 2.8, 8.4].map((z) => [bone, cap(at(8, -1, z * 0.92), at(15 - abs(z) * 0.24, 0.6, z), 4.7, 4.2)]), [bone, ball(at(5, 7.6, 0.5), 5), 'pad']]);
    for (const z of [-8.6, -2.9, 2.9, 8.6]) {
      const a = 17 - abs(z) * 0.24;
      m.geo({ mat: 'claw', bone }, strand([at(a, -1.6, z), at(a + 8, -2.4, z * 1.1), at(a + 15, 1.4, z * 1.16), at(a + 18, 7.4, z * 1.18)], [2.9, 2.6, 1.8, 0.1], { sides: 7, flat: 0.8, n: 10 }));
    }
    m.geo({ mat: 'bronze', bone: `fore${s}` }, cuff(e, q, 0.72, 13, 3, 1.4, 20));
    m.geo({ mat: 'star', bone: `fore${s}` }, bead(at(-l * 0.28, -13.6, 0), 1.9, 8));
    tufts(m, { mat: 'fur', tip: 'silver', bone: `fore${s}`, n: 10, w: 5, t: 2.2, bend: 2.4, at: (a) => { const p = side(s, seg(A, E, 0.96)); return [[p[0] + sin(a) * 8.6, p[1] + 3, p[2] + cos(a) * 8.6], [p[0] + sin(a) * 14.6 + (s === 'L' ? 4 : -4), p[1] - 8, p[2] + cos(a) * 14.6]]; } });
  }

  // --- a girdle with a cloth in the colour of the team, front and back
  m.part({ mat: 'strap' }, [['hips', cyl([0, 47, 1], [0, 55, 1.6], 23.4, 23.6, 2)]]);
  m.geo({ mat: 'bronze', bone: 'hips' }, hoop([0, 47.4, 1], 23.4, 1.1, { segs: 32 }), hoop([0, 54.8, 1.6], 23.6, 1.1, { segs: 32 }), place(turned([0, 2.4, 5, 2, 7.4, 0.8, 8.2, -1], 8, { crease: 20 }), { at: [0, 51.4, 24.6], rot: [90, 0, 0] }));
  m.geo({ mat: 'star', bone: 'hips' }, place(slab(around(8, (a, i) => { const r = i % 2 ? 1.7 : 5.4; return [sin(a) * r, cos(a) * r]; }).flat(), 0.9, { edge: 0.5 }), { at: [0, 51.4, 27.2] }));
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.9 || u < 0.1 || u > 0.9 ? 'bronze' : 'team') }, sheet(6, 8, (u, v) => [(u - 0.5) * (19 - v * 3) * s, 49 - v * 27 - (0.5 - abs(u - 0.5)) * v * 9, s * (23.4 + sin(v * 2) * 3)], 1.2));

  // --- a ruff around the neck
  tufts(m, { mat: 'fur', bone: 'chest', n: 17, rows: 2, w: 8, t: 3, bend: 3, color: (u, v) => (v > 0.68 ? 'silver' : 'fur'), at: (a, r) => {
    const [s, c] = [sin(a), cos(a)];
    const q = 13 + r * 4;
    return [[s * q * 1.16, 103 - r * 3 - max(0, c) * 9, 12 + c * q * 0.8], [s * (q + 13) * 1.12, 95 - r * 5 - max(0, c) * 9, 11 + c * (q + 9) * 0.86]];
  }, from: 0.3, to: PI * 2 - 0.3 });
  // a stub of a tail
  for (const x of [-3, 0, 3]) m.geo({ mat: 'fur', bone: 'hips' }, blade([[x, 50, -15], [x * 1.4, 49, -22], [x, 43, -27]], [5, 5.6, 0.3], 3.4, { up: [0, 1, 0], n: 4 }));

  // --- the seven stars: four for the body of the bear, three for its tail, which runs over the right shoulder
  const back = (x, y, lift = 0.5) => touch(m, [x * 1.1, y + 46, -84], [x * 0.66, y - 12, 12], lift);
  const stars = [[17, 101, 1.1], [18, 79, 1], [2, 74, 0.95], [-1, 93, 0.85], [-12, 99, 0.95], [-22, 104, 1], [-34, 98, 1.15]].map(([x, y, r]) => [back(x, y), r]);
  const boneAt = (p) => (p[0] < -22 ? 'padR' : p[1] < 72 ? 'spine' : 'chest');
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]) {
    const [a, b] = [stars[i][0], stars[j][0]];
    const p = Array.from({ length: 9 }, (_, q) => (q === 0 ? a : q === 8 ? b : touch(m, add(seg(a, b, q / 8), 0, 12, -16), add(seg(a, b, q / 8), 0, -9, 12), 0.4)));
    m.geo({ mat: 'line', weights: (u, v, q) => ({ [boneAt(q)]: 1 }) }, strand(p, [0.95, 0.95], { sides: 5, n: 16 }));
  }
  const spark = around(8, (a, i) => { const r = i % 2 ? 0.34 : 1.5; return [sin(a) * r, cos(a) * r]; }).flat();
  for (const [p, r] of stars) m.geo({ mat: 'star', bone: boneAt(p) }, bead(p, 2.3 * r, 10), place(slab(spark, 0.2, { edge: 0.1 }), { at: add(p, 0, 0.9, -1.2), rot: [-140, 0, 0], s: 3.5 * r }));
  // lesser stars, wherever the night is deep
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39996;
    const r = 0.25 + (i / 30) * 0.75;
    const p = back(sin(a) * r * 30, 84 + cos(a) * r * 24, 0.1);
    m.geo({ mat: 'line', bone: p[0] > 22 ? 'padL' : boneAt(p) }, bead(p, 0.5 + (i % 4) * 0.13, 6));
  }

  // --- the head: broad, with small round ears and a silver muzzle
  m.piece('head', 0.9, 4200);
  const h = m.j('head');
  m.part({ mat: 'fur', k: 5, detail: 1.4 }, [['head', ell(add(h, 0, 9, -3), [14.4, 12, 13])], ['head', ell(add(h, 9, 4, 0), [6.4, 7.6, 8])], ['head', ell(add(h, -9, 4, 0), [6.4, 7.6, 8])], ['neck', cap([0, 90, 8], add(h, 0, 4, -8), 16, 13)], ['head', cap(add(h, 3, 14.4, 6), add(h, 8.6, 14.4, 3.6), 3, 2.8)], ['head', cap(add(h, -3, 14.4, 6), add(h, -8.6, 14.4, 3.6), 3, 2.8)]]);
  m.part({ mat: 'silver', k: 3, detail: 1.6 }, [['head', ell(add(h, 0, 5.6, 11), [7.6, 5.8, 9.4], [6, 0, 0])], ['head', cap(add(h, 0, 9.4, 8), add(h, 0, 8.8, 17), 3.8, 3.2)]]);
  m.part({ mat: 'silver', k: 2, detail: 1.4 }, [['jaw', ell(add(h, 0, -1.4, 9.4), [6.4, 3.2, 8.4])]]);
  m.part({ mat: 'gum', detail: 1.4 }, [['head', ell(add(h, 0, 1.2, 11.4), [6, 1.6, 8.4])]]);
  m.part({ mat: 'nose', k: 1, detail: 1.6 }, [['head', ell(add(h, 0, 9.4, 19.8), [4.2, 3, 2.6])]]);
  m.geo({ mat: 'tooth', bone: 'head', sym: true }, strand([add(h, 4, 2.6, 16.4), add(h, 4.2, -3, 17)], [1.7, 0.1], { sides: 6, n: 2 }), ...[[1.4, 19], [5.4, 13], [6, 9.4]].map(([x, z]) => strand([add(h, x, 2, z), add(h, x, -0.4, z)], [1, 0.2], { sides: 5, n: 2 })));
  m.geo({ mat: 'tooth', bone: 'jaw', sym: true }, strand([add(h, 3.4, -0.4, 15.6), add(h, 3.6, 4.6, 16.2)], [1.4, 0.1], { sides: 6, n: 2 }));
  m.part({ mat: 'eye', sym: true, detail: 2 }, [['head', ell(add(h, 5.6, 11, 8.4), [2.5, 1.3, 1.8], [0, 28, 16])]]);
  m.part({ mat: 'fur', sym: true, k: 1, detail: 1.4 }, [['head', cut(ell(add(h, 11.6, 19.4, -4.6), [6, 6.2, 3.2], [0, 22, -18]), ell(add(h, 12.4, 19.6, -2), [3.8, 4.2, 2.6], [0, 22, -18]))]]);
  m.part({ mat: 'silver', sym: true }, [['head', ell(add(h, 11.8, 19, -3.4), [3.6, 4, 1.2], [0, 22, -18])]]);
  m.geo({ mat: 'star', bone: 'head' }, place(slab(spark, 0.24, { edge: 0.12 }), { at: add(h, 0, 17.6, 8), rot: [-34, 0, 0], s: 3.4 }));
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    const y = 9 - i * 3;
    m.geo({ mat: 'fur', bone: 'head', color: (u, v) => (v > 0.62 ? 'silver' : 'fur') }, blade([add(h, s * 11.6, y, 0), add(h, s * 17.4, y - 2, -3), add(h, s * (21 - abs(i - 2) * 1.4), y - 7, -7)], [4.2, 4.6, 0.2], 2.4, { up: [0, 0.4, 1], n: 4 }));
  }
  m.geo({ mat: 'bronze', bone: 'shinL', sym: true }, cuff(S, F, 0.5, 11, 2, 1.2, 18));
  Object.assign(m.info, { stance: 'maul', tip: add(side('R', H), -20, -20, 2), tipBone: 'handR', top: 136, stride: 0.85 });
  return m;
}
