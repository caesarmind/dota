// Fog of war. Each team has a 100x100 visibility bitmap, refreshed a few times per second.
// Trees and cliffs block sight; the raised bases can look down but cannot be looked into.
import { TILE, TILES, K } from '../../shared/constants.js';
import { buildMap, tileAt } from '../../shared/map.js';

const rayCache = new Map();

/** Rays (as flat [dx, dy, ...] lists) from the centre to every cell on the rim of a circle. */
function raysFor(r) {
  let rays = rayCache.get(r);
  if (rays) return rays;
  rays = [];
  const rr = (r + 0.4) * (r + 0.4);
  const ends = new Set();
  for (let a = 0; a < 720; a++) {
    const t = (a / 720) * Math.PI * 2;
    ends.add(`${Math.round(Math.cos(t) * r)},${Math.round(Math.sin(t) * r)}`);
  }
  for (const e of ends) {
    const [ex, ey] = e.split(',').map(Number);
    const n = Math.max(Math.abs(ex), Math.abs(ey));
    const ray = [];
    for (let i = 1; i <= n; i++) {
      const dx = Math.round((ex * i) / n);
      const dy = Math.round((ey * i) / n);
      if (dx * dx + dy * dy > rr) break;
      ray.push(dx, dy);
    }
    rays.push(Int8Array.from(ray));
  }
  rayCache.set(r, rays);
  return rays;
}

export class Vision {
  constructor() {
    this.vh = buildMap().vh;
    this.grid = [new Uint8Array(TILES * TILES), new Uint8Array(TILES * TILES)];
    this.staticGrid = [new Uint8Array(TILES * TILES), new Uint8Array(TILES * TILES)];
    this.staticDirty = true;
    this.staticNight = null;
    this.sight = [[], []]; // true-sight sources per team: [x, y, r]
  }

  cast(out, x, y, radius, flying) {
    const r = Math.round(radius / TILE);
    if (r <= 0) return;
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (tx < 0 || ty < 0 || tx >= TILES || ty >= TILES) return;
    const { vh } = this;
    const here = ty * TILES + tx;
    const level = flying ? 9 : vh[here];
    out[here] = 1;
    const rays = raysFor(r);
    for (let i = 0; i < rays.length; i++) {
      const ray = rays[i];
      for (let k = 0; k < ray.length; k += 2) {
        const cx = tx + ray[k];
        const cy = ty + ray[k + 1];
        if (cx < 0 || cy < 0 || cx >= TILES || cy >= TILES) break;
        const c = cy * TILES + cx;
        out[c] = 1; // the first blocker itself is visible
        if (vh[c] > level) break;
      }
    }
  }

  update(w) {
    const night = !w.isDay;
    if (this.staticDirty || this.staticNight !== night) {
      this.staticDirty = false;
      this.staticNight = night;
      this.staticGrid[0].fill(0);
      this.staticGrid[1].fill(0);
      for (const b of w.buildings) if (!b.dead) this.cast(this.staticGrid[b.team], b.x, b.y, b.visionRadius(night), true);
    }
    for (let t = 0; t < 2; t++) {
      this.grid[t].set(this.staticGrid[t]);
      this.sight[t].length = 0;
    }
    for (const b of w.buildings) if (!b.dead && b.trueSight) this.sight[b.team].push(b.x, b.y, b.trueSight);
    for (const u of w.units) {
      if (u.dead || u.team > 1 || u.isBuilding) continue;
      this.cast(this.grid[u.team], u.x, u.y, u.visionRadius(night), u.flying);
      if (u.trueSight) this.sight[u.team].push(u.x, u.y, u.trueSight);
    }
    for (const z of w.zones) if (z.reveal && z.team < 2) this.cast(this.grid[z.team], z.x, z.y, z.radius, true);
    for (const r of w.reveals) this.cast(this.grid[r.team], r.x, r.y, r.radius, true);
  }

  tileVisible(team, x, y) {
    const c = tileAt(x, y);
    return c >= 0 && this.grid[team][c] === 1;
  }

  /** Does a team's detection (towers, wards) cover this unit? */
  detected(team, u) {
    const s = this.sight[team];
    for (let i = 0; i < s.length; i += 3) {
      const r = s[i + 2];
      if ((u.x - s[i]) * (u.x - s[i]) + (u.y - s[i + 1]) * (u.y - s[i + 1]) <= r * r) return true;
    }
    return false;
  }

  canSee(team, u) {
    if (u.team === team || u.isBuilding) return true;
    if (team > 1) return true;
    if (!this.tileVisible(team, u.x, u.y)) return false;
    if (u.hidden && !u.revealedTo(team) && !this.detected(team, u)) return false;
    return true;
  }
}

/** Default vision ranges by kind: [day, night]. */
export const VISION = {
  [K.HERO]: [1700, 1000],
  [K.CREEP]: [800, 750],
  [K.NEUTRAL]: [600, 500],
  [K.TOWER]: [1500, 1000],
  [K.BARRACKS]: [900, 700],
  [K.ANCIENT]: [1800, 1500],
  [K.FOUNTAIN]: [1800, 1800],
  [K.BOSS]: [1000, 800],
  [K.WARD]: [1300, 1300],
  [K.SUMMON]: [500, 500],
  [K.COURIER]: [350, 350],
};
