// Small helpers shared by everything that implements an ability (skills.js, originals.js, itemfx.js).
import { F } from '../../shared/constants.js';
import { addBuff } from './buffs.js';

export const stun = (w, u, t, dur, id, pierce = false) => addBuff(w, t, { id, dur, states: F.STUN, debuff: true, pierce }, u);

/** Direction in which a skill-shot flies. */
export const angleTo = (u, o) => {
  const dx = o.x - u.x;
  const dy = o.y - u.y;
  return Math.hypot(dx, dy) < 1 ? u.facing : Math.atan2(dy, dx);
};

/** Per-level constant objects, so that re-applied auras do not trigger a stat recalculation. */
export function cached(ab, key, make) {
  const k = `_${key}`;
  if (!ab[k] || ab[k].level !== ab.level) ab[k] = { level: ab.level, value: make() };
  return ab[k].value;
}

export function hexUnit(w, u, t, dur, id) {
  w.fx('hex', t.x, t.y, { u: t.id });
  addBuff(w, t, { id, dur, states: F.HEX | F.SILENCE | F.DISARM, debuff: true, dispel: false }, u);
}

/** Jump through the air to a point: over walls and heads, unable to act until the landing. `h` is the height the clients show. */
export function leapTo(w, u, x, y, { speed = 1400, min = 0.25, h = 130, onLand } = {}) {
  const [gx, gy] = w.nav.nearestFree(x, y);
  const d = Math.hypot(gx - u.x, gy - u.y);
  const t = Math.max(min, d / speed);
  if (d > 1) u.facing = Math.atan2(gy - u.y, gx - u.x);
  w.fx('leap', u.x, u.y, { u: u.id, x: Math.round(gx), y: Math.round(gy), d: +t.toFixed(2), h });
  u.moving = false;
  u.path = null;
  u.windup = null;
  u.motion = { vx: (gx - u.x) / t, vy: (gy - u.y) / t, t, ghost: true, onEnd: onLand };
}
