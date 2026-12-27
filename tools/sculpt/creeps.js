// The soldiers of the lanes. Dawn: Sprigs, wood folk with acorn caps. Dusk: Husks, burnt thorn folk with embers inside.
import { add, around, arms, band, fists, legs, skirt, torso, tufts } from './anatomy.js';
import { blade, block, place, shard, slab, strand, turned } from './geo.js';
import { Model, humanoid } from './model.js';
import { random } from './noise.js';
import { ball, box, cap, crag, cut, ell, facet, half, ring, smoothOutline } from './sdf.js';

const FOLK = { hip: 27, torso: 27, neck: 1, shoulder: 13.5, upper: 16, fore: 15, hipW: 7, foot: 5 };

const SPRIG = {
  wood: ['#a9743f', { pat: 'wood' }], bark: ['#6b4526', { pat: 'wood' }], cap: ['#8a5f2c', { pat: 'scales' }], face: ['#e0b985', { pat: 'wood', rough: 0.55 }], leaf: ['#7cb83c', { pat: 'leaf' }], lime: ['#b5dc55', { pat: 'leaf' }],
  eye: ['#2a1a10', { rough: 0.15 }], glint: ['#fff6c8', { glow: 0.8 }], gold: ['#e6b23e', { pat: 'metal', rough: 0.3, metal: 0.9 }], steel: ['#c4ccd2', { pat: 'metal', rough: 0.3, metal: 0.9 }], team: ['#ffffff', { pat: 'team' }],
  petal: ['#f2894a', { pat: 'cloth' }], petal2: ['#ffd36a', { pat: 'cloth' }], light: ['#ffe58a', { glow: 0.9 }], rope: ['#c9ab74', { pat: 'cloth' }], stone: ['#8c8a80', { pat: 'stone' }],
};
const HUSK = {
  char: ['#3a2f3c', { pat: 'wood' }], ash: ['#6d5f6e', { pat: 'stone' }], ember: ['#ff6a1c', { glow: 0.85 }], hot: ['#ffc25a', { glow: 1 }], crack: ['#2b2029', { pat: 'magma' }], thorn: ['#1c1620', { pat: 'bone', rough: 0.35 }],
  iron: ['#565564', { pat: 'metal', rough: 0.4, metal: 0.85 }], team: ['#ffffff', { pat: 'team' }], cloth: ['#4a2338', { pat: 'cloth' }], bone: ['#cfc3a6', { pat: 'bone' }], old: ['#8d8068', { pat: 'bone' }], rope: ['#6b4a3a', { pat: 'cloth' }], wood: ['#4b3a34', { pat: 'wood' }],
};

function sprigBody(m, robe = false) {
  humanoid(m, FOLK);
  m.piece('body', 1.15, 2300);
  torso(m, { mat: 'wood', chest: [12, 11, 9.6], waist: [11.4, 9, 9.6], hips: [11, 8, 9.4], neck: 5, k: 6 });
  arms(m, { mat: 'wood', r: [5, 3.8, 3.4, 4, 3], k: 2.4 });
  fists(m, { mat: 'bark', s: 0.8 });
  if (!robe) {
    legs(m, { mat: 'bark', r: [6, 5, 4, 4.4, 3.8], k: 2.4 });
    const F = m.j('footL');
    m.part({ mat: 'bark', sym: true, k: 1.4 }, [['footL', cap(add(F, 0, -1, -1), add(F, 1, -2.6, 9), 4.8, 3.4)], ['footL', cap(add(F, 0, -2, 0), add(F, 5, -4, 6), 2.6, 1.4)], ['footL', cap(add(F, 0, -2, 0), add(F, -3, -4, 7), 2.4, 1.3)]]);
  }
  m.over('torso', 'team', 1.2, half(half(box([0, 40, 0], [20, 9, 20], 2), [0, 47, 0], [0, 1, 0]), [0, 33, 0], [0, -1, 0]));
  m.part({ mat: 'rope' }, [['hips', ring([0, 32, 0.5], 11, 1.7, null, 0.9)]]);
}
function sprigHead(m, cap2 = true) {
  const h = m.j('head');
  m.part({ mat: 'face', k: 2, detail: 1.2 }, [['head', ell(add(h, 0, 9, 1), [12.6, 11.6, 11.6])], ['head', ball(add(h, 0, 6.4, 12.4), 2.4)]]);
  m.part({ mat: 'eye', sym: true, detail: 1.4 }, [['head', ell(add(h, 5, 9.6, 11), [2.3, 3.3, 1.8])]]);
  m.part({ mat: 'glint', sym: true, detail: 1.4 }, [['head', ball(add(h, 5.6, 10.9, 12.5), 0.95)]]);
  if (cap2) {
    m.part({ mat: 'cap', k: 1 }, [['head', half(ell(add(h, 0, 11.6, 0.2), [16, 13.4, 15.4]), add(h, 0, 13, 0), [0, -1, 0.12])], ['head', cap(add(h, 0, 23, 0), add(h, 2, 31, -3), 3, 1.9), 'bark']]);
    m.part({ mat: 'bark' }, [['head', ring(add(h, 0, 13, 0.2), 15, 1.9, [-6, 0, 0], 1.1)]]);
  }
}

