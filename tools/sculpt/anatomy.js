// Building blocks most figures share: bodies, hands, boots, pieces of armour. All sizes in world units.
import { aim, blade, place, sheet, strand, turned } from './geo.js';
import { ball, box, cap, cyl, ell, half, shell, tube } from './sdf.js';

/** Point on the way from a to b. */
export const seg = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const add = (a, x, y = 0, z = 0) => [a[0] + x, a[1] + y, a[2] + z];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};
/** A sleeve, strap or cuff around the limb from a to b, between the fractions t0 and t1. */
export const band = (a, b, t0, t1, r0, r1 = r0, round = 0.8) => cyl(seg(a, b, t0), seg(a, b, t1), r0, r1, round);
// Thin rings come out ragged in clay, so these two are geometry.
/** A metal band around the limb from a to b, at the fraction t. R: radius, w: half width, r: thickness. */
export const cuff = (a, b, t, R, w = 1.2, r = 0.9, segs = 18) => aim(turned([R - r, w, R + r * 0.6, w, R + r, w * 0.5, R + r, -w * 0.5, R + r * 0.6, -w, R - r, -w], segs), seg(a, b, t), seg(a, b, t + 0.1));
/** A round hoop. s stretches it, for example [1, 1, 0.8]. */
export const hoop = (at, R, r, { rot = null, s = 1, segs = 28 } = {}) => place(turned([R, r, R + r * 0.7, r * 0.7, R + r, 0, R + r * 0.7, -r * 0.7, R, -r, R - r, 0, R, r], segs), { at, rot, s });
/** A ball of beads, rivets and studs. */
export const bead = (at, r, segs = 8) => place(turned([0, 1, 0.7, 0.7, 1, 0, 0.7, -0.7, 0, -1], segs, { crease: 70 }), { at, s: r });

export function torso(m, { mat, chest = [18, 16, 12], waist = [12.5, 12, 9.5], hips = [13.5, 10, 10.5], neck = 6, k = 8, pecs = 0, back = 0, belly = null, up = 0, name = 'torso' }) {
  const c = m.j('chest');
  const s = m.j('spine');
  const h = m.j('hips');
  const n = m.j('neck');
  const list = [
    ['chest', ell([0, (c[1] + n[1]) / 2 + up, c[2]], chest)],
    ['spine', ell([0, s[1] + 2, s[2]], waist)],
    ['hips', ell([0, h[1] + 1, h[2]], hips)],
    ['neck', cap([0, n[1] - 5, n[2] - 1], [0, n[1] + 5, n[2] + 1], neck * 1.15, neck)],
  ];
  if (pecs) for (const x of [-1, 1]) list.push(['chest', ell([x * chest[0] * 0.44, c[1] + 8 + up, c[2] + chest[2] * 0.62], [chest[0] * 0.46, 7, pecs])]);
  if (back) for (const x of [-1, 1]) list.push(['chest', ell([x * chest[0] * 0.5, c[1] + 6, c[2] - chest[2] * 0.6], [chest[0] * 0.45, 11, back])]);
  if (belly) list.push(['spine', ell([0, s[1] - 1, s[2] + belly[2] * 0.35], belly)]);
  return m.part({ mat, k, soft: 5, name }, list);
}

export function arms(m, { mat, r = [8, 6, 5, 6, 4], k = 4, fore = mat, biceps = 1 }) {
  const [A, F, H] = [m.j('armL'), m.j('foreL'), m.j('handL')];
  return m.part({ mat, k, sym: true, name: 'arms' }, [
    ['armL', ball(add(A, 0.5, -0.5), r[0])],
    ['armL', cap(A, F, r[0] * 0.82, r[2])],
    ['armL', ell(add(seg(A, F, 0.5), 0.5, 0.5, 2.2 * biceps), [r[1], r[1] * 1.35, r[1] * 0.95], [0, 0, 43])],
    ['foreL', cap(F, H, r[2] * 0.98, r[4]), fore],
    ['foreL', ell(seg(F, H, 0.32), [r[3], r[3] * 1.6, r[3]], [0, 0, 43]), fore],
  ]);
}

/** A closed hand around a shaft that runs from back to front. */
export function fists(m, { mat, s = 1, side = null, thumb = mat }) {
  const entries = (q) => {
    const [F, H] = [m.j(`fore${q}`), m.j(`hand${q}`)];
    const d = unit([H[0] - F[0], H[1] - F[1], 0]);
    const n = q === 'L' ? [d[1], -d[0], 0] : [-d[1], d[0], 0]; // towards the palm, that is towards the body
    const at = (a, b, z) => [H[0] + (d[0] * a + n[0] * b) * s, H[1] + (d[1] * a + n[1] * b) * s, H[2] + z * s];
    const list = [[`hand${q}`, cap(at(1, 0, -1.5), at(5.5, -0.5, 1.5), 4.3 * s, 4.9 * s)]];
    for (let i = 0; i < 4; i++) {
      const z = -4.2 + i * 3.1;
      const l = [0.9, 1.05, 1, 0.85][i];
      list.push([`hand${q}`, tube([at(5.5, -2.6, z), at(9.6 * l, -1.4, z), at(9.8 * l, 2.6, z), at(5.6, 3.6, z)], [1.9 * s, 2 * s, 1.9 * s, 1.6 * s], 0.5)]);
    }
    list.push([`hand${q}`, tube([at(2, 1, 5), at(5, 4, 6.4), at(8, 3.4, 5.4)], [2.1 * s, 2 * s, 1.6 * s], 0.5), thumb]);
    return list;
  };
  m.part({ mat, k: 1.1, soft: 2, detail: 1.5 }, side ? entries(side) : [...entries('L'), ...entries('R')]);
  return m;
}

