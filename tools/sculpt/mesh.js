// Turns distance functions into triangles: dual contouring (keeps edges sharp), then simplification.

/**
 * @param {(x:number,y:number,z:number)=>number} D distance to the surface
 * @param {(x:number,y:number,z:number)=>number} kind number of the material at a point
 * @param {{lo:number[], hi:number[]}} box region that contains the surface
 * @param {number} h size of a grid cell
 * @returns {{pos:number[], tri:number[], mat:number[]}}
 */
export function contour(D, kind, { lo, hi }, h) {
  const B = 6; // cells per block; blocks far away from the surface are skipped
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / h / B) * B + 1);
  const [nx, ny, nz] = n;
  const val = new Float32Array(nx * ny * nz).fill(1e3);
  const at = (i, j, k) => i + nx * (j + ny * k);
  const X = (i) => lo[0] + i * h;
  const Y = (j) => lo[1] + j * h;
  const Z = (k) => lo[2] + k * h;
  const R = (B + 2) * h * 0.87;
  const live = [];
  for (let bk = 0; bk < nz; bk += B) {
    for (let bj = 0; bj < ny; bj += B) {
      for (let bi = 0; bi < nx; bi += B) {
        const d = D(X(bi + B / 2 - 0.5), Y(bj + B / 2 - 0.5), Z(bk + B / 2 - 0.5));
        const near = Math.abs(d) < R * 1.25;
        if (near) live.push(bi, bj, bk);
        for (let k = bk; k < Math.min(nz, bk + B); k++) {
          for (let j = bj; j < Math.min(ny, bj + B); j++) {
            for (let i = bi; i < Math.min(nx, bi + B); i++) val[at(i, j, k)] = near ? D(X(i), Y(j), Z(k)) : d < 0 ? -1e3 : 1e3;
          }
        }
      }
    }
  }

  // where grid edges cross the surface, and which way the surface faces there
  const cross = new Map();
  const e = h * 0.05;
  const crossing = (i, j, k, axis) => {
    const key = at(i, j, k) * 3 + axis;
    let c = cross.get(key);
    if (c) return c;
    const p0 = [X(i), Y(j), Z(k)];
    const p1 = [...p0];
    p1[axis] += h;
    let d0 = val[at(i, j, k)];
    let d1 = val[at(i + (axis === 0), j + (axis === 1), k + (axis === 2))];
    let a = 0;
    let b = 1;
    let t = 0.5;
    const p = [...p0];
    for (let q = 0; q < 5; q++) {
      t = q < 3 ? a + ((b - a) * d0) / (d0 - d1) : (a + b) / 2;
      t = Math.min(b - (b - a) * 0.02, Math.max(a + (b - a) * 0.02, t));
      p[axis] = p0[axis] + t * h;
      const d = D(...p);
      if (Math.abs(d) < h * 0.002) break;
      if (d < 0 === d0 < 0) {
        a = t;
        d0 = d;
      } else {
        b = t;
        d1 = d;
      }
    }
    c = [...p, ...gradient(D, p, e)];
    cross.set(key, c);
    return c;
  };

  const EDGES = [];
  for (let axis = 0; axis < 3; axis++) {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        const o = [0, 0, 0];
        o[u] = a;
        o[v] = b;
        EDGES.push([...o, axis]);
      }
    }
  }
  const cell = new Map();
  const pos = [];
  const vertex = (i, j, k) => {
    const key = at(i, j, k);
    let v = cell.get(key);
    if (v !== undefined) return v;
    const hits = [];
    for (const [a, b, c, axis] of EDGES) {
      const s0 = val[at(i + a, j + b, k + c)] < 0;
      const s1 = val[at(i + a + (axis === 0), j + b + (axis === 1), k + c + (axis === 2))] < 0;
      if (s0 !== s1) hits.push(crossing(i + a, j + b, k + c, axis));
    }
    const p = settle(hits);
    const box = [X(i), Y(j), Z(k)];
    for (let q = 0; q < 3; q++) p[q] = Math.min(box[q] + h * 1.05, Math.max(box[q] - h * 0.05, p[q]));
    v = pos.length / 3;
    pos.push(...p);
    cell.set(key, v);
    return v;
  };

  const tri = [];
  const mat = [];
  const face = (a, b, c) => {
    if (a === b || b === c || a === c) return;
    tri.push(a, b, c);
    const m = (q) => (pos[a * 3 + q] + pos[b * 3 + q] + pos[c * 3 + q]) / 3;
    mat.push(kind(m(0), m(1), m(2)));
  };
  for (let q = 0; q < live.length; q += 3) {
    const [bi, bj, bk] = [live[q], live[q + 1], live[q + 2]];
    for (let k = bk; k < Math.min(nz, bk + B); k++) {
      for (let j = bj; j < Math.min(ny, bj + B); j++) {
        for (let i = bi; i < Math.min(nx, bi + B); i++) {
          const inside = val[at(i, j, k)] < 0;
          for (let axis = 0; axis < 3; axis++) {
            const o = [i, j, k];
            if (o[axis] + 1 >= n[axis]) continue;
            const s1 = val[at(i + (axis === 0), j + (axis === 1), k + (axis === 2))] < 0;
            if (inside === s1) continue;
            const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
            if (o[u] < 1 || o[v] < 1 || o[u] + 1 >= n[u] || o[v] + 1 >= n[v]) continue;
            const c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => {
              const w = [...o];
              w[u] -= a;
              w[v] -= b;
              return vertex(...w);
            });
            const [p0, p1, p2, p3] = inside ? c : [c[0], c[3], c[2], c[1]];
            const l = (a, b) => (pos[a * 3] - pos[b * 3]) ** 2 + (pos[a * 3 + 1] - pos[b * 3 + 1]) ** 2 + (pos[a * 3 + 2] - pos[b * 3 + 2]) ** 2;
            if (l(p0, p2) <= l(p1, p3)) {
              face(p0, p1, p2);
              face(p0, p2, p3);
            } else {
              face(p1, p2, p3);
              face(p1, p3, p0);
            }
          }
        }
      }
    }
  }
  return { pos, tri, mat };
}