export function dawn_melee() {
  const m = new Model('dawn_melee', { height: 92, dark: 0.68 });
  m.materials(SPRIG);
  sprigBody(m);
  sprigHead(m);
  const h = m.j('head');
  m.geo({ mat: 'leaf', bone: 'head', color: (u, v) => (v > 0.6 ? 'lime' : 'leaf') }, blade([add(h, 2, 29, -3), add(h, 8, 35, -4), add(h, 17, 34, -6)], [1, 4.4, 0.2], 1.4, { up: [0, 1, 0] }));
  tufts(m, { mat: 'leaf', tip: 'lime', bone: 'chest', n: 9, rows: 2, w: 5, t: 1.4, bend: 2, from: 0.9, to: 5.38, at: (a, r) => [[Math.sin(a) * 6, 53 - r * 1.5, Math.cos(a) * 6], [Math.sin(a) * (17 + r * 2), 42 - r * 9, Math.cos(a) * (14 + r * 3)]] });
  // leaf sword
  const w = m.j('weaponR');
  m.geo({ mat: 'steel', bone: 'weaponR' }, place(slab(smoothOutline([6, 1.6, 14, 4, 24, 4.6, 33, 0, 24, -4.6, 14, -4, 6, -1.6], 3), 0.9, { edge: 1.6 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, strand([add(w, -5, 0, 5.5), add(w, 5, 0, 5.5)], [1.6, 1.6], { sides: 6, n: 2 }));
  m.geo({ mat: 'bark', bone: 'weaponR' }, strand([add(w, 0, 0, -6), add(w, 0, 0, 6)], [1.5, 1.5], { sides: 6, n: 2 }));
  // round shield with a sun
  const H = m.j('handL');
  const s = (mesh, d = 0) => place(mesh, { at: add(H, 6 + d * 0.8, -1, 5 + d * 0.55), rot: [0, 0, -86] });
  m.geo({ mat: 'bark', bone: 'handL' }, s(turned([0, 3.4, 8, 2.6, 15, 0.6, 16.4, -0.6, 16, -2, 0, -1.6], 18)));
  m.geo({ mat: 'team', bone: 'handL' }, s(turned([5, 4.2, 12.4, 2.4, 12.4, 1, 5, 2], 18)));
  m.geo({ mat: 'gold', bone: 'handL' }, s(turned([0, 6, 3.4, 5, 4.6, 3, 4.6, 2], 10)), ...around(8, (a) => s(place(turned([0, 0.9, 1.5, 0, 0, -0.9], 4), { at: [Math.sin(a) * 14.2, 1.4, Math.cos(a) * 14.2] }))));
  Object.assign(m.info, { stance: 'onehand', tip: add(w, 0, 0, 32), top: 94, stride: 0.95 });
  return m;
}

export function dawn_ranged() {
  const m = new Model('dawn_ranged', { height: 96, dark: 0.7 });
  m.materials(SPRIG);
  sprigBody(m, true);
  sprigHead(m, false);
  const h = m.j('head');
  // a flower for a hat
  for (const [n, l, w, y, mat] of [[9, 22, 7, 15, 'petal'], [8, 15, 6, 18, 'petal2']]) {
    m.geo({ mat, bone: 'head' }, ...around(n, (a) => { const [s, c] = [Math.sin(a + y), Math.cos(a + y)]; return blade([add(h, s * 4, y + 2, c * 4), add(h, s * (l * 0.6 + 3), y + 4.4, c * (l * 0.6 + 3)), add(h, s * (l + 2), y - 3, c * (l + 2))], [w * 0.5, w, 1.2], 1.6, { up: [0, 1, 0], n: 5 }); }));
  }
  m.geo({ mat: 'light', bone: 'head' }, place(turned([0, 6, 3.6, 4, 4.6, 0, 0, -1], 10, { crease: 70 }), { at: add(h, 0, 20, 0) }));
  skirt(m, { mat: 'leaf', trim: 'lime', top: 33, bottom: 3, r0: [10.4, 9], r1: [18, 17], folds: 8, amp: 2, segs: 32, rows: 5, ragged: 5, hem: 0.84 });
  skirt(m, { mat: 'team', top: 34, bottom: 17, r0: [11, 9.6], r1: [16.6, 15.4], folds: 6, amp: 2, segs: 30, rows: 3, ragged: 7, open: 0.14 });
  // staff with a lantern bud
  const w = m.j('weaponR');
  const at = (y, z) => add(w, 0, y, z);
  m.geo({ mat: 'bark', bone: 'weaponR' }, strand([at(0, -32), at(0, 26), at(5, 33), at(3, 40)], [1.4, 1.7, 1.5, 0.6], { sides: 6, n: 7 }));
  m.geo({ mat: 'light', bone: 'weaponR' }, place(turned([0, 6, 3.4, 3.6, 4.6, 0, 3, -4, 0, -5.4], 9, { crease: 70 }), { at: at(-2, 38) }));
  m.geo({ mat: 'leaf', bone: 'weaponR' }, ...around(4, (a) => blade([at(3, 34), add(at(0, 35), Math.sin(a) * 5, Math.cos(a) * 5, 0), add(at(-2, 42), Math.sin(a) * 4.6, Math.cos(a) * 4.6, 0)], [0.8, 2.6, 0.2], 0.8, { up: [Math.sin(a), Math.cos(a), 0] })));
  Object.assign(m.info, { stance: 'staff', tip: at(-2, 38), top: 98, stride: 0.6 });
  return m;
}

function huskBody(m, robe = false) {
  humanoid(m, { ...FOLK, hip: 29, shoulder: 14.5, lean: 3 });
  m.piece('body', 1.15, 2400);
  torso(m, { mat: 'crack', chest: [13, 11.4, 9.8], waist: [8.6, 9, 7.8], hips: [10, 8, 8.6], neck: 5, k: 5 });
  arms(m, { mat: 'char', r: [5.2, 4, 3.2, 4.2, 2.8], k: 2 });
  fists(m, { mat: 'thorn', s: 0.82 });
  if (!robe) {
    legs(m, { mat: 'char', r: [6, 5, 3.6, 4.2, 3], k: 2 });
    const [S, F] = [m.j('shinL'), m.j('footL')];
    m.part({ mat: 'thorn', sym: true, k: 1.2 }, [['footL', cap(add(F, 0, -1, -1), add(F, 1, -3, 9.4), 4, 1.8)], ['footL', cap(add(F, 0, -2, -1), add(F, 0, -2.4, -7), 2.4, 0.7)]]);
    m.part({ mat: 'iron', sym: true }, [['shinL', half(band(S, F, 0.06, 0.8, 6, 4.6, 0.8), add(S, 0, 0, -1), [0, 0, -1])]]);
  }
  const rng = random(4);
  m.part({ mat: 'ash', sym: true, detail: 1.1 }, [['padL', facet(ell(add(m.j('armL'), 2.6, 2, 0), [8.6, 7, 8.2]), 14, 0.3, rng)]]);
  m.geo({ mat: 'thorn', bone: 'padL', sym: true }, ...[-4, 4].map((z) => strand([add(m.j('armL'), 4, 6, z), add(m.j('armL'), 9, 13, z * 1.3), add(m.j('armL'), 9.6, 20, z * 1.2 - 2)], [2.4, 1.6, 0.1], { sides: 5, n: 5 })));
  m.over('torso', 'team', 1.3, half(half(box([0, 34, 0], [20, 8, 20], 2), [0, 40, 0], [0, 1, 0]), [0, 30, 0], [0, -1, 0]));
}
function huskHead(m, hood = false) {
  const h = m.j('head');
  const rng = random(9);
  m.part({ mat: 'ash', k: 0.6, detail: 1.2 }, [['head', cut(facet(ell(add(h, 0, 9, 1.4), [10.6, 12.4, 10.8]), 20, 0.24, rng), box(add(h, 0, 9.4, 12), [8.4, 1.7, 7], 0.6, [0, 0, 0]))], ['head', cap(add(h, 0, 0, 8), add(h, 0, -4, 9), 4, 1.8)]]);
  m.part({ mat: 'ember', detail: 1.2 }, [['head', ell(add(h, 0, 9.2, 5), [8.6, 2.6, 5.4])]]);
  m.part({ mat: 'hot', sym: true, detail: 1.2 }, [['head', ball(add(h, 4.4, 9.4, 9.4), 1.7)]]);
  if (!hood) {
    m.geo({ mat: 'thorn', bone: 'head', sym: true }, strand([add(h, 7, 16, 0), add(h, 15, 23, -1), add(h, 15, 34, 3)], [3.4, 2.3, 0.1], { sides: 6, n: 7 }), strand([add(h, 3, 20, 0), add(h, 5, 29, -3), add(h, 4, 38, -9)], [2.6, 1.8, 0.1], { sides: 6, n: 6 }));
  }
}

export function dusk_melee() {
  const m = new Model('dusk_melee', { height: 94, dark: 0.7 });
  m.materials(HUSK);
  huskBody(m);
  huskHead(m);
  const w = m.j('weaponR');
  const at = (y, z) => add(w, 0, y, z);
  m.geo({ mat: 'thorn', bone: 'weaponR' }, strand([at(0, -8), at(0, 14)], [1.7, 1.6], { sides: 6, n: 2 }));
  m.geo({ mat: 'iron', bone: 'weaponR' }, place(slab(smoothOutline([12, 3, 20, 6, 30, 3, 37, -9, 34, -14, 27, -5.4, 19, -2.6, 12, -3], 3), 1, { edge: 1.5 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'ember', bone: 'weaponR' }, place(slab(smoothOutline([16, 2.4, 22, 3.6, 29, 1, 32, -5, 26, -1.4, 18, -0.4], 2), 1.25, { edge: 0.4 }), { at: w, rot: [0, -90, 0] }));
  // kite shield grown from thorns
  const H = m.j('handL');
  const s = (mesh) => place(mesh, { at: add(H, 6, -3, 5), rot: [0, 90, 6] });
  m.geo({ mat: 'char', bone: 'handL' }, s(slab([-12, 12, 0, 18, 12, 12, 11, -4, 0, -22, -11, -4], 1.5, { edge: 1.6 })));
  m.geo({ mat: 'team', bone: 'handL' }, s(place(slab([-8, 9, 0, 13, 8, 9, 7.4, -3, 0, -14, -7.4, -3], 1.5, { edge: 1 }), { at: [0, 0, 1.4] })));
  m.geo({ mat: 'thorn', bone: 'handL' }, ...[[-12, 12, -19, 20], [12, 12, 19, 20], [0, 18, 0, 28], [-11, -4, -19, -5], [11, -4, 19, -5]].map(([x, y, a, b]) => s(strand([[x * 0.8, y * 0.8, 0], [x, y, 1], [a, b, 3]], [2.2, 1.9, 0.1], { sides: 5, n: 4 }))));
  m.geo({ mat: 'hot', bone: 'handL' }, s(place(turned([0, 3, 2.8, 0, 0, -3], 6, { crease: 10 }), { at: [0, 1, 4], rot: [90, 0, 0] })));
  Object.assign(m.info, { stance: 'onehand', tip: at(-6, 36), top: 100, stride: 0.95 });
  return m;
}

export function dusk_ranged() {
  const m = new Model('dusk_ranged', { height: 96, dark: 0.7 });
  m.materials(HUSK);
  huskBody(m, true);
  huskHead(m, true);
  const h = m.j('head');
  m.part({ mat: 'cloth', detail: 0.9 }, [['head', cut(ell(add(h, 0, 9.4, -1), [14, 15.4, 14]), ell(add(h, 0, 7, 11), [10.4, 14, 14]))]]);
  m.geo({ mat: 'cloth', bone: 'head' }, blade([add(h, 0, 20, -6), add(h, 0, 27, -12), add(h, 0, 27, -22)], [6, 4.4, 0.4], 7, { up: [0, 1, 0.4] }));
  m.geo({ mat: 'team', bone: 'chest' }, place(turned([8, 5, 12, 3, 17, -3, 16, -5, 8, -1], 18, { wave: (a, v) => 1 + Math.sin(a * 5) * 0.05 * v }), { at: [0, 53, 1.6] }));
  skirt(m, { mat: 'cloth', top: 32, bottom: 2.5, r0: [9.4, 8.4], r1: [17, 16], folds: 8, amp: 2.2, segs: 34, rows: 6, ragged: 9 });
  m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }) }, blade([[0, 33, 9.4], [0, 22, 14], [0, 8, 17.4]], [4, 4.4, 0.4], 1, { up: [0, 0, 1] }));
  const w = m.j('weaponR');
  const at = (y, z, x = 0) => add(w, x, y, z);
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([at(0, -32), at(0, 30)], [1.5, 1.7], { sides: 6, n: 2 }));
  m.geo({ mat: 'iron', bone: 'weaponR' }, place(turned([5.6, 4, 6.4, 3, 4.6, -1, 1.6, -4, 0, -4], 7, { crease: 20 }), { at: at(0, 34), rot: [90, 0, 0] }), ...around(3, (a) => strand([at(Math.cos(a) * 5, 36, Math.sin(a) * 5), at(Math.cos(a) * 8, 42, Math.sin(a) * 8), at(Math.cos(a) * 4, 49, Math.sin(a) * 4)], [1.2, 1, 0.1], { sides: 5, n: 5 })));
  m.geo({ mat: 'hot', bone: 'weaponR', color: (u, v) => (v < 0.45 ? 'hot' : 'ember') }, ...around(5, (a) => blade([at(Math.cos(a) * 2, 36, Math.sin(a) * 2), at(Math.cos(a) * 4, 41, Math.sin(a) * 4), at(Math.cos(a + 0.7) * 1.4, 49, Math.sin(a + 0.7) * 1.4)], [2, 2.6, 0.1], 2, { up: [Math.sin(a), Math.cos(a), 0], n: 4 })));
  Object.assign(m.info, { stance: 'staff', tip: at(0, 42), top: 98, stride: 0.6 });
  return m;
}

