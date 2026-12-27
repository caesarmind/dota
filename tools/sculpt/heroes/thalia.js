// Omniknight: an old champion of the light in white steel and gold, with a snowy beard, a blue cloak and a hammer that shines from within.
import { add, arms, around, band, bead, cuff, dome, face, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { blade, block, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chain, chainWeights, humanoid } from '../model.js';
import { box, cap, cut, cyl, ell, half, shell } from '../sdf.js';

export default function thalia() {
  const m = new Model('thalia', { height: 154, dark: 0.72 });
  m.materials({
    skin: ['#e2ab84', { pat: 'skin', rough: 0.5 }], steel: ['#a9b4c4', { pat: 'metal', rough: 0.28, metal: 0.86 }], shade: ['#6d7f9c', { pat: 'metal', rough: 0.34, metal: 0.82 }], gold: ['#e3ac3e', { pat: 'metal', rough: 0.26, metal: 0.92 }], blue: ['#2d57b4', { pat: 'cloth' }], deep: ['#1d3a7c', { pat: 'cloth' }], white: ['#ece6d6', { pat: 'cloth' }],
    leather: ['#5e3f29', { pat: 'leather' }], beard: ['#f1efe9', { pat: 'fur', rough: 0.6 }], grey: ['#c7c5c2', { pat: 'fur', rough: 0.6 }], eye: ['#4f9ae0', { rough: 0.12 }], pearl: ['#faf7f0', {}], lips: ['#a8614e', { rough: 0.4 }], light: ['#fff3b4', { glow: 0.95 }], ray: ['#ffd35a', { glow: 0.55 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 60, torso: 48, neck: 4, shoulder: 23.5, upper: 25, fore: 25, hipW: 10.5, lean: 2, foot: 8 });
  chain(m, 'cape', 'chest', [[0, 104, -12], [0, 80, -17], [0, 56, -20], [0, 32, -23]]);
  m.bone('flap1', 'hips', [0, 58, 13]).bone('flap2', 'flap1', [0, 42, 16]);

  m.piece('body', 1.25, 7400);
  torso(m, { mat: 'steel', chest: [21, 17, 14.4], waist: [15.6, 13, 12], hips: [16, 10, 12.6], neck: 8, pecs: 4, back: 3 });
  arms(m, { mat: 'white', r: [9.4, 7.6, 6.4, 7.4, 5.2] });
  legs(m, { mat: 'white', r: [10.6, 8.4, 6.8, 7, 5.2] });
  fists(m, { mat: 'shade', s: 1.2 });
  const c = m.j('chest');
  const [E, H, L, S, F] = ['foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  // breastplate with a golden edge and a sun on it, three plates over the belly
  m.over('torso', 'steel', 2.2, half(half(box([0, 96, 4], [32, 15, 32], 3), [0, 109, -6], [0, 0.9, -1]), [0, 104, 6], [0, 1, 0.5]));
  m.over('torso', 'gold', 2.9, half(box([0, 82, 4], [32, 1.4, 32], 0.6), [0, 82, 0], [0, 0, 0.001]));
  m.over('torso', 'gold', 2.8, half(half(box([0, 102, 4], [30, 8, 30], 3), [0, 103.4, 6], [0, -1, -0.5]), [0, 105.6, 6], [0, 1, 0.5]));
  for (const [y, w] of [[76.6, 2.2], [71, 2], [65.6, 1.8]]) m.over('torso', 'shade', w, box([0, y, 0], [30, 1.9, 30], 0.8));
  const sun = around(16, (a, i) => { const r = i % 2 ? 4.4 : i % 4 ? 7.6 : 11; return [Math.sin(a) * r, Math.cos(a) * r]; }).flat();
  const mid = [0, c[1] + 10, c[2] + 19];
  m.geo({ mat: 'gold', bone: 'chest' }, place(slab(sun, 1.2, { edge: 1 }), { at: mid, rot: [-6, 0, 0] }), hoop(add(mid, 0, 0, 1), 4.6, 0.9, { rot: [84, 0, 0] }));
  m.geo({ mat: 'light', bone: 'chest' }, bead(add(mid, 0, 0, 1), 3.4, 12));
  // belt and hip plates
  m.part({ mat: 'leather' }, [['hips', cyl([0, 57.4, 0.6], [0, 63.4, 0.6], 17.4, 16.6, 1.4)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 57.8, 0.6], 17.4, 0.9), hoop([0, 63, 0.6], 16.6, 0.9), place(turned([0, 3, 4.4, 2.4, 6, 0.6, 6.8, -0.6], 14), { at: [0, 60.4, 16.6], rot: [90, 0, 0] }));
  for (const [a, w] of [[0.86, 8], [-0.86, 8], [1.74, 8], [-1.74, 8], [2.62, 7.4], [-2.62, 7.4]]) {
    const b = a > 0 ? 'legL' : 'legR';
    const g = (a * 180) / Math.PI;
    m.part({ mat: 'steel' }, [[b, box([Math.sin(a) * 17.8, 50, Math.cos(a) * 16], [w, 8.4, 2], 1.4, [-10, g, 0])]]);
    m.part({ mat: 'gold' }, [[b, box([Math.sin(a) * 19.2, 42.4, Math.cos(a) * 17.4], [w * 0.94, 1.4, 2.1], 0.7, [-10, g, 0])]]);
  }
  // legs and boots in plate
  m.part({ mat: 'steel', sym: true, k: 1.4 }, [
    ['legL', half(cyl(seg(L, S, 0.42), seg(L, S, 0.92), 10.6, 9.2, 1.4), L, [0, 0, -1])], ['shinL', cyl(seg(S, F, 0.12), seg(S, F, 0.96), 8.8, 7.4, 1.4)], ['footL', cap(add(F, 0, 0, -1), add(F, 1, -3, 9), 7, 5.8)], ['footL', cap(add(F, 1, -3.6, 8), add(F, 1.4, -4.6, 15), 5.4, 3.8)], ['footL', ell(add(F, 0, -3.6, -4), [5.6, 4.4, 5.2])],
  ]);
  m.part({ mat: 'gold', sym: true }, [['shinL', ell(add(S, 0.3, 1, 4.2), [6.4, 6.8, 5.4])]]);
  m.geo({ mat: 'gold', bone: 'shinL', sym: true }, cuff(S, F, 0.16, 8.9, 1.2, 1), cuff(S, F, 0.92, 7.7, 1.2, 1));
  // gauntlets
  m.part({ mat: 'steel', sym: true, k: 1.2 }, [['foreL', band(E, H, 0.14, 0.92, 8.2, 7.2, 1.4)], ['foreL', band(E, H, 0.72, 1.02, 7.6, 9, 1.2)]]);
  m.geo({ mat: 'gold', bone: 'foreL', sym: true }, cuff(E, H, 0.14, 8.2, 1.3, 1), cuff(E, H, 0.7, 7.8, 1.1, 0.9), cuff(E, H, 1, 9.1, 1.4, 1));
  m.geo({ mat: 'blue', bone: 'foreL', sym: true }, cuff(E, H, 0.42, 8, 3.4, 0.5));
  // big round shoulders: a dome over two plates
  for (const side of ['L', 'R']) {
    const x = side === 'L' ? 1 : -1;
    const O = m.j(`arm${side}`);
    for (const [i, [dx, dy, r, up]] of [[1.4, 4.6, 15, 40], [4.6, -3.4, 15.4, 6.4], [6.6, -9.4, 14.6, 6]].entries()) {
      const p = [O[0] + x * dx, O[1] + dy, O[2]];
      m.part({ mat: i === 1 ? 'shade' : 'steel', detail: 1.2 }, [[`pad${side}`, half(dome(p, [r, r * 0.86, r * 0.98], [0, 0, -20 * x], 1.3, p, [-0.36 * x, -1, 0]), add(p, 0, up, 0), [0.36 * x, 1, 0])]]);
      m.geo({ mat: 'gold', bone: `pad${side}` }, hoop(add(p, 0, 0.4, 0), r + 0.9, i ? 1.1 : 1.6, { rot: [0, 0, -20 * x], s: [1, 1, 0.98] }));
    }
    m.geo({ mat: 'gold', bone: `pad${side}` }, place(slab(around(8, (a, i) => { const r = i % 2 ? 2.6 : 6.4; return [Math.sin(a) * r, Math.cos(a) * r]; }).flat(), 1, { edge: 0.8 }), { at: add(O, x * 11.4, 12.4, 6), rot: [-34, x * 46, 0] }));
  }

  // the head: open helm with a crest, a white beard down to the breastplate
  m.piece('head', 0.8, 3400);
  const h = m.j('head');
  face(m, { skin: 'skin', white: 'pearl', lips: 'lips', brow: 'beard', jaw: 1.14, nose: 1.15, s: 1.06, ears: 0 });
  m.part({ mat: 'beard', sym: true, k: 0.8, detail: 2 }, [['head', cap(add(h, 1.5, 9.2, 9.6), add(h, 6.6, 9.6, 7.2), 1, 0.7)]]);
  m.part({ mat: 'beard', k: 2, detail: 1.4 }, [['head', ell(add(h, 0, -2.4, 6), [7.4, 4.2, 5])], ['head', cap(add(h, 7.4, 4, 3.4), add(h, 6.6, -2, 4.6), 2, 2.6)], ['head', cap(add(h, -7.4, 4, 3.4), add(h, -6.6, -2, 4.6), 2, 2.6)]]);
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) / 4;
    const l = 25 - Math.abs(x) * 10 + (i % 2) * 2.6;
    m.geo({ mat: 'beard', weights: (u, v) => ({ head: 1 - v * 0.5, chest: v * 0.5 }), color: (u, v) => (v > 0.72 ? 'grey' : 'beard') }, blade([add(h, x * 6.6, 0, 10 - Math.abs(x) * 3), add(h, x * 8, -1 - l * 0.45, 16 - Math.abs(x) * 3.4), add(h, x * 5.4, -1 - l, 19.4 - Math.abs(x) * 2.6)], [3, 4, 0.2], 3, { up: [0, 0, 1], n: 7 }));
  }
  for (const s of [1, -1]) m.geo({ mat: 'beard', bone: 'head' }, blade([[0.4, 2, 10.8], [4, 0.4, 11.4], [8, -4, 9.6], [9.4, -9, 8.4]].map(([x, y, z]) => add(h, x * s, y, z)), [1.4, 2, 1.6, 0.1], 1.4, { up: [0, 0.4, 1], n: 8 }));
  m.part({ mat: 'steel', detail: 1.6, k: 0.6 }, [
    ['head', cut(shell(ell(add(h, 0, 9.4, -0.2), [11.6, 13.4, 12.8]), 1.3), box(add(h, 0, 0.8, 12), [6.8, 12, 9], 2))], ['neck', half(shell(cyl(add(h, 0, -8, -1), add(h, 0, 1, -1), 13, 10.6, 1), 1.1), add(h, 0, 0, 1), [0, 0, 1])],
  ]);
  m.geo({ mat: 'gold', bone: 'head' }, strand([[-7.4, -7, 8.4], [-7.6, 4, 10], [-6.4, 12, 10.8], [0, 14, 13], [6.4, 12, 10.8], [7.6, 4, 10], [7.4, -7, 8.4]].map((q) => add(h, ...q)), [1.1, 1.3, 1.1], { sides: 6, n: 26 }), hoop(add(h, 0, 13.4, -0.2), 11.8, 1, { rot: [-10, 0, 0], s: [1, 1.6, 1.08] }));
  m.geo({ mat: 'gold', bone: 'head' }, blade([add(h, 0, 13.6, 13), add(h, 0, 22, 10), add(h, 0, 27, -2), add(h, 0, 22, -14), add(h, 0, 11, -17)], [2.4, 4, 4.6, 4, 0.4], 1.8, { up: [1, 0, 0], n: 14 }));
  m.geo({ mat: 'light', bone: 'head' }, bead(add(h, 0, 15.4, 13.4), 1.9, 8));
  for (const [y, l, r] of [[13, 19, 0], [9.6, 16, 1], [6.4, 12, 2]]) m.geo({ mat: 'gold', bone: 'head', sym: true }, blade([add(h, 11, y, 2), add(h, 14.6, y + 4 - r, -3), add(h, 15.6, y + 9 - r * 3, -l)], [2.2, 3.4, 0.2], 1.2, { up: [1, 0.2, 0], n: 7 }));

  // tabard and cloak
  for (const s of [1, -1]) {
    m.geo({ mat: 'blue', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (v > 0.92 || u < 0.1 || u > 0.9 ? 'gold' : s > 0 ? 'team' : 'blue') },
      sheet(6, 8, (u, v) => [(u - 0.5) * (17 - v * 1.4) * s, 58 - v * 38 - (0.5 - Math.abs(u - 0.5)) * v * 7, s * (17 + v * 4.6)], 1.1));
  }
  m.geo({ mat: 'blue', weights: (u, v) => chainWeights('cape', 4, v, 'chest'), color: (u, v) => (v > 0.94 || u < 0.05 || u > 0.95 ? 'gold' : v > 0.8 ? 'deep' : 'blue') },
    sheet(14, 13, (u, v) => {
      const a = (u - 0.5) * (2.5 - v * 0.5);
      return [Math.sin(a) * (20 + v * 14), 106 - v * 82 - Math.abs(u - 0.5) * 5 * (1 - v), -6 - Math.cos(a) * (8 + v * 7) - v * 8 + Math.sin(u * 24) * 1.6 * v];
    }, 1.1));

  // the hammer: struck with either end, +y is one of them
  const w = m.j('weaponR');
  const at = (y, z, x = 0) => add(w, x, y, z);
  m.geo({ mat: 'leather', bone: 'weaponR' }, strand([at(0, -44), at(0, 40)], [2.3, 2.5], { sides: 8, n: 2 }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, ...[-46, -30, -12, 12, 30].map((z) => strand([at(0, z), at(0, z + 1.6), at(0, z + 3.2)], [2.6, 3.6, 2.6], { sides: 8, n: 4 })), place(turned([0, 5, 3, 2.6, 3.8, 0, 2.4, -3], 8), { at: at(0, -48), rot: [-90, 0, 0] }));
  m.geo({ mat: 'steel', bone: 'weaponR' }, place(block([9.4, 15, 9.4], 2.4), { at: at(0, 48) }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, ...[1, -1].flatMap((s) => [place(block([11, 2.4, 11], 1.4), { at: at(s * 8.4, 48) }), place(block([11.4, 3.4, 11.4], 1.6), { at: at(s * 18, 48) })]), place(turned([0, 9, 2.4, 3, 5, 0], 6, { crease: 10 }), { at: at(0, 57), rot: [90, 0, 0] }));
  m.geo({ mat: 'shade', bone: 'weaponR' }, ...[1, -1].map((s) => place(turned([0, 5, 6, 4.4, 8.4, 0], 8, { crease: 15 }), { at: at(s * 21, 48), rot: s > 0 ? null : [180, 0, 0] })));
  for (const s of [1, -1]) {
    m.geo({ mat: 'gold', bone: 'weaponR' }, hoop(at(0, 48, s * 9.6), 5, 1.1, { rot: [0, 0, 90] }));
    m.geo({ mat: 'light', bone: 'weaponR' }, bead(at(0, 48, s * 9), 4.2, 12));
    m.geo({ mat: 'ray', bone: 'weaponR' }, ...[1, -1].map((q) => strand([at(q * 6.4, 48, s * 9.6), at(q * 14.4, 48, s * 9.6)], [1.2, 0.3], { sides: 4, n: 2 })));
  }
  Object.assign(m.info, { stance: 'warhammer', grip: at(0, -21), tip: at(0, 52), top: 150 });
  return m;
}
