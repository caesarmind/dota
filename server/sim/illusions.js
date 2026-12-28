// Copies of a hero that look real to the other team. For the rules they are summoned units: they strike for a part of the
// damage, take more of it, cast nothing and are worth nothing. `head()` in server/view.js makes them look like the hero.
import { K } from '../../shared/constants.js';
import { publicItem } from './ability.js';
import { canAttack } from './combat.js';
import { acquire, attackTarget, handleDisabled, steer } from './orders.js';
import { Unit } from './unit.js';
import { VISION } from './vision.js';

const LEASH = 1300; // how far from the hero they still look for something to hit

export function spawnIllusions(w, h, { count, duration, damage, taken }) {
  const shows = h.player.items.map((i) => publicItem(i, h)).join(); // as of now: what the hero buys later is a secret
  for (let i = 0; i < count; i++) {
    const side = h.facing + (i % 2 ? -1 : 1) * Math.PI / 2;
    const u = new Unit(w, {
      kind: K.SUMMON, type: h.type, name: h.name, team: h.team, x: h.x + Math.cos(side) * 85, y: h.y + Math.sin(side) * 85,
      radius: h.radius, facing: h.facing, owner: h, level: h.level, attr: h.attr, base: h.base, vision: VISION[K.HERO],
    });
    u.illusion = true;
    u.dealt = damage / 100;
    u.shows = shows;
    u.attrLevel = h.attrLevel;
    u.mods = h.mods.filter((m) => m.props).map((m) => ({ props: m.props }));
    u.buffs.push({
      id: 'illusion', until: w.time + duration, dur: duration, stacks: 1, props: { dmgTaken: taken }, src: h, onEnd: () => w.kill(u, null),
    });
    u.recalc();
    u.hp = Math.max(1, (u.maxHp * h.hp) / h.maxHp);
    u.mana = h.mana;
    u.ai = (dt) => think(w, u, side, dt);
    w.addUnit(u);
  }
}

/** Hit what the hero hits, else what is near, else stay at the hero's side. */
function think(w, u, side, dt) {
  if (handleDisabled(w, u, dt)) return;
  const h = u.owner;
  const lead = !h.dead && !h.hidden; // following an invisible hero would give the place away
  if (w.time >= u.think) {
    u.think = w.time + 0.25;
    const near = (t) => !lead || Math.hypot(t.x - h.x, t.y - h.y) < LEASH;
    const his = lead ? h.order?.t ?? h.autoTarget : null;
    if (his && his.team !== u.team && near(his) && canAttack(w, u, his)) u.target = his;
    else if (!u.target || !near(u.target) || !canAttack(w, u, u.target)) {
      const t = acquire(w, u, 600, { heroesFirst: true });
      u.target = t && near(t) ? t : null;
    }
  }
  if (u.target && attackTarget(w, u, u.target, dt)) return;
  u.target = null;
  if (lead) steer(w, u, h.x + Math.cos(side) * 110, h.y + Math.sin(side) * 110, 40, dt);
  else u.moving = false;
}