export function legs(m, { mat, r = [9, 7, 5.4, 6, 4.2], k = 4, shin = mat }) {
  const [L, S, F] = [m.j('legL'), m.j('shinL'), m.j('footL')];
  return m.part({ mat, k, sym: true, soft: 4, name: 'legs' }, [
    ['legL', cap(add(L, 0, 1), S, r[0], r[2])],
    ['legL', ell(add(seg(L, S, 0.42), 0.8, 0, 1.4), [r[1], 13, r[1] * 1.05])],
    ['shinL', cap(S, F, r[2], r[4]), shin],
    ['shinL', ell(add(seg(S, F, 0.32), 0.3, 0, -1.8), [r[3], 10, r[3]]), shin],
  ]);
}

/** Boots with a cuff. length and width of the foot. */
export function boots(m, { mat, sole = mat, cuff = mat, w = 6.5, len = 13, h = 0.45, r = 6.6, toe = 0 }) {
  const [S, F] = [m.j('shinL'), m.j('footL')];
  m.part({ mat, k: 3, sym: true }, [
    ['footL', cap(add(F, 0, 0.5, -1), add(F, 0.8, -2.2, len * 0.62), w * 0.78, w * 0.66)],
    ['footL', ell(add(F, 0.8, -3, len * 0.5), [w, 5, len * 0.62])],
    ['footL', ell(add(F, 0, -2.6, -3), [w * 0.8, 5, w * 0.85])],
    ['shinL', cyl(add(F, 0, -1, 0), seg(F, S, h), w * 0.74, r * 0.94, 1)],
  ]);
  m.part({ mat: sole, sym: true }, [['footL', box([F[0] + 0.7, 1.6, F[2] + len * 0.28], [w * 0.98, 1.7, len * 0.98], 1.5)]]);
  if (cuff) m.part({ mat: cuff, sym: true, k: 0.5 }, [['shinL', cyl(seg(F, S, h - 0.1), seg(F, S, h + 0.06), r, r * 1.12, 1.2)]]);
  if (toe) m.part({ mat: sole, sym: true }, [['footL', half(ell(add(F, 0.8, -2.8, len * 0.62), [w * 1.05, 5.6, len * 0.52]), add(F, 0, 0, len * 0.62), [0, 0, -1])]]);
  return m;
}

/** A curved plate that follows an egg shape: everything of the shell on the far side of the plane through p with normal n. */
export const dome = (c, radii, rot, wall, p, n) => half(shell(ell(c, radii, rot), wall), p, n);

/**
 * The point where the way from `from` to `to` meets the clay made so far, `lift` above the surface.
 * For anything that has to lie on a body: stars in a fur, seams, cracks.
 */
export function touch(m, from, to, lift = 0) {
  const parts = m.pieces.flatMap((p) => p.parts);
  const l = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  let t = 0;
  for (let i = 0; i < 90 && t < l; i++) {
    const d = m.dist(parts, ...seg(from, to, t / l)) - lift;
    if (d < 0.05) break;
    t += Math.max(0.05, d * 0.8);
  }
  return seg(from, to, Math.min(1, t / l));
}

/** Rows of the same thing around a circle: fn(angle in radians, index). */
export const around = (n, fn, from = 0, to = Math.PI * 2) => Array.from({ length: n }, (_, i) => fn(from + ((to - from) * i) / (to - from >= Math.PI * 1.99 ? n : n - 1), i));