export function gradient(D, [x, y, z], e) {
  const a = D(x + e, y - e, z - e);
  const b = D(x - e, y - e, z + e);
  const c = D(x - e, y + e, z - e);
  const d = D(x + e, y + e, z + e);
  const g = [a - b - c + d, -a - b + c + d, -a + b - c + d];
  const l = Math.hypot(...g) || 1;
  return [g[0] / l, g[1] / l, g[2] / l];
}

/** The point that lies best on all tangent planes: on a corner or edge if there is one. */
function settle(hits) {
  const m = [0, 0, 0];
  for (const h of hits) for (let q = 0; q < 3; q++) m[q] += h[q] / hits.length;
  const L = 0.06;
  let [a, b, c, d, e, f] = [L, 0, 0, L, 0, L];
  const r = [0, 0, 0];
  for (const [x, y, z, nx, ny, nz] of hits) {
    const s = nx * (x - m[0]) + ny * (y - m[1]) + nz * (z - m[2]);
    a += nx * nx;
    b += nx * ny;
    c += nx * nz;
    d += ny * ny;
    e += ny * nz;
    f += nz * nz;
    r[0] += nx * s;
    r[1] += ny * s;
    r[2] += nz * s;
  }
  const x = solve(a, b, c, d, e, f, r);
  return x ? [m[0] + x[0], m[1] + x[1], m[2] + x[2]] : m;
}

/** Solve a symmetric 3x3 system. */
function solve(a, b, c, d, e, f, r) {
  const A = d * f - e * e;
  const B = c * e - b * f;
  const C = b * e - c * d;
  const det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) return null;
  const E = a * f - c * c;
  const F = b * c - a * e;
  const G = a * d - b * b;
  return [(A * r[0] + B * r[1] + C * r[2]) / det, (B * r[0] + E * r[1] + F * r[2]) / det, (C * r[0] + F * r[1] + G * r[2]) / det];
}

/**
 * Quadric error simplification down to `target` triangles. Edges and borders between materials stay in place.
 * @param {(x:number,y:number,z:number)=>number} [weight] how much detail matters at a point (1 = normal)
 */
