// The little linear algebra the 3D view needs. Matrices are column major Float32Arrays, as WebGL wants them.

export function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[10] = (far + near) / (near - far);
  m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}

export function ortho(l, r, b, t, near, far) {
  const m = new Float32Array(16);
  m[0] = 2 / (r - l);
  m[5] = 2 / (t - b);
  m[10] = -2 / (far - near);
  m[12] = -(r + l) / (r - l);
  m[13] = -(t + b) / (t - b);
  m[14] = -(far + near) / (far - near);
  m[15] = 1;
  return m;
}

export function lookAt([ex, ey, ez], [tx, ty, tz], [ux, uy, uz] = [0, 1, 0]) {
  const z = norm([ex - tx, ey - ty, ez - tz]);
  const x = norm(cross([ux, uy, uz], z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
    -(x[0] * ex + x[1] * ey + x[2] * ez), -(y[0] * ex + y[1] * ey + y[2] * ez), -(z[0] * ex + z[1] * ey + z[2] * ez), 1,
  ]);
}

export function mul(a, b, out = new Float32Array(16)) {
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3];
    }
  }
  return out;
}

export function invert(m) {
  const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m;
  const b0 = a * f - b * e;
  const b1 = a * g - c * e;
  const b2 = a * h - d * e;
  const b3 = b * g - c * f;
  const b4 = b * h - d * f;
  const b5 = c * h - d * g;
  const b6 = i * o - j * n;
  const b7 = i * p - k * n;
  const b8 = i * q - l * n;
  const b9 = j * p - k * o;
  const b10 = j * q - l * o;
  const b11 = k * q - l * p;
  const s = 1 / (b0 * b11 - b1 * b10 + b2 * b9 + b3 * b8 - b4 * b7 + b5 * b6);
  return new Float32Array([
    (f * b11 - g * b10 + h * b9) * s, (c * b10 - b * b11 - d * b9) * s, (o * b5 - p * b4 + q * b3) * s, (k * b4 - j * b5 - l * b3) * s,
    (g * b8 - e * b11 - h * b7) * s, (a * b11 - c * b8 + d * b7) * s, (p * b2 - n * b5 - q * b1) * s, (i * b5 - k * b2 + l * b1) * s,
    (e * b10 - f * b8 + h * b6) * s, (b * b8 - a * b10 - d * b6) * s, (n * b4 - o * b2 + q * b0) * s, (j * b2 - i * b4 - l * b0) * s,
    (f * b7 - e * b9 - g * b6) * s, (a * b9 - b * b7 + c * b6) * s, (o * b1 - n * b3 - p * b0) * s, (i * b3 - j * b1 + k * b0) * s,
  ]);
}

/** Matrix times point, with division by w. */
export function project(m, x, y, z) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w];
}

export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
export const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** '#rrggbb' to linear light. */
const cache = new Map();
export function linear(hex) {
  let c = cache.get(hex);
  if (!c) {
    const v = parseInt(hex.slice(1), 16);
    c = [v >> 16, (v >> 8) & 255, v & 255].map((q) => (q / 255) ** 2.2);
    cache.set(hex, c);
  }
  return c;
}
