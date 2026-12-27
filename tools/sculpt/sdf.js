// The clay: signed distance functions. A shape is { f(x, y, z), c, r }, where f is the distance to its
// surface (negative inside) and the sphere (c, r) contains it. Figures face +z, their left side is +x, y is up.
import { noise3 } from './noise.js';

const { sqrt, min, max, abs, cos, sin, PI } = Math;
const len = (x, y, z) => sqrt(x * x + y * y + z * z);
const shape = (f, c, r) => ({ f, c, r });

/** Rotation matrix (row major) from angles in degrees: first around x, then y, then z. */
export function euler([ax, ay, az]) {
  const [a, b, c] = [ax, ay, az].map((v) => (v * PI) / 180);
  const [ca, sa, cb, sb, cc, sc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)];
  return [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa, sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
}
export const rotate = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];

/** Runs f in the coordinate system of an object at c that is turned by rot. */
function local(c, rot, f, r) {
  const [cx, cy, cz] = c;
  if (!rot) return shape((x, y, z) => f(x - cx, y - cy, z - cz), c, r);
  const m = euler(rot);
  return shape((x, y, z) => {
    const px = x - cx;
    const py = y - cy;
    const pz = z - cz;
    return f(m[0] * px + m[3] * py + m[6] * pz, m[1] * px + m[4] * py + m[7] * pz, m[2] * px + m[5] * py + m[8] * pz);
  }, c, r);
}

// --- solids -------------------------------------------------------------------------------------------------

export const ball = (c, r) => shape((x, y, z) => len(x - c[0], y - c[1], z - c[2]) - r, c, r);

export const ell = (c, [a, b, d], rot) => local(c, rot, (x, y, z) => {
  const k0 = len(x / a, y / b, z / d);
  const k1 = len(x / (a * a), y / (b * b), z / (d * d));
  return k1 < 1e-9 ? -min(a, b, d) : (k0 * (k0 - 1)) / k1;
}, max(a, b, d));

