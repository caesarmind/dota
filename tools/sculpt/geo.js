// Geometry made directly from triangles, for what clay is bad at: blades, cloth, feathers, hair, masonry.
// Every function returns { pos, tri, uv, crease }.
import { euler, rotate, spline } from './sdf.js';

const { hypot, cos, sin, PI, min, max } = Math;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => {
  const l = hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a, b, t) => a + (b - a) * t;
/** Value of a list at t in 0..1. */
export const along = (list, t) => {
  const p = min(0.99999, max(0, t)) * (list.length - 1);
  const i = Math.floor(p);
  return mix(list[i], list[i + 1] ?? list[i], p - i);
};

/** Points along a path with a frame that does not twist. `up` is the direction the flat side faces at the start. */
function frames(points, up, n) {
  const p = spline(points, max(1, Math.ceil(n / (points.length - 1))));
  let side = null;
  return p.map((c, i) => {
    const t = unit(sub(p[min(p.length - 1, i + 1)], p[max(0, i - 1)]));
    const u = side ? cross(side, t) : up;
    side = unit(cross(t, u));
    return { c, t, s: side, u: unit(cross(side, t)) };
  });
}

/** Tube, horn, rope, strand of hair. widths across, `flat` = thickness / width. */
export function strand(points, widths, { sides = 6, flat = 1, up = [0, 1, 0.01], n = 7, crease = 50, turn = 0 } = {}) {
  const fr = frames(points, up, n);
  const pos = [];
  const tri = [];
  const uv = [];
  fr.forEach(({ c, s, u }, i) => {
    const v = i / (fr.length - 1);
    const w = along(widths, v);
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * 2 * PI + turn;
      const x = cos(a) * w;
      const y = sin(a) * w * flat;
      pos.push(c[0] + s[0] * x + u[0] * y, c[1] + s[1] * x + u[1] * y, c[2] + s[2] * x + u[2] * y);
      uv.push(k / sides, v);
    }
  });
  for (let i = 0; i < fr.length - 1; i++) {
    for (let k = 0; k < sides; k++) {
      const [a, b] = [i * sides + k, i * sides + ((k + 1) % sides)];
      tri.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  for (const [ring, first] of [[0, true], [fr.length - 1, false]]) {
    const id = pos.length / 3;
    pos.push(...fr[ring].c);
    uv.push(0.5, first ? 0 : 1);
    for (let k = 0; k < sides; k++) {
      const [a, b] = [ring * sides + k, ring * sides + ((k + 1) % sides)];
      tri.push(...(first ? [id, a, b] : [id, b, a]));
    }
  }
  return { pos, tri, uv, crease };
}

/** A blade, leaf or feather: sharp on both sides, with a ridge in the middle. */
export const blade = (points, widths, thick, o = {}) => strand(points, widths, { sides: 4, flat: thick / max(...widths), crease: 12, ...o });

/** Cloth: f(u, v) gives a point, u across and v down. Two sides with a hem between them. */
export function sheet(nu, nv, f, thick = 0.8, { crease = 70, closed = false } = {}) {
  const pos = [];
  const tri = [];
  const uv = [];
  const W = nu + 1;
  const P = (u, v) => f(min(1, max(0, u)), min(1, max(0, v)));
  for (const side of [1, -1]) {
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        const v = j / nv;
        const p = f(u, v);
        const e = 0.02;
        const n = unit(cross(sub(P(u, v + e), P(u, v - e)), sub(closed ? f(u + e, v) : P(u + e, v), closed ? f(u - e, v) : P(u - e, v))));
        pos.push(...p.map((q, k) => q + n[k] * side * thick * 0.5));
        uv.push(u, v);
      }
    }
  }
  const half = W * (nv + 1);
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * W + i;
      tri.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
      const b = a + half;
      tri.push(b, b + 1, b + W, b + 1, b + W + 1, b + W);
    }
  }
  const hem = (a, b) => tri.push(a, b, a + half, b, b + half, a + half);
  for (let i = 0; i < nu; i++) {
    hem(i, i + 1);
    hem(nv * W + i + 1, nv * W + i);
  }
  if (!closed) {
    for (let j = 0; j < nv; j++) {
      hem((j + 1) * W, j * W);
      hem(j * W + nu, (j + 1) * W + nu);
    }
  }
  return { pos, tri, uv, crease };
}

