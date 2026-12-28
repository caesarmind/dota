// Paints the picture of an item: solid shapes (sdf.js) in the light of a studio, in front of dark smoke in the colour of their magic.
//
// The picture shows x and y from -50 to 50, z comes towards the viewer. An item is
//   { glow: '#rrggbb', glow2: the same for the right half, parts: [[shape, material], ...], turn: [x, y, z] in degrees, sparks, smoke, rays }
// and a material
//   { c: '#rrggbb', metal: 0..1, rough: 0..1, glow: light of its own, grain: name in GRAIN, gem: how deep one can look into it, vein }
import { deflateSync } from 'node:zlib';
import { noise3, random } from './noise.js';
import { euler } from './sdf.js';

const { sqrt, min, max, abs, exp, floor, round, pow, atan2, PI } = Math;
const FINE = 3; // rays per pixel in each direction
const EYE = 300; // how far away the viewer is
const REACH = 80; // nothing is further than this from the middle

const clamp = (v) => min(1, max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const step = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const unit = ([x, y, z]) => {
  const l = sqrt(x * x + y * y + z * z) || 1;
  return [x / l, y / l, z / l];
};
/** '#rrggbb' as light. */
const lin = (hex) => [1, 3, 5].map((i) => pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2));
const fbm = (x, y, z, seed) => noise3(x, y, z, seed) * 0.5 + noise3(x * 2.1, y * 2.1, z * 2.1, seed + 1) * 0.3 + noise3(x * 4.3, y * 4.3, z * 4.3, seed + 2) * 0.2;

/** Surfaces seen from near: [height, brightness] at a place on the shape. Handles, grain and blades run along y. */
const GRAIN = {
  metal: (x, y, z) => [fbm(x * 1.6, y * 0.35, z * 1.6, 3) * 0.22, 0.7 + 0.6 * fbm(x / 6, y / 6, z / 6, 5)],
  beaten: (x, y, z) => [noise3(x / 3.4, y / 3.4, z / 3.4, 8) * 1.7, 0.6 + 0.8 * fbm(x / 6, y / 6, z / 6, 9)],
  wood: (x, y, z) => {
    const v = fbm(x / 1.8, y / 14, z / 1.8, 11);
    return [v * 1.8, 0.3 + 1.4 * v];
  },
  leather: (x, y, z) => [fbm(x / 1.8, y / 1.8, z / 1.8, 17) * 1.1, 0.5 + fbm(x / 6, y / 6, z / 6, 19)],
  wrap: (x, y, z) => {
    const s = (y + atan2(z, x) * 0.75) / 4.6;
    const q = abs(s - floor(s) - 0.5) * 2;
    return [-1.8 * q ** 4, (1.1 - 0.75 * q ** 5) * (0.7 + 0.6 * fbm(x / 3, y / 3, z / 3, 21))];
  },
  cloth: (x, y, z) => [(noise3(x * 1.4, y * 0.5, z, 23) + noise3(x * 0.5, y * 1.4, z, 24)) * 0.25, 0.7 + 0.6 * fbm(x / 9, y / 9, z / 9, 25)],
  stone: (x, y, z) => [fbm(x / 4, y / 4, z / 4, 27) * 2.6, 0.45 + 1.1 * fbm(x / 5, y / 5, z / 5, 28)],
  bone: (x, y, z) => [fbm(x / 3, y / 5, z / 3, 31) * 0.9, 0.62 + 0.76 * fbm(x / 7, y / 7, z / 7, 32)],
  cloud: (x, y, z) => [0, 0.45 + 1.1 * fbm(x / 9, y / 9, z / 9, 35)],
};

const KEY = unit([-0.5, 0.72, 0.62]);
const FILL = unit([0.75, -0.05, 0.6]);
const RIMS = [unit([0.85, 0.15, -0.6]), unit([-0.7, -0.55, -0.5])];

/** What a mirror sees in the direction d: a dark room with a large window behind the viewer, a lamp at the side and a lit floor. */
function studio(d, rough, glow) {
  const soft = 0.05 + rough * 0.75;
  const near = (l, size) => step(size - soft, size + soft * 0.6, dot(d, l));
  const w = near(KEY, 0.8) * 2.9 + near(FILL, 0.9) * 0.9;
  const sky = 0.07 + 0.42 * step(-0.1, 0.9, d[1]);
  const low = 0.22 * step(0.15, 0.8, -d[1]) + 0.42 * step(0.1, 0.9, -d[2]);
  return [w + sky * 0.85 + low * mix(0.7, glow[0] * 2, 0.6), w * 0.95 + sky * 0.95 + low * mix(0.7, glow[1] * 2, 0.6), w * 0.87 + sky * 1.1 + low * mix(0.7, glow[2] * 2, 0.6)];
}