export const box = (c, [a, b, d], round = 1, rot) => local(c, rot, (x, y, z) => {
  const qx = abs(x) - a + round;
  const qy = abs(y) - b + round;
  const qz = abs(z) - d + round;
  return len(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - round;
}, len(a, b, d));

/** A limb: ball r1 at a, ball r2 at b, and everything in between. */
export function cap(a, b, r1, r2 = r1) {
  const [bx, by, bz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = bx * bx + by * by + bz * bz;
  const rr = r1 - r2;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  const f = (px, py, pz) => {
    const x = px - a[0];
    const y = py - a[1];
    const z = pz - a[2];
    const t = x * bx + y * by + z * bz;
    const s = t - l2;
    const cx = x * l2 - bx * t;
    const cy = y * l2 - by * t;
    const cz = z * l2 - bz * t;
    const x2 = cx * cx + cy * cy + cz * cz;
    const y2 = t * t * l2;
    const z2 = s * s * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(s) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(t) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
    return (sqrt(x2 * a2 * il2) + t * rr) * il2 - r1;
  };
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return shape(f, c, sqrt(l2) / 2 + max(r1, r2));
}

/** A cone or cylinder with flat ends, between the points a and b. */
export function cyl(a, b, r1, r2 = r1, round = 0.5) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = len(...d);
  const [ux, uy, uz] = d.map((v) => v / L);
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const h = L / 2 - round;
  const [q1, q2] = [max(0.01, r1 - round), max(0.01, r2 - round)];
  const f = (x, y, z) => {
    const px = x - c[0];
    const py = y - c[1];
    const pz = z - c[2];
    const t = px * ux + py * uy + pz * uz;
    const q = sqrt(max(0, px * px + py * py + pz * pz - t * t));
    const cax = q - min(q, t < 0 ? q1 : q2);
    const cay = abs(t) - h;
    const kx = q2 - q1;
    const ky = 2 * h;
    const s = min(1, max(0, ((q2 - q) * kx + (h - t) * ky) / (kx * kx + ky * ky)));
    const cbx = q - q2 + kx * s;
    const cby = t - h + ky * s;
    const sign = cbx < 0 && cay < 0 ? -1 : 1;
    return sign * sqrt(min(cax * cax + cay * cay, cbx * cbx + cby * cby)) - round;
  };
  return shape(f, c, len(L / 2, max(r1, r2), 0));
}

/** A ring around the local y axis. squash < 1 makes it flat, > 1 a tall band. */
export const ring = (c, R, r, rot, squash = 1) => local(c, rot, (x, y, z) => {
  const q = sqrt(x * x + z * z) - R;
  return squash === 1 ? sqrt(q * q + y * y) - r : (sqrt(q * q + (y * y) / (squash * squash)) - r) * min(1, squash);
}, R + r * max(1, squash));

/** Distance to a closed polygon given as [x0, y0, x1, y1, ...]. */
export function poly2(pts) {
  const n = pts.length / 2;
  return (x, y) => {
    let d = 1e18;
    let s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [xi, yi, xj, yj] = [pts[i * 2], pts[i * 2 + 1], pts[j * 2], pts[j * 2 + 1]];
      const ex = xj - xi;
      const ey = yj - yi;
      const wx = x - xi;
      const wy = y - yi;
      const t = min(1, max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
      const bx = wx - ex * t;
      const by = wy - ey * t;
      d = min(d, bx * bx + by * by);
      const c1 = y >= yi;
      const c2 = y < yj;
      const c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * sqrt(d);
  };
}
const reach2 = (pts) => {
  let r = 0;
  for (let i = 0; i < pts.length; i += 2) r = max(r, sqrt(pts[i] ** 2 + pts[i + 1] ** 2));
  return r;
};

/** A plate: a polygon in the local xy plane with half thickness t. With a bevel its rim gets sharp like a blade. */
export function plate(c, rot, pts, t, { round = 0.3, bevel = 0 } = {}) {
  const p = poly2(pts);
  const s = bevel ? 1 / sqrt(1 + bevel * bevel) : 0;
  return local(c, rot, (x, y, z) => {
    const d = p(x, y) + round;
    const w = abs(z) - t + round;
    const e = len(max(d, 0), max(w, 0), 0) + min(max(d, w), 0) - round;
    return bevel ? max(e, (abs(z) + d * bevel) * s) : e;
  }, len(reach2(pts), t, 0));
}

/** A bent, tapering tube through the given points. */
export function tube(points, radii, k = 1) {
  const pts = spline(points, max(2, Math.round(10 / (points.length - 1))));
  const R = (i) => {
    const t = (i / (pts.length - 1)) * (radii.length - 1);
    const j = min(radii.length - 2, Math.floor(t));
    return radii[j] + (radii[j + 1] - radii[j]) * (t - j);
  };
  return union(pts.slice(1).map((p, i) => cap(pts[i], p, R(i), R(i + 1))), k);
}

/** Smooth curve through points (Catmull-Rom), n pieces per section. */
export function spline(p, n) {
  if (p.length < 3) return p;
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[max(0, i - 1)], p[i], p[i + 1], p[min(p.length - 1, i + 2)]];
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
  }
  return out;
}

/** The same for a closed outline [x0, y0, ...]. */
export function smoothOutline(pts, n = 4) {
  const p = [];
  for (let i = 0; i < pts.length; i += 2) p.push([pts[i], pts[i + 1]]);
  const m = p.length;
  const out = [];
  for (let i = 0; i < m; i++) {
    const [a, b, c, d] = [p[(i + m - 1) % m], p[i], p[(i + 1) % m], p[(i + 2) % m]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      for (let q = 0; q < 2; q++) out.push(0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t));
    }
  }
  return out;
}

// --- working with solids ----------------------------------------------------------------------------------------

/** Smooth minimum: k is the width of the seam. */
export const smin = (a, b, k) => {
  if (k <= 0) return min(a, b);
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};

