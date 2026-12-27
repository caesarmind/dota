// Repeatable randomness for the model builder.
import { mulberry32 } from '../../shared/util.js';

export const random = mulberry32;

function hash3(x, y, z, s) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth noise in [0, 1). */
export function noise3(x, y, z, seed = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(x - xi);
  const v = s(y - yi);
  const w = s(z - zi);
  const mix = (a, b, t) => a + (b - a) * t;
  const plane = (k) => mix(mix(hash3(xi, yi, k, seed), hash3(xi + 1, yi, k, seed), u), mix(hash3(xi, yi + 1, k, seed), hash3(xi + 1, yi + 1, k, seed), u), v);
  return mix(plane(zi), plane(zi + 1), w);
}