/** A human face and skull, looking along +z. s = size, at = shift from the head joint. */
export function face(m, { skin, eye = 'eye', white = 'white', lips = null, brow = null, s = 1, jaw = 1, nose = 1, at = [0, 0, 0], ears = 1 }) {
  const h = add(m.j('head'), ...at);
  const p = (x, y, z) => [h[0] + x * s, h[1] + y * s, h[2] + z * s];
  const e = (x, y, z, r, rot) => ell(p(x, y, z), r.map((v) => v * s), rot);
  m.part({ mat: skin, k: 2.6 * s, detail: 2.2, name: 'skull' }, [
    ['head', e(0, 9, 0.4, [8, 9, 9.2])], ['head', e(0, 2.4, 3, [6 * jaw, 6, 6.2])], ['head', e(0, -2, 6.6, [2.8 * jaw, 2.2, 2.4])],
    ['neck', cap(add(m.j('neck'), 0, -3, -0.6), p(0, 2, -0.6), 4.4 * s, 4.2 * s)],
  ]);
  m.part({ mat: skin, k: 0.8 * s, detail: 2.4 }, [['head', cap(p(0, 7, 8.7), p(0, 3.6, 10.4), 0.8 * s * nose, 1.35 * s * nose)], ['head', e(0, 2.6, 8.2, [2.4, 1.8, 1.6])]]);
  if (ears) m.part({ mat: skin, sym: true }, [['head', e(8.2, 6, -0.4, [1.3, 2.8, 1.9], [0, 20, 0])]]);
  m.part({ mat: white, sym: true, detail: 3 }, [['head', e(3, 6.5, 7.66, [2, 1.15, 1.1], [0, 27, 6])]]);
  m.part({ mat: eye, sym: true, detail: 3 }, [['head', ball(p(3, 6.45, 8.25), 0.95 * s)]]);
  if (lips) m.part({ mat: lips, detail: 3 }, [['head', e(0, 0.5, 8.8, [2, 0.75, 0.9])]]);
  if (brow) m.part({ mat: brow, sym: true, detail: 2.4 }, [['head', cap(p(1.4, 8.6, 8.8), p(5.4, 9.3, 6.9), 0.65 * s, 0.4 * s)]]);
  return m;
}

/**
 * A skirt or robe: rows of cloth around the legs that follow the knees.
 * top, bottom: height; r0, r1: [half width, half depth] there; ragged: depth of the torn hem.
 */
export function skirt(m, { mat, trim = null, top, bottom, r0, r1, z = 0, folds = 9, amp = 1.6, ragged = 0, hem = 0.9, segs = 28, rows = 8, open = 0, flare = 1, thick = 0.9, stiff = 0.8 }) {
  const f = (u, v) => {
    const a = open ? open * Math.PI + (u * 2 - 0) * Math.PI * (1 - open) : u * Math.PI * 2;
    const q = v ** flare;
    const w = 1 + (Math.sin(a * folds) * amp * v) / 20;
    const y = top - v * (top - bottom) + (v > 0.99 ? Math.abs(Math.sin(a * folds * 1.5 + 1) * Math.cos(a * 5)) * ragged : 0);
    return [Math.sin(a) * (r0[0] + (r1[0] - r0[0]) * q) * w, y, z + Math.cos(a) * (r0[1] + (r1[1] - r0[1]) * q) * w];
  };
  const weights = (u, v, p) => {
    const s = Math.min(1, Math.max(0, p[0] / 14 + 0.5));
    const k = v * stiff;
    return { hips: 1 - k, legL: k * s, legR: k * (1 - s) };
  };
  return m.geo({ mat, weights, color: trim ? (u, v) => (v > hem ? trim : mat) : null }, sheet(segs, rows, f, thick, { closed: !open, crease: 60 }));
}

/** Tufts of fur or rows of feathers: at(angle, row) gives [root, tip] for each. */
export function tufts(m, { mat, bone, tip = null, n, rows = 1, w = 4, t = 2, at, bend = 3, from = 0, to = Math.PI * 2, color = null, up = null }) {
  for (let r = 0; r < rows; r++) {
    around(n, (a, i) => {
      const [p, q, b = bone] = at(a + (r % 2) * ((to - from) / n / 2), r, i);
      const c = seg(p, q, 0.5);
      const o = unit([Math.sin(a), 0.6, Math.cos(a)]);
      m.geo({ mat, bone: b, color: color ?? (tip ? (u, v) => (v > 0.72 ? tip : mat) : null) }, blade([p, add(c, o[0] * bend, o[1] * bend, o[2] * bend), q], [w * 0.8, w, 0.15], t, { up: up ?? o, n: 4 }));
    }, from, to);
  }
  return m;
}

/** Links of a chain along a path. */
export function links(m, { mat, bone, points, r = 2.4, wire = 0.8, n }) {
  const p = Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * (points.length - 1);
    const j = Math.min(points.length - 2, Math.floor(t));
    return seg(points[j], points[j + 1], t - j);
  });
  p.slice(1).forEach((b, i) => {
    const a = p[i];
    const d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const s = unit(i % 2 ? [d[1], -d[0], 0.01] : [d[2] * d[0], d[2] * d[1], -(d[0] ** 2 + d[1] ** 2) - 0.01]);
    const c = seg(a, b, 0.5);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 0.72;
    const loop = Array.from({ length: 9 }, (_, k) => {
      const q = (k / 8) * Math.PI * 2;
      return c.map((v, o) => v + d[o] * Math.cos(q) * l + s[o] * Math.sin(q) * r);
    });
    m.geo({ mat, bone }, strand(loop, [wire, wire], { sides: 4, n: 8 }));
  });
  return m;
}
