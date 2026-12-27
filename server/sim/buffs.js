// Timed modifiers. A buff is a plain object:
//   { id, dur, props?, states?, debuff?, dispel?, aura?, stacks?, maxStacks?, count?, shield?, every?, onTick?, onEnd?, ...hooks }
// `props` count once per stack; `count` is only a number to show on the icon.
// `id` doubles as the icon key in the client: an ability id, item id or an id from shared/buffs.js,
// optionally with a ":suffix" to keep several effects of one spell apart. An `aura` is renewed for as long as somebody stands
// in it. Status resistance does not shorten it, or the effect would come and go between two renewals.
import { F } from '../../shared/constants.js';
import { HARD_DISABLE } from './unit.js';

export function addBuff(w, t, def, src = null) {
  if (t.dead) return null;
  let dur = def.dur ?? Infinity;
  const hostile = def.debuff && src && src.team !== t.team;
  if (hostile) {
    if (t.states & F.INVULN) return null;
    if ((t.states & F.IMMUNE) && !def.pierce) return null;
    if (!def.aura) dur *= 1 - t.statusRes / 100;
  }
  const until = w.time + dur;
  let b = t.buff(def.id);
  if (b) {
    // re-application refreshes the duration and takes over the new values
    const stacks = def.maxStacks ? Math.min(def.maxStacks, b.stacks + (def.stacks ?? 1)) : (def.stacks ?? b.stacks);
    const changed = b.props !== def.props || b.stacks !== stacks || b.states !== def.states;
    const { next } = b;
    const end = Math.max(b.until, until);
    Object.assign(b, def);
    b.src = src;
    b.stacks = stacks;
    b.until = def.shorten ? until : end;
    b.dur = dur;
    b.next = next;
    if (changed) t.dirty = true;
  } else {
    b = { ...def, src, until, dur, stacks: def.stacks ?? 1, next: w.time + (def.firstTick ?? def.every ?? 0) };
    t.buffs.push(b);
    if (def.props || def.states) t.dirty = true;
  }
  if (def.states) {
    t.recalc();
    if (def.states & HARD_DISABLE) t.interrupt();
    else {
      if (def.states & F.SILENCE) {
        if (t.cast && !t.cast.ab.isItem) t.cast = null;
        if (t.channel && !t.channel.ab.isItem) t.endChannel(false);
      }
      if ((def.states & F.ROOT) && t.channel?.ab.id === 'tp') t.endChannel(false);
      if (def.states & F.DISARM) t.windup = null;
    }
  }
  return b;
}

export function removeBuff(w, t, b, expired = false) {
  const i = t.buffs.indexOf(b);
  if (i < 0) return;
  t.buffs.splice(i, 1);
  if (b.props || b.states || b.crit) t.dirty = true;
  if (b.onEnd) b.onEnd(w, t, b, expired);
}

export function removeBuffById(w, t, id) {
  const b = t.buff(id);
  if (b) removeBuff(w, t, b);
}

/** Remove everything harmful that can be dispelled. */
export function dispel(w, t) {
  for (const b of t.buffs.slice()) if (b.debuff && b.dispel !== false) removeBuff(w, t, b);
  if (t.dirty) t.recalc();
}

/** Attacking or casting ends invisibility and similar effects. */
export function breakStealth(w, u) {
  for (const b of u.buffs.slice()) if (b.breaks) removeBuff(w, u, b);
  if (u.dirty) u.recalc();
}

export function updateBuffs(w, t) {
  if (t.buffs.length === 0) return;
  for (const b of t.buffs.slice()) {
    if (b.every && w.time >= b.next && w.time <= b.until + 1e-6) {
      b.next += b.every;
      b.onTick(w, t, b);
      if (t.dead) return;
    }
    if (w.time >= b.until && t.buffs.includes(b)) removeBuff(w, t, b, true);
  }
}