/** Cut a flat outline into triangles. */
export function earcut(pts) {
  const n = pts.length / 2;
  let area = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j * 2] * pts[i * 2 + 1] - pts[i * 2] * pts[j * 2 + 1];
  const ids = Array.from({ length: n }, (_, i) => (area > 0 ? i : n - 1 - i));
  const x = (i) => pts[i * 2];
  const y = (i) => pts[i * 2 + 1];
  const orient = (a, b, c) => (x(b) - x(a)) * (y(c) - y(a)) - (y(b) - y(a)) * (x(c) - x(a));
  const out = [];
  let guard = 0;
  while (ids.length > 3 && guard++ < 5000) {
    let found = false;
    for (let i = 0; i < ids.length; i++) {
      const [a, b, c] = [ids[(i + ids.length - 1) % ids.length], ids[i], ids[(i + 1) % ids.length]];
      if (orient(a, b, c) <= 1e-9) continue;
      if (ids.some((q) => q !== a && q !== b && q !== c && orient(a, b, q) >= 0 && orient(b, c, q) >= 0 && orient(c, a, q) >= 0)) continue;
      out.push(a, b, c);
      ids.splice(i, 1);
      found = true;
      break;
    }
    if (!found) ids.splice(0, 1);
  }
  if (ids.length === 3) out.push(...ids);
  return out;
}

/** Outline of a crescent in the plane, for slab(): outer radius R, the bite r is moved by d. Opens upwards. */
export function crescent(R, r, d, n = 26) {
  const y = (R * R - r * r + d * d) / (2 * d); // where the two circles meet
  const a = Math.acos(Math.max(-1, Math.min(1, y / R)));
  const b = Math.acos(Math.max(-1, Math.min(1, (y - d) / r)));
  const run = (from, to) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));
  const out = run(a, Math.PI * 2 - a).map((q) => [Math.sin(q) * R, Math.cos(q) * R]);
  const back = run(Math.PI * 2 - b, b).map((q) => [Math.sin(q) * r, d + Math.cos(q) * r]);
  return [...out, ...back.slice(1, -1)].flat();
}

/** A flat piece of metal in the local xy plane, half thickness t. `edge` is how far the sharpened rim reaches in. */
export function slab(pts, t, { edge = 0, lip = 0, crease = 25 } = {}) {
  const n = pts.length / 2;
  let area = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) area += pts[j * 2] * pts[i * 2 + 1] - pts[i * 2] * pts[j * 2 + 1];
  const ccw = area > 0 ? pts : Array.from({ length: n }, (_, i) => [pts[(n - 1 - i) * 2], pts[(n - 1 - i) * 2 + 1]]).flat();
  const inner = [];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = [ccw[((i + n - 1) % n) * 2], ccw[((i + n - 1) % n) * 2 + 1]];
    const [bx, by] = [ccw[i * 2], ccw[i * 2 + 1]];
    const [cx, cy] = [ccw[((i + 1) % n) * 2], ccw[((i + 1) % n) * 2 + 1]];
    const l1 = hypot(bx - ax, by - ay) || 1;
    const l2 = hypot(cx - bx, cy - by) || 1;
    const n1 = [-(by - ay) / l1, (bx - ax) / l1];
    const n2 = [-(cy - by) / l2, (cx - bx) / l2];
    const m = [n1[0] + n2[0], n1[1] + n2[1]];
    const k = edge / max(0.45, (m[0] * m[0] + m[1] * m[1]) / 2);
    inner.push(bx + m[0] * k, by + m[1] * k);
  }
  const top = edge ? inner : ccw;
  const caps = earcut(ccw);
  const pos = [];
  const uv = [];
  const tri = [];
  const add = (p, z) => {
    const id = pos.length / 3;
    for (let i = 0; i < n; i++) {
      pos.push(p[i * 2], p[i * 2 + 1], z);
      uv.push(p === top ? 1 : 0, i / n);
    }
    return id;
  };
  const f = add(top, t);
  const b = add(top, -t);
  for (let i = 0; i < caps.length; i += 3) {
    tri.push(f + caps[i], f + caps[i + 1], f + caps[i + 2]);
    tri.push(b + caps[i], b + caps[i + 2], b + caps[i + 1]);
  }
  const wall = (p, q) => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      tri.push(p + i, q + i, p + j, p + j, q + i, q + j);
    }
  };
  if (edge) {
    const r = add(ccw, lip);
    const s = lip ? add(ccw, -lip) : r;
    wall(f, r);
    if (lip) wall(r, s);
    wall(s, b);
  } else wall(f, b);
  return { pos, tri, uv, crease };
}

