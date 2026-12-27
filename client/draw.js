// Small canvas helpers shared by the renderers.
import { ICONS } from './icons.js';

export const TAU = Math.PI * 2;

export function makeCanvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;

export function hexToRgb(hex) {
  const v = parseInt(hex.slice(1), 16);
  return hex.length === 4 ? [((v >> 8) & 15) * 17, ((v >> 4) & 15) * 17, (v & 15) * 17] : [v >> 16, (v >> 8) & 255, v & 255];
}

/** Lighten (k > 0) or darken (k < 0) a hex colour. */
export function shade(hex, k) {
  const t = k > 0 ? 255 : 0;
  const a = Math.abs(k);
  const [r, g, b] = hexToRgb(hex).map((v) => Math.round(v + (t - v) * a));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function alpha(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function circle(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
}

export function ellipse(c, x, y, rx, ry, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
}

export function poly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
}

export function line(c, x0, y0, x1, y1, w, color) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
}

export function fillStroke(c, fill, stroke = 'rgba(12,9,8,0.75)', w = 1.6) {
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.stroke();
}

/** Jagged bolt between two points. */
export function bolt(c, x0, y0, x1, y1, col, w, seed) {
  const d = Math.hypot(x1 - x0, y1 - y0) || 1;
  const n = Math.max(3, Math.round(d / 42));
  const px = -(y1 - y0) / d;
  const py = (x1 - x0) / d;
  c.beginPath();
  c.moveTo(x0, y0);
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const o = Math.sin(seed * 91.7 + i * 2.4 + Math.sin(i * 5.1)) * 26;
    c.lineTo(x0 + (x1 - x0) * k + px * o, y0 + (y1 - y0) * k + py * o);
  }
  c.lineTo(x1, y1);
  c.strokeStyle = alpha(col, 0.5);
  c.lineWidth = w * 3;
  c.stroke();
  c.strokeStyle = '#ffffff';
  c.lineWidth = w;
  c.stroke();
}

const glows = new Map();
/** Cached soft light sprite; draw it additively. */
export function glowSprite(color) {
  let g = glows.get(color);
  if (!g) {
    g = makeCanvas(64);
    const c = g.getContext('2d');
    const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, alpha(color, 1));
    grad.addColorStop(0.25, alpha(color, 0.55));
    grad.addColorStop(0.6, alpha(color, 0.14));
    grad.addColorStop(1, alpha(color, 0));
    c.fillStyle = grad;
    c.fillRect(0, 0, 64, 64);
    glows.set(color, g);
  }
  return g;
}

export function glow(c, x, y, r, color, a = 1) {
  if (a <= 0 || r <= 0) return;
  const prev = c.globalCompositeOperation;
  const pa = c.globalAlpha;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = pa * Math.min(1, a);
  c.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = pa;
  c.globalCompositeOperation = prev;
}

const paths = new Map();
/** Path2D of an icon in a 512x512 box. */
export function iconPath(name) {
  let p = paths.get(name);
  if (!p) {
    p = new Path2D(ICONS[name] ?? '');
    paths.set(name, p);
  }
  return p;
}

export function drawIcon(c, name, x, y, size, color) {
  c.save();
  c.translate(x - size / 2, y - size / 2);
  c.scale(size / 512, size / 512);
  c.fillStyle = color;
  c.fill(iconPath(name));
  c.restore();
}

/** Inline SVG markup for the HUD. */
export function iconSvg(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="${ICONS[name] ?? ''}"/></svg>`;
}

const SPOTS = [[0, 0], [0, -1], [0, 1], [1.7, 0], [-1.7, 0], [0, -2], [1.7, -1], [-1.7, -1], [0, 2], [0, -3]];
/** Where a new number goes, as a shift from (x, y): beside or above the ones already there. 53 on top of 230 would read as 53230. */
export function freeSpot(boxes, x, y, w, h) {
  const free = ([i, j]) => !boxes.some((b) => Math.abs(b[0] - x - i * w) < (b[2] + w + h) / 2 && Math.abs(b[1] - y - j * h) < (b[3] + h) * 0.45);
  const [i, j] = SPOTS.find(free) ?? SPOTS[0];
  return [i * w, j * h];
}
