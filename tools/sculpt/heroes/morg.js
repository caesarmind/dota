// Pudge: a mountain of dead flesh sewn together, his belly torn open. A cleaver in one hand, a meat hook on a chain in the other.
import { add, arms, around, band, bead, cuff, fists, hoop, links, seg, torso } from '../anatomy.js';
import { place, sheet, slab, strand } from '../geo.js';
import { Model, chainWeights, humanoid } from '../model.js';
import { ball, box, cap, cut, ell, half, ring, tube } from '../sdf.js';

export default function morg() {
  const m = new Model('morg', { height: 140, dark: 0.7 });
  m.materials({
    skin: ['#b8a084', { pat: 'skin', rough: 0.45 }], rot: ['#8f9a6c', { pat: 'skin', rough: 0.45 }], sore: ['#a8705c', { pat: 'skin', rough: 0.4 }], wound: ['#5e1414', { pat: 'skin', rough: 0.25 }], meat: ['#a8322c', { pat: 'skin', rough: 0.25 }],
    thread: ['#231a16', { pat: 'leather' }], leather: ['#5c3a26', { pat: 'leather' }], cloth: ['#5a4a3c', { pat: 'cloth' }], blood: ['#6b1713', { pat: 'leather', rough: 0.35 }], strap: ['#35231a', { pat: 'leather' }],
    iron: ['#4c5058', { pat: 'metal', rough: 0.5, metal: 0.8 }], steel: ['#c3cad0', { pat: 'metal', rough: 0.3, metal: 0.88 }], rust: ['#7d4a2e', { pat: 'metal', rough: 0.7, metal: 0.5 }], wood: ['#5f3d25', { pat: 'wood' }],
    bone: ['#e6dabb', { pat: 'bone', rough: 0.45 }], eye: ['#f3e6a4', { glow: 0.35 }], pupil: ['#1a0f0c', {}], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 42, torso: 60, neck: 0, shoulder: 31, upper: 28, fore: 28, hipW: 15, lean: 6, foot: 8 });
  Object.assign(m.j('head'), [0, 103, 14]);
  m.bone('jaw', 'head', [0, 103, 17]).bone('flap1', 'hips', [0, 44, 30]).bone('flap2', 'flap1', [0, 30, 33]);

  m.piece('body', 1.45, 7600);
  torso(m, { mat: 'skin', chest: [29, 20, 20], waist: [28, 20, 22], hips: [23, 14, 19], neck: 14, k: 12, belly: [32, 27, 28], back: 7, pecs: 7 });
  arms(m, { mat: 'skin', r: [13.4, 10.6, 9, 11, 7.8], biceps: 0.9 });
  fists(m, { mat: 'skin', s: 1.42 });
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const right = ([x, y, z]) => [-x, y, z];
  // skin of several owners
  const on = { on: ['skin'] };
  m.paint('rot', ell(seg(right(E), right(H), 0.6), [15, 17, 15]), on);
  m.paint('rot', ell([20, 98, -8], [17, 15, 18]), on);
  m.paint('sore', ell([-24, 58, 24], [11, 13, 14]), on);
  m.paint('sore', ell(add(A, 8, -8, 6), [9, 9, 9]), on);
  // the front of the belly as a surface, so that things can lie on it
  const front = (x, y, out = 0) => [x, y, 11.4 + 28 * Math.sqrt(Math.max(0.05, 1 - (x / 32) ** 2 - ((y - 55.4) / 27) ** 2)) + out];
  // the wound: raw flesh, ribs and a loop of gut, held together by a few stitches
  const slash = (v) => [5 + Math.sin(v * 3) * 3, 79 - v * 40];
  const wide = (v) => Math.sin(Math.min(1, v * 1.05 + 0.04) * Math.PI) ** 0.8 * 8.4;
  m.geo({ mat: 'wound', bone: 'spine' }, sheet(6, 14, (u, v) => {
    const [x, y] = slash(v);
    return front(x + (u - 0.5) * 2 * wide(v), y, 0.9 - Math.abs(u - 0.5) * 1.4);
  }, 1));
  for (const s of [1, -1]) m.geo({ mat: 'sore', bone: 'spine' }, strand(Array.from({ length: 9 }, (_, i) => { const [x, y] = slash(i / 8); return front(x + s * (wide(i / 8) + 0.6), y, 0.5); }), [1.2, 2.2, 2.4, 2.2, 1.2], { sides: 7, n: 16 }));
  for (const v of [0.34, 0.48, 0.62]) {
    const [x, y] = slash(v);
    m.geo({ mat: 'bone', bone: 'spine' }, strand([front(x - wide(v), y + 1.6, 0.6), front(x, y - 0.4, 2.8), front(x + wide(v), y + 2, 0.6)], [1.3, 1.7, 1.3], { sides: 7, n: 6 }));
  }
  m.geo({ mat: 'meat', bone: 'spine' }, strand([front(1, 50, 0.6), front(7, 47, 2.6), front(10, 43, 3), front(5, 40, 3.2), front(1, 42.6, 2.6), front(4, 45.6, 1)], [2.6, 2.8, 2.8, 2.8, 2.8, 2.4], { sides: 8, n: 18 }));
  const stitch = (bone, p, q) => m.geo({ mat: 'thread', bone }, strand([p, add(seg(p, q, 0.5), 0, 0, 1.4), q], [0.9, 0.9], { sides: 5, n: 4 }));
  for (const v of [0.03, 0.12, 0.22, 0.84, 0.95]) {
    const [x, y] = slash(v);
    stitch('spine', front(x - wide(v) - 4, y + 1.6, 0.8), front(x + wide(v) + 4, y - 1.6, 0.8));
  }
  for (const y of [70, 64, 58, 52, 46]) stitch('spine', front(-17.6, y + 1.6, 0.8), front(-10, y - 0.6, 0.8));
  m.geo({ mat: 'thread', bone: 'spine' }, strand([front(-13.6, 73, 0.7), front(-14.6, 58, 0.7), front(-13, 43, 0.7)], [0.7, 0.7], { sides: 5, n: 10 }));
  // seams around the arms
  for (const [a, b, t, r, s] of [[A, E, 0.62, 10.4, 'L'], [right(E), right(H), 0.12, 10, 'R']]) {
    const c = seg(a, b, t);
    const d = seg(a, b, t + 0.16);
    const bone = s === 'L' ? 'armL' : 'foreR';
    m.geo({ mat: 'thread', bone }, cuff(a, b, t + 0.08, r - 0.2, 0.7, 0.7));
    for (const q of around(9, (k) => k)) {
      const o = [Math.cos(q) * r * 0.74 * (s === 'L' ? 1 : -1), Math.cos(q) * r * 0.7, Math.sin(q) * r * 1.02];
      stitch(bone, add(c, ...o), add(d, ...o));
    }
  }
  // legs: torn trousers, bare feet
  m.part({ mat: 'cloth', sym: true, k: 5, soft: 5 }, [['legL', cap(add(L, 0.5, 0), add(S, 0.6, 2), 15.6, 12.6)], ['shinL', cap(add(S, 0.6, 2), seg(S, F, 0.34), 12.6, 11)]]);
  m.part({ mat: 'skin', sym: true, k: 3 }, [['shinL', cap(seg(S, F, 0.2), F, 9, 8)], ['footL', cap(add(F, 0, -1, 0), add(F, 2, -3.4, 8), 8.4, 7.4)], ...[-7, 0, 7].map((x) => ['footL', cap(add(F, 1 + x * 0.5, -4, 8), add(F, 2 + x, -5, 18), 4.4, 3)])]);
  m.geo({ mat: 'iron', bone: 'shinL' }, cuff(S, F, 0.72, 9.6, 2.4, 1.6));
  links(m, { mat: 'iron', bone: 'shinL', points: [add(F, 9, 8, 0), add(F, 14, 1, 2), add(F, 17, -5, 6)], r: 2.2, wire: 0.9, n: 5 });
  // belt, a ragged apron of hide with old blood on it
  m.part({ mat: 'strap' }, [['spine', half(ring([0, 43, 3], 28, 3.4, [8, 0, 0], 1.4), [0, 43, 60], [0, 0, 1])]]);
  m.geo({ mat: 'rust', bone: 'hips' }, hoop([0, 41.6, 34], 5.4, 1.6, { rot: [78, 0, 0] }));
  m.geo({ mat: 'leather', weights: (u, v) => chainWeights('flap', 2, v, 'hips'), color: (u, v) => (Math.hypot(u - 0.66, (v - 0.55) * 1.2) < 0.2 || (u < 0.2 && v > 0.7) ? 'blood' : 'leather') },
    sheet(10, 8, (u, v) => [(u - 0.5) * (37 + v * 4), 43 - v * 31 + (v > 0.99 ? Math.abs(Math.sin(u * 17)) * 7 : 0), 33.4 + v * 2 - Math.abs(u - 0.5) ** 2 * 40], 1.2));
  m.geo({ mat: 'team', weights: (u, v) => chainWeights('flap', 2, v, 'hips') }, sheet(3, 6, (u, v) => [-15 + u * 10 - v * 2, 43 - v * 25 + (v > 0.99 ? (Math.round(u * 3) % 2) * 5 : 0), 31.4 + u * 3 + v * 3.4], 1));
  // shackles, a strap across the chest with a chain
  m.part({ mat: 'iron', sym: true }, [['foreL', band(E, H, 0.62, 0.94, 10.6, 9.8, 1.6)]]);
  m.geo({ mat: 'rust', bone: 'foreL', sym: true }, cuff(E, H, 0.62, 10.8, 1.4, 1), cuff(E, H, 0.93, 10, 1.4, 1), ...[-1, 0, 1].map((k) => bead(add(seg(E, H, 0.78), 7.2, 7, k * 5.4), 1.6)));
  m.part({ mat: 'strap' }, [['chest', tube([[12, 82, -13], [19, 98, -10], [20, 106, 3], [17, 95, 20], [2, 80, 31.6], [-18, 66, 33], [-29, 54, 20], [-30, 50, 2]], [3.4, 3.4, 3.4], 0.5)]]);
  m.geo({ mat: 'iron', bone: 'chest' }, ...[[17.4, 95, 23.4], [10, 87.4, 30.6], [1.6, 80, 35], [-7.4, 73.4, 37], [-17, 66.8, 36.4]].map((p) => bead(p, 1.9)));

  // head: small and bald, sunk between the shoulders, all jowls
  m.piece('head', 0.95, 3600);
  const h = m.j('head');
  m.part({ mat: 'skin', k: 4, detail: 1.6 }, [['head', ell(add(h, 0, 9.4, 0), [10.4, 10, 11])], ['head', ell(add(h, 0, 4.4, 5), [10.6, 5.4, 8.4])], ['neck', cap([0, 96, 2], add(h, 0, 4, -2), 17, 11)]]);
  m.part({ mat: 'skin', k: 3, detail: 1.5 }, [['jaw', cut(ell(add(h, 0, -3.6, 5.4), [13.6, 7.6, 10.4]), box(add(h, 0, 4, 10), [30, 5, 20], 1.5))], ['jaw', ell(add(h, 0, -10, 3), [15, 6, 9])]]);
  m.part({ mat: 'wound' }, [['head', ell(add(h, 0, 0.4, 6), [9.4, 3.4, 7.8])]]);
  m.part({ mat: 'bone', sym: true, detail: 1.4 }, [['jaw', cap(add(h, 2.2, -1.4, 13.4), add(h, 2.4, 1.4, 13.8), 1.2, 0.6)], ['jaw', cap(add(h, 7, -1.6, 11.4), add(h, 7.6, 2.8, 12), 1.4, 0.5)], ['head', cap(add(h, 4.6, 2.8, 12.2), add(h, 4.8, 0, 12.6), 1.1, 0.5)]]);
  m.part({ mat: 'sore', k: 1.4, detail: 1.6 }, [['head', ell(add(h, 0, 6.8, 12.4), [2.6, 2.2, 2.2])]]);
  m.part({ mat: 'pupil', sym: true, detail: 1.6 }, [['head', ell(add(h, 1.1, 6.6, 14.4), [0.75, 1, 0.8])], ['head', ell(add(h, 4.5, 10.4, 9.4), [2.8, 2.3, 1.8], [0, 20, 0])]]);
  m.part({ mat: 'eye', sym: true, detail: 2 }, [['head', ball(add(h, 4.5, 10.4, 10.2), 1.7)]]);
  m.part({ mat: 'skin', sym: true, k: 1.4 }, [['head', cap(add(h, 1.8, 12.8, 9.4), add(h, 7.6, 14, 6.4), 2, 1.3)], ['head', cut(ell(add(h, 11, 8.4, -1), [2.2, 4, 3]), ball(add(h, 12.8, 10.6, 1), 2.2))]]);
  m.paint('rot', ell(add(h, -7, 14, -2), [9, 9, 11]), on);
  // a seam over the skull and one at the corner of the mouth
  const scalp = Array.from({ length: 7 }, (_, i) => { const a = 0.75 - i * 0.36; return add(h, 1.6 + i * 0.4, 9.4 + Math.cos(a) * 10.4, Math.sin(a) * 11.3); });
  m.geo({ mat: 'thread', bone: 'head' }, strand(scalp, [0.6, 0.6], { sides: 5, n: 12 }), ...scalp.slice(0, 6).map((p) => strand([add(p, -2.8, -0.2, 0.8), add(p, 0, 0.9, 0.3), add(p, 2.8, -0.4, -0.4)], [0.65, 0.65], { sides: 5, n: 3 })));
  m.geo({ mat: 'thread', bone: 'jaw' }, ...[[9.4, 9.8], [11.2, 7.4], [12.4, 4.8]].map(([x, z]) => strand([add(h, x, 3.4, z), add(h, x + 0.9, 0.4, z + 0.8), add(h, x, -3, z)], [0.7, 0.7], { sides: 5, n: 3 })));

  // butcher's tools stuck in his back
  m.geo({ mat: 'steel', bone: 'chest' }, place(slab([-9, 0, 9, 0, 10, 17, -8, 17], 1.1, { edge: 2 }), { at: [-12, 93, -9], rot: [-42, 26, 12] }));
  m.geo({ mat: 'wood', bone: 'chest' }, strand([[-16.4, 104, -20.4], [-21, 118, -33]], [1.9, 1.7], { sides: 7, n: 2 }), strand([[12, 94, -9], [20, 124, -31]], [1.7, 1.7], { sides: 7, n: 2 }));
  m.geo({ mat: 'blood', bone: 'chest' }, bead([12.6, 96.6, -11], 3.6), bead([-12.4, 95, -11.6], 4.4));

  // cleaver in the right hand, hook and chain in the left
  const w = m.j('weaponR');
  m.geo({ mat: 'wood', bone: 'weaponR' }, strand([add(w, 0, 0, -15), add(w, 0, 0, 15)], [3, 2.7], { sides: 8, n: 2 }));
  m.geo({ mat: 'rust', bone: 'weaponR' }, strand([add(w, 0, 0, 12), add(w, 0, 0, 17)], [4, 4], { sides: 8, n: 2 }), strand([add(w, 0, 0, -18), add(w, 0, 0, -14)], [3.8, 3.4], { sides: 8, n: 2 }));
  m.geo({ mat: 'steel', bone: 'weaponR', color: (u, v) => (u < 0.5 ? 'steel' : v > 0.35 && v < 0.62 ? 'blood' : 'steel') }, place(slab([16, 6, 17, -14, 24, -21, 44, -24, 66, -25, 69, -15, 68, 5, 60, 10, 34, 8], 1.8, { edge: 4 }), { at: w, rot: [0, -90, 0] }));
  m.geo({ mat: 'blood', bone: 'weaponR' }, place(slab([28, -10, 40, -14, 52, -13, 60, -17, 62, -8, 50, -5, 42, -7, 32, -4], 2), { at: w, rot: [0, -90, 0] }));
  const q = m.j('weaponL');
  links(m, { mat: 'iron', bone: 'weaponL', points: [add(q, 0, 4, 0), add(q, 0, -14, 2), add(q, 0, -27, 4)], r: 3.2, wire: 1.2, n: 6 });
  m.geo({ mat: 'steel', bone: 'weaponL' }, strand([add(q, 0, -25, 4), add(q, 0, -40, 6), add(q, 0, -55, 1), add(q, 0, -57, -12), add(q, 0, -46, -19), add(q, 0, -36, -15)], [2.7, 3.7, 4.2, 3.5, 2.4, 0.2], { sides: 7, n: 16 }), strand([add(q, 0, -44, -18), add(q, 0, -45, -11), add(q, 0, -41, -7)], [1.8, 1.2, 0.1], { sides: 6, n: 4 }));
  m.geo({ mat: 'rust', bone: 'weaponL' }, bead(add(q, 0, -27, 4), 4.2));
  Object.assign(m.info, { stance: 'onehand', tip: add(w, 0, -8, 62), top: 136 });
  return m;
}
