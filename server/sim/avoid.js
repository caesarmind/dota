// Walking around units that stand in the way. The paths in nav.js only know terrain and buildings; this looks at
// the units close by and plans a short detour on a small, fine grid.
import { F, K } from '../../shared/constants.js';
import { segDist } from '../../shared/util.js';

const STEP = 20; // size of a grid cell
const HALF = 17; // cells from the middle to the edge
const SIDE = HALF * 2 + 1;
const AHEAD = 220; // how far ahead somebody standing there matters
const SQ2 = Math.SQRT2;
const DX = [1, -1, 0, 0, 1, 1, -1, -1];
const DY = [0, 0, 1, -1, 1, -1, 1, -1];

// working memory of the search, used again every time
const N = SIDE * SIDE;
const free = new Int8Array(N); // 0 = not looked at yet, 1 = free, -1 = taken
const cost = new Float32Array(N);
const total = new Float32Array(N);
const from = new Int16Array(N);
const done = new Uint8Array(N);
const heap = new Int16Array(N * 8);
const xs = new Float64Array(SIDE); // where the columns and rows are on the map
const ys = new Float64Array(SIDE);

/** Units that others cannot walk through. */
export const isSolid = (u) => !u.dead && !u.flying && !u.motion && !u.omni && u.kind !== K.WARD && (u.kind !== K.SUMMON || u.illusion) && !(u.states & (F.PHASED | F.AIR));
/** How close the centres of two units may get. */
export const elbowRoom = (a, b) => (a.radius + b.radius) * 0.95;

/**
 * Units standing near u as [x, y, distance to keep]. Whoever is touched already only has to get no closer.
 * giveWay: also make room for those who walk. Only the younger of two does, or both would step to the same side.
 */
function standing(w, u, giveWay) {
  const out = [];
  const far = (HALF + 3) * STEP;
  for (const o of w.units) {
    if (o === u || (o.moving && !(giveWay && o.id < u.id)) || Math.abs(o.x - u.x) > far || Math.abs(o.y - u.y) > far || !isSolid(o)) continue;
    out.push([o.x, o.y, Math.min(elbowRoom(u, o), Math.hypot(o.x - u.x, o.y - u.y) - 0.5), o]);
  }
  return out;
}

const inTheWay = (list, x0, y0, x1, y1) => list.some(([x, y, r]) => (x - x0) * (x1 - x0) + (y - y0) * (y1 - y0) > 0 && segDist(x, y, x0, y0, x1, y1)[0] < r - 0.5);

/**
 * Where to walk next to get from u to (gx, gy). giveWay: u got nowhere lately, so go around walking units as well.
 * @returns {number[] | true | null} a point; null if the straight way is free; true if somebody stands on the goal and u is next to them
 */
export function detour(w, u, gx, gy, giveWay = false) {
  if (!isSolid(u)) return null;
  const list = standing(w, u, giveWay);
  if (!list.length) return null;
  const d = Math.hypot(gx - u.x, gy - u.y);
  const k = Math.min(1, AHEAD / d);
  if (!inTheWay(list, u.x, u.y, u.x + (gx - u.x) * k, u.y + (gy - u.y) * k)) return null;
  const onGoal = list.filter(([x, y, r]) => Math.hypot(gx - x, gy - y) < r);
  const nextTo = (gap) => onGoal.some(([x, y, , o]) => Math.hypot(u.x - x, u.y - y) < elbowRoom(u, o) + gap);
  if (nextTo(4)) return true;

  // the goal, or the last point towards it that lies on the grid
  const reach = Math.min(1, ((HALF - 1) * STEP) / Math.max(Math.abs(gx - u.x), Math.abs(gy - u.y)));
  const cell = (v, at) => Math.round((v - at) / STEP) + HALF;
  const tx = cell(u.x + (gx - u.x) * reach, u.x);
  const ty = cell(u.y + (gy - u.y) * reach, u.y);
  for (let i = 0; i < SIDE; i++) {
    xs[i] = u.x + (i - HALF) * STEP;
    ys[i] = u.y + (i - HALF) * STEP;
  }
  free.fill(0);
  for (const [a, b, r] of list) {
    // the cells that this unit takes up
    const x1 = Math.min(SIDE - 1, Math.floor((a + r - xs[0]) / STEP) + 1);
    const y1 = Math.min(SIDE - 1, Math.floor((b + r - ys[0]) / STEP) + 1);
    for (let j = Math.max(0, Math.floor((b - r - ys[0]) / STEP)); j <= y1; j++) {
      for (let i = Math.max(0, Math.floor((a - r - xs[0]) / STEP)); i <= x1; i++) {
        if (Math.hypot(a - xs[i], b - ys[j]) < r) free[j * SIDE + i] = -1;
      }
    }
  }
  const isFree = (i, j) => {
    const c = j * SIDE + i;
    if (!free[c]) free[c] = w.nav.blockedAt(xs[i], ys[j]) ? -1 : 1;
    return free[c] > 0;
  };
  /** Shortest possible way from a cell to the goal. */
  const left = (i, j) => {
    const a = Math.abs(i - tx);
    const b = Math.abs(j - ty);
    return a > b ? a + (SQ2 - 1) * b : b + (SQ2 - 1) * a;
  };
  const start = HALF * SIDE + HALF;
  cost.fill(Infinity);
  from.fill(-1);
  done.fill(0);
  let size = 0;
  const push = (c) => {
    let i = size++;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (total[heap[up]] <= total[c]) break;
      heap[i] = heap[up];
      i = up;
    }
    heap[i] = c;
  };
  const pop = () => {
    const top = heap[0];
    const last = heap[--size];
    let i = 0;
    for (;;) {
      let q = 2 * i + 1;
      if (q >= size) break;
      if (q + 1 < size && total[heap[q + 1]] < total[heap[q]]) q++;
      if (total[heap[q]] >= total[last]) break;
      heap[i] = heap[q];
      i = q;
    }
    heap[i] = last;
    return top;
  };
  cost[start] = 0;
  total[start] = left(HALF, HALF);
  push(start);
  let best = start;
  let least = left(HALF, HALF);
  while (size > 0) {
    const c = pop();
    if (done[c]) continue;
    done[c] = 1;
    const cx = c % SIDE;
    const cy = (c - cx) / SIDE;
    const l = left(cx, cy);
    if (l < least) {
      least = l;
      best = c;
    }
    if (l === 0) break;
    for (let q = 0; q < 8; q++) {
      const nx = cx + DX[q];
      const ny = cy + DY[q];
      if (nx < 0 || ny < 0 || nx >= SIDE || ny >= SIDE) continue;
      const n = ny * SIDE + nx;
      if (done[n] || !isFree(nx, ny) || (q > 3 && (!isFree(nx, cy) || !isFree(cx, ny)))) continue;
      const g = cost[c] + (q > 3 ? SQ2 : 1);
      if (g >= cost[n]) continue;
      cost[n] = g;
      total[n] = g + left(nx, ny);
      from[n] = c;
      push(n);
    }
  }
  // the furthest point of the way that can be reached in a straight line
  for (let c = best; c !== start && c >= 0; c = from[c]) {
    const x = xs[c % SIDE];
    const y = ys[Math.floor(c / SIDE)];
    if (from[c] === start || (!inTheWay(list, u.x, u.y, x, y) && w.nav.lineClear(u.x, u.y, x, y))) return [x, y];
  }
  return nextTo(STEP) || [u.x, u.y]; // as close as the grid allows, or surrounded: wait
}