export function simplify({ pos, tri, mat }, target, weight = () => 1) {
  const nv = pos.length / 3;
  let faces = tri.length / 3;
  const P = Float64Array.from(pos);
  const T = Int32Array.from(tri);
  const dead = new Uint8Array(faces);
  const Q = new Float64Array(nv * 10);
  const vf = Array.from({ length: nv }, () => []);
  for (let f = 0; f < faces; f++) for (let q = 0; q < 3; q++) vf[T[f * 3 + q]].push(f);

  const normal = (a, b, c) => {
    const [ux, uy, uz] = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]];
    const [vx, vy, vz] = [P[c * 3] - P[a * 3], P[c * 3 + 1] - P[a * 3 + 1], P[c * 3 + 2] - P[a * 3 + 2]];
    const r = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const l = Math.hypot(...r);
    return l > 1e-12 ? [r[0] / l, r[1] / l, r[2] / l, l / 2] : [0, 0, 0, 0];
  };
  const add = (v, [a, b, c], d, w) => {
    const o = v * 10;
    const q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d];
    for (let i = 0; i < 10; i++) Q[o + i] += q[i] * w;
  };
  const nb = new Map();
  for (let f = 0; f < faces; f++) {
    const v = [T[f * 3], T[f * 3 + 1], T[f * 3 + 2]];
    const nn = normal(...v);
    const c = [0, 1, 2].map((q) => (P[v[0] * 3 + q] + P[v[1] * 3 + q] + P[v[2] * 3 + q]) / 3);
    const w = nn[3] * weight(...c);
    const d = -(nn[0] * P[v[0] * 3] + nn[1] * P[v[0] * 3 + 1] + nn[2] * P[v[0] * 3 + 2]);
    for (const q of v) add(q, nn, d, w);
    for (let q = 0; q < 3; q++) {
      const a = v[q];
      const b = v[(q + 1) % 3];
      const key = a < b ? a * nv + b : b * nv + a;
      const o = nb.get(key);
      if (o === undefined) nb.set(key, f);
      else if (mat[o] !== mat[f]) {
        const e = [P[b * 3] - P[a * 3], P[b * 3 + 1] - P[a * 3 + 1], P[b * 3 + 2] - P[a * 3 + 2]];
        const l = Math.hypot(...e) || 1;
        const s = [(nn[1] * e[2] - nn[2] * e[1]) / l, (nn[2] * e[0] - nn[0] * e[2]) / l, (nn[0] * e[1] - nn[1] * e[0]) / l];
        const g = -(s[0] * P[a * 3] + s[1] * P[a * 3 + 1] + s[2] * P[a * 3 + 2]);
        for (const u of [a, b]) add(u, s, g, l * l * 0.5 * weight(...c));
      }
    }
  }

  const cost = (o1, o2, x, y, z) => {
    const q = (i) => Q[o1 + i] + Q[o2 + i];
    return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
  };
  const stamp = new Int32Array(nv);
  const heap = [];
  const up = (i) => {
    const x = heap[i];
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].c <= x.c) break;
      heap[i] = heap[p];
      i = p;
    }
    heap[i] = x;
  };
  const pop = () => {
    const top = heap[0];
    const x = heap.pop();
    if (heap.length) {
      let i = 0;
      for (;;) {
        let k = i * 2 + 1;
        if (k >= heap.length) break;
        if (k + 1 < heap.length && heap[k + 1].c < heap[k].c) k++;
        if (heap[k].c >= x.c) break;
        heap[i] = heap[k];
        i = k;
      }
      heap[i] = x;
    }
    return top;
  };
  const push = (u, v) => {
    const [o1, o2] = [u * 10, v * 10];
    const q = (i) => Q[o1 + i] + Q[o2 + i];
    const mid = [0, 1, 2].map((k) => (P[u * 3 + k] + P[v * 3 + k]) / 2);
    const s = 1e-3 * (q(0) + q(4) + q(7)) + 1e-9;
    let p = solve(q(0) + s, q(1), q(2), q(4) + s, q(5), q(7) + s, [-q(3) + s * mid[0], -q(6) + s * mid[1], -q(8) + s * mid[2]]);
    const l2 = (P[u * 3] - P[v * 3]) ** 2 + (P[u * 3 + 1] - P[v * 3 + 1]) ** 2 + (P[u * 3 + 2] - P[v * 3 + 2]) ** 2;
    if (!p || (p[0] - mid[0]) ** 2 + (p[1] - mid[1]) ** 2 + (p[2] - mid[2]) ** 2 > l2 * 2) p = mid;
    // long edges cost a little more, which keeps triangles well shaped on flat parts
    heap.push({ c: cost(o1, o2, ...p) + l2 * l2 * 2e-6, u, v, p, s: stamp[u] + stamp[v] });
    up(heap.length - 1);
  };
  for (const key of nb.keys()) push(Math.floor(key / nv), key % nv);
  const gone = new Uint8Array(nv);
  const ring = (v) => {
    const s = new Set();
    for (const f of vf[v]) if (!dead[f]) for (let q = 0; q < 3; q++) if (T[f * 3 + q] !== v) s.add(T[f * 3 + q]);
    return s;
  };
  while (faces > target && heap.length) {
    const { u, v, p, s } = pop();
    if (gone[u] || gone[v] || stamp[u] + stamp[v] !== s) continue;
    const ru = ring(u);
    const rv = ring(v);
    let shared = 0;
    for (const x of ru) if (rv.has(x)) shared++;
    if (shared !== 2 || !ru.has(v)) continue;
    // does any triangle flip over or degenerate?
    let bad = false;
    for (const [a, b] of [[u, v], [v, u]]) {
      for (const f of vf[a]) {
        if (dead[f]) continue;
        const t = [T[f * 3], T[f * 3 + 1], T[f * 3 + 2]];
        if (t.includes(b)) continue;
        const before = normal(...t);
        const keep = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]];
        [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]] = p;
        const after = normal(...t);
        [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]] = keep;
        if (after[3] < 1e-7 || before[0] * after[0] + before[1] * after[1] + before[2] * after[2] < 0.25) {
          bad = true;
          break;
        }
      }
      if (bad) break;
    }
    if (bad) continue;
    [P[u * 3], P[u * 3 + 1], P[u * 3 + 2]] = p;
    for (let i = 0; i < 10; i++) Q[u * 10 + i] += Q[v * 10 + i];
    for (const f of vf[v]) {
      if (dead[f]) continue;
      const o = f * 3;
      if (T[o] === u || T[o + 1] === u || T[o + 2] === u) {
        dead[f] = 1;
        faces--;
        continue;
      }
      for (let q = 0; q < 3; q++) if (T[o + q] === v) T[o + q] = u;
      vf[u].push(f);
    }
    vf[u] = vf[u].filter((f) => !dead[f]);
    gone[v] = 1;
    stamp[u]++;
    for (const x of ring(u)) push(u, x);
  }

  const map = new Int32Array(nv).fill(-1);
  const out = { pos: [], tri: [], mat: [] };
  for (let f = 0; f < dead.length; f++) {
    if (dead[f]) continue;
    for (let q = 0; q < 3; q++) {
      const v = T[f * 3 + q];
      if (map[v] < 0) {
        map[v] = out.pos.length / 3;
        out.pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
      }
      out.tri.push(map[v]);
    }
    out.mat.push(mat[f]);
  }
  return out;
}