/** Spin a profile [r0, y0, r1, y1, ...] (top to bottom) around the y axis. */
export function turned(profile, segs = 16, { crease = 35, wave = null } = {}) {
  const pos = [];
  const uv = [];
  const tri = [];
  const n = profile.length / 2;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k <= segs; k++) {
      const a = (k / segs) * 2 * PI;
      const r = profile[i * 2] * (wave ? wave(a, i / (n - 1)) : 1);
      pos.push(sin(a) * r, profile[i * 2 + 1], cos(a) * r);
      uv.push(k / segs, i / (n - 1));
    }
  }
  const W = segs + 1;
  for (let i = 0; i < n - 1; i++) {
    for (let k = 0; k < segs; k++) {
      const a = i * W + k;
      tri.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
    }
  }
  return { ...weld(pos, tri, uv), crease };
}

/** Glue vertices that lie on top of each other. */
function weld(pos, tri, uv) {
  const seen = new Map();
  const map = [];
  const out = { pos: [], uv: [], tri: [] };
  for (let i = 0; i < pos.length / 3; i++) {
    const key = [0, 1, 2].map((q) => Math.round(pos[i * 3 + q] * 500)).join();
    let id = seen.get(key);
    if (id === undefined) {
      id = out.pos.length / 3;
      seen.set(key, id);
      out.pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      out.uv.push(uv[i * 2], uv[i * 2 + 1]);
    }
    map.push(id);
  }
  for (let i = 0; i < tri.length; i += 3) {
    const [a, b, c] = [map[tri[i]], map[tri[i + 1]], map[tri[i + 2]]];
    if (a !== b && b !== c && a !== c) out.tri.push(a, b, c);
  }
  return out;
}

/** A block with chamfered edges. */
export function block([a, b, c], bevel = 0) {
  if (!bevel) {
    const pos = [];
    for (const z of [-c, c]) for (const y of [-b, b]) for (const x of [-a, a]) pos.push(x, y, z);
    return { pos, tri: [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5], uv: new Array(16).fill(0), crease: 20 };
  }
  const outline = [-a, -b + bevel, -a + bevel, -b, a - bevel, -b, a, -b + bevel, a, b - bevel, a - bevel, b, -a + bevel, b, -a, b - bevel];
  return { ...slab(outline, c, { edge: bevel, lip: c - bevel }), crease: 20 };
}

/** A cheap block for walls: 24 corners whose normals make the narrow edges look round. Half sizes. */
export function brick([a, b, c], bevel = 1) {
  const pos = [];
  const nrm = [];
  const at = {};
  const size = [a, b, c];
  for (let axis = 0; axis < 3; axis++) {
    for (let i = 0; i < 8; i++) {
      const s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      at[`${axis}${i}`] = pos.length / 3;
      pos.push(...s.map((v, k) => v * (size[k] - (k === axis ? 0 : bevel))));
      nrm.push(...s.map((v, k) => (k === axis ? v : 0)));
    }
  }
  const tri = [];
  const face = (p, q, r, s) => {
    // turn every face so that it looks outwards
    const P = (i) => pos.slice(i * 3, i * 3 + 3);
    const n = cross(sub(P(q), P(p)), sub(P(r), P(p)));
    const o = P(p).map((v, k) => v + P(r)[k]);
    const out = n[0] * o[0] + n[1] * o[1] + n[2] * o[2] > 0;
    if (s === undefined) tri.push(...(out ? [p, q, r] : [p, r, q]));
    else tri.push(...(out ? [p, q, r, p, r, s] : [p, r, q, p, s, r]));
  };
  for (let axis = 0; axis < 3; axis++) {
    const [u, v] = [1 << ((axis + 1) % 3), 1 << ((axis + 2) % 3)];
    for (const w of [0, 1 << axis]) face(at[`${axis}${w}`], at[`${axis}${w | u}`], at[`${axis}${w | u | v}`], at[`${axis}${w | v}`]);
    // the edges that run along this axis lie between the two others
    const [p, q] = [(axis + 1) % 3, (axis + 2) % 3];
    for (const e of [0, u, v, u | v]) face(at[`${p}${e}`], at[`${p}${e | (1 << axis)}`], at[`${q}${e | (1 << axis)}`], at[`${q}${e}`]);
  }
  for (let i = 0; i < 8; i++) face(at[`0${i}`], at[`1${i}`], at[`2${i}`]);
  return { pos, nrm, tri, uv: new Array(48).fill(0), crease: 20 };
}

