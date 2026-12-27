// Wraith King: a king in armour of candle wax. His helm is a thick candle with a flame on top, red wax runs down his shoulders,
// he carries the dish of a candlestick as a shield and fights with a giant's snuffer.
import { add, arms, around, band, bead, cuff, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { aim, blade, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cut, cyl, ell, half, tube } from '../sdf.js';

const { sin, cos, PI, abs } = Math;

export default function tallow() {
  const m = new Model('tallow', { height: 160, dark: 0.74 });
  m.materials({
    wax: ['#f2e5c4', { pat: 'skin', rough: 0.36 }], shade: ['#dcc592', { pat: 'skin', rough: 0.42 }], red: ['#b92f27', { pat: 'skin', rough: 0.28 }], dusk: ['#4a2a22', { pat: 'leather' }], dark: ['#1e100c', {}], cloth: ['#7d211c', { pat: 'cloth' }], lining: ['#56140f', { pat: 'cloth' }],
    brass: ['#dba53c', { pat: 'metal', rough: 0.27, metal: 0.92 }], old: ['#8a6a2c', { pat: 'metal', rough: 0.45, metal: 0.85 }], iron: ['#4f525b', { pat: 'metal', rough: 0.42, metal: 0.86 }], pool: ['#ffdf8a', { glow: 0.5, rough: 0.2 }], wick: ['#2a1a14', {}], flame: ['#ff9a26', { pat: 'spirit', glow: 0.85 }], core: ['#fff0a8', { glow: 1 }], eye: ['#ffb63e', { glow: 0.95 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 60, torso: 48, neck: 0, shoulder: 24, upper: 26, fore: 25, hipW: 11, lean: 3, foot: 8 });
  chain(m, 'cape', 'chest', [[0, 104, -13], [0, 78, -20], [0, 50, -25], [0, 24, -29]]);
  chain(m, 'hair', 'head', [[0, 137, 3], [0, 147, 3], [0, 157, 3]]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];

  // drops that run down and stop: from p, length l
  const drip = (bone, p, l, r, mat = 'wax') => [bone, cap(p, add(p, 0, -l, 0), r * 0.72, r), mat];
  m.piece('body', 1.2, 7600);
  torso(m, { mat: 'wax', chest: [22, 18, 14.6], waist: [15.4, 13, 11.8], hips: [16.4, 10, 13], neck: 8, pecs: 4.4, back: 5 });
  arms(m, { mat: 'shade', r: [10, 8, 7, 8, 6] });
  legs(m, { mat: 'shade', r: [10.6, 8.8, 7, 7.4, 5.6] });
  // a breastplate that has melted at the edges
  m.over('torso', 'wax', 2.8, half(box([0, 98, 4], [34, 17, 34], 6), [0, 112, -8], [0, 0.9, -1]));
  m.part({ mat: 'wax', k: 2.6 }, around(13, (a, i) => drip('chest', [sin(a) * 18.4, 83, 2 + cos(a) * 14.6], 3 + ((i * 5) % 4) * 2.4, 2.4)));
  m.part({ mat: 'red', k: 2.2, detail: 1.2 }, [
    ...around(12, (a) => ['chest', ball([sin(a) * 13.4, 109, 2.6 + cos(a) * 11.6], 4)]), ...[[0.3, 5, 2.8], [0.82, 12, 2.8], [-0.24, 4, 2.6], [-0.78, 9, 3], [-1.25, 15, 2.6], [2.4, 14, 2.8], [3.3, 20, 3], [-2.3, 12, 2.6]].map(([a, l, r]) => ['chest', tube([[sin(a) * 13.6, 108, 2.6 + cos(a) * 12], [sin(a) * 16, 103 - l * 0.3, 4 + cos(a) * 17.6], [sin(a) * 17, 103 - l, 4 + cos(a) * 18.4]], [r, r * 0.8, r * 1.1], 0.6)]),
  ]);
  // a seal of red wax with a flame pressed into it
  m.geo({ mat: 'red', bone: 'chest' }, place(turned([0, 1, 5.4, 1, 6.4, 2.2, 8, 1.4, 8.4, -0.4, 7.4, -2, 0, -2], 18, { crease: 50, wave: (a, v) => 1 + sin(a * 5) * 0.05 * v }), { at: [0, 89, 20.4], rot: [80, 0, 0], s: 1.12 }));
  m.geo({ mat: 'brass', bone: 'chest' }, place(slab([0, 4.4, 2.6, 0, 2, -3, 0, -4, -2, -3, -2.6, 0], 1, { edge: 0.6 }), { at: [0, 89.2, 21.8], rot: [-10, 0, 0], s: 1.25 }));
  // belt, tassets of wax plates
  m.part({ mat: 'dusk' }, [['hips', cyl([0, 60, 0.6], [0, 67, 0.6], 17.8, 17, 1.6)]]);
  m.geo({ mat: 'brass', bone: 'hips' }, hoop([0, 60.4, 0.6], 17.8, 0.9), hoop([0, 66.6, 0.6], 17, 0.9), place(turned([0, 2.6, 4, 2.2, 6, 0.8, 7, 0, 6, -1.4], 14), { at: [0, 63.4, 17.4], rot: [90, 0, 0] }));
  for (const [a, w] of [[0.85, 8], [-0.85, 8], [1.75, 8], [-1.75, 8], [2.6, 7], [-2.6, 7]]) {
    const b = a > 0 ? 'legL' : 'legR';
    const c = [sin(a) * 18, 52, cos(a) * 16.4];
    m.part({ mat: 'wax', k: 2 }, [[b, box(c, [w, 8.6, 2.6], 2.2, [-10, (a * 180) / PI, 0])], drip(b, [c[0] * 1.07 + cos(a) * w * 0.5, 45, c[2] * 1.07 - sin(a) * w * 0.5], 7, 2.4), drip(b, [c[0] * 1.07 - cos(a) * w * 0.4, 45, c[2] * 1.07 + sin(a) * w * 0.4], 3.6, 2.2)]);
  }
  // greaves; his feet stand in puddles of themselves
  m.part({ mat: 'wax', sym: true, k: 1.8 }, [['legL', half(cyl(seg(L, S, 0.42), seg(L, S, 0.94), 10.8, 9.4, 1.6), L, [0, 0, -1])], ['shinL', cyl(seg(S, F, 0.1), seg(S, F, 0.92), 9, 8, 1.6)], ['shinL', ell(add(S, 0.3, 1.2, 4), [7, 8, 6])], ['footL', cap(add(F, 0, -0.6, -1), add(F, 1, -3, 9), 7.6, 6.4)], ['footL', ell(add(F, 1, -6.4, 4.4), [10.6, 3, 14.4])], ['footL', ell(add(F, 5, -7, 12), [5, 2, 5])], ['footL', ell(add(F, -4, -7, -4), [5, 2, 5])]]);
  m.part({ mat: 'red', sym: true, k: 1 }, [['shinL', tube([add(S, 2, 7, 9), add(S, 2.4, 0, 10.4), add(S, 2, -7, 9.6)], [1.6, 1.8, 2.4], 0.5)]]);
  m.geo({ mat: 'brass', bone: 'shinL', sym: true }, cuff(S, F, 0.86, 8.4, 1.3, 1));
  // arms: plates that sag, gloves
  fists(m, { mat: 'dusk', s: 1.2 });
  m.part({ mat: 'wax', sym: true, k: 2 }, [['foreL', band(E, H, 0.2, 0.9, 8.8, 8, 1.8)], drip('foreL', add(seg(E, H, 0.4), 2, -7, 3), 5, 2.2), drip('foreL', add(seg(E, H, 0.62), -1, -6.6, -3), 7, 2.4)]);
  m.geo({ mat: 'brass', bone: 'foreL', sym: true }, cuff(E, H, 0.92, 8, 1.3, 1));
  // the right shoulder: one thick cap of wax. The left one: a bunch of candles
  for (const [s, x] of [['L', 1], ['R', -1]]) {
    const O = add(m.j(`arm${s}`), x * 3, 3, 0);
    m.part({ mat: 'wax', k: 2.4, detail: 1.1 }, [[`pad${s}`, half(ell(O, [14.6, 11.6, 14], [0, 0, -14 * x]), add(O, 0, -3.4, 0), [-0.3 * x, -1, 0])], ...around(8, (a, i) => drip(`pad${s}`, [O[0] + sin(a) * 12.4 + x * 1.4, O[1] - 2 - sin(a) * x * 4, O[2] + cos(a) * 12], 3 + ((i * 3) % 4) * 2.6, 2.5))]);
    m.part({ mat: 'red', k: 1.8, detail: 1.2 }, [[`pad${s}`, half(ell(add(O, 0, 0.8, 0), [10.8, 11.8, 10.4], [0, 0, -14 * x]), add(O, 0, 5.4, 0), [0, -1, 0])], ...[[0.4, 8], [1.9, 12], [3.4, 7], [5, 10]].map(([a, l]) => [`pad${s}`, tube([[O[0] + sin(a) * 7.6, O[1] + 9, O[2] + cos(a) * 7.6], [O[0] + sin(a) * 12.4, O[1] + 5, O[2] + cos(a) * 12.4], [O[0] + sin(a) * 14, O[1] + 5 - l, O[2] + cos(a) * 14]], [2.4, 2, 2.5], 0.6)])]);
  }
  const candle = (bone, at, r, l) => {
    m.geo({ mat: 'wax', bone, color: (u, v) => (v < 0.2 ? 'pool' : 'wax') }, place(turned([0, l - 0.8, r * 0.6, l - 0.6, r * 0.9, l + 0.4, r, l - 1, r * 0.96, l * 0.4, r * 1.14, 0, 0, 0], 11, { crease: 50, wave: (a, v) => 1 + sin(a * 4 + r) * 0.05 * v }), { at }));
    m.geo({ mat: 'wick', bone }, strand([add(at, 0, l - 1, 0), add(at, 0.3, l + 2, 0)], [0.5, 0.4], { sides: 4, n: 2 }));
    m.geo({ mat: 'flame', bone }, place(turned([0, 8, 0.7, 6, 1.7, 3, 1.9, 1.4, 1.2, 0, 0, -0.4], 7, { crease: 80 }), { at: add(at, 0.3, l + 1, 0), s: r * 0.36 }));
    m.geo({ mat: 'core', bone }, place(turned([0, 4, 1, 1.6, 0.6, 0.2, 0, 0], 6, { crease: 80 }), { at: add(at, 0.3, l + 1, 0), s: r * 0.36 }));
  };
  const P = add(A, 3, 3, 0);
  candle('padL', add(P, 0, 9, 1), 4.2, 14);
  candle('padL', add(P, 6.4, 6.4, -5), 3.4, 9);
  candle('padL', add(P, -5.4, 8.6, -6), 3.2, 8);
  candle('padL', add(P, 7, 5.6, 5.4), 3, 6);

  // the helm: a candle as thick as a head
  m.piece('head', 0.85, 3400);
  const h = m.j('head');
  const slit = [box(add(h, 0, 12, 12), [8.4, 1.9, 9], 0.6), box(add(h, 0, 4, 13), [1.4, 7, 8], 0.5)];
  m.part({ mat: 'wax', k: 1.8, detail: 1.4 }, [['head', cut(cut(cyl(add(h, 0, -3, 1), add(h, 0, 25, 1), 11.8, 11, 2.2), slit[0]), slit[1])], ['neck', cyl(add(h, 0, -7, 0), add(h, 0, 0, 0.6), 13.6, 12, 1.4)], ...around(11, (a, i) => ['head', ball(add(h, sin(a) * 10, 25 + (i % 3) * 1.1, 1 + cos(a) * 10), 2.4)])]);
  m.part({ mat: 'wax', k: 1.2, detail: 1.4 }, [[0.55, 8, 2.2], [1.4, 15, 2.6], [2.3, 9, 2.2], [3.1, 18, 2.8], [4, 11, 2.3], [4.9, 16, 2.6], [5.75, 6, 2.1]].map(([a, l, r]) => ['head', tube([add(h, sin(a) * 9.6, 26, 1 + cos(a) * 9.6), add(h, sin(a) * 11.6, 22, 1 + cos(a) * 11.6), add(h, sin(a) * 11.9, 24 - l, 1 + cos(a) * 11.9)], [r * 0.8, r * 0.75, r], 0.5)]));
  m.part({ mat: 'dark' }, [['head', cyl(add(h, 0, 0, 0.6), add(h, 0, 18, 0.6), 9.4, 9.4, 1)]]);
  m.part({ mat: 'eye', sym: true, detail: 1.5 }, [['head', box(add(h, 4, 12, 8.2), [2.7, 1.15, 1.4], 0.5, [0, 20, 8])]]);
  m.geo({ mat: 'brass', bone: 'head' }, hoop(add(h, 0, -2, 0.8), 12.4, 1.2), hoop(add(h, 0, 16.6, 1), 11.7, 0.8));
  m.geo({ mat: 'brass', bone: 'head', sym: true }, bead(add(h, 11.6, 12, 1), 2, 9));
  m.geo({ mat: 'pool', bone: 'head' }, place(turned([0, 0.6, 6, 0.4, 9.4, -0.4], 16), { at: add(h, 0, 24.6, 1) }));
  // his flame bends back when he runs
  const top = add(h, 0, 25, 1);
  m.geo({ mat: 'wick', bone: 'head' }, strand([top, add(top, 0.4, 5, 0.3)], [1.1, 0.8], { sides: 5, n: 2 }));
  const fire = (u, v) => chainWeights('hair', 3, v, 'head');
  m.geo({ mat: 'flame', weights: fire }, ...around(6, (a, i) => { const r = 5.6; const t = 27 + (i % 3) * 4; return blade([add(top, sin(a) * 2, 2, cos(a) * 2), add(top, sin(a) * r, 8, cos(a) * r), add(top, sin(a + 0.4) * r * 0.62, 17, cos(a + 0.4) * r * 0.62), add(top, sin(a + 1) * 1.6, t, cos(a + 1) * 1.6)], [1.6, 4.8, 3.4, 0.2], 2.4, { up: [sin(a), 0.1, cos(a)], n: 8 }); }));
  m.geo({ mat: 'core', weights: fire }, place(turned([0, 19, 1.4, 14, 3.4, 8, 3.8, 5, 2.8, 2.4, 0, 1.4], 9, { crease: 80 }), { at: top }));

  // cloak of a deep red, tabard in the colour of the team
  m.geo({ mat: 'cloth', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.94 || u < 0.05 || u > 0.95 ? 'brass' : v > 0.84 ? 'lining' : 'cloth') }, sheet(18, 12, (u, v) => {
    const a = (u - 0.5) * (2.3 - v * 0.5);
    return [sin(a) * (20 + v * 14), 106 - v * 88 - abs(u - 0.5) * 7 * (1 - v), -2 - cos(a) * (12 + v * 6) - v * 11 + sin(u * 25) * 1.6 * v];
  }, 1.2));
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => ({ hips: 1 - v * 0.6, legL: v * 0.3, legR: v * 0.3 }), color: (u, v) => (v > 0.92 || u < 0.12 || u > 0.88 ? 'brass' : 'team') }, sheet(5, 8, (u, v) => [(u - 0.5) * (14 - v * 2) * s, 62 - v * 38 - (0.5 - abs(u - 0.5)) * v * 8, s * (17.4 + v * 4)], 1.1));

  // the shield: the dish of a candlestick, with its ring and what is left of the candle
  const c = seg(E, H, 0.5);
  const n = [0.72, 0.62, 0.3];
  const out = (k) => add(c, n[0] * k, n[1] * k, n[2] * k);
  m.geo({ mat: 'brass', bone: 'foreL', color: (u, v) => (v > 0.26 && v < 0.5 ? 'old' : 'brass') }, aim(turned([0, 1, 6, 1, 7, 2, 8, 1, 15, 1.6, 20, 4.6, 21.6, 5.4, 22, 4.2, 16, -0.4, 0, -1.4], 26, { crease: 40 }), out(10), out(30)));
  m.geo({ mat: 'brass', bone: 'foreL' }, aim(place(hoop([0, 0, 0], 4.6, 1.2, { segs: 14 }), { at: [0, 2.4, 25.6], rot: [0, 0, 0] }), out(10), out(30)));
  m.geo({ mat: 'red', bone: 'foreL', color: (u, v) => (v < 0.3 ? 'pool' : 'red') }, aim(turned([0, 7.4, 3, 7.6, 4.6, 8.6, 5, 7, 5, 3, 7, 1.4, 0, 1], 12, { crease: 50, wave: (a, v) => 1 + sin(a * 5) * 0.06 * v }), out(10), out(30)));

  // the snuffer: a bell on a pole; the open side points where he strikes
  const w = m.j('weaponR');
  const on = (x, y, z) => add(w, x, y, z);
  m.geo({ mat: 'iron', bone: 'weaponR' }, strand([on(0, 0, -26), on(0, 0, 62)], [2, 2.1], { sides: 8, n: 2, up: [0, 1, 0] }));
  m.geo({ mat: 'dusk', bone: 'weaponR' }, strand([on(0, 0, -14), on(0, 0, 10)], [2.8, 2.8], { sides: 8, n: 2 }));
  m.geo({ mat: 'brass', bone: 'weaponR' }, bead(on(0, 0, -28), 3.4, 9), strand([on(0, 0, 11), on(0, 0, 14)], [3.8, 3.8], { sides: 9, n: 2 }), strand([on(0, 0, 40), on(0, 0, 43)], [3.4, 3.4], { sides: 9, n: 2 }), bead(on(0, 0, 66), 5, 10), strand([on(0, 0, 60), on(0, 5, 72), on(0, 11, 76)], [2.4, 2.2, 0.4], { sides: 7, n: 6 }));
  m.geo({ mat: 'brass', bone: 'weaponR', color: (u, v) => (v > 0.86 ? 'dark' : v > 0.6 && v < 0.7 ? 'old' : 'brass') }, aim(turned([0, 17, 2.6, 16, 4.4, 13, 6, 7, 9.4, 1, 13.4, -6, 14.6, -8.4, 14, -9.4, 12.2, -8, 8, -1, 0, 5], 20, { crease: 40 }), on(0, -4, 66), on(0, 16, 66)));
  Object.assign(m.info, { stance: 'onehand', tip: on(0, -8, 68), top: 172, light: [255, 170, 70], lightY: 140 });
  return m;
}
