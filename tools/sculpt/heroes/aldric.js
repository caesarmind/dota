// Sven: a giant with blue skin in dark steel and gold. A closed helm with two great horns, a gauntlet that holds the storm, a sword as broad as a door.
import { add, arms, around, band, bead, cuff, dome, fists, hoop, legs, seg, torso } from '../anatomy.js';
import { aim, place, sheet, slab, strand, turned } from '../geo.js';
import { Model, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cut, cyl, ell, half, shell } from '../sdf.js';

export default function aldric() {
  const m = new Model('aldric', { height: 158, dark: 0.66 });
  m.materials({
    skin: ['#4f82b8', { pat: 'skin', rough: 0.5 }], steel: ['#6e7178', { pat: 'metal', rough: 0.36, metal: 0.82 }], deep: ['#363c48', { pat: 'metal', rough: 0.42, metal: 0.75 }], bright: ['#d5dfea', { pat: 'metal', rough: 0.2, metal: 0.92 }],
    gold: ['#d9a23c', { pat: 'metal', rough: 0.3, metal: 0.9 }], cloth: ['#24457f', { pat: 'cloth' }], dark: ['#10151d', { rough: 0.7 }], leather: ['#4b3222', { pat: 'leather' }], fur: ['#7d6a58', { pat: 'fur' }], pale: ['#b3a48e', { pat: 'fur' }],
    horn: ['#e2d6b6', { pat: 'bone', rough: 0.4 }], bolt: ['#7fe2ff', { glow: 0.85 }], eye: ['#8fe8ff', { glow: 1 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 61, torso: 50, neck: 3, shoulder: 26, upper: 27, fore: 26, hipW: 11, lean: 3, foot: 8 });
  m.bone('flap1', 'hips', [0, 60, 12]).bone('flap2', 'flap1', [0, 43, 15]);

  m.piece('body', 1.3, 7800);
  torso(m, { mat: 'skin', chest: [23, 18, 14.6], waist: [15, 13, 11.4], hips: [15.4, 10, 12.4], neck: 9, pecs: 4, back: 5 });
  arms(m, { mat: 'skin', r: [11, 9, 7.2, 8.8, 6], biceps: 1.25 });
  legs(m, { mat: 'cloth', r: [11.4, 9, 7, 7.6, 5.4] });
  const c = m.j('chest');
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  // breastplate: dark steel with a golden edge, a gem of storm light
  m.over('torso', 'steel', 2.6, half(box([0, 100, 4], [34, 17, 34], 3), [0, 110, -8], [0, 0.9, -1]));
  m.over('torso', 'deep', 3.4, box([0, 98, 16], [8, 18, 16], 2));
  m.over('torso', 'gold', 3.9, half(half(shell(box([0, 98, 16], [9.4, 19, 16], 2), 1.1), [0, 115, 0], [0, 1, 0]), [0, 82, 0], [0, -1, 0]));
  m.over('torso', 'gold', 3.4, half(box([0, 84, 4], [34, 1.5, 34], 0.6), [0, 84, 0], [0, 0, 0.001]));
  m.geo({ mat: 'gold', bone: 'chest' }, hoop([0, c[1] + 15, c[2] + 18.4], 5.4, 1.4, { rot: [76, 0, 0] }));
  m.geo({ mat: 'bolt', bone: 'chest' }, bead([0, c[1] + 15, c[2] + 17.6], 4.4, 12));
  for (const [y, z] of [[79, 11.4], [73, 11]]) m.part({ mat: 'skin', sym: true, k: 1.6 }, [['spine', ell([4, y, z], [4.2, 3.4, 2.2])]]);
  // belt, plates around the hips
  m.part({ mat: 'leather' }, [['hips', cyl([0, 60, 0.6], [0, 68, 0.6], 17.4, 16.8, 1.6)]]);
  m.geo({ mat: 'gold', bone: 'hips' }, hoop([0, 60.6, 0.6], 17.4, 0.9), hoop([0, 67.4, 0.6], 16.8, 0.9), place(turned([0, 3, 4, 2.6, 6.4, 0.6, 7.6, 0, 6.4, -1.4], 14), { at: [0, 64, 17], rot: [90, 0, 0] }));
  for (const [a, w] of [[0.8, 8], [-0.8, 8], [1.7, 8], [-1.7, 8], [2.6, 7.4], [-2.6, 7.4]]) {
    const b = a > 0 ? 'legL' : 'legR';
    const d = (a * 180) / Math.PI;
    m.part({ mat: 'steel' }, [[b, box([Math.sin(a) * 17.6, 52, Math.cos(a) * 16], [w, 9.6, 2], 1.4, [-10, d, 0])]]);
    m.part({ mat: 'gold' }, [[b, box([Math.sin(a) * 19, 43.4, Math.cos(a) * 17.4], [w * 0.92, 1.5, 2.1], 0.8, [-10, d, 0])]]);
  }
  // legs in plate, big boots
  m.part({ mat: 'steel', sym: true, k: 1.5 }, [
    ['legL', half(cyl(seg(L, S, 0.4), seg(L, S, 0.94), 11.4, 9.8, 1.4), L, [0, 0, -1])], ['shinL', cyl(seg(S, F, 0.1), seg(S, F, 0.96), 9.6, 7.8, 1.4)], ['footL', cap(add(F, 0, 0, -1), add(F, 1, -3, 9), 7.4, 6.2)], ['footL', cap(add(F, 1, -3.4, 8), add(F, 1.4, -5, 18), 5.8, 2.8)], ['footL', ell(add(F, 0, -3.6, -4), [6, 4.4, 5.6])],
  ]);
  m.part({ mat: 'deep', sym: true }, [['shinL', ell(add(S, 0.3, 1.2, 4.4), [7.2, 8.4, 6])]]);
  m.geo({ mat: 'gold', bone: 'shinL', sym: true }, cuff(S, F, 0.14, 9.6, 1.3, 1), cuff(S, F, 0.9, 8.2, 1.3, 1), bead(add(S, 0.3, 1.6, 10.4), 2));
  // right arm: bracer. Left arm: the huge gauntlet he throws
  fists(m, { mat: 'leather', s: 1.16, side: 'R' });
  const right = ([x, y, z]) => [-x, y, z];
  m.part({ mat: 'steel' }, [['foreR', band(right(E), right(H), 0.24, 0.9, 8.8, 7.4, 1.4)]]);
  m.geo({ mat: 'gold', bone: 'foreR' }, cuff(right(E), right(H), 0.26, 8.8, 1.3, 1), cuff(right(E), right(H), 0.9, 7.8, 1.3, 1));
  fists(m, { mat: 'deep', s: 1.66, side: 'L' });
  m.part({ mat: 'steel', k: 1.4 }, [['foreL', band(E, H, 0.1, 0.8, 9.4, 11, 1.6)], ['foreL', band(E, H, 0.6, 1.06, 10.6, 13.6, 1.4)]]);
  m.geo({ mat: 'gold', bone: 'foreL' }, cuff(E, H, 0.1, 9.4, 1.4, 1), cuff(E, H, 0.56, 10.9, 1.2, 1), cuff(E, H, 1.04, 13.8, 1.8, 1.2));
  m.geo({ mat: 'bolt', bone: 'foreL' }, ...around(8, (a) => {
    const n = [Math.cos(a) * 0.68, Math.cos(a) * 0.72, Math.sin(a)];
    const p = seg(E, H, 0.82);
    return aim(turned([0, 2, 1.3, 1, 1.5, 0], 6), add(p, n[0] * 12, n[1] * 12, n[2] * 12), add(p, n[0] * 16, n[1] * 16, n[2] * 16));
  }));
  m.geo({ mat: 'bolt', bone: 'handL' }, bead(add(H, 8.6, 0.6, 0.6), 3.2, 10));
  // shoulders: three plates each, spikes on the left one
  for (const [side, k] of [['L', 1], ['R', 0.88]]) {
    const x = side === 'L' ? 1 : -1;
    const O = m.j(`arm${side}`);
    for (const [i, [dx, dy, r, up]] of [[2, 6, 14, 30], [5, 0, 16.4, 7.4], [7.6, -6.4, 17.6, 7]].entries()) {
      const p = [O[0] + x * dx * k, O[1] + dy * k, O[2]];
      m.part({ mat: i === 1 ? 'deep' : 'steel', detail: 1.2 }, [[`pad${side}`, half(dome(p, [r * k, r * 0.8 * k, r * 0.96 * k], [0, 0, -24 * x], 1.3, p, [-0.42 * x, -1, 0]), add(p, 0, up * k, 0), [0.42 * x, 1, 0])]]);
      m.geo({ mat: 'gold', bone: `pad${side}` }, hoop(add(p, 0, 0.4, 0), r * k + 1, 1.2, { rot: [0, 0, -23 * x], s: [1, 1, 0.96] }));
    }
    if (side === 'L') m.geo({ mat: 'horn', bone: 'padL' }, ...[[-8, 13, 3], [1, 16, 6], [10, 13, 3]].map(([z, y, q]) => aim(turned([0, 15, 1.4, 9, 2.6, 3, 3.4, 0], 8), add(O, q, y, z), add(O, q + 7, y + 15, z * 1.4))));
  }
  m.part({ mat: 'fur', k: 3 }, around(10, (a) => ['chest', ball([Math.sin(a) * 19, 113 - Math.abs(Math.sin(a)) * 3, -4 + Math.cos(a) * 10], 6)], 1.7, 4.6));
  m.part({ mat: 'pale', k: 3 }, around(8, (a) => ['chest', ball([Math.sin(a) * 23, 110 - Math.abs(Math.sin(a)) * 3, -5 + Math.cos(a) * 13], 4.4)], 1.9, 4.4));

  // the helm: a narrow slit, a ridge, two horns
  m.piece('head', 0.85, 3000);
  const h = m.j('head');
  m.part({ mat: 'dark' }, [['head', ell(add(h, 0, 9, 0), [9.4, 11.4, 10])]]);
  m.part({ mat: 'steel', detail: 1.6, k: 0.6 }, [
    ['head', cut(cut(shell(ell(add(h, 0, 9, 0.4), [11.6, 14.4, 12.8]), 1.3), box(add(h, 0, 9.2, 12), [8.6, 1.7, 9], 0.4)), box(add(h, 0, 0, 13), [1.6, 9, 9], 0.4))], ['neck', half(shell(cyl(add(h, 0, -9, 0), add(h, 0, 2, 0), 14.4, 10.8, 1), 1.1), add(h, 0, 1, 0), [0, 1, 0])],
  ]);
  m.part({ mat: 'gold', detail: 1.4, k: 0.8 }, [['head', half(shell(ell(add(h, 0, 9.4, 0.8), [2, 16, 14.4]), 1.1), add(h, 0, 11.6, 0), [0, -1, 0])]]);
  m.part({ mat: 'gold', sym: true, detail: 1.4 }, [['head', cap(add(h, 1.2, 12.4, 13), add(h, 9.6, 13.6, 7.2), 1.3, 0.9)], ['head', cap(add(h, 2.4, 5.6, 12.9), add(h, 3, -4, 10.8), 1, 0.7)]]);
  m.part({ mat: 'eye', sym: true }, [['head', box(add(h, 4.4, 9.2, 9.8), [2.8, 1, 1.4], 0.4, [0, 22, 6])]]);
  m.geo({ mat: 'gold', bone: 'head', sym: true }, cuff(add(h, 9, 14, 0), add(h, 20, 18, -1), 0.24, 5, 1.6, 1.1, 14));
  m.geo({ mat: 'horn', bone: 'head', sym: true, color: (u, v) => (v > 0.86 ? 'pale' : 'horn') }, strand([add(h, 9, 14, 0), add(h, 19, 16.6, -1), add(h, 28, 25, -1), add(h, 29, 39, 2), add(h, 23, 50, 6)], [5, 4.9, 4.2, 2.8, 0.2], { sides: 9, n: 18 }));

  // cloth between the plates
  for (const s of [1, -1]) {
    m.geo({ mat: 'cloth', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (v > 0.92 || u < 0.12 || u > 0.88 ? 'gold' : s > 0 ? 'team' : 'cloth') },
      sheet(5, 8, (u, v) => [(u - 0.5) * (15 - v * 2) * s, 62 - v * 39 - (0.5 - Math.abs(u - 0.5)) * v * 9, s * (16.4 + v * 4.6)], 1.1));
  }

  // the sword
  const w = m.j('weaponR');
  const at = (y, z) => add(w, 0, y, z);
  m.geo({ mat: 'leather', bone: 'weaponR' }, strand([at(0, -28), at(0, 9)], [2.7, 2.7], { sides: 8, n: 2 }));
  m.geo({ mat: 'gold', bone: 'weaponR' }, place(turned([0, 5.4, 3.6, 3.4, 4.8, 0, 3.6, -3.4, 0, -5.4], 8), { at: at(0, -31) }), place(slab([8, 0, 10, 6, 7, 19, 13, 23, 18, 10, 20, 0, 18, -10, 13, -23, 7, -19, 10, -6], 3.2, { edge: 1.4 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'bright', bone: 'weaponR' }, place(slab([16, 10.4, 26, 9.6, 34, 12.6, 78, 12, 100, 9, 116, 0, 100, -9, 78, -12, 34, -12.6, 26, -9.6, 16, -10.4], 2.2, { edge: 4 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'deep', bone: 'weaponR' }, place(slab([18, 4.4, 40, 5.4, 84, 4, 92, 0, 84, -4, 40, -5.4, 18, -4.4], 2.7, { edge: 0.8 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'bolt', bone: 'weaponR' }, ...[28, 42, 56, 70].map((x, i) => place(slab(i % 2 ? [x, 0, x + 4, 2.4, x + 8, 0, x + 4, -2.4] : [x, 1.8, x + 8, 0.6, x + 8, -1.8, x, -0.6], 3.1), { at: w, rot: [0, -90, 0] })));
  Object.assign(m.info, { stance: 'greatsword', grip: at(0, -21), tip: at(0, 110), top: 162 });
  return m;
}