/** Light that comes from the point p of a surface with the normal n to the viewer in the direction v. */
function shade(p, n, v, m, glow, dist, normal) {
  const from = (o, d, t) => dist(p[0] + n[0] * o + d[0] * t, p[1] + n[1] * o + d[1] * t, p[2] + n[2] * o + d[2] * t);
  const nv = max(0.02, dot(n, v));
  let dark = 0;
  for (let i = 1, k = 1; i <= 4; i++, k *= 0.62) dark += (i * 2.6 - from(0, n, i * 2.6)) * k;
  const open = clamp(1 - dark * 0.08); // little light gets into corners
  const nk = dot(n, KEY);
  let sun = nk > 0 ? 1 : 0;
  for (let t = 1.6, i = 0; sun > 0.02 && i < 26 && t < 70; i++) {
    const d = from(0.5, KEY, t);
    sun = min(sun, max(0, (9 * d) / t));
    t += max(0.9, d);
  }
  const a2 = pow(max(0.1, m.rough), 4);
  const gloss = (l, nl) => {
    const nh = max(0, dot(n, unit([l[0] + v[0], l[1] + v[1], l[2] + v[2]])));
    const q = nh * nh * (a2 - 1) + 1;
    return min(8, a2 / (12.6 * q * q)) * nl;
  };
  const key = max(0, nk) * sun;
  const fill = max(0, dot(n, FILL));
  const mirror = studio([2 * nv * n[0] - v[0], 2 * nv * n[1] - v[1], 2 * nv * n[2] - v[2]], m.rough, glow);
  const edge = pow(1 - nv, 5) * (1 - m.rough * 0.7);
  const rim = RIMS.reduce((s, l) => s + max(0, dot(n, l) + 0.12), 0) * pow(1 - nv, 1.3) * mix(0.3, 1, open) * 1.5;
  let inside = null;
  if (m.gem) { // look into the stone: bend the ray, follow it to the far side and see which light comes in there
    const k = 1 / 1.6;
    const q = k * nv - sqrt(1 - k * k * (1 - nv * nv));
    const d = [0, 1, 2].map((i) => q * n[i] - k * v[i]);
    let t = 0.8;
    for (let i = 0; i < 40; i++) {
      const s = -from(0, d, t);
      if (s < 0.05) break;
      t += max(0.4, s);
    }
    const e = normal(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t);
    const back = studio(d.map((c, i) => c - 2 * dot(d, e) * e[i]), 0.25, glow);
    const through = studio(d, 0.3, glow);
    inside = [0, 1, 2].map((i) => pow(m.lin[i], 0.55 + t / m.gem) * (back[i] * 1.25 + through[i] * 0.5 + 0.3));
  }
  return [0, 1, 2].map((i) => {
    const c = m.lin[i];
    const f0 = mix(0.04, c, m.metal);
    const matt = c * (1 - m.metal) * (key * [2.5, 2.35, 2.1][i] + fill * [0.34, 0.4, 0.52][i] + open * mix([0.13, 0.11, 0.1][i], [0.26, 0.31, 0.4][i], 0.5 + 0.5 * n[1]));
    const shiny = (f0 + (1 - f0) * edge) * (mirror[i] * mix(0.25, 1, open) * mix(0.4, 1, max(sun, 1 - max(0, nk))) + gloss(KEY, key) * 3 + gloss(FILL, fill) * 0.5);
    const own = m.glow * mix(c, 1, 0.45 * nv ** 3 * min(1, m.glow / 2)) * (0.45 + 0.7 * nv);
    return (inside ? inside[i] : matt) + shiny + rim * mix(0.12, glow[i], 0.8) + own;
  });
}

/** Soft copy of a layer of light, w x w points with 3 values each. */
function blur(src, w, sigma) {
  const r = Math.ceil(sigma * 2.6);
  const k = Array.from({ length: r + 1 }, (_, i) => exp((-i * i) / (2 * sigma * sigma)));
  const sum = k.reduce((s, v, i) => s + (i ? 2 * v : v), 0);
  let from = src;
  for (const across of [true, false]) {
    const to = new Float32Array(src.length);
    for (let y = 0; y < w; y++) {
      for (let x = 0; x < w; x++) {
        const o = (y * w + x) * 3;
        const at = across ? x : y;
        for (let i = max(-r, -at); i <= min(r, w - 1 - at); i++) {
          const g = k[abs(i)] / sum;
          const s = o + i * (across ? 3 : 3 * w);
          to[o] += from[s] * g;
          to[o + 1] += from[s + 1] * g;
          to[o + 2] += from[s + 2] * g;
        }
      }
    }
    from = to;
  }
  return from;
}

