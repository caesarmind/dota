// Luna: the Moon Rider, taken at her word. She stands on a crescent moon as others stand on a wave, silver hair flying, a night sky for a dress
// with every phase of the moon along the hem, and throws two small moons that come back to her hands.
import { add, arms, around, band, bead, boots, cuff, face, fists, hoop, legs, torso } from '../anatomy.js';
import { blade, crescent, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { box, ell, half } from '../sdf.js';

const { sin, cos, PI, abs, max, min, hypot } = Math;
const rnd = (i) => (((sin(i * 78.2) * 43758.5453) % 1) + 1) % 1;

/** How far the bite of a crescent is from the middle of its outer circle, in direction q. */
const inner = (q, r, d) => d * cos(q) + Math.sqrt(max(0, r * r - (d * sin(q)) ** 2));

export default function hopscotch() {
  const m = new Model('hopscotch', { height: 166, dark: 0.84 });
  m.materials({
    skin: ['#d9b49c', { pat: 'skin', rough: 0.5 }], hair: ['#c9d0e8', { pat: 'fur', rough: 0.36 }], shade: ['#98a1c8', { pat: 'fur', rough: 0.4 }], night: ['#4a2f7a', { pat: 'cloth' }], deep: ['#2a1a52', { pat: 'cloth' }], silk: ['#e9e2f6', { pat: 'cloth' }], gold: ['#f6cf68', { pat: 'metal', rough: 0.2, metal: 0.92 }],
    moon: ['#e0cd98', { pat: 'skin', rough: 0.55, glow: 0.1 }], crater: ['#a08a58', { pat: 'skin', rough: 0.6 }], rim: ['#ffe7a6', { glow: 0.36 }], star: ['#ffe9a0', { glow: 1 }], blade: ['#e8eeff', { pat: 'metal', rough: 0.12, metal: 0.8, glow: 0.18 }], leather: ['#6a4468', { pat: 'leather' }], white: ['#fbf8ff', {}], eye: ['#8a6cff', { glow: 0.4, rough: 0.1 }], lips: ['#b86478', {}], brow: ['#c8cce4', { pat: 'fur' }], team: ['#ffffff', { pat: 'team' }],
  });
  const UP = 19; // her feet stand on the moon
  humanoid(m, { hip: 60 + UP, torso: 39, neck: 5, shoulder: 13, upper: 22, fore: 22, hipW: 7, lean: 2, foot: 6 + UP });
  m.bone('moon', 'root', [0, 20, 0]);
  chain(m, 'hair', 'head', [[0, 138, -6], [0, 134, -20], [0, 122, -32], [0, 106, -40]]);
  chain(m, 'cape', 'chest', [[0, 114, -6], [0, 98, -12], [0, 80, -17], [0, 62, -21]]);
  const [A, E, H, S, F] = ['armL', 'foreL', 'handL', 'shinL', 'footL'].map((j) => m.j(j));

  // --- the moon: a crescent that lies like a boat, horns up in front and behind. Thick below, sharp at both ends
  const [R, r, d, Y] = [61, 59, 21, 58];
  const reach = Math.acos((R * R - r * r + d * d) / (2 * d) / R); // where the two circles meet
  const rim = around(33, (q) => [q, hypot(sin(q) * R, cos(q) * R - d)], reach, PI * 2 - reach); // angle, distance to the middle of the bite
  const at = (q, h, x) => [x, Y + cos(q) * h, sin(q) * h]; // on the moon: angle, height above the middle, sideways
  const thick = rim.map(([q]) => max(0.3, (R - inner(q, r, d)) / 2));
  m.geo({ mat: 'moon', bone: 'moon', color: (u) => (abs(u - 0.5) > 0.36 ? 'rim' : 'moon') }, strand(rim.map(([q], i) => at(q, R - thick[i], 0)), thick, { sides: 18, flat: 0.92, up: [1, 0, 0], n: 44, crease: 80 }));
  for (let i = 0; i < 26; i++) {
    const q = PI - 1.25 + rnd(i) * 2.5; // craters on both sides
    const s = i % 2 ? 1 : -1;
    const t = (R - inner(q, r, d)) / 2;
    const y = (rnd(i + 40) - 0.62) * 1.1; // up and down the side, -1..1
    const c = (1.2 + rnd(i + 80) ** 2 * 4) * min(1, t / 9);
    m.geo({ mat: 'crater', bone: 'moon' }, place(turned([0, 0.1, c * 0.6, 0.2, c * 0.82, 0.8, c, 0.1], 12, { crease: 40 }), { at: at(q, R - t + y * t, s * t * 0.92 * Math.sqrt(1 - y * y) - s * 0.2), rot: [0, 0, -90 * s] }));
  }
  m.geo({ mat: 'team', bone: 'moon' }, ...[1, -1].map((s) => blade([[s * 4, 58, -54], [s * 7, 47, -66], [s * 6, 38, -80], [s * 11, 30, -92]], [2, 3.8, 4.4, 2.6], 0.8, { up: [0, 1, 0.3], n: 10 })));
  m.geo({ mat: 'gold', bone: 'moon' }, ...[1, -1].map((s) => hoop(at(PI - s * 1.24, R - 4.6, 0), 5.2, 1.4, { rot: [s * 71, 0, 0], segs: 18 })));
  m.geo({ mat: 'star', bone: 'moon' }, ...[1, -1].map((s) => bead(at(s * (reach - 0.05), R + 0.6, 0), 2.2, 8)));

  // --- the rider
  m.piece('body', 0.95, 4600);
  torso(m, { mat: 'night', chest: [12, 12.4, 9], waist: [8, 11, 7.2], hips: [11.4, 9, 9.6], neck: 4.2, pecs: 4 });
  arms(m, { mat: 'skin', r: [5.4, 4.6, 3.8, 4.2, 3] });
  fists(m, { mat: 'skin', s: 0.84 });
  legs(m, { mat: 'deep', r: [7.8, 7, 5.2, 5.2, 3.6] });
  boots(m, { mat: 'leather', cuff: 'silk', w: 5, len: 12, h: 0.72, r: 5.6 });
  // boots() puts the sole on the ground; hers belongs on the moon
  const soles = m.pieces.at(-1).parts.find((p) => p.shapes.length === 2 && p.shapes[0].bone === 'footL' && p.shapes[0].c[1] < 4);
  if (soles) m.pieces.at(-1).parts.splice(m.pieces.at(-1).parts.indexOf(soles), 1);
  m.over('torso', 'skin', 0.4, half(box([0, 121, 6], [11, 7, 14], 3), [0, 118, 0], [0, -1, 0.3]));
  for (const s of [1, -1]) m.geo({ mat: 'gold', bone: 'chest' }, strand([[s * 11, 116, 4], [s * 6, 109, 11], [0, 104.6, 12.4]], [0.8, 0.9], { sides: 6, n: 8 }));
  m.geo({ mat: 'rim', bone: 'chest' }, place(slab(crescent(4.4, 3.8, 2, 10), 0.8, { edge: 0.4 }), { at: [0, 105, 13.2] }));
  m.part({ mat: 'night', sym: true }, [['foreL', band(E, H, 0.36, 0.92, 4.8, 4.4, 1)]]);
  m.geo({ mat: 'gold', bone: 'foreL', sym: true }, cuff(E, H, 0.36, 4.9, 0.8, 0.7, 14), cuff(E, H, 0.92, 4.6, 0.8, 0.7, 14));
  m.geo({ mat: 'gold', bone: 'armL', sym: true }, cuff(A, E, 0.5, 5.2, 1.2, 0.7, 14));

  // --- the dress: short in front, long behind, the phases of the moon along the hem
  const long = (a) => 1 - 0.5 * max(0, cos(a)) ** 0.7;
  const top = 84;
  m.geo({ mat: 'night', weights: (u, v, p) => { const s = min(1, max(0, p[0] / 14 + 0.5)); const k = v * 0.7; return { hips: 1 - k, legL: k * s, legR: k * (1 - s) }; }, color: (u, v) => (v > 0.95 ? 'gold' : v > 0.78 ? 'deep' : 'night') }, sheet(64, 12, (u, v) => {
    const a = u * PI * 2;
    const w = 1 + sin(a * 9) * 0.05 * v;
    return [sin(a) * (10.4 + v * 12) * w, top - v * 40 * long(a), cos(a) * (9 + v * 11.4) * w - v * (1 - cos(a)) * 5];
  }, 1, { closed: true, crease: 60 }));
  around(9, (a, i) => {
    const v = 0.86;
    const p = [sin(a) * (10.4 + v * 12) * 1.05, top - v * 40 * long(a), cos(a) * (9 + v * 11.4) * 1.05 - v * (1 - cos(a)) * 5];
    const phase = i % 5;
    const shape = phase === 2 ? around(14, (q) => [sin(q) * 2.7, cos(q) * 2.7]).flat() : crescent(2.7, phase % 2 ? 3.6 : 2.3, phase % 2 ? 2.4 : 1.3, 9);
    m.geo({ mat: 'rim', bone: cos(a) < -0.2 ? 'hips' : p[0] > 0 ? 'legL' : 'legR' }, place(place(slab(shape, 0.5, { edge: 0.2 }), { rot: [0, 0, phase > 2 ? 90 : -90] }), { at: p, rot: [-14, (a * 180) / PI, 0] }));
  });
  for (let i = 0; i < 30; i++) { const a = i * 2.4; const v = 0.15 + rnd(i + 7) * 0.55; m.geo({ mat: 'star', bone: 'hips' }, bead([sin(a) * (10.8 + v * 12.4), top - v * 40 * long(a), cos(a) * (9.4 + v * 11.8) - v * (1 - cos(a)) * 5], 0.4 + rnd(i) * 0.4, 5)); }
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 84.4, 0.2], 10.2, 1.1, { s: [1, 1, 0.88] }));
  m.geo({ mat: 'team', bone: 'hips' }, place(turned([9.2, 3, 10.6, 2, 10.8, -1.6, 10, -2.6], 24), { at: [0, 87.4, 0.2], s: [1, 1, 0.88] }));
  // two wings of a cloak that trail behind her
  m.geo({ mat: 'silk', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.94 || abs(u - 0.5) < 0.03 ? 'gold' : v > 0.6 ? (sin(u * 60) > 0.5 && v > 0.8 ? 'night' : 'silk') : 'silk') }, sheet(22, 11, (u, v) => {
    const a = (u - 0.5) * (2.2 + v * 0.2);
    const split = max(0, v - 0.45) * (abs(u - 0.5) < 0.04 ? 34 : 0);
    return [sin(a) * (11 + v * 13), 114 - v * 56 + split + abs(u - 0.5) * v * 14, -1 - cos(a) * (8 + v * 5) - v * 15 + sin(u * 25) * 1.2 * v];
  }, 0.9));
  // a moon on each shoulder
  for (const s of [1, -1]) {
    const p = add(m.j(s > 0 ? 'armL' : 'armR'), s * 2.4, 4.4, 0);
    m.geo({ mat: 'gold', bone: s > 0 ? 'padL' : 'padR' }, place(slab(crescent(9.4, 8.2, 4.4, 14), 1.5, { edge: 1.2 }), { at: add(p, 0, 1.6, 0), rot: [0, 0, s * -22] }));
    m.geo({ mat: 'rim', bone: s > 0 ? 'padL' : 'padR' }, bead(add(p, s * 0.6, 3.4, 0), 3, 12));
  }

  // --- the head
  m.piece('head', 0.7, 3400);
  const h = m.j('head');
  face(m, { skin: 'skin', lips: 'lips', brow: 'brow', jaw: 0.86, nose: 0.8, s: 0.96 });
  m.part({ mat: 'hair', k: 3, detail: 1.2 }, [['head', half(ell(add(h, 0, 9.6, -1.4), [9.4, 10.8, 10.4]), add(h, 0, 11, 3.4), [0, -0.5, 1])], ['head', ell(add(h, 7.4, 4, 0.6), [2, 7, 4])], ['head', ell(add(h, -7.4, 4, 0.6), [2, 7, 4])]]);
  // a fringe, and strands beside the face
  for (const s of [1, -1]) m.geo({ mat: 'hair', bone: 'head', color: (u, v) => (v > 0.8 ? 'shade' : 'hair') }, blade([add(h, s * 1, 19.6, 4), add(h, s * 6, 17, 9), add(h, s * 8.8, 9, 7.4), add(h, s * 9, 1, 5)], [2, 3.4, 2.8, 0.3], 1.6, { up: [s, 0.4, 1], n: 8 }), blade([add(h, s * 8, 10, 2), add(h, s * 10, 0, 4), add(h, s * 9, -11, 5), add(h, s * 11, -20, 3)], [2, 2.8, 2.2, 0.2], 1.4, { up: [s, 0, 0.6], n: 8 }));
  // the long tail of hair
  const knot = [[0, 13, -9], [0, 13, -20], [0, 3, -31], [0, -12, -39], [0, -30, -46]].map((p) => add(h, ...p));
  m.geo({ mat: 'gold', bone: 'head' }, place(turned([3.6, 2.4, 5, 1.6, 5, -1.6, 3.6, -2.4], 14), { at: add(h, 0, 13.4, -11), rot: [84, 0, 0] }));
  for (const [x, y, w, c] of [[0, 0, 5.4, 'hair'], [4, -1.5, 4.2, 'hair'], [-4, -1.5, 4.2, 'hair'], [2, 3, 4, 'shade'], [-2.4, 3, 4, 'shade'], [0, -4, 4, 'shade']]) m.geo({ mat: c, weights: (u, v) => chainWeights('hair', 4, v, 'head') }, blade(knot.map((p, i) => add(p, x * min(1, i * 0.6) * (i === 4 ? 1.7 : 1.1), y * min(1, i * 0.5), 0)), [w * 0.5, w, w * 1.1, w * 0.8, 0.3], w * 0.6, { up: [0, 1, 0.2], n: 18 }));
  // the headdress: a crescent that stands above her brow like two horns
  m.geo({ mat: 'gold', bone: 'head' }, place(hoop([0, 0, 0], 9.9, 0.8, { segs: 24 }), { at: add(h, 0, 13.6, -0.6), rot: [-10, 0, 0] }));
  m.geo({ mat: 'rim', bone: 'head' }, place(slab(crescent(13, 11.6, 6.4, 20), 1.1, { edge: 0.9 }), { at: add(h, 0, 26, 6.4), rot: [-8, 0, 0] }));
  m.geo({ mat: 'star', bone: 'head' }, bead(add(h, 0, 15, 9.8), 1.7, 8), bead(add(h, 0, 27, 6.2), 2, 9));

  // --- a small moon for each hand: a crescent with an edge, held by its grip
  for (const side of ['L', 'R']) {
    const w = m.j(`weapon${side}`);
    const at = (y, z) => add(w, 0, y, z);
    m.geo({ mat: 'blade', bone: `weapon${side}`, color: (u) => (u < 0.5 ? 'rim' : 'blade') }, place(place(slab(crescent(19, 16.4, 8.6, 20), 1.1, { edge: 2 }), { rot: [0, 0, 90] }), { at: at(0, 6), rot: [0, -90, 0] }));
    m.geo({ mat: 'leather', bone: `weapon${side}` }, strand([at(-9, 0), at(9, 0)], [1.5, 1.5], { sides: 7, n: 2, up: [0, 0, 1] }));
    m.geo({ mat: 'gold', bone: `weapon${side}` }, bead(at(-10.4, 0.4), 2, 8), bead(at(10.4, 0.4), 2, 8));
  }
  Object.assign(m.info, { stance: 'moon', ride: 1, tip: add(m.j('weaponR'), 0, 0, 24), top: 160, float: 9, show: 0.95, light: [255, 226, 150], lightY: 30 });
  return m;
}
