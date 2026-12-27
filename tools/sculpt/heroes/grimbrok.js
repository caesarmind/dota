// Ursa: a badger built like a barrel. Striped face, a mane that never lies flat, bandaged fists with iron on the knuckles
// and the golden belt of a champion he once had an argument with.
import { add, arms, around, band, bead, cuff, fists, hoop, legs, seg, torso, tufts } from '../anatomy.js';
import { blade, place, slab, strand, turned } from '../geo.js';
import { Model, humanoid } from '../model.js';
import { box, cap, cut, cyl, ell, tube } from '../sdf.js';

const { sin, cos, PI, abs, max } = Math;

export default function grimbrok() {
  const m = new Model('grimbrok', { height: 138, dark: 0.7 });
  m.materials({
    fur: ['#565b66', { pat: 'fur', rough: 0.75 }], night: ['#23252c', { pat: 'fur', rough: 0.7 }], ash: ['#a3a7ad', { pat: 'fur', rough: 0.75 }], white: ['#f1ece0', { pat: 'fur', rough: 0.7 }], belly: ['#33363f', { pat: 'fur', rough: 0.75 }], nose: ['#17131a', { rough: 0.18 }], gum: ['#7a2a34', {}], tooth: ['#f6eed6', { pat: 'bone', rough: 0.35 }], claw: ['#e6d8b4', { pat: 'bone', rough: 0.32 }], eye: ['#ffb43a', { glow: 0.55 }], pupil: ['#140e0c', {}], ear: ['#c98a80', { pat: 'skin' }],
    wrap: ['#d9c8a2', { pat: 'cloth' }], stain: ['#a44a3a', { pat: 'cloth' }], trunks: ['#8a2f2a', { pat: 'cloth' }], leather: ['#6d4328', { pat: 'leather' }], dark: ['#34221a', { pat: 'leather' }], iron: ['#5b606b', { pat: 'metal', rough: 0.38, metal: 0.88 }], gold: ['#eab53e', { pat: 'metal', rough: 0.24, metal: 0.94 }], ruby: ['#d8283a', { glow: 0.25, rough: 0.1 }], team: ['#ffffff', { pat: 'team' }],
  });
  humanoid(m, { hip: 47, torso: 46, neck: -3, shoulder: 26, upper: 26, fore: 25, hipW: 12.5, lean: 12, foot: 7 });
  Object.assign(m.j('head'), [0, 94, 21]);
  m.bone('jaw', 'head', [0, 94, 24]);
  const [A, E, H, L, S, F] = ['armL', 'foreL', 'handL', 'legL', 'shinL', 'footL'].map((j) => m.j(j));
  const side = (s, p) => (s === 'L' ? p : [-p[0], p[1], p[2]]);

  m.piece('body', 1.3, 6600);
  torso(m, { mat: 'fur', chest: [24, 18, 17], waist: [19, 14, 15.4], hips: [18.4, 11, 14.6], neck: 11, pecs: 6, back: 8, belly: [15.6, 12, 10] });
  m.paint('belly', ell([0, 74, 24], [15, 24, 16]), { on: ['fur'] });
  arms(m, { mat: 'fur', fore: 'night', r: [12, 10, 8.4, 10.4, 7.4], biceps: 1.25 });
  fists(m, { mat: 'night', s: 1.44 });
  legs(m, { mat: 'trunks', shin: 'night', r: [13, 11.4, 9, 9, 6.6] });
  // broad feet with claws
  m.part({ mat: 'night', sym: true, k: 3 }, [['footL', cap(add(F, 0, 0, -2), add(F, 1, -2.6, 8), 7.4, 6.8)], ...[-5, 0, 5].map((x) => ['footL', cap(add(F, 1 + x * 0.7, -3, 9), add(F, 1.4 + x, -4.2, 15), 3.6, 2.8)])]);
  for (const x of [-5, 0, 5]) m.geo({ mat: 'claw', bone: 'footL', sym: true }, strand([add(F, 1.4 + x, -3.6, 16), add(F, 1.6 + x * 1.1, -3.8, 21), add(F, 1.6 + x * 1.1, -6, 25)], [1.9, 1.5, 0.1], { sides: 6, n: 5 }));
  // boxer's trunks with a stripe in the colour of the team
  m.part({ mat: 'trunks', sym: true, k: 2 }, [['legL', cyl(add(L, 0.6, 3, 0), seg(L, S, 0.86), 13.8, 12.4, 2)]]);
  m.part({ mat: 'team', sym: true }, [['legL', box(add(seg(L, S, 0.38), 12.6, 0, 0), [1.6, 12, 4.4], 1)]]);
  m.geo({ mat: 'gold', bone: 'legL', sym: true }, cuff(L, S, 0.85, 12.6, 1.4, 1));
  // the belt: a gold plate as big as his face
  m.part({ mat: 'dark' }, [['hips', cyl([0, 47, 0.8], [0, 57, 1.2], 20.4, 20, 2)]]);
  const plate = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * PI * 2; const r = 1 + (i % 4 === 0 ? 0.12 : 0); return [cos(a) * 12.6 * r, sin(a) * 9.4 * r]; }).flat();
  m.geo({ mat: 'gold', bone: 'hips' }, place(slab(plate, 1.6, { edge: 1.2 }), { at: [0, 53, 21.6], rot: [-4, 0, 0] }), place(slab(plate.map((v) => v * 0.62), 1.4, { edge: 0.8 }), { at: [0, 53, 22.9], rot: [-4, 0, 0] }), ...[0.72, -0.72].map((a) => place(slab([-4.6, -5, 4.6, -5, 5.6, 0, 4.6, 5, -4.6, 5, -5.6, 0], 1.2, { edge: 0.7 }), { at: [sin(a) * 21.4, 52.4, 1 + cos(a) * 21.4], rot: [0, (a * 180) / PI, 0] })));
  // on it a paw with four claws
  m.geo({ mat: 'iron', bone: 'hips' }, place(turned([0, 0.9, 2.4, 0.7, 3, 0], 10), { at: [0, 51.4, 24.4], rot: [90, 0, 0] }), ...[-1.5, -0.5, 0.5, 1.5].map((q) => blade([[q * 1.7, 54.6, 24.4], [q * 2.2, 56.8, 24.6], [q * 2.7, 58.6, 24.2]], [0.9, 0.9, 0.1], 0.7, { up: [0, 0, 1], n: 3 })));
  m.geo({ mat: 'ruby', bone: 'hips', sym: true }, bead([15.2, 52.4, 17.2], 1.8, 7));

  // harness and old bandages
  m.part({ mat: 'leather' }, [['chest', tube([[-24, 92, -8], [-19, 96, 12], [-3, 80, 27], [14, 66, 23], [20, 57, 10]], [2.7, 2.7, 2.7], 0.4)], ['chest', tube([[24, 92, -10], [12, 84, -20], [-6, 70, -20], [-18, 58, -10]], [2.7, 2.7, 2.7], 0.4)]]);
  m.geo({ mat: 'iron', bone: 'chest' }, hoop([-3, 80, 28.4], 4.6, 1.3, { rot: [76, 0, 0], segs: 16 }));
  m.part({ mat: 'wrap', sym: true, k: 0.8 }, [['foreL', band(E, H, 0.24, 0.56, 11, 10.4, 2)], ['foreL', band(E, H, 0.5, 0.98, 10.2, 9, 1.6)], ['armR', band(side('R', A), side('R', E), 0.36, 0.6, 11.4, 11, 1.4)]]);
  m.geo({ mat: 'stain', bone: 'foreL', sym: true }, cuff(E, H, 0.4, 11, 1.2, 0.5), cuff(E, H, 0.62, 10.3, 1, 0.5), cuff(E, H, 0.84, 9.7, 1.1, 0.5));
  // knuckles of iron, claws over them. d: along the arm, n: towards the palm
  for (const s of ['L', 'R']) {
    const [e, q] = [side(s, E), side(s, H)];
    const l = Math.hypot(q[0] - e[0], q[1] - e[1]);
    const d = [(q[0] - e[0]) / l, (q[1] - e[1]) / l];
    const n = s === 'L' ? [d[1], -d[0]] : [-d[1], d[0]];
    const at = (a, b, z) => [q[0] + d[0] * a + n[0] * b, q[1] + d[1] * a + n[1] * b, q[2] + z];
    m.part({ mat: 'iron', k: 0.8 }, [[`hand${s}`, cap(at(8, -5.4, -6.4), at(8, -5.4, 7), 3.4, 3.4)]]);
    m.part({ mat: 'wrap', k: 1 }, [[`hand${s}`, tube([at(4, -6, -6), at(4.6, -7.4, 0), at(4, -6, 7)], [2.6, 2.6, 2.6], 0.5)]]);
    for (let i = 0; i < 4; i++) {
      const z = -5.6 + i * 4.3;
      m.geo({ mat: 'claw', bone: `hand${s}` }, strand([at(12.4, -1.4, z), at(18, -2.6, z * 1.1), at(24, -0.6, z * 1.18), at(28, 4, z * 1.2)], [2.3, 2.1, 1.5, 0.1], { sides: 6, n: 8 }));
      m.geo({ mat: 'iron', bone: `hand${s}` }, bead(at(8.6, -8.4, z), 1.7, 6));
    }
  }

  // the mane: dark at the sides, a white stripe over the back
  tufts(m, { mat: 'night', bone: 'chest', n: 17, rows: 4, w: 6.8, t: 2.8, bend: 3.4, color: (u, v) => (v > 0.7 ? 'ash' : 'night'), at: (a, r) => {
    const [s, c] = [sin(a), cos(a)];
    const q = 10 + r * 4.6;
    const front = max(0, c);
    return [[s * q * 1.2, 103 - r * 2.6 - front * 9, 4 + c * q * 0.86], [s * (q + 13) * 1.16, 97 - r * 5.6 - max(0, -c) * r * 5 - front * 7, 3 + c * (q + 11) * 0.88], r > 1 && abs(s) > 0.84 ? (s > 0 ? 'armL' : 'armR') : 'chest'];
  }, from: 0.55, to: PI * 2 - 0.55 });
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const y = 106 - t * 50;
    const z = -9 - sin(t * 2.6) * 12;
    for (const x of i % 2 ? [-3.6, 3.6] : [0]) m.geo({ mat: 'white', bone: t < 0.55 ? 'chest' : t < 0.8 ? 'spine' : 'hips' }, blade([[x, y + 2, z + 3], [x * 1.3, y - 1, z - 5], [x * 1.4, y - 11, z - 9]], [4.6, 5.4, 0.2], 2.6, { up: [0, 0.3, -1], n: 4 }));
  }
  for (const s of ['L', 'R']) tufts(m, { mat: 'night', tip: 'ash', bone: `fore${s}`, n: 9, w: 4.4, t: 2, bend: 2, at: (a) => { const p = side(s, seg(A, E, 0.94)); return [[p[0] + sin(a) * 6.4, p[1] + 2, p[2] + cos(a) * 6.4], [p[0] + sin(a) * 12 + (s === 'L' ? 3 : -3), p[1] - 7, p[2] + cos(a) * 12]]; } });
  // a short thick tail
  for (const x of [-3, 0, 3]) m.geo({ mat: x ? 'fur' : 'white', bone: 'hips' }, blade([[x, 50, -13], [x * 1.4, 48, -22], [x, 40, -30]], [4.6, 5.4, 0.3], 3, { up: [0, 1, 0], n: 5 }));

  // the head: long and white with two black stripes through the eyes
  m.piece('head', 0.85, 4000);
  const h = m.j('head');
  m.part({ mat: 'white', k: 4, detail: 1.5 }, [['head', ell(add(h, 0, 8.6, -2), [12.4, 10.8, 12])], ['head', ell(add(h, 0, 5.6, 10), [7.4, 5.8, 9.4], [8, 0, 0])], ['neck', cap([0, 90, 6], add(h, 0, 4, -6), 13, 11)], ['head', ell(add(h, 8, 3, 2), [5.4, 6, 7])], ['head', ell(add(h, -8, 3, 2), [5.4, 6, 7])], ['head', cap(add(h, 2.6, 12.4, 6.4), add(h, 8, 14.6, 4), 2.2, 2)], ['head', cap(add(h, -2.6, 12.4, 6.4), add(h, -8, 14.6, 4), 2.2, 2)]]);
  m.paint('night', ell(add(h, 6, 11, 3), [3.6, 8, 20], [12, 6, -16]), { sym: true, on: ['white'] });
  m.paint('night', ell(add(h, 9, 16, -10), [5, 8, 10], [0, 0, -20]), { sym: true, on: ['white'] });
  m.paint('fur', ell(add(h, 0, -7, -6), [18, 9, 14]), { on: ['white'] });
  m.part({ mat: 'white', k: 2, detail: 1.4 }, [['jaw', ell(add(h, 0, -0.6, 9), [5.8, 3, 8])]]);
  m.part({ mat: 'gum', detail: 1.5 }, [['head', ell(add(h, 0, 1.8, 11), [5.6, 1.5, 8.4])]]);
  m.part({ mat: 'nose', k: 1, detail: 1.6 }, [['head', ell(add(h, 0, 6.8, 19.6), [3.4, 2.6, 2.6])]]);
  m.geo({ mat: 'tooth', bone: 'head', sym: true }, strand([add(h, 3.6, 2.6, 15.6), add(h, 3.8, -2, 16.2)], [1.4, 0.1], { sides: 6, n: 2 }), ...[[1.2, 18.4], [5, 12], [5.6, 8.6]].map(([x, z]) => strand([add(h, x, 2.2, z), add(h, x, 0, z)], [0.9, 0.2], { sides: 5, n: 2 })));
  m.geo({ mat: 'tooth', bone: 'jaw', sym: true }, strand([add(h, 3, 0, 15), add(h, 3.2, 4.6, 15.6)], [1.2, 0.1], { sides: 6, n: 2 }));
  m.part({ mat: 'eye', sym: true, detail: 2 }, [['head', ell(add(h, 5.2, 10.4, 7.6), [2.3, 1.4, 1.8], [0, 26, 14])]]);
  m.geo({ mat: 'pupil', bone: 'head', sym: true }, bead(add(h, 5.7, 10.4, 9.2), 0.8, 7));
  m.part({ mat: 'night', sym: true, k: 1, detail: 1.4 }, [['head', cut(ell(add(h, 12, 16, -4), [4.6, 5, 2.6], [0, 24, -20]), ell(add(h, 12.4, 16, -2), [3, 3.4, 2], [0, 24, -20]))]]);
  m.part({ mat: 'white', sym: true, k: 0.6, detail: 1.4 }, [['head', tube([add(h, 8.8, 18.6, -3), add(h, 12.4, 21, -3.4), add(h, 16, 18, -4)], [1.1, 1.3, 1], 0.4)]]);
  m.part({ mat: 'ear', sym: true }, [['head', ell(add(h, 12.2, 15.8, -2.6), [2.8, 3.2, 1], [0, 24, -20])]]);
  // an old scar over one eye, a notch in one ear with a ring, whiskers of cheek fur
  m.geo({ mat: 'ear', bone: 'head' }, strand([add(h, 3.6, 15.4, 7.2), add(h, 5.4, 11, 9.8), add(h, 8.4, 5, 9)], [0.5, 0.7, 0.2], { sides: 4, n: 6 }));
  m.geo({ mat: 'gold', bone: 'head' }, hoop(add(h, -16.4, 14.6, -4), 2.2, 0.6, { rot: [90, 0, 10], segs: 12 }));
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) {
    const y = 9 - i * 3;
    m.geo({ mat: 'white', bone: 'head', color: (u, v) => (v > 0.66 ? 'ash' : 'white') }, blade([add(h, s * 10.4, y, 0), add(h, s * 15.4, y - 2, -3), add(h, s * (19 - abs(i - 2) * 1.4), y - 6, -7)], [3.6, 3.8, 0.2], 2, { up: [0, 0.4, 1], n: 4 }));
  }
  around(7, (a, i) => m.geo({ mat: i === 3 ? 'white' : i > 1 && i < 5 ? 'white' : 'night', bone: 'head' }, blade([add(h, sin(a) * 8, 17, -4), add(h, sin(a) * 10, 22, -10), add(h, sin(a) * 11, 20, -19)], [4, 4.4, 0.2], 2.4, { up: [0, 1, 0.2], n: 5 })), -1.1, 1.1);
  Object.assign(m.info, { stance: 'brawl', tip: add(side('R', H), -22, -20, 2), tipBone: 'handR', top: 130, stride: 0.85 });
  return m;
}