/**
 * Split vertices where materials meet or the surface bends by more than `crease` degrees.
 * @returns {{pos:number[], nrm:number[], tri:number[], mat:number[]}} one normal and one material per vertex
 */
export function split({ pos, tri, mat }, crease = 40, smooth = null) {
  const nv = pos.length / 3;
  const nf = tri.length / 3;
  const vf = Array.from({ length: nv }, () => []);
  const fn = [];
  for (let f = 0; f < nf; f++) {
    const [a, b, c] = [tri[f * 3], tri[f * 3 + 1], tri[f * 3 + 2]];
    const u = [0, 1, 2].map((q) => pos[b * 3 + q] - pos[a * 3 + q]);
    const v = [0, 1, 2].map((q) => pos[c * 3 + q] - pos[a * 3 + q]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1e-9;
    fn.push([n[0] / l, n[1] / l, n[2] / l, l]);
    for (let q = 0; q < 3; q++) vf[tri[f * 3 + q]].push(f * 3 + q);
  }
  const limit = Math.cos((crease * Math.PI) / 180);
  const out = { pos: [], nrm: [], tri: new Array(tri.length), mat: [] };
  for (let v = 0; v < nv; v++) {
    const groups = [];
    for (const corner of vf[v]) {
      const f = Math.floor(corner / 3);
      const n = fn[f];
      let g = groups.find((q) => q.mat === mat[f] && (q.n[0] * n[0] + q.n[1] * n[1] + q.n[2] * n[2]) / (Math.hypot(...q.n) || 1) > limit);
      if (!g) groups.push(g = { mat: mat[f], n: [0, 0, 0], corners: [] });
      for (let q = 0; q < 3; q++) g.n[q] += n[q] * n[3];
      g.corners.push(corner);
    }
    const p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]];
    const mats = new Set(groups.map((g) => g.mat));
    for (const g of groups) {
      const l = Math.hypot(...g.n) || 1;
      let n = g.n.map((q) => q / l);
      // smooth surface: the exact direction is better than the average of a few triangles
      if (smooth && groups.length === mats.size) {
        const s = smooth(p);
        if (s[0] * n[0] + s[1] * n[1] + s[2] * n[2] > 0.6) n = s;
      }
      const id = out.pos.length / 3;
      out.pos.push(...p);
      out.nrm.push(...n);
      out.mat.push(g.mat);
      for (const c of g.corners) out.tri[c] = id;
    }
  }
  return out;
}