/** Wagons with a throwing arm. Bones: body, arm, wheels. */
function wagon(m, { frame, wheel, hub, r = 15, spikes = false, spokes = 6 }) {
  m.bone('root', null, [0, 0, 0]).bone('body', 'root', [0, 20, 0]).bone('lever', 'body', [0, 46, -6]).bone('load', 'lever', [0, 58, -46]);
  m.info.rig = 'wagon';
  for (const [n, x, z] of [['FL', 23, 24], ['FR', -23, 24], ['BL', 23, -26], ['BR', -23, -26]]) {
    m.bone(`wheel${n}`, 'root', [x, r, z]);
    const w = (mesh) => place(mesh, { at: [x, r, z], rot: [0, 0, 90] });
    const c = { mat: wheel, bone: `wheel${n}` };
    m.geo(c, w(turned([r - 3.6, 3, r, 2.4, r, -2.4, r - 3.6, -3, r - 3.6, 3], 18)), ...around(spokes, (a) => w(strand([[0, 0, 0], [Math.sin(a) * (r - 3), 0, Math.cos(a) * (r - 3)]], [1.7, 1.4], { sides: 5, n: 2 }))));
    m.geo({ mat: hub, bone: `wheel${n}` }, w(turned([0, 4.6, 3, 4, 4, 2, 4, -2, 3, -4, 0, -4.6], 8)));
    if (spikes) m.geo({ mat: hub, bone: `wheel${n}` }, w(turned([0, x > 0 ? -13 : 13, 2.4, 0, 0, x > 0 ? 4 : -4], 6)));
  }
  m.geo({ mat: frame, bone: 'body' }, ...[17, -17].map((x) => place(block([3, 3.4, 36], 0.9), { at: [x, 20, 0] })), ...[26, 0, -28].map((z) => place(block([20, 3, 3], 0.8), { at: [0, 21, z] })), ...[24, -26].map((z) => strand([[-23, 15, z], [23, 15, z]], [1.8, 1.8], { sides: 6, n: 2 })));
}