/** One leaf: a flat diamond from p along d. n: the way it should be lit. */
export function leaf(p, d, side, w, n) {
  const m = [0, 1, 2].map((i) => p[i] + d[i] * 0.45);
  const pos = [...p, ...m.map((v, i) => v + side[i] * w), ...p.map((v, i) => v + d[i]), ...m.map((v, i) => v - side[i] * w)];
  return { pos, nrm: [...n, ...n, ...n, ...n], tri: [0, 1, 2, 0, 2, 3], uv: [0.5, 0, 1, 0.5, 0.5, 1, 0, 0.5], crease: 180 };
}

/** A crystal standing at the origin, pointing up. */
export function shard(length, r, { sides = 6, base = 0.55, cut = 0.72, lean = 0.12, seed = 1 } = {}) {
  const pos = [0, 0, 0];
  const uv = [0, 0];
  const rings = [[0, base], [cut * 0.35, 1], [cut, 0.82]];
  for (const [y, q] of rings) {
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * 2 * PI + seed;
      const w = r * q * (0.82 + 0.36 * ((Math.sin(seed * 12.9 + k * 78.2) * 43758.5) % 1 + 1) * 0.5);
      pos.push(cos(a) * w, y * length + (q === 0.82 ? sin(a * 2 + seed) * r * 0.35 : 0), sin(a) * w);
      uv.push(k / sides, y);
    }
  }
  pos.push(r * lean, length, -r * lean * 0.5);
  uv.push(0.5, 1);
  const tri = [];
  const top = pos.length / 3 - 1;
  for (let k = 0; k < sides; k++) {
    const j = (k + 1) % sides;
    tri.push(0, 1 + k, 1 + j);
    for (let i = 0; i < 2; i++) {
      const o = 1 + i * sides;
      tri.push(o + k, o + sides + k, o + j, o + j, o + sides + k, o + sides + j);
    }
    tri.push(1 + 2 * sides + k, top, 1 + 2 * sides + j);
  }
  return { pos, tri, uv, crease: 5 };
}

// --- placing things ---------------------------------------------------------------------------------------------

export function place(m, { at = [0, 0, 0], rot = null, s = 1 } = {}) {
  const R = rot ? euler(rot) : null;
  const S = Array.isArray(s) ? s : [s, s, s];
  const pos = [];
  for (let i = 0; i < m.pos.length; i += 3) {
    let p = [m.pos[i] * S[0], m.pos[i + 1] * S[1], m.pos[i + 2] * S[2]];
    if (R) p = rotate(R, p);
    pos.push(p[0] + at[0], p[1] + at[1], p[2] + at[2]);
  }
  const tri = S[0] * S[1] * S[2] < 0 ? flip(m.tri) : m.tri;
  let { nrm } = m;
  if (nrm && R) {
    nrm = [];
    for (let i = 0; i < m.nrm.length; i += 3) nrm.push(...rotate(R, m.nrm.slice(i, i + 3)));
  }
  return { ...m, pos, tri, nrm };
}
/** Turn a mesh whose length runs along +y so that it points from a to b. */
export function aim(m, a, b, roll = 0) {
  const t = unit(sub(b, a));
  const ref = Math.abs(t[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  const x0 = unit(cross(ref, t));
  const z0 = cross(x0, t);
  const [c, s] = [cos((roll * PI) / 180), sin((roll * PI) / 180)];
  const x = x0.map((v, i) => v * c + z0[i] * s);
  const z = cross(x, t);
  const pos = [];
  for (let i = 0; i < m.pos.length; i += 3) {
    const [p, q, r] = [m.pos[i], m.pos[i + 1], m.pos[i + 2]];
    for (let k = 0; k < 3; k++) pos.push(a[k] + x[k] * p + t[k] * q + z[k] * r);
  }
  return { ...m, pos };
}
export const flip = (tri) => {
  const out = [];
  for (let i = 0; i < tri.length; i += 3) out.push(tri[i], tri[i + 2], tri[i + 1]);
  return out;
};
export function mirrored(m) {
  return { ...m, pos: m.pos.map((v, i) => (i % 3 === 0 ? -v : v)), tri: flip(m.tri) };
}
export function join(...list) {
  const out = { pos: [], tri: [], uv: [], nrm: list[0].nrm && [], crease: list[0].crease };
  for (const m of list) {
    const o = out.pos.length / 3;
    if (out.nrm) for (const v of m.nrm) out.nrm.push(v);
    for (const v of m.pos) out.pos.push(v);
    for (const v of m.uv) out.uv.push(v);
    for (const v of m.tri) out.tri.push(v + o);
  }
  return out;
}
