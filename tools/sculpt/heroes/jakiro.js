// Jakiro: one drake, two minds. His left half has never thawed: pale scales, a crest of ice, a wing like a frozen window. His right half has never
// gone out: charred scales with a glow in the cracks, black horns, a mane of flames. Each head is sure that the body is his.
import { add, around, bead, hoop, seg } from '../anatomy.js';
import { blade, place, shard, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain } from '../model.js';
import { ball, cap, ell, rough, tube } from '../sdf.js';

const { sin, cos, PI, abs, max, min } = Math;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * min(1, max(0, t)));
/** Which half a point belongs to: the border runs down the middle, but not in a straight line. Positive on the cold side. */
const side = (x, y, z) => x - 2.2 * sin(y * 0.42 + z * 0.3) - 1.3 * sin(z * 0.7 - y * 0.2);

export default function jakiro() {
  const m = new Model('jakiro', { height: 126, dark: 0.74 });
  m.materials({
    ice: ['#8fcbea', { pat: 'scales', rough: 0.26 }], deep: ['#3f86c4', { pat: 'scales', rough: 0.28 }], frost: ['#eefaff', { pat: 'scales', rough: 0.3 }], shard: ['#a8e8ff', { pat: 'crystal', glow: 0.34, rough: 0.08 }], pane: ['#7fd0f4', { pat: 'crystal', glow: 0.12, rough: 0.12 }], rime: ['#f4fdff', { rough: 0.3, glow: 0.12 }], coldeye: ['#8ff6ff', { glow: 1 }], coldmouth: ['#2f5f9c', { rough: 0.2 }],
    ember: ['#b03020', { pat: 'scales', rough: 0.36 }], char: ['#3c2224', { pat: 'scales', rough: 0.5 }], crack: ['#5a2018', { pat: 'magma', rough: 0.6 }], amber: ['#f0a04a', { pat: 'scales', rough: 0.4 }], flame: ['#ff6a14', { glow: 0.62 }], spark: ['#ffb83a', { glow: 0.72 }], skin: ['#7a1c1a', { pat: 'skin', rough: 0.45 }], hem: ['#ff8a2a', { glow: 0.7 }], hoteye: ['#ffd84a', { glow: 1 }], hotmouth: ['#ff5a14', { glow: 0.55, rough: 0.3 }],
    horn: ['#2c2428', { pat: 'bone', rough: 0.35 }], claw: ['#211a1e', { rough: 0.3 }], glaze: ['#d8f4ff', { rough: 0.1, glow: 0.1 }], tooth: ['#fff8e8', { pat: 'bone', rough: 0.2 }], gold: ['#e6b54a', { pat: 'metal', rough: 0.26, metal: 0.92 }], team: ['#ffffff', { pat: 'team' }],
  });
  // --- bones: four legs, two necks, two wings, one tail. 'neck' and 'head' are where the middle of both would be: spells aim there
  const both = (name, parent, [x, y, z]) => { for (const [s, k] of [['L', 1], ['R', -1]]) m.bone(name.replace('*', s), parent.replace('*', s), [x * k, y, z]); };
  m.bone('root', null, [0, 0, 0]);
  m.bone('hips', 'root', [0, 42, -20]);
  m.bone('spine', 'hips', [0, 50, -6]);
  m.bone('chest', 'spine', [0, 60, 9]);
  m.bone('neck', 'chest', [0, 74, 16]);
  m.bone('head', 'neck', [0, 108, 26]);
  both('neck*', 'chest', [7, 71, 14]);
  both('throat*', 'neck*', [14, 89, 21]);
  both('head*', 'throat*', [19, 107, 27]);
  both('jaw*', 'head*', [19, 104, 32]);
  both('leg*', 'hips', [12, 40, -20]);
  both('shin*', 'leg*', [17, 24, -12]);
  both('foot*', 'shin*', [17, 6, -21]);
  both('fleg*', 'chest', [13, 56, 12]);
  both('fshin*', 'fleg*', [17, 31, 7]);
  both('ffoot*', 'fshin*', [17, 6, 14]);
  both('wing*1', 'chest', [10, 72, -1]);
  both('wing*2', 'wing*1', [33, 103, -12]);
  both('wing*3', 'wing*2', [52, 92, -37]);
  chain(m, 'tail', 'hips', [[0, 38, -34], [3, 30, -49], [9, 22, -62], [18, 14, -71], [29, 10, -75]]);
  m.info.rig = 'drake';
  // darker on the back, paler below; the hot side glows from below like coal
  m.tone = (p, n, q) => {
    if (q.name === 'ice') return mix(mix(q.c, [0.2, 0.46, 0.76], n[1] * 0.62 - 0.1), [0.86, 0.96, 1], -n[1] * 0.5);
    if (q.name === 'ember') return mix(mix(q.c, [0.24, 0.1, 0.11], n[1] * 0.75 - 0.12), [0.95, 0.42, 0.12], -n[1] * 0.45);
    return null;
  };

  // --- one skin
  m.piece('body', 1.2, 8200);
  const TAIL = [1, 2, 3, 4, 5].map((i) => m.j(`tail${i}`));
  const limbs = [1, -1].flatMap((k) => {
    const s = k > 0 ? 'L' : 'R';
    const at = ([x, y, z]) => [x * k, y, z];
    return [
      [`neck${s}`, cap(at([6.4, 69, 13]), at([14, 89, 21]), 9.6, 7.2)], [`throat${s}`, cap(at([14, 89, 21]), at([19, 106, 26]), 7.2, 6)],
      [`fleg${s}`, ell(at([13.6, 54, 11]), [8.4, 13, 9.6])], [`fleg${s}`, cap(at([14.6, 50, 11]), at([17, 31, 7]), 7.6, 5.6)], [`fshin${s}`, cap(at([17, 31, 7]), at([17, 9, 13]), 5.6, 4.6)], [`ffoot${s}`, ell(at([17.4, 4.8, 17]), [6.8, 4.8, 8.6])],
      [`leg${s}`, ell(at([13.6, 36, -19]), [10, 15.4, 13.4], [-18, 0, 0])], [`shin${s}`, tube([[17, 25, -11], [18, 16, -22], [17, 7, -21]].map(at), [6.8, 5, 4.6], 1)], [`foot${s}`, ell(at([17.4, 4.6, -15.6]), [6.6, 4.6, 8.8])],
    ];
  });
  m.part({ mat: 'ice', k: 7, soft: 6, name: 'trunk' }, [
    ['hips', ell([0, 42, -21], [15.4, 15, 16])], ['spine', ell([0, 49, -6], [15.4, 15.6, 16])], ['chest', ell([0, 57, 8], [16.6, 18.4, 15])], ['chest', ell([0, 67, 11], [14, 11, 10.6])],
    ...TAIL.map((p, i) => [`tail${i + 1}`, cap(p, TAIL[i + 1] ?? [40, 9, -74], [12.4, 9.4, 7, 5, 3.6][i], [9.4, 7, 5, 3.6, 2.4][i])]), ...limbs,
  ]);
  // the hot half, and where it glows through
  const bend = (z) => max(0, -46 - z) * 0.85; // the tail curls to the left, and the border with it
  m.paint('ember', { f: (x, y, z) => side(x - bend(z), y, z), c: [0, 60, -10], r: 300 }, { on: ['ice'] });
  for (const [x, y, z, r] of [[-22, 56, 10, [7, 12, 9]], [-23, 36, -18, [7, 13, 10]], [-13, 82, 26, [5, 13, 5]], [-9, 60, -12, [7, 8, 14]], [-20, 18, 12, [5, 10, 6]]]) m.paint('crack', rough(ell([x, y, z], r), 2.6, 5, x + z), { on: ['ember'] });

  // plates from the belly up both throats
  const plate = (bone, a, b, w, mat) => m.geo({ mat, bone, color: (u, v, p) => (bone === 'chest' || bone === 'spine' ? (side(...p) > 0 ? 'frost' : 'amber') : mat) }, strand([a, seg(add(a, 0, 0, 2.6), add(b, 0, 0, 2.6), 0.5), b], [w * 0.5, w, w * 0.5], { sides: 6, flat: 0.42, n: 12, up: [0, 1, 0.3] }));
  for (let i = 0; i < 8; i++) {
    const y = 40 + i * 4.3;
    const z = 8 + Math.sqrt(max(0, 1 - ((y - 58) / 21) ** 2)) * 15.4;
    plate(i < 2 ? 'spine' : 'chest', [-9.4, y + 1, z - 3], [9.4, y + 1, z - 3], 2.9, 'frost');
  }
  for (const k of [1, -1]) {
    const s = k > 0 ? 'L' : 'R';
    const mat = k > 0 ? 'frost' : 'amber';
    const line = [[7.4, 76, 23.6], [10.4, 81.6, 25.6], [13, 87, 27.6], [15, 92.4, 28.6], [16.6, 97.6, 30], [18, 102.4, 31]];
    line.forEach(([x, y, z], i) => plate(i < 3 ? `neck${s}` : `throat${s}`, [(x - 5.4 + i * 0.4) * k, y + 0.6, z - 3.4], [(x + 5.4 - i * 0.4) * k, y + 0.6, z - 3.4], 2.9 - i * 0.12, mat));
  }
  // claws
  for (const [k, mat] of [[1, 'glaze'], [-1, 'claw']]) {
    const s = k > 0 ? 'L' : 'R';
    for (const [b, z] of [[`ffoot${s}`, 23], [`foot${s}`, -9]]) m.geo({ mat, bone: b }, ...[-4.2, 0, 4.2].map((d) => strand([[(17.4 + d) * k, 5, z - 1 - abs(d) * 0.4], [(17.4 + d * 1.15) * k, 5.6, z + 4 - abs(d) * 0.4], [(17.4 + d * 1.25) * k, 0.8, z + 7.4 - abs(d) * 0.4]], [2, 1.7, 0.1], { sides: 6, n: 5 })));
  }

  // --- the ridge: ice to the left of the spine, embers to the right
  const crystal = (bone, p, l, r, rot, seed = l) => m.geo({ mat: 'shard', bone, color: (u, v) => (v < 0.2 ? 'deep' : 'shard') }, place(shard(l, r, { sides: 6, seed, cut: 0.6 }), { at: p, rot }));
  const fire = (bone, p, d, l, w) => m.geo({ mat: 'flame', bone, color: (u, v) => (v < 0.16 ? 'char' : v < 0.7 ? 'flame' : 'spark') }, blade([p, add(p, d[0] * l * 0.5, l * 0.42, d[2] * l * 0.5), add(p, d[0] * l * 0.86, l * 0.98, d[2] * l * 0.86)], [w, w * 0.92, 0.15], w * 0.5, { up: [1, 0, 0.01], n: 5 }));
  [['chest', 74, 0, 13], ['chest', 71, -7, 15], ['spine', 65.6, -14, 15], ['spine', 61, -21, 13], ['hips', 56, -29, 12]].forEach(([b, y, z, l], i) => {
    crystal(b, [4.4, y - 3, z], l, 3.4, [-34 - i * 4, 0, -14], i + 2);
    fire(b, [-4.4, y - 3, z - 2], [-0.24, 1, -0.5], l * 0.96, 3.4);
  });
  [[0.35, 47, -39, 'tail1', 9], [0.4, 38.6, -51, 'tail2', 8]].forEach(([, y, z, b, l], i) => { const x = i * 3; crystal(b, [x + 3, y - 2, z], l, 2.6, [-50, 0, -12], i + 9); fire(b, [x - 3, y - 2, z], [-0.2, 1, -0.6], l, 2.6); });
  // the end of the tail: a morning star of ice with an ember in it
  const end = [41, 9.6, -74];
  m.geo({ mat: 'flame', bone: 'tail5' }, bead(end, 4, 12));
  [[1, 0.1, 0.1], [0.5, 0.9, 0.2], [0.6, 0.2, -0.9], [0.6, 0.2, 0.9], [0.3, -0.5, 0.7], [0.4, 0.6, -0.7]].forEach((d, i) => m.geo({ mat: i % 2 ? 'shard' : 'deep', bone: 'tail5' }, blade([add(end, d[0] * 2, d[1] * 2, d[2] * 2), add(end, d[0] * 7, d[1] * 7, d[2] * 7), add(end, d[0] * 14, d[1] * 14, d[2] * 14)], [2.6, 3, 0.1], 2.4, { up: [d[1], -d[0], 0.3], n: 3 })));
  // crystals on the cold shoulder and thigh
  for (const [b, x, y, z, l, r, rx, rz] of [['flegL', 20, 62, 8, 13, 3.6, -10, -52], ['flegL', 21.4, 57, 13, 9, 2.8, 12, -66], ['flegL', 19, 65, 2, 10, 3, -30, -40], ['legL', 21, 46, -24, 10, 3, -26, -56], ['legL', 22, 41, -18, 7.6, 2.4, 0, -70]]) crystal(b, [x - 2, y - 2, z], l, r, [rx, 0, rz], x + z);

  // --- wings: arm, fingers, and what is stretched between them
  const [A, B, C] = ['wingL1', 'wingL2', 'wingL3'].map((n) => m.j(n));
  const tips = [[64, 62, -66], [50, 48, -70], [32, 42, -56]];
  const edge = [C, ...tips, [13, 50, -22]];
  const flip = (p, k) => [p[0] * k, p[1], p[2]];
  for (const [k, bone, thumb, web, rim] of [[1, 'deep', 'glaze', 'pane', 'rime'], [-1, 'char', 'horn', 'skin', 'hem']]) {
    const s = k > 0 ? 'L' : 'R';
    const W = (n) => `wing${s}${n}`;
    const P = (l) => l.map((p) => flip(p, k));
    m.geo({ mat: bone, bone: W(1) }, strand(P([add(A, -3, -3, 1), seg(A, B, 0.5), B]), [5.4, 4, 3.2], { sides: 8, n: 6 }));
    m.geo({ mat: bone, bone: W(2) }, strand(P([B, add(seg(B, C, 0.5), 3, 2.6, 0), C]), [3.2, 2.5, 2], { sides: 8, n: 6 }));
    m.geo({ mat: thumb, bone: W(2) }, strand(P([B, add(B, 2, 7, 2), add(B, 7, 10, 9)]), [2.1, 1.5, 0.1], { sides: 6, n: 5 }));
    tips.forEach((t, i) => m.geo({ mat: bone, color: (u, v) => (v > 0.9 ? thumb : bone), weights: (u, v) => (i ? { [W(2)]: 1 - v * 0.5, [W(3)]: v * 0.5 } : { [W(3)]: 1 }) }, strand(P([i ? B : C, add(seg(i ? B : C, t, 0.5), 2, 2.4, 0), t]), [2, 1.5, 0.3], { sides: 6, n: 6 })));
    for (let i = 0; i < 4; i++) {
      m.geo({
        mat: web, color: (u, v) => (v > 0.9 ? rim : v < 0.12 ? bone : web),
        weights: (u, v, p) => { const q = min(1, max(0, (abs(p[0]) - 13) / 38)); return { [W(1)]: max(0, 1 - q * 1.7), [W(2)]: max(0, 1 - abs(q - 0.6) * 1.3), [W(3)]: max(0, q * 1.6 - 0.8) }; },
      }, sheet(8, 9, (u, v) => {
        const o = i === 0 ? seg(B, C, 0.2) : i === 3 ? seg(A, B, 0.35) : B;
        const r = seg(seg(o, edge[i], v), seg(i === 3 ? seg(A, B, 0.08) : o, edge[i + 1], v), u);
        const dip = sin(u * PI) * v;
        const torn = v > 0.99 ? (k > 0 ? abs(sin(u * PI * 3)) * 2.4 : abs(sin(u * 11 + i)) * 4.6) : 0; // icicles here, burnt holes there
        return flip([r[0] - dip * 2, r[1] + dip * 6 * (i === 0 ? 0.6 : 1) + torn * (k > 0 ? -1 : 1), r[2] + dip * 7], k);
      }, 0.8));
    }
  }

  // --- what somebody gave him who wanted to ride him once: a blanket, two collars, a medal that tries to be fair
  m.geo({ mat: 'team', weights: (u, v) => ({ spine: 1 - v * 0.7, hips: v * 0.7 }), color: (u, v) => (u < 0.08 || u > 0.92 || v < 0.1 || v > 0.9 ? 'gold' : 'team') }, sheet(18, 8, (u, v) => { const a = (u - 0.5) * 3.5; const z = -3 - v * 19; const c = 49.4 - v * 6; const r = 17.4 - abs(v - 0.4) * 1.4; return [sin(a) * r, c + cos(a) * r - (abs(a) > 1.4 ? (abs(a) - 1.4) * 8 : 0), z]; }, 1.4));
  for (const k of [1, -1]) {
    const s = k > 0 ? 'L' : 'R';
    m.geo({ mat: 'gold', bone: `neck${s}` }, place(turned([9, 2.6, 10.6, 2, 11.2, 0, 10.6, -2, 9, -2.6, 8.8, 0, 9, 2.6], 26, { crease: 40 }), { at: [9.6 * k, 78.4, 16.6], rot: [22, 0, -19 * k] }));
    m.geo({ mat: k > 0 ? 'shard' : 'flame', bone: `neck${s}` }, ...around(5, (a) => bead([9.6 * k + sin(a) * 10.8 * cos(0.33), 78.4 - cos(a) * 4.2 + sin(a) * 3.6 * -k, 16.6 + cos(a) * 10.2], 1.7, 8), -0.9, 0.9));
  }
  const Md = { at: [0, 68.6, 24.4], rot: [74, 0, 0] };
  m.geo({ mat: 'gold', bone: 'chest' }, place(turned([0, 1.4, 5.4, 1.6, 6.8, 1, 7.2, -0.6, 0, -1], 22, { crease: 40 }), Md), place(hoop([0, 0, 0], 5.6, 0.8, { segs: 22 }), { ...Md, at: [0, 69, 25.8] }));
  m.geo({ mat: 'shard', bone: 'chest' }, place(bead([0, 0, 0], 1, 10), { at: [1.9, 69.4, 26], s: [1.8, 3.4, 1.5] }));
  m.geo({ mat: 'flame', bone: 'chest' }, place(bead([0, 0, 0], 1, 10), { at: [-1.9, 69.4, 26], s: [1.8, 3.4, 1.5] }));
  m.geo({ mat: 'team', weights: (u, v) => ({ chest: 1 - v * 0.4, spine: v * 0.4 }), color: (u, v) => (v > 0.86 || u < 0.14 || u > 0.86 ? 'gold' : 'team') }, sheet(4, 8, (u, v) => [(u - 0.5) * (9 - v * 1), 62 - v * 25 - (0.5 - abs(u - 0.5)) * v * 6, 26.6 - v * 4 + sin(v * PI) * 1.6], 1));

  // --- the cold head: narrow, a crown of ice, a beard of icicles
  m.piece('heads', 0.8, 6200);
  const h = m.j('headL');
  m.part({ mat: 'ice', k: 3, detail: 1.5 }, [
    ['headL', ell(add(h, 0, 3, 2.6), [8.2, 7.4, 10])], ['headL', cap(add(h, 0, 2, 9), add(h, 0, 0.4, 24), 5.8, 3.5)], ['headL', ball(add(h, 2.2, 1.6, 25), 2)], ['headL', ball(add(h, -2.2, 1.6, 25), 2)], ['headL', ell(add(h, 5, 0.6, 4), [3.6, 4.4, 6])], ['headL', ell(add(h, -5, 0.6, 4), [3.6, 4.4, 6])],
    ['throatL', cap([15, 92, 22], add(h, 0, 1, 0), 7, 6.4)],
  ]);
  m.paint('deep', ell(add(h, 0, 9, 4), [4.4, 5, 15]), { on: ['ice'] });
  m.part({ mat: 'frost', k: 1.4, detail: 1.4 }, [['jawL', cap(add(h, 0, -4.6, 5), add(h, 0, -4.4, 22), 4.4, 2.5)], ['jawL', ell(add(h, 0, -4, 5), [6.2, 3, 6])]]);
  m.part({ mat: 'coldmouth', detail: 1.2 }, [['jawL', ell(add(h, 0, -2.4, 13), [3.6, 1.6, 10])]]);
  for (const s of [1, -1]) {
    m.geo({ mat: 'coldeye', bone: 'headL' }, place(bead([0, 0, 0], 1, 12), { at: add(h, s * 5.9, 4.6, 9.4), rot: [0, s * 24, s * 16], s: [1.7, 1.5, 2.9] }));
    m.geo({ mat: 'deep', bone: 'headL' }, blade([add(h, s * 3.8, 6, 15), add(h, s * 6.8, 7.8, 9), add(h, s * 9.4, 9.4, 0)], [1.4, 2.6, 0.3], 1.9, { up: [s * 0.5, 1, 0], n: 5 }));
    for (const [z, l] of [[21, 4.6], [17, 3.2], [13.4, 3]]) m.geo({ mat: 'rime', bone: 'headL' }, strand([add(h, s * (3.4 + (21 - z) * 0.22), -0.4, z), add(h, s * (3.5 + (21 - z) * 0.22), -0.6 - l, z + 0.7)], [1, 0.1], { sides: 5, n: 2 }));
    // cheeks like the vanes of an arrow
    m.geo({ mat: 'shard', bone: 'headL', color: (u, v) => (v < 0.25 ? 'deep' : 'shard') }, ...[[2, -1, 13, -10], [-1, 0, 11, -8]].map(([y, z, l, back]) => blade([add(h, s * 6.6, y, z), add(h, s * (6.6 + l * 0.5), y + 1.4, z + back * 0.5), add(h, s * (6 + l * 0.8), y + 3.4, z + back * 1.3)], [2.2, 2.7, 0.1], 1.5, { up: [0, 1, 0.2], n: 4 })));
  }
  for (const [x, y, z, l, r, rx, rz] of [[0, 8.6, 3, 19, 3.2, -38, 0], [3.6, 7.8, 0.6, 16, 2.8, -48, -20], [-3.6, 7.8, 0.6, 16, 2.8, -48, 20], [0, 6.6, -4, 14, 2.8, -66, 0], [0, 9, 9, 9, 2.2, -28, 0]]) crystal('headL', add(h, x, y - 1.6, z), l, r, [rx, 0, rz], l + x);
  for (const [z, l] of [[19, 6], [14, 9], [9, 7]]) m.geo({ mat: 'shard', bone: 'jawL' }, place(shard(l, 1.7, { sides: 5, seed: z, cut: 0.4 }), { at: add(h, 0, -5.6, z), rot: [168, 0, 0] }));
  // down the back of his neck
  for (const [b, x, y, z, l] of [['throatL', 17, 104, 19.4, 9], ['throatL', 15.4, 97.6, 17, 10], ['neckL', 13, 90.6, 14.4, 11], ['neckL', 10.4, 84, 11.4, 11]]) crystal(b, [x, y, z], l, 2.8, [-62, 0, -8], y);

  // --- the hot head: broad, horns that point forward, a jaw for breaking things
  const g = m.j('headR');
  m.part({ mat: 'ember', k: 3, detail: 1.5 }, [
    ['headR', ell(add(g, 0, 3, 2.4), [9.4, 7.6, 9.8])], ['headR', cap(add(g, 0, 2.2, 9), add(g, 0, 1.4, 20.4), 7, 5.2)], ['headR', ball(add(g, 3, 3.4, 23), 2.3)], ['headR', ball(add(g, -3, 3.4, 23), 2.3)], ['headR', cap(add(g, 3, 6.6, 12), add(g, 8.6, 8, 4), 2.8, 2.6)], ['headR', cap(add(g, -3, 6.6, 12), add(g, -8.6, 8, 4), 2.8, 2.6)],
    ['throatR', cap([-15, 92, 22], add(g, 0, 1, 0), 7, 6.8)],
  ]);
  m.paint('crack', rough(ell(add(g, 0, 8, -2), [8, 6, 8]), 2, 4, 3), { on: ['ember'] });
  m.paint('char', ell(add(g, 0, 6.4, 21), [7, 4.4, 6]), { on: ['ember'] });
  m.part({ mat: 'char', k: 1.6, detail: 1.4 }, [['jawR', cap(add(g, 0, -4.8, 5), add(g, 0, -4.6, 19.4), 6, 4.8)], ['jawR', ell(add(g, 0, -3.8, 4), [8, 3.6, 6])]]);
  m.part({ mat: 'hotmouth', detail: 1.2 }, [['jawR', ell(add(g, 0, -1.4, 12), [5.4, 1.8, 10])]]);
  for (const s of [1, -1]) {
    m.geo({ mat: 'hoteye', bone: 'headR' }, place(bead([0, 0, 0], 1, 12), { at: add(g, s * 6.7, 4.6, 8.8), rot: [0, s * 28, s * -20], s: [1.7, 1.7, 2.8] }));
    m.geo({ mat: 'horn', bone: 'headR', color: (u, v) => (v > 0.86 ? 'flame' : (v * 11) % 1 < 0.16 ? 'char' : 'horn') }, strand([add(g, s * 6.4, 7.6, -1), add(g, s * 14, 13, -6), add(g, s * 18.4, 21, -1), add(g, s * 16, 27.6, 9)], [4, 3.6, 2.5, 0.2], { sides: 9, n: 15 }), strand([add(g, s * 7.6, 2.4, -3), add(g, s * 14, 1.6, -7), add(g, s * 18, 4.6, -12)], [2.7, 1.9, 0.1], { sides: 7, n: 6 }));
    m.geo({ mat: 'tooth', bone: 'jawR' }, strand([add(g, s * 4.8, -3, 17.4), add(g, s * 6.4, 1, 19.4), add(g, s * 6, 5.4, 19)], [1.8, 1.5, 0.1], { sides: 6, n: 5 }), ...[12.4, 8.6].map((z) => strand([add(g, s * 5.6, -2.4, z), add(g, s * 6, 0.8, z + 0.4)], [1.2, 0.1], { sides: 5, n: 2 })));
    m.geo({ mat: 'tooth', bone: 'headR' }, strand([add(g, s * 3.2, -1.6, 20.4), add(g, s * 3.4, -5.6, 21.4)], [1.3, 0.1], { sides: 5, n: 2 }));
    m.geo({ mat: 'spark', bone: 'headR' }, bead(add(g, s * 3, 3.6, 25), 0.9, 6));
  }
  // a mane that never goes out
  const back = [[-19, 116, 23, 'headR'], [-18.6, 113, 18, 'headR'], [-17.4, 106, 18, 'throatR'], [-16, 99, 16, 'throatR'], [-13.4, 92, 13.4, 'neckR'], [-10.6, 85, 10, 'neckR'], [-8, 79, 6.4, 'neckR']];
  back.forEach(([x, y, z, b], i) => { for (const o of i < 1 ? [0] : [-3, 0.4, 3.6]) fire(b, [x + o, y - 1, z + 1], [o * 0.05, 1, -0.95], 10 + ((i * 2 + abs(o)) % 3) * 1.6, 2.9); });

  Object.assign(m.info, { mouths: [['headL', add(h, 0, -1, 25)], ['headR', add(g, 0, -0.6, 22)]], top: 132, show: 0.32, wide: 62, light: [255, 150, 90], lightY: 60 });
  return m;
}