export function dawn_siege() {
  const m = new Model('dawn_siege', { height: 100, dark: 0.7 });
  m.materials(SPRIG);
  wagon(m, { frame: 'wood', wheel: 'bark', hub: 'gold' });
  const root = (pts, w, bone = 'body') => m.geo({ mat: 'bark', bone, sym: bone === 'body' }, strand(pts, w, { sides: 7, n: 9 }));
  root([[16, 18, 26], [17, 34, 16], [13, 48, -2], [5, 51, -6]], [4, 4.4, 4, 3]);
  root([[17, 18, -24], [18, 32, -16], [13, 44, -6], [6, 47, -5]], [3.6, 3.8, 3.4, 2.6]);
  root([[12, 20, 34], [16, 26, 42], [13, 38, 44], [8, 41, 38]], [3.4, 3, 2, 0.4]);
  m.geo({ mat: 'gold', bone: 'body' }, strand([[-15, 46, -6], [15, 46, -6]], [2.8, 2.8], { sides: 8, n: 2 }));
  root([[0, 36, 18], [0, 47, -6], [0, 54, -28], [0, 57, -44]], [5.4, 4.2, 3.2, 3], 'lever');
  m.geo({ mat: 'stone', bone: 'lever' }, place(shard(20, 9, { sides: 6, seed: 3 }), { at: [0, 41, 20], rot: [180, 0, 0] }));
  m.geo({ mat: 'cap', bone: 'lever' }, place(turned([11, 5, 12, 3, 9, -3, 0, -6], 12), { at: [0, 60, -48] }), place(turned([10.6, 4.4, 8, -2, 0, -4.4], 12), { at: [0, 60.4, -48] }));
  m.geo({ mat: 'stone', bone: 'load' }, place(turned([0, 10, 6, 7.4, 9.4, 1, 7.4, -6, 0, -9], 8, { crease: 20, wave: (a) => 1 + Math.sin(a * 3 + 1) * 0.12 }), { at: [0, 67, -48] }));
  m.geo({ mat: 'light', bone: 'load' }, ...around(3, (a) => place(turned([0, 2.6, 1.6, 0, 0, -2.6], 5, { crease: 10 }), { at: [Math.sin(a) * 8, 68, -48 + Math.cos(a) * 8] })));
  for (const s of [1, -1]) m.geo({ mat: 'team', bone: 'body' }, blade([[s * 21, 33, 24], [s * 23, 27, 8], [s * 22, 19, -8]], [5, 7, 1], 1.4, { up: [1, 0, 0], n: 4 }));
  tufts(m, { mat: 'leaf', tip: 'lime', bone: 'body', n: 12, w: 4.4, t: 1.4, at: (a) => [[Math.sin(a) * 14, 24, 28 + Math.cos(a) * 8], [Math.sin(a) * 24, 30 + (a % 1) * 8, 30 + Math.cos(a) * 18]] });
  Object.assign(m.info, { tip: [0, 67, -48], tipBone: 'load', top: 92 });
  return m;
}

