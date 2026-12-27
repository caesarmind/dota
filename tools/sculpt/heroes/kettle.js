// Techies: a small bent old woman in a dotted headscarf, goggles and oven gloves. A copper kettle simmers on her back,
// and she serves with a ladle that is longer than she is tall.
import { add, arms, around, band, bead, boots, cuff, face, fists, hoop, legs, skirt, torso } from '../anatomy.js';
import { aim, blade, place, sheet, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { ball, cap, cut, cyl, ell, half, tube } from '../sdf.js';

export default function kettle() {
  const m = new Model('kettle', { height: 114, dark: 0.74 });
  m.materials({
    skin: ['#dfae90', { pat: 'skin', rough: 0.55 }], cheek: ['#d58a74', { pat: 'skin', rough: 0.5 }], hair: ['#e6e1d8', { pat: 'fur', rough: 0.55 }], dress: ['#7c3f58', { pat: 'cloth' }], deep: ['#552a40', { pat: 'cloth' }], apron: ['#efe4cc', { pat: 'cloth' }], burnt: ['#a08663', { pat: 'cloth' }],
    shawl: ['#5f7d86', { pat: 'cloth' }], scarf: ['#c23a3c', { pat: 'cloth' }], dot: ['#f4ead4', { pat: 'cloth' }], mitt: ['#d9a13c', { pat: 'cloth' }], stitch: ['#8a5a20', { pat: 'cloth' }], leather: ['#5e3a24', { pat: 'leather' }], dark: ['#33231a', { pat: 'leather' }],
    copper: ['#c8743a', { pat: 'metal', rough: 0.3, metal: 0.9 }], bright: ['#eaa565', { pat: 'metal', rough: 0.24, metal: 0.92 }], brass: ['#dcab45', { pat: 'metal', rough: 0.28, metal: 0.9 }], iron: ['#4a4d55', { pat: 'metal', rough: 0.45, metal: 0.85 }], wood: ['#8a5c34', { pat: 'wood' }],
    ember: ['#f0701e', { glow: 0.62 }], coal: ['#c23c14', { glow: 0.7, pat: 'magma' }], lens: ['#ffc85a', { glow: 0.4, rough: 0.08 }], white: ['#f7f1e4', {}], eye: ['#3a2a1c', {}], lips: ['#a9584c', {}], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 40, torso: 37, neck: 0, shoulder: 15, upper: 19, fore: 18, hipW: 8, lean: 12, foot: 6.5 });
  Object.assign(m.j('head'), [0, 79, 19]);
  const [A, E, H] = ['armL', 'foreL', 'handL'].map((j) => m.j(j));

  m.piece('body', 1.1, 5000);
  torso(m, { mat: 'dress', chest: [14.4, 13, 12], waist: [13, 11, 11.6], hips: [14.6, 10, 12.4], neck: 5.4, back: 6, belly: [11.4, 9.4, 8.6] });
  arms(m, { mat: 'dress', fore: 'skin', r: [7, 6, 5, 5.2, 4] });
  fists(m, { mat: 'mitt', s: 1.2 });
  legs(m, { mat: 'deep', r: [8, 7, 6, 6.2, 5] });
  boots(m, { mat: 'leather', sole: 'dark', cuff: 'dark', w: 7, len: 14, h: 0.7, r: 6.8 });
  // rolled sleeves, oven gloves with quilted cuffs
  m.part({ mat: 'deep', sym: true }, [['foreL', band(A, E, 0.86, 1.02, 6.6, 6.8, 1.4)]]);
  m.part({ mat: 'mitt', sym: true, k: 1 }, [['foreL', band(E, H, 0.5, 1, 7.4, 6.4, 1.4)]]);
  m.geo({ mat: 'stitch', bone: 'foreL', sym: true }, cuff(E, H, 0.54, 7.2, 1, 0.8), cuff(E, H, 0.78, 6.8, 0.7, 0.5));
  // skirt, and an apron that has seen things
  skirt(m, { mat: 'dress', trim: 'deep', top: 43, bottom: 7, r0: [14.4, 12.6], r1: [25, 23], z: 1, folds: 9, amp: 1.7, segs: 40, rows: 8, hem: 0.9 });
  m.geo({ mat: 'apron', weights: (u, v) => ({ chest: Math.max(0, 0.5 - v * 2), hips: 1 - v * 0.6, legL: v * 0.6 * u, legR: v * 0.6 * (1 - u) }), color: (u, v, p) => {
    if (v > 0.9) return 'team';
    return Math.hypot((u - 0.7) * 1.2, v - 0.62) < 0.13 || Math.hypot((u - 0.22) * 1.2, v - 0.44) < 0.08 || Math.hypot((u - 0.36) * 1.3, v - 0.8) < 0.07 ? 'burnt' : 'apron';
  } }, sheet(14, 14, (u, v) => {
    const a = (u - 0.5) * (0.7 + v * 1.5);
    const y = 63 - v * 48;
    const bulge = 14.6 + Math.sin(Math.min(1, v * 1.7) * Math.PI) * 5 + v * 9;
    return [Math.sin(a) * (bulge + 1), y, 2.6 + Math.cos(a) * bulge + (1 - v) * 4];
  }, 1));
  m.geo({ mat: 'dark', bone: 'hips' }, hoop([0, 47, 2.4], 15.6, 1.7, { s: [1, 1, 0.94] }));
  // things to cook with: two small pots with fuses, a rolling pin, a pan
  for (const [x, z] of [[14.6, 10], [18, -1]]) {
    m.geo({ mat: 'copper', bone: 'hips' }, place(turned([0, 5, 3, 4.6, 3.6, 4, 3.2, 3, 5.4, 0, 5, -3.4, 2.6, -5, 0, -5], 12, { crease: 50 }), { at: [x, 39, z] }));
    m.geo({ mat: 'dark', bone: 'hips' }, strand([[x, 43.6, z], [x + 1, 47, z + 1], [x + 3, 48.4, z + 2]], [0.8, 0.6], { sides: 5, n: 4 }));
    m.geo({ mat: 'ember', bone: 'hips' }, bead([x + 3.4, 48.6, z + 2.2], 1.3, 6));
  }
  m.geo({ mat: 'wood', bone: 'hips' }, place(turned([0, 13, 1.6, 12.4, 1.5, 9, 3.2, 8.6, 3.2, -8.6, 1.5, -9, 1.6, -12.4, 0, -13], 10), { at: [-18, 38, 3], rot: [14, 0, 8] }));
  m.geo({ mat: 'iron', bone: 'hips' }, place(turned([0, 1.4, 7, 1.4, 8.6, 2.4, 9, 1.4, 7.6, -1.4, 0, -1.4], 16), { at: [-15.4, 34, 13], rot: [70, 0, 40] }), strand([[-14, 42, 13], [-12.6, 50, 12]], [1.2, 1.4], { sides: 6, n: 2 }));

  // a crossed shawl with a fringe in the colour of the team
  const shawl = (u, v) => {
    const a = (u - 0.5) * Math.PI * 1.9;
    const r = 7 + v * 13.6 + (v > 0.99 ? Math.abs(Math.sin(u * 60)) * 1.6 : 0);
    const front = Math.max(0, Math.cos(a));
    return [Math.sin(a) * r * 1.08, 80 - v * v * 14 - v * 6 + front * v * 2, 10 - v * 4 + Math.cos(a) * r * 0.86];
  };
  m.geo({ mat: 'shawl', color: (u, v) => (v > 0.86 ? 'team' : (Math.floor(v * 7) + Math.floor(u * 22)) % 4 ? 'shawl' : 'deep'), weights: (u, v, p) => {
    const k = Math.min(0.6, Math.max(0, Math.abs(p[0]) - 11) / 12);
    return { chest: 1 - k, [p[0] > 0 ? 'armL' : 'armR']: k };
  } }, sheet(34, 7, shawl, 1.3, { crease: 60 }));
  m.geo({ mat: 'brass', bone: 'chest' }, place(turned([0, 2.4, 2, 2, 3.4, 0.4, 3, -0.6, 0, -0.8], 10), { at: [0, 74, 23.4], rot: [66, 0, 0] }));

  // the kettle on her back, over a basket of glowing coals
  const K = { at: [0, 66, -21], rot: [-13, 0, 0] };
  const put = (x) => place(x, K);
  m.geo({ mat: 'copper', bone: 'chest', color: (u, v) => (v > 0.5 && v < 0.62 ? 'bright' : 'copper') }, put(turned([5, 17.4, 9.6, 16, 14.6, 12, 18, 5, 18.8, -2, 17.4, -9, 13.6, -14.6, 10, -16.6, 0, -17], 24, { crease: 60 })));
  m.geo({ mat: 'bright', bone: 'chest' }, put(turned([0, 26, 2, 25.4, 3, 23.6, 2, 21.8, 2.6, 20.8, 7.4, 19.4, 10.6, 17, 10.8, 15.6, 9, 15.4], 20, { crease: 40 })), put(turned([18.6, -1, 19.6, -2, 19.6, -4, 18.4, -5], 24)));
  m.geo({ mat: 'iron', bone: 'chest' }, put(turned([12, -15.4, 13.6, -16.4, 14, -24, 12, -26, 0, -26], 14)), put(strand([[-14, 11, 0], [-16, 25, 0], [-9, 34, 0], [0, 36.4, 0], [9, 34, 0], [16, 25, 0], [14, 11, 0]], [1.5, 1.5], { sides: 7, n: 18 })));
  m.geo({ mat: 'coal', bone: 'chest' }, put(turned([12.4, -16, 14.3, -18, 14.5, -21, 13, -23.4], 14)));
  m.geo({ mat: 'iron', bone: 'chest' }, ...around(9, (a) => put(strand([[Math.sin(a) * 13.6, -15.4, Math.cos(a) * 13.6], [Math.sin(a) * 15.2, -20, Math.cos(a) * 15.2], [Math.sin(a) * 13.4, -25, Math.cos(a) * 13.4]], [0.9, 0.9], { sides: 5, n: 4 }))));
  m.geo({ mat: 'copper', bone: 'chest' }, put(strand([[-13, -3, 0], [-21, -1, 0], [-26, 8, 0], [-27, 19, 1], [-31, 25, 2]], [6, 4.8, 3.6, 3, 3.6], { sides: 10, n: 14 })));
  m.geo({ mat: 'ember', bone: 'chest' }, put(bead([-31.4, 25.6, 2], 2.7, 8)));
  m.geo({ mat: 'brass', bone: 'chest' }, ...around(10, (a) => put(bead([Math.sin(a) * 17.6, 7.4, Math.cos(a) * 17.6], 1, 6))), put(bead([0, 26.8, 0], 1.7, 8)));
  m.part({ mat: 'leather', sym: true }, [['chest', tube([[9, 82, -9], [10.6, 85.4, 4], [10, 76, 18], [11.4, 62, 17], [13, 50, 8]], [2, 2, 2], 0.4)]]);

  // the face: goggles, a proud nose, cheeks like apples
  m.piece('head', 0.75, 3400);
  const h = m.j('head');
  const s = 1.08;
  const p = (x, y, z) => add(h, x * s, y * s, z * s);
  face(m, { skin: 'skin', jaw: 1.02, nose: 1.45, s, lips: 'lips', ears: 0 });
  m.part({ mat: 'cheek', sym: true, k: 1.4, detail: 1.6 }, [['head', ell(p(4.9, 2.8, 6.4), [2.3, 2, 2.2])]]);
  m.part({ mat: 'cheek', k: 1, detail: 1.6 }, [['head', ball(p(0, 3.6, 11.2), 2.3)]]);
  m.part({ mat: 'scarf', k: 2.4, detail: 1.2 }, [
    ['head', half(ell(p(0, 9.6, -1.2), [9.8 * s, 11 * s, 11 * s]), p(0, 11.8, 5), [0, -0.75, 1])], ['head', ell(p(7.6, 3, 0.4), [2.4 * s, 8 * s, 6 * s])], ['head', ell(p(-7.6, 3, 0.4), [2.4 * s, 8 * s, 6 * s])], ['head', ell(p(0, 3, -7.6), [7.6 * s, 7.6 * s, 5 * s])],
  ]);
  m.part({ mat: 'scarf', k: 1.4 }, [['head', tube([p(8, -2, 3), p(4.8, -5, 6.4), p(0, -6, 7.4), p(-4.8, -5, 6.4), p(-8, -2, 3)], [2.4, 2, 2.2], 0.4)], ['head', ball(p(0, -6, 8), 3)]]);
  for (const x of [1, -1]) m.geo({ mat: 'scarf', bone: 'head' }, blade([p(x, -6, 8.6), p(x * 4.4, -10, 9.6), p(x * 5.6, -16, 8.4)], [2, 3.6, 2.6], 1.2, { up: [0, 0.4, 1], n: 4 }));
  m.geo({ mat: 'dot', bone: 'head' }, ...[[-0.9, 1.05], [0.1, 1.2], [1, 1.05], [-1.8, 0.8], [1.8, 0.8], [2.7, 0.62], [-2.7, 0.62], [-0.45, 0.72], [0.55, 0.72], [-1.3, 0.42], [1.35, 0.42], [3.14, 1.15], [2.2, 1.3], [-2.2, 1.3], [0, 1.52]].map(([a, b]) => {
    const n = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
    return aim(turned([0, 0.7, 1.3, 0.4, 1.7, -0.4], 8), p(n[0] * 9.7, 9.6 + n[1] * 10.9, -1.2 + n[2] * 10.9), p(n[0] * 20, 9.6 + n[1] * 21, -1.2 + n[2] * 21));
  }));
  m.part({ mat: 'hair', k: 1.2, detail: 1.3 }, around(7, (a) => ['head', ball(p(Math.sin(a) * 6.8, 12.4 + Math.cos(a) * 1.6, -0.4 + Math.cos(a) * 8.6), 2.5)], -1.15, 1.15));
  m.part({ mat: 'hair', k: 1 }, [['head', ball(p(0, 13.6, -11.6), 5.2)], ['head', ball(p(0, 9.4, -12), 4.2)]]);
  m.part({ mat: 'brass', sym: true, detail: 1.5 }, [['head', cut(cyl(p(3.5, 6.6, 6.4), p(4.1, 6.9, 10.6), 3.7, 3.9, 0.8), cyl(p(3.9, 6.8, 9.4), p(4.4, 7, 12), 2.8, 2.8, 0.3))], ['head', cap(p(6.6, 6.9, 7.4), p(9.4, 7.4, 1), 1.1, 1.1), 'dark']]);
  m.part({ mat: 'brass' }, [['head', cap(p(-1.2, 7, 9.8), p(1.2, 7, 9.8), 0.8, 0.8)]]);
  m.part({ mat: 'lens', sym: true }, [['head', cyl(p(3.7, 6.7, 7.6), p(4, 6.86, 10), 2.9, 2.9, 0.4)]]);

  // the ladle: it lies along z here, -y is its front
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([on(0, 0, -40), on(0, 0, 26)], [1.8, 1.6], { sides: 8, n: 2 }));
  m.geo({ mat: 'dark', bone: 'weaponR' }, strand([on(0, 0, -8), on(0, 0, 9)], [2.3, 2.3], { sides: 8, n: 2 }));
  m.geo({ mat: 'brass', bone: 'weaponR' }, strand([on(0, 0, 24), on(0, 0, 29)], [2.4, 2.2], { sides: 8, n: 2 }), place(turned([3, 1, 4, 0, 3, -1, 2, 0, 3, 1], 12), { at: on(0, 0, -43), rot: [0, 0, 90] }));
  m.geo({ mat: 'copper', bone: 'weaponR' }, strand([on(0, 0, 28), on(0, 1, 46), on(0, 5, 58), on(0, 6, 66)], [1.5, 1.5, 1.7], { sides: 7, n: 8 }));
  m.geo({ mat: 'copper', bone: 'weaponR', color: (u, v) => (v < 0.2 ? 'bright' : 'copper') }, aim(turned([9.4, 1, 10.4, 0.6, 10.2, -0.6, 9.3, -4.6, 6.4, -8, 0, -9.8], 18, { crease: 60 }), on(0, -4, 67), on(0, -9, 77)));
  m.geo({ mat: 'ember', bone: 'weaponR' }, aim(turned([0, 1.4, 5, 0.2, 9.2, -0.8], 14), on(0, -4, 67), on(0, -9, 77)));
  m.geo({ mat: 'coal', bone: 'weaponR' }, ...[[3, -7, 68.6, 2.2], [-3.4, -4, 69.6, 1.9], [0.6, -1.4, 70.4, 1.6]].map(([x, y, z, r]) => bead(on(x, y, z), r, 6)));
  Object.assign(m.info, { stance: 'staff', tip: on(0, -4, 70), top: 112, stride: 0.75 });
  return m;
}