/** Darkness with smoke, sparks and the light that the item throws on them. */
function air(item, seed, glow, cover, w) {
  const rng = random(seed);
  const halo = blur(cover, w, w * 0.035);
  const wide = blur(cover, w, w * 0.13);
  const tones = [glow, item.glow2 ? lin(item.glow2) : glow].map((g) => g.map((v) => mix(v, (g[0] + g[1] + g[2]) / 3, 0.25)));
  const out = new Float32Array(w * w * 3);
  for (let j = 0; j < w; j++) {
    for (let i = 0; i < w; i++) {
      const [x, y] = [(i / w - 0.5) * 2, (j / w - 0.5) * 2];
      const o = (j * w + i) * 3;
      const far = sqrt(x * x + y * y);
      const bend = (fbm(x * 1.2 + 7, y * 1.2, 0.5, seed) - 0.5) * 3;
      const s = fbm(x * 1.5 + bend, y * 1.5 - bend, 1.5, seed + 9);
      const cloud = step(0.4, 0.8, s) * 0.55 + pow(1 - abs(2 * s - 1), 14) * 0.5;
      const ray = item.rays ? pow(noise3(atan2(y, x) * 5 + 40, 0.5, 0.5, seed + 3), 3) * item.rays * exp(-far * 1.1) * 2.4 : 0;
      const fade = 1 - 0.6 * step(0.6, 1.4, far);
      const light = (0.03 + 0.16 * wide[o] + 0.2 * halo[o] + cloud * (0.05 + 0.42 * wide[o]) * (item.smoke ?? 1) + ray) * fade;
      const side = step(-0.35, 0.35, x);
      for (let k = 0; k < 3; k++) out[o + k] = [0.0085, 0.0098, 0.0125][k] * (0.35 + 0.65 * fade) + light * mix(tones[0][k], tones[1][k], side);
    }
  }
  for (let i = 0; i < (item.sparks ?? 16); i++) {
    const [x, y, r, b] = [rng() * w, rng() * w, w * (0.0022 + rng() * rng() * 0.006), 0.4 + rng() * 1.5];
    for (let py = max(0, floor(y - r * 5)); py < min(w, y + r * 5); py++) {
      for (let px = max(0, floor(x - r * 5)); px < min(w, x + r * 5); px++) {
        const q = ((px - x) ** 2 + (py - y) ** 2) / (r * r);
        for (let k = 0; k < 3; k++) out[(py * w + px) * 3 + k] += b * (exp(-q) + exp(-q * 0.16) * 0.1) * mix(tones[x > w / 2 ? 1 : 0][k], 1, 0.3 * exp(-q));
      }
    }
  }
  return out;
}

