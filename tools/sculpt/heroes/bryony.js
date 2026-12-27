// Viper: an eyelash viper as thick as a tree. No arms, no legs: a coil that carries a raised neck, scales that stand up like leaves, lashes of
// horn above the eyes, glands full of venom behind the jaws. Bright yellow, because everything that is this poisonous wants to be seen.
import { add, around, bead, seg, touch } from '../anatomy.js';
import { blade, place, strand, turned } from '../geo.js';
import { Model, chain } from '../model.js';
import { cap, ell, spline } from '../sdf.js';

const { sin, cos, PI, max, min } = Math;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * min(1, max(0, t)));

/** The spine of the raised part, from the coil to the back of the head, and how thick the snake is there. */
const RISE = [[0, 14, -8], [4, 28, -24], [3, 46, -31], [-1, 65, -26], [0, 82, -12], [0, 95, 3], [0, 103, 13]];
const THICK = [13, 13, 12.2, 12.4, 12.4, 10, 8.4];

export default function bryony() {
  const m = new Model('bryony', { height: 132, dark: 0.78 });
  m.materials({
    gold: ['#f2c21f', { pat: 'scales', rough: 0.34 }], rust: ['#b4431c', { pat: 'scales', rough: 0.38 }], belly: ['#fbf0b6', { pat: 'skin', rough: 0.36 }], groove: ['#d8b45a', { pat: 'skin', rough: 0.5 }], keel: ['#ffdc4a', { pat: 'scales', rough: 0.3 }], horn: ['#fff0a0', { pat: 'bone', rough: 0.3 }], gum: ['#e0527a', { rough: 0.22 }], throat: ['#7a1a3a', { rough: 0.3 }], fang: ['#fffbe8', { pat: 'bone', rough: 0.12 }],
    eye: ['#c8ff3a', { glow: 0.6, rough: 0.05 }], pupil: ['#10140a', {}], venom: ['#a8ff2e', { glow: 0.6, rough: 0.08 }], tongue: ['#2a1424', {}], bronze: ['#b9803a', { pat: 'metal', rough: 0.3, metal: 0.9 }], jade: ['#2fae7a', { glow: 0.25, rough: 0.1 }], team: ['#ffffff', { pat: 'team' }],
  });
  m.bone('root', null, [0, 0, 0]);
  m.bone('hips', 'root', [0, 15, -10]);
  m.bone('spine', 'hips', [3, 38, -29]);
  m.bone('chest', 'spine', [-1, 66, -25]);
  m.bone('neck', 'chest', [0, 90, -3]);
  m.bone('head', 'neck', [0, 106, 16]);
  m.bone('jaw', 'head', [0, 105, 21]);
  chain(m, 'tail', 'root', [[-24, 9, -6], [-20, 8, -34], [6, 7, -47], [28, 6, -58], [18, 5, -80], [-4, 4, -88]]);
  m.info.rig = 'serpent';
  // darker towards the ground, warmer on the back
  m.tone = (p, n, q) => (q.name === 'gold' ? mix(mix(q.c, [0.98, 0.56, 0.1], -n[2] * 0.4 + 0.05), [0.62, 0.7, 0.12], 0.5 - p[1] / 60) : null);

  // --- the coil on the ground: once around in the middle, once around that, then the tail
  const inner = around(9, (a) => [sin(a) * 14.5, 0, -5 + cos(a) * 14], PI, -PI).map((p, i) => [p[0], 31.5 - i * 0.7, p[2]]);
  const outer = around(9, (a) => [sin(a) * 27.5, 0, -2 + cos(a) * 23], -PI * 1.5, -PI * 2.8).map((p, i) => [p[0], 12 - i * 0.35, p[2]]);
  const coil = [...inner, [14, 19, -19], ...outer, [-1, 8, -35], [12, 7.2, -47], [27, 6.2, -59], [19, 5, -79], [-4, 4, -88], [-22, 3.4, -84]];
  const path = spline(coil, 5);
  const at = (n) => n / (coil.length - 1); // where a point of the coil lies on the whole length, 0..1
  const [INNER, OUTER] = [at(inner.length - 0.4), at(inner.length + outer.length)];
  const width = (t) => (t < OUTER ? 12.8 : max(0.5, 12.3 * (1 - (t - OUTER) / (1 - OUTER)) ** 0.8));
  const tailBone = (p, t) => {
    if (t < OUTER - 0.12) return t < INNER ? 'hips' : 'root';
    let best = 'tail1';
    let d = 1e9;
    for (let i = 1; i <= 6; i++) { const b = m.j(`tail${i}`); const q = Math.hypot(p[0] - b[0], p[2] - b[2]); if (q < d) { d = q; best = `tail${i}`; } }
    return best;
  };
  m.piece('coil', 1.3, 5600);
  const N = path.length - 1;
  m.part({ mat: 'gold', k: 2, soft: 9 }, path.slice(1).map((p, i) => [tailBone(p, i / N), cap(path[i], p, width(i / N), width((i + 1) / N))]));
  // bands of rust across the coil
  path.forEach((p, i) => { if (i % 7 === 3) m.paint('rust', ell(add(p, 0, 5, 0), [width(i / N) * 0.42 + 1.4, 9, width(i / N) * 1.4], [0, (Math.atan2(path[min(N, i + 1)][0] - p[0], path[min(N, i + 1)][2] - p[2]) * 180) / PI + 90, 0]), { on: ['gold'] }); });

  // --- the raised body
  m.piece('body', 1.15, 5200);
  const rise = spline(RISE, 5);
  const boneAt = (y) => (y < 26 ? 'hips' : y < 52 ? 'spine' : y < 84 ? 'chest' : 'neck');
  const R = (t) => { const q = t * (THICK.length - 1); const i = min(THICK.length - 2, Math.floor(q)); return THICK[i] + (THICK[i + 1] - THICK[i]) * (q - i); };
  m.part({ mat: 'gold', k: 3, soft: 9, name: 'rise' }, rise.slice(1).map((p, i) => [boneAt(p[1]), cap(rise[i], p, R(i / (rise.length - 1)), R((i + 1) / (rise.length - 1)))]));
  // plates of the belly, one above the other
  for (let i = 0; i < 26; i++) {
    const t = 0.12 + (i / 25) * 0.86;
    const q = t * (rise.length - 1);
    const [a, b] = [rise[Math.floor(q)], rise[min(rise.length - 1, Math.floor(q) + 1)]];
    const c = seg(a, b, q % 1);
    const l = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1;
    const [ty, tz] = [(b[1] - a[1]) / l, (b[2] - a[2]) / l]; // along the body; the plates lie across it
    const r = R(t);
    m.geo({ mat: 'belly', bone: boneAt(c[1]), color: (u, v) => (v > 0.9 || v < 0.08 ? 'groove' : 'belly') }, strand(around(7, (o) => { const f = cos(o) * r * 1.04 + 0.5; return [c[0] + sin(o) * r, c[1] - tz * f, c[2] + ty * f]; }, -0.92, 0.92), [1.4, 2.9, 3.2, 2.9, 1.4], { sides: 7, flat: 0.4, n: 12, up: [0, ty, tz] }));
  }
  for (const y of [34, 50, 65, 79, 91]) m.paint('rust', ell([0, y, -46 + (y - 34) * 0.62], [30, 3.6, 24], [-24, 0, 0]), { on: ['gold'] });

  // --- scales that stand up: rows on the back, small at the neck, large in the middle
  for (let r = 0; r < 13; r++) {
    const t = 0.14 + (r / 12) * 0.82;
    const q = t * (rise.length - 1);
    const c = seg(rise[Math.floor(q)], rise[min(rise.length - 1, Math.floor(q) + 1)], q % 1);
    around(7, (a) => {
      const d = [sin(a), 0.16, cos(a)];
      const p = touch(m, add(c, d[0] * 40, 6, d[2] * 40), c, -0.4);
      const l = 7.4 + sin(t * PI) * 5;
      m.geo({ mat: r % 3 === 1 ? 'rust' : 'keel', bone: boneAt(c[1]), color: (u, v) => (v > 0.7 ? 'horn' : r % 3 === 1 ? 'rust' : 'keel') }, blade([p, add(p, d[0] * l * 0.45, -l * 0.3, d[2] * l * 0.45), add(p, d[0] * l * 0.62, -l * 1.05, d[2] * l * 0.62)], [3.6, 4.2, 0.2], 1.5, { up: d, n: 4 }));
    }, PI - 1.75 + (r % 2) * 0.25, PI + 1.5 + (r % 2) * 0.25);
  }
  path.forEach((p, i) => {
    if (i % 3 || i / N < 0.06 || i / N > 0.94) return;
    const l = 5 + width(i / N) * 0.35;
    const dir = add(path[min(N, i + 1)], -p[0], -p[1], -p[2]);
    const k = Math.hypot(...dir) || 1;
    m.geo({ mat: 'keel', bone: tailBone(p, i / N), color: (u, v) => (v > 0.7 ? 'horn' : 'keel') }, blade([add(p, 0, width(i / N) - 0.6, 0), add(p, (dir[0] / k) * l * 0.5, width(i / N) + 2.6, (dir[2] / k) * l * 0.5), add(p, (dir[0] / k) * l * 1.2, width(i / N) + 1.4, (dir[2] / k) * l * 1.2)], [2.8, 3.2, 0.2], 1.3, { up: [0, 1, 0.01], n: 4 }));
  });

  // --- a collar of bronze with two banners in the colour of the team
  m.geo({ mat: 'bronze', bone: 'neck' }, place(turned([14.4, 3.4, 16.2, 2.6, 16.8, 0, 16.2, -2.6, 14.4, -3.4, 14, 0, 14.4, 3.4], 30, { crease: 40 }), { at: [0, 90, -3], rot: [48, 0, 0], s: 0.76 }));
  m.geo({ mat: 'jade', bone: 'neck' }, ...around(7, (a) => bead([sin(a) * 12.8, 90 - cos(a) * 9.4, -3 + cos(a) * 8.6], 1.6, 8), -1.2, 1.2));
  for (const s of [1, -1]) m.geo({ mat: 'team', weights: (u, v) => ({ neck: 1 - v, chest: v }), color: (u, v) => (v > 0.84 && v < 0.92 ? 'bronze' : 'team') }, blade([[s * 7, 97, -11], [s * 11, 88, -27], [s * 13, 72, -43], [s * 12, 54, -52]], [3, 5.4, 6, 3.8], 1, { up: [s * 0.25, 0.3, -1], n: 9 }));

  // --- the head: a broad wedge
  m.piece('head', 0.85, 4200);
  const h = m.j('head');
  m.part({ mat: 'gold', k: 4, detail: 1.4 }, [['head', ell(add(h, 0, 5, 2), [11.6, 7.4, 12])], ['head', ell(add(h, 8, 3.4, -2), [8, 6.6, 9.6], [0, 16, 0])], ['head', ell(add(h, -8, 3.4, -2), [8, 6.6, 9.6], [0, -16, 0])], ['head', cap(add(h, 0, 5.4, 12), add(h, 0, 5, 24), 7.4, 5)], ['neck', cap([0, 97, 6], add(h, 0, 2, -3), 9.6, 9.4)]]);
  m.paint('rust', ell(add(h, 0, 13, 0), [4, 5, 16]), { on: ['gold'] });
  m.paint('rust', ell(add(h, 12, 6, 0), [4, 2.2, 15], [0, 14, 0]), { sym: true, on: ['gold'] });
  m.part({ mat: 'gum', k: 1.4, detail: 1.4 }, [['head', ell(add(h, 0, 0.4, 13), [7.6, 2, 13.4])]]);
  m.part({ mat: 'belly', k: 3, detail: 1.3 }, [['jaw', ell(add(h, 0, -3.4, 7), [9.4, 3, 9])], ['jaw', cap(add(h, 0, -2.8, 12), add(h, 0, -1.8, 24), 5.2, 3.6)]]);
  m.part({ mat: 'throat', detail: 1.3 }, [['jaw', ell(add(h, 0, -0.8, 14), [6, 1.6, 11])]]);
  // lashes of horn, eyes with a slit
  for (const s of [1, -1]) {
    m.geo({ mat: 'eye', bone: 'head' }, bead(add(h, s * 9.4, 8.4, 10), 3.3, 14));
    m.geo({ mat: 'pupil', bone: 'head' }, place(bead([0, 0, 0], 1, 9), { at: add(h, s * 11, 8.7, 12.2), rot: [0, 40 * s, 0], s: [0.7, 2.7, 1.1] }));
    [[4.6, 11.8, 12.6, 5], [7, 12.6, 11, 8.4], [9.4, 12.6, 8.6, 9.4], [11.4, 11.8, 5.6, 7.4], [12.6, 10.6, 2.6, 5]].forEach(([x, y, z, l], i) => m.geo({ mat: 'keel', bone: 'head', color: (u, v) => (v > 0.55 ? 'horn' : 'keel') }, blade([add(h, s * x, y - 1, z), add(h, s * (x + 1.6 + i * 0.7), y + l * 0.6, z + 1 - i * 0.9), add(h, s * (x + 3 + i * 1.5), y + l, z - 1 - i * 1.6)], [2.6, 2.4, 0.2], 1.7, { up: [s, 0.2, 0.4], n: 4 })));
    m.geo({ mat: 'pupil', bone: 'head' }, bead(add(h, s * 3, 7.4, 27.6), 0.9, 6));
    // the glands: they glow through the skin
    m.geo({ mat: 'venom', bone: 'head' }, place(bead([0, 0, 0], 1, 12), { at: add(h, s * 15.2, 1, -3.4), rot: [0, 16 * s, 0], s: [2.6, 4.2, 6.4] }));
    m.geo({ mat: 'rust', bone: 'head' }, ...[-7, -2, 3].map((z) => strand([add(h, s * 13, 6.4, z), add(h, s * 18.4, 1, z - 0.6), add(h, s * 14, -4, z)], [0.5, 0.9, 0.4], { sides: 5, n: 6 })));
    m.geo({ mat: 'fang', bone: 'head' }, strand([add(h, s * 4.4, 1.4, 21), add(h, s * 4.8, -5, 23), add(h, s * 4.6, -13, 20.4)], [2, 1.5, 0.1], { sides: 8, n: 9 }), ...[14, 9].map((z) => strand([add(h, s * 6.6, 0.6, z), add(h, s * 6.8, -3, z + 0.4)], [0.9, 0.1], { sides: 5, n: 2 })));
    m.geo({ mat: 'venom', bone: 'head' }, bead(add(h, s * 4.6, -14, 20.2), 1.2, 7));
    m.geo({ mat: 'fang', bone: 'jaw' }, strand([add(h, s * 4, -1, 22), add(h, s * 4.2, 3.4, 22.6)], [1, 0.1], { sides: 6, n: 2 }));
    m.geo({ mat: 'tongue', bone: 'jaw' }, strand([add(h, 0, -0.4, 20), add(h, s * 0.4, 0, 31), add(h, s * 1.4, -1.4, 37), add(h, s * 4.4, -1, 42)], [1, 0.8, 0.7, 0.1], { sides: 5, n: 10 }));
  }
  Object.assign(m.info, { tip: add(h, 0, 0, 28), tipBone: 'head', top: 126, show: 0.55 });
  return m;
}