export function dusk_siege() {
  const m = new Model('dusk_siege', { height: 100, dark: 0.72 });
  m.materials(HUSK);
  wagon(m, { frame: 'wood', wheel: 'char', hub: 'iron', spikes: true, spokes: 5 });
  m.geo({ mat: 'bone', bone: 'body', sym: true }, ...[-20, -8, 4, 16, 28].map((z, i) => strand([[14, 20, z], [24 - i, 32, z + 1], [17, 46 - Math.abs(z) * 0.24, z + 2], [5, 50 - Math.abs(z) * 0.3, z + 1]], [2.6, 2.5, 1.9, 0.6], { sides: 6, n: 8 })));
  m.geo({ mat: 'iron', bone: 'body' }, strand([[-18, 46, -6], [18, 46, -6]], [2.8, 2.8], { sides: 8, n: 2 }));
  m.geo({ mat: 'old', bone: 'lever' }, strand([[0, 34, 20], [0, 46, -6], [0, 54, -28], [0, 57, -42]], [4, 4.6, 3.2, 3.6], { sides: 8, n: 10 }), ...[-6, -14, -22, -30].map((z, i) => place(turned([0, 2.6, 5, 1, 5, -1, 0, -2.6], 7), { at: [0, 47 + i * 2.7, z], rot: [100, 0, 0] })));
  m.geo({ mat: 'iron', bone: 'lever' }, place(turned([0, 9, 7, 6, 9, 0, 7, -6, 0, -9], 6, { crease: 10 }), { at: [0, 33, 24] }), ...around(6, (a) => place(turned([0, 8, 2.2, 0], 5), { at: [Math.sin(a) * 8, 33 + Math.cos(a) * 8, 24], rot: [0, 0, -a * 57.3] })), place(turned([10.6, 5, 11.6, 3, 8, -4, 0, -6], 9, { crease: 20 }), { at: [0, 60, -46] }));
  // a burning skull waits in the bowl
  m.piece('skull', 1, 700);
  m.part({ mat: 'bone', k: 1.6 }, [['load', cut(ell([0, 68, -45], [9, 8.4, 9.6]), ball([4, 68.6, -37.4], 2.9))], ['load', box([0, 61.4, -40.6], [4.8, 2.8, 4.6], 1.2)]]);
  m.part({ mat: 'hot' }, [['load', ball([4, 68.6, -38], 2)], ['load', ball([-4, 68.6, -36.6], 2)]]);
  m.geo({ mat: 'hot', bone: 'load', color: (u, v) => (v < 0.4 ? 'hot' : 'ember') }, ...around(7, (a) => blade([[Math.sin(a) * 6, 70, -46 + Math.cos(a) * 6], [Math.sin(a) * 7, 78, -47 + Math.cos(a) * 7], [Math.sin(a + 0.6) * 2.4, 90 + (a % 1) * 5, -50]], [3, 3.8, 0.1], 2.4, { up: [Math.sin(a), 0, Math.cos(a)], n: 4 })));
  for (const s of [1, -1]) m.geo({ mat: 'team', bone: 'body' }, blade([[s * 23, 42, 20], [s * 25, 32, 19], [s * 25, 18, 21]], [7, 7.6, 0.6], 1.2, { up: [1, 0, 0], n: 4 }));
  m.piece('prow', 1.1, 700);
  m.part({ mat: 'thorn', k: 1 }, [['body', crag([0, 30, 60], 14, 1, 4, random(2))], ['body', cap([0, 22, 32], [0, 27, 56], 6, 1)], ['body', cap([9, 22, 32], [14, 30, 50], 4, 0.8)], ['body', cap([-9, 22, 32], [-14, 30, 50], 4, 0.8)]]);
  Object.assign(m.info, { tip: [0, 68, -45], tipBone: 'load', top: 96 });
  return m;
}