/** A finished picture: size x size points as red, green and blue. The seed gives every picture smoke and sparks of its own. */
export function paint(item, seed, size = 128) {
  const glow = lin(item.glow);
  const m = euler(item.turn ?? [0, 0, 0]);
  const parts = item.parts.map(([s, mat]) => ({ ...s, mat: { metal: 0, rough: 0.5, glow: 0, wear: mat.metal ? 0.5 : 0.2, ...mat, lin: lin(mat.c), light: mat.vein && lin(mat.vein.c) } }));
  const own = (x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z]; // from the picture to the item
  let hit = null;
  const dist = (vx, vy, vz) => {
    const x = m[0] * vx + m[3] * vy + m[6] * vz;
    const y = m[1] * vx + m[4] * vy + m[7] * vz;
    const z = m[2] * vx + m[5] * vy + m[8] * vz;
    let best = 1e9;
    for (const s of parts) {
      const [a, b, c] = [x - s.c[0], y - s.c[1], z - s.c[2]];
      const far = sqrt(a * a + b * b + c * c) - s.r;
      if (far >= best) continue;
      const d = far > 5 ? far : s.f(x, y, z);
      if (d < best) {
        best = d;
        hit = s;
      }
    }
    return best;
  };
  const normal = (x, y, z, e = 0.18) => unit([dist(x + e, y, z) - dist(x - e, y, z), dist(x, y + e, z) - dist(x, y - e, z), dist(x, y, z + e) - dist(x, y, z - e)]);
  /** Colour and small bumps at a point. Edges are worn and bright. */
  const surface = (p, n, { mat, own: place = (...q) => q }) => {
    const e = 1.3;
    const edge = clamp((dist(p[0] - n[0] * e, p[1] - n[1] * e, p[2] - n[2] * e) + e) / e) * mat.wear;
    let c = mat.lin.map((v) => mix(v, mix(v, 1, 0.45) * 1.25, edge));
    let light = mat.glow;
    const at = (d) => place(...own(p[0] + (d?.[0] ?? 0), p[1] + (d?.[1] ?? 0), p[2] + (d?.[2] ?? 0)));
    if (mat.vein) {
      const { size: s, thin = 20, glow: g = 1.6 } = mat.vein;
      const [x, y, z] = at();
      const l = max(0, 1 - abs(noise3(x / s + 3, y / s, z / s, 4) - 0.5) * thin);
      c = c.map((v, i) => mix(v, mat.light[i], l));
      light += l * g;
    }
    if (!mat.grain) return [n, { ...mat, lin: c, glow: light }];
    const grain = GRAIN[mat.grain];
    const [h, k] = grain(...at());
    const slope = [[0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5]].map((d) => (grain(...at(d))[0] - h) * 2);
    return [unit([n[0] - slope[0], n[1] - slope[1], n[2] - slope[2]]), { ...mat, lin: c.map((v) => v * k), glow: light }];
  };

  const w = size * FINE;
  const body = new Float32Array(w * w * 3);
  const cover = new Float32Array(w * w * 3); // 1 where the item is
  const shine = new Float32Array(w * w * 3); // what is so bright that it lights up its surroundings
  const deep = new Float32Array(w * w).fill(1e6);
  for (let j = 0; j < w; j++) {
    for (let i = 0; i < w; i++) {
      const d = unit([((i + 0.5) / w - 0.5) * 100, (0.5 - (j + 0.5) / w) * 100, -EYE]);
      let t = EYE - REACH;
      let q = 1;
      for (let k = 0; k < 160 && q > 0.04 && t < EYE + REACH; k++) {
        q = dist(d[0] * t, d[1] * t, EYE + d[2] * t);
        t += q * 0.8;
      }
      if (q > 0.3) continue;
      const p = [d[0] * t, d[1] * t, EYE + d[2] * t];
      dist(...p);
      const part = hit;
      const [n, mat] = surface(p, normal(...p), part);
      const c = shade(p, n, [-d[0], -d[1], -d[2]], mat, glow, dist, normal);
      const o = j * w + i;
      deep[o] = t;
      for (let k = 0; k < 3; k++) {
        body[o * 3 + k] = c[k];
        cover[o * 3 + k] = 1;
        shine[o * 3 + k] = max(0, c[k] - 1.3) * 0.35 + mat.glow * mat.lin[k] * 0.4;
      }
    }
  }

  const back = air(item, seed, glow, cover, w);
  const near = blur(shine, w, w * 0.012);
  const far = blur(shine, w, w * 0.05);
  const out = Buffer.alloc(size * size * 3);
  /** A drawn line: dark where something else is right in front. */
  const ink = (i, j) => {
    let front = 1e6;
    for (let a = 0; a < 12; a++) {
      const [x, y] = [round(i + Math.cos((a * PI) / 6) * FINE * (a % 2 ? 1.1 : 0.6)), round(j + Math.sin((a * PI) / 6) * FINE * (a % 2 ? 1.1 : 0.6))];
      if (x >= 0 && y >= 0 && x < w && y < w) front = min(front, deep[y * w + x]);
    }
    return 1 - 0.7 * step(2.5, 9, deep[j * w + i] - front);
  };
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const c = [0, 0, 0];
      for (let b = 0; b < FINE; b++) {
        for (let a = 0; a < FINE; a++) {
          const [x, y] = [i * FINE + a, j * FINE + b];
          const o = (y * w + x) * 3;
          const line = ink(x, y);
          for (let k = 0; k < 3; k++) {
            const v = (cover[o] ? body[o + k] : back[o + k]) * line + near[o + k] * 0.6 + far[o + k] * 0.8;
            c[k] += pow(clamp((v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)), 1 / 2.2) / FINE / FINE; // like film: bright light fades to white
          }
        }
      }
      for (let k = 0; k < 3; k++) out[(j * size + i) * 3 + k] = round(clamp(mix(c[k], c[k] * c[k] * (3 - 2 * c[k]), 0.25)) * 255);
    }
  }
  return out;
}

const CRC = Int32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function chunk(name, data) {
  const b = Buffer.concat([Buffer.alloc(4), Buffer.from(name), data, Buffer.alloc(4)]);
  b.writeUInt32BE(data.length, 0);
  let c = -1;
  for (let i = 4; i < b.length - 4; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  b.writeInt32BE(~c, b.length - 4);
  return b;
}
/** Red, green and blue of a square picture as a PNG file. */
export function png(rgb, size) {
  const line = size * 3;
  const raw = Buffer.alloc((line + 1) * size);
  for (let y = 0; y < size; y++) {
    const o = y * (line + 1);
    raw[o] = 4; // every value is the difference to the most likely one of its neighbours
    for (let i = 0; i < line; i++) {
      const a = i >= 3 ? rgb[y * line + i - 3] : 0;
      const b = y ? rgb[(y - 1) * line + i] : 0;
      const c = y && i >= 3 ? rgb[(y - 1) * line + i - 3] : 0;
      const [pa, pb, pc] = [abs(b - c), abs(a - c), abs(a + b - 2 * c)];
      raw[o + 1 + i] = rgb[y * line + i] - (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