export function bounds(list) {
  const lo = [1e9, 1e9, 1e9];
  const hi = [-1e9, -1e9, -1e9];
  for (const s of list) {
    for (let i = 0; i < 3; i++) {
      lo[i] = min(lo[i], s.c[i] - s.r);
      hi[i] = max(hi[i], s.c[i] + s.r);
    }
  }
  const c = lo.map((v, i) => (v + hi[i]) / 2);
  return { c, r: list.reduce((r, s) => max(r, len(s.c[0] - c[0], s.c[1] - c[1], s.c[2] - c[2]) + s.r), 0) };
}

export function union(list, k = 0) {
  const { c, r } = bounds(list);
  return shape((x, y, z) => {
    let d = 1e9;
    for (const s of list) {
      const far = len(x - s.c[0], y - s.c[1], z - s.c[2]) - s.r;
      if (far < d + k) d = smin(d, s.f(x, y, z), k);
    }
    return d;
  }, c, r + k * 0.3);
}

/** Take the tool away from the solid. */
export const cut = (s, tool, k = 0) => shape((x, y, z) => -smin(-s.f(x, y, z), tool.f(x, y, z), k), s.c, s.r);
/** Keep only what lies in both. */
export const both = (a, b, k = 0) => shape((x, y, z) => -smin(-a.f(x, y, z), -b.f(x, y, z), k), a.r < b.r ? a.c : b.c, min(a.r, b.r));
/** Keep the side of a plane through p that its normal n points away from. */
export function half(s, p, n) {
  const l = len(...n);
  const [a, b, c] = n.map((v) => v / l);
  const o = a * p[0] + b * p[1] + c * p[2];
  return shape((x, y, z) => max(s.f(x, y, z), x * a + y * b + z * c - o), s.c, s.r);
}
/** Hollow it out, leaving a wall. */
export const shell = (s, t) => shape((x, y, z) => abs(s.f(x, y, z)) - t, s.c, s.r + t);
/** Rough up the surface. */
export const rough = (s, amp, scale, seed = 0) => shape((x, y, z) => {
  const d = s.f(x, y, z);
  return d > amp * 4 ? d - amp : (d + (noise3(x / scale, y / scale, z / scale, seed) - 0.5) * 2 * amp) * 0.8;
}, s.c, s.r + amp);
/** Chop off corners with random planes: crystals, boulders. */
export function facet(s, n, depth, rng) {
  const planes = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const a = i * 2.39996 + rng() * 0.9;
    const q = sqrt(1 - y * y);
    planes.push([cos(a) * q, y, sin(a) * q, s.r * (1 - depth * (0.4 + rng() * 0.6))]);
  }
  return shape((x, y, z) => {
    let d = s.f(x, y, z);
    for (const [a, b, c, o] of planes) d = max(d, (x - s.c[0]) * a + (y - s.c[1]) * b + (z - s.c[2]) * c - o);
    return d;
  }, s.c, s.r);
}
/** A pointed rock: n sides that lean towards the tip, flat below the height `foot`. */
export function crag(tip, foot, r, n, rng, turn = 0) {
  const ht = tip[1] - foot;
  const planes = Array.from({ length: n }, (_, i) => {
    const a = turn + ((i + rng() * 0.5) / n) * Math.PI * 2;
    const w = r * (0.75 + rng() * 0.5);
    const l = Math.hypot(ht, w);
    return [(Math.sin(a) * ht) / l, w / l, (Math.cos(a) * ht) / l, rng() * r * 0.1];
  });
  return shape((x, y, z) => {
    let d = foot - y;
    for (const [a, b, c, o] of planes) d = max(d, (x - tip[0]) * a + (y - tip[1]) * b + (z - tip[2]) * c - o);
    return d;
  }, [tip[0], foot + ht * 0.42, tip[2]], Math.hypot(ht * 0.6, r * 1.3));
}
export const mirror = (s) => shape((x, y, z) => s.f(-x, y, z), [-s.c[0], s.c[1], s.c[2]], s.r);
export const move = (s, [a, b, c]) => shape((x, y, z) => s.f(x - a, y - b, z - c), [s.c[0] + a, s.c[1] + b, s.c[2] + c], s.r);
