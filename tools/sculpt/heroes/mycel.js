// Necrophos: a pale abbess whose habit is a mushroom. A wide spotted cap with a veil of threads, a robe pleated like gills,
// shelves of fungus on her shoulders and a root for a staff.
import { add, arms, around, bead, boots, cuff, face, fists, hoop, legs, seg, skirt, torso } from '../anatomy.js';
import { aim, blade, place, sheet, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { box, cap, cyl, ell, half, tube } from '../sdf.js';

const { sin, cos, PI } = Math;

export default function mycel() {
  const m = new Model('mycel', { height: 150, dark: 0.74 });
  m.materials({
    skin: ['#d9cdbf', { pat: 'skin', rough: 0.5 }], robe: ['#8d6fb4', { pat: 'cloth' }], deep: ['#54407a', { pat: 'cloth' }], gill: ['#e9dcea', { pat: 'cloth' }], cream: ['#efe5cc', { pat: 'cloth' }], moss: ['#3f8a82', { pat: 'cloth' }], pine: ['#27605c', { pat: 'cloth' }],
    cap: ['#a95fae', { pat: 'skin', rough: 0.42 }], dusk: ['#7a3f8c', { pat: 'skin', rough: 0.45 }], spot: ['#f6ecd6', { pat: 'skin', rough: 0.6 }], stem: ['#eadfc6', { pat: 'skin', rough: 0.6 }], shelf: ['#c99a5e', { pat: 'wood' }], root: ['#6b5140', { pat: 'wood' }], gold: ['#d8b35a', { pat: 'metal', rough: 0.3, metal: 0.9 }],
    glow: ['#7ff5dc', { glow: 0.85 }], eye: ['#7ff5dc', { glow: 0.9 }], white: ['#e8f7f0', {}], lips: ['#a5748c', {}], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 62, torso: 42, neck: 5, shoulder: 14, upper: 23, fore: 23, hipW: 7.5, lean: 2 });
  chain(m, 'cape', 'chest', [[0, 100, -8], [0, 77, -15], [0, 51, -20], [0, 25, -24]]);
  const [A, E, H] = ['armL', 'foreL', 'handL'].map((j) => m.j(j));

  m.piece('body', 1.05, 4600);
  torso(m, { mat: 'robe', chest: [13, 13.4, 9.6], waist: [9.6, 11, 8], hips: [12.4, 9, 10.4], neck: 4.6, pecs: 3 });
  arms(m, { mat: 'robe', r: [6.4, 5, 4.4, 4.6, 3.4] });
  fists(m, { mat: 'skin', s: 0.88 });
  legs(m, { mat: 'deep', r: [7, 6, 5, 5.2, 3.8] });
  boots(m, { mat: 'root', cuff: 'deep', w: 5.4, len: 12, h: 0.5, r: 5.8 });
  m.over('torso', 'deep', 1, half(box([0, 80, 12], [4.4, 18, 12], 1.6), [0, 80, 4], [0, 0, -1]));
  m.over('torso', 'cream', 1.6, half(box([0, 98, 0], [20, 9, 20], 3), [0, 92, 0], [0, -1, 0.5]));
  // bell sleeves lined with gills
  m.part({ mat: 'robe', sym: true, k: 1.6 }, [['foreL', cyl(seg(E, H, 0.1), seg(E, H, 0.93), 5, 9.8, 1)]]);
  m.geo({ mat: 'gill', bone: 'foreL', sym: true }, cuff(E, H, 0.9, 9.8, 1.6, 1.2, 20), cuff(E, H, 0.2, 5.6, 1, 0.8));
  for (let i = 0; i < 5; i++) m.geo({ mat: 'glow', bone: 'foreL', sym: true }, bead(add(seg(E, H, 0.9), cos(i * 1.26) * 7.6, cos(i * 1.26) * 7, sin(i * 1.26) * 10.4), 0.9, 6));

  // the robe: pleats like the underside of a cap, and the torn ring of a mushroom around her waist
  const N = 19;
  skirt(m, { mat: 'robe', top: 63, bottom: 5, r0: [11.6, 10], r1: [25, 23], folds: N, amp: 2.4, segs: N * 4, rows: 9, flare: 1.2 });
  const pleats = m.meshes.at(-1);
  pleats.color = (u, v) => (v > 0.93 ? 'pine' : sin(u * PI * 2 * N) > 0.3 ? 'gill' : 'robe');
  m.geo({ mat: 'cream', bone: 'hips', color: (u, v) => (v > 0.8 ? 'cap' : v > 0.6 ? 'spot' : 'cream') }, turned([10.6, 70, 12.6, 67, 16, 63.6, 20, 58.6, 22.4, 52.6, 21.6, 51.6, 18, 56.4, 13, 61], 44, { crease: 70, wave: (a, v) => 1 + sin(a * 11) * 0.05 * v + sin(a * 4 + 1) * 0.05 * v }));
  m.geo({ mat: 'glow', bone: 'hips' }, ...around(11, (a) => bead([sin(a) * 20.6, 56.4, cos(a) * 20.6], 1, 6)));
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 69.4, 0.2], 10.6, 1));
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.93 || u < 0.12 || u > 0.88 ? 'gold' : 'team') }, sheet(4, 9, (u, v) => [(u - 0.5) * (8 + v * 2), 68 - v * 52 - (0.5 - Math.abs(u - 0.5)) * v * 7, 12 + v * 14 + sin(Math.min(1, v * 2) * PI) * 9], 0.9));

  // a mushroom from `at` to `to`; its cap looks along the stem
  const shroom = (bone, at, to, r, top = 'cap') => {
    const up = [0, 1, 2].map((i) => to[i] + (to[i] - at[i]));
    m.geo({ mat: 'stem', bone }, strand([at, seg(at, to, 0.55), to], [r * 0.36, r * 0.26, r * 0.32], { sides: 7, n: 4 }));
    m.geo({ mat: top, bone, color: (u, v) => (v > 0.72 ? 'glow' : top) }, aim(turned([0, 0.72, 0.42, 0.62, 0.8, 0.3, 1, -0.1, 0.92, -0.26, 0.4, -0.06, 0.2, -0.1].map((v) => v * r), 14, { crease: 55 }), to, up));
    const [x, z] = [r * 0.5, r * 0.44];
    m.geo({ mat: 'spot', bone }, ...[[x, z], [-x * 0.8, z * 0.9], [x * 0.2, -z * 1.2]].map(([a, b]) => aim(place(turned([0, 0.3, 0.8, 0.1, 1, -0.4], 7), { at: [a, r * 0.55, b], s: r * 0.17 }), to, up)));
  };
  // shelves of fungus on her shoulders: half discs with rings, one above the other
  for (const [dx, dy, r, turn] of [[1, 5, 9.4, 0.2], [4.4, 0.4, 11.4, -0.25], [7, -4.6, 10, 0.3]]) {
    m.geo({ mat: 'shelf', bone: 'padL', sym: true, color: (u, v) => (v < 0.3 ? 'pine' : v < 0.44 ? 'moss' : v < 0.56 ? 'shelf' : v < 0.72 ? 'spot' : 'gill') }, place(turned([0, 1.8, 4, 2, 7.4, 1.5, 9.6, 0.5, 10, -0.6, 8, -1.6, 0, -2.6].map((v, i) => (i % 2 ? v : (v * r) / 10)), 16, { crease: 40, wave: (a, v) => 1 + sin(a * 5 + dx) * 0.06 * v }), { at: add(A, dx, dy, turn * 5), rot: [turn * 24, 0, -24] }));
  }
  shroom('padL', add(A, 2, 5, -4), add(A, 5, 17, -7), 5.4);
  shroom('padL', add(A, 0, 5, 3), add(A, 1.6, 13, 5), 3.8, 'dusk');
  shroom('padR', add(m.j('armR'), 0, 5, -2), add(m.j('armR'), -3, 14, -4), 4.4, 'dusk');

  // the head: a calm pale face in a wimple, under the cap
  m.piece('head', 0.75, 3000);
  const h = m.j('head');
  face(m, { skin: 'skin', lips: 'lips', brow: 'deep', jaw: 0.92, nose: 0.9, ears: 0 });
  m.part({ mat: 'cream', k: 2.4 }, [['head', half(ell(add(h, 0, 8.6, -1), [10.2, 11, 10.6]), add(h, 0, 9, 4.6), [0, -0.35, 1])], ['head', ell(add(h, 7.8, 2.4, 0.6), [2.6, 8.4, 6.4])], ['head', ell(add(h, -7.8, 2.4, 0.6), [2.6, 8.4, 6.4])], ['neck', tube([add(h, 7, -5, 3), add(h, 0, -8.4, 6.6), add(h, -7, -5, 3)], [3.4, 3.6, 3.4], 0.6)], ['neck', cap(add(h, 0, -5, -2), add(h, 0, -11, -1), 8, 9)]]);
  const C = { at: add(h, 0, 12, -2.4), rot: [-13, 0, 3] };
  const wave = (a, v) => 1 + (sin(a * 3 + 1) * 0.035 + sin(a * 7) * 0.02) * v;
  m.geo({ mat: 'cap', bone: 'head', color: (u, v) => (v < 0.24 ? 'dusk' : v > 0.9 ? 'spot' : 'cap') }, place(turned([0, 21, 5, 20.4, 11, 18, 17, 13.2, 21.4, 7, 23.4, 1.4, 22.8, -1], 34, { crease: 70, wave }), C));
  const under = place(turned([22.8, -1, 18, 2.4, 12, 4, 8, 4], 60, { crease: 8, wave }), C);
  m.geo({ mat: 'gill', bone: 'head', color: (u) => (Math.round(u * 60) % 2 ? 'gill' : 'dusk') }, under);
  for (const [a, b, r] of [[0.3, 0.72, 2.6], [1.3, 0.5, 2.1], [2.2, 0.8, 2.8], [3.3, 0.55, 2.4], [4.2, 0.76, 2.2], [5.2, 0.55, 2.7], [0.9, 1.1, 2.2], [2.9, 1.16, 2.4], [4.8, 1.12, 1.8], [5.9, 0.36, 1.6], [1.8, 0.26, 1.7], [3.8, 0.24, 1.6]]) {
    const n = [sin(a) * cos(b), sin(b), cos(a) * cos(b)];
    const q = [n[0] * 22.6, n[1] * 20.6, n[2] * 22.6];
    m.geo({ mat: 'spot', bone: 'head' }, place(aim(turned([0, 0.6, 0.7, 0.42, 1, -0.1, 1, -0.6].map((v) => v * r), 8, { crease: 60 }), seg([0, 0, 0], q, 0.955), [q[0] * 2, q[1] * 2.3, q[2] * 2]), C));
  }
  // a veil of threads hangs from the rim, except in front of her face
  around(25, (a, i) => {
    const p = [sin(a) * 21, 11 - 1.4, cos(a) * 20.4 - 2.4];
    const l = 12 + ((i * 7) % 5) * 4 + Math.max(0, -cos(a)) * 12;
    const q = [p[0] * 0.98, p[1] - l, p[2] * 0.96 - 1];
    m.geo({ mat: 'gill', weights: (u, v) => ({ head: 1 - v * 0.5, chest: v * 0.5 }) }, blade([add(h, ...p), add(h, ...seg(p, q, 0.5)), add(h, ...q)], [0.8, 1, 0.5], 0.5, { up: [sin(a), 0, cos(a)], n: 4 }));
    if (i % 2) m.geo({ mat: 'glow', weights: () => ({ head: 0.5, chest: 0.5 }) }, bead(add(h, ...q), 0.9, 6));
  }, 0.95, PI * 2 - 0.95);

  // the cloak: moss, with a hem of cream
  m.geo({ mat: 'moss', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.93 || u < 0.05 || u > 0.95 ? 'cream' : v > 0.8 ? 'pine' : 'moss') }, sheet(18, 12, (u, v) => {
    const a = (u - 0.5) * (2.9 - v * 0.8);
    return [sin(a) * (13.6 + v * 13), 101 - v * 84 - Math.abs(u - 0.5) * 6 * (1 - v) + (v > 0.99 ? sin(u * 30) * 2.4 : 0), 1 - cos(a) * (11 + v * 8) - v * 7 + sin(u * 25) * 1.5 * v];
  }, 1.1));
  m.geo({ mat: 'gold', bone: 'chest', sym: true }, place(turned([0, 2, 2, 1.6, 3, 0, 2, -1, 0, -1.2], 10), { at: [9.4, 97.6, 8.6], rot: [70, 0, -14] }));

  // the staff: a root that has begun to sprout. It lies along z here, -y is its front
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'root', bone: 'weaponR' }, strand([on(0, 0, -58), on(1.2, 1, -38), on(-0.8, -0.8, -18), on(0, 0, 0), on(1, 0.8, 20), on(-0.6, 0, 38), on(2.4, 3, 52), on(9, 4, 60), on(13, 1, 55), on(10, -2, 49)], [1.4, 2, 2, 2.2, 2.3, 2.7, 2.6, 2.1, 1.5, 0.4], { sides: 7, n: 30 }));
  m.geo({ mat: 'root', bone: 'weaponR' }, strand([on(-0.6, 0, 34), on(-7, -2, 44), on(-9.6, -1, 54)], [1.8, 1.5, 0.6], { sides: 6, n: 7 }), strand([on(0, 0, -54), on(4, 1, -62), on(5, 3, -68)], [1.2, 0.9, 0.2], { sides: 5, n: 4 }), strand([on(0, 0, -54), on(-4, -1, -61), on(-6, -2, -66)], [1.2, 0.9, 0.2], { sides: 5, n: 4 }));
  m.geo({ mat: 'moss', bone: 'weaponR' }, strand([on(0, 0, -9), on(0, 0, 9)], [2.9, 2.9], { sides: 8, n: 2 }));
  shroom('weaponR', on(0, -1, 44), on(-1, -2.6, 64), 10.4);
  shroom('weaponR', on(1, -1, 38), on(8, -7, 47), 5.8, 'dusk');
  shroom('weaponR', on(-6, -2, 44), on(-11, -4, 55), 5, 'dusk');
  shroom('weaponR', on(0, 1, 26), on(-5, 5, 31), 3.6);
  Object.assign(m.info, { stance: 'staff', tip: on(-1, -3, 66), top: 146, stride: 0.8 });
  return m;
}
