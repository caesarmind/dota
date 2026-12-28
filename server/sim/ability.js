// Runtime instances of abilities and items. Both expose the same casting interface.
import { ABILITIES, abilityMaxLevel, requiredHeroLevel } from '../../shared/heroes.js';
import { ITEMS } from '../../shared/items.js';
import { LONG_AGO, TP_CHANNEL, TP_COOLDOWN } from '../../shared/constants.js';
import { atLevel } from '../../shared/util.js';

export class Ability {
  constructor(id) {
    this.id = id;
    this.def = ABILITIES[id];
    this.level = 0;
    this.cdEnd = LONG_AGO;
    this.cdTotal = 0;
    this.on = false; // toggle / autocast state
    this.stacks = 0; // persistent stacks (kills etc.)
    this.isItem = false;
    this.charges = this.maxCharges; // spells that are stored up instead of having a long cooldown
    this.chargeEnd = LONG_AGO; // when the next charge is ready
    this.chargeTotal = 0;
  }

  /** Value of a data key at the current level. */
  val(key) {
    const d = this.def;
    return atLevel(d.v && key in d.v ? d.v[key] : d[key], Math.max(1, this.level));
  }

  get target() { return this.def.target; }
  get castPoint() { return this.def.castPoint ?? 0; }
  get castRange() { return this.def.range ? this.val('range') : 0; }
  get manaCost() { return this.def.mana ? this.val('mana') : 0; }
  get maxLevel() { return abilityMaxLevel(this.id); }
  get isUlt() { return !!this.def.ult; }
  get maxCharges() { return this.def.charges ? this.val('charges') : 0; }
  /** Point-targeted without having to walk into range first. */
  get anywhere() { return !!this.def.anywhere; }

  /** Seconds after cooldown reduction. */
  shorten(u, sec) { return sec * (1 - u.cdr / 100) * (this.isUlt ? 1 - u.ultCdr / 100 : 1); }
  cooldown(u) { return this.shorten(u, this.def.cd ? this.val('cd') : 0); }

  /** Use up one charge. Without any left, the ability cools down until the next one is ready. */
  spendCharge(w, u) {
    this.charges--;
    if (w.time >= this.chargeEnd) this.loadCharge(w, u);
    if (this.charges > 0) return;
    this.cdEnd = Math.max(this.cdEnd, this.chargeEnd);
    this.cdTotal = this.chargeTotal;
  }

  loadCharge(w, u) {
    this.chargeTotal = this.shorten(u, this.val('restore'));
    this.chargeEnd = w.time + this.chargeTotal;
  }

  /** Every tick, for abilities with charges. */
  refill(w, u) {
    if (this.charges >= this.maxCharges) return;
    if (w.time >= this.chargeEnd) {
      if (this.chargeEnd > LONG_AGO) this.charges++;
      this.chargeEnd = LONG_AGO;
      if (this.charges < this.maxCharges) this.loadCharge(w, u);
    }
  }

  canLevel(heroLevel) {
    return this.level < this.maxLevel && heroLevel >= requiredHeroLevel(this.id, this.level + 1);
  }

  /** Off cooldown and affordable (does not look at silences etc.). */
  ready(w, u) {
    return this.level > 0 && this.def.target !== 'passive' && w.time >= this.cdEnd && u.mana >= this.manaCost && (!this.def.charges || this.charges > 0);
  }
}

export class Item {
  constructor(id, w) {
    this.id = id;
    this.def = ITEMS[id];
    this.charges = this.def.charges ?? this.def.flask ?? 0;
    this.cdEnd = LONG_AGO;
    this.cdTotal = 0;
    this.boughtAt = w ? w.time : 0;
    this.uses = 0;
    this.level = 1;
    this.isItem = true;
    this.on = false;
    this.attr = null; // Power Treads: the attribute the player switched to, null for the main one of the hero
    this.rune = null; // Bottle: the rune kept inside
    this.runeEnd = 0; // ... and when it comes out by itself
  }

  /** The attribute that `props.chosen` counts for. */
  chosen(u) { return this.def.props?.chosen ? this.attr ?? u.attr.primary : null; }

  /** Which of its pictures the item shows, null if it has only one. */
  look(u) { return this.def.flask ? this.rune ?? String(this.charges) : this.chosen(u); }

  val(key) {
    const v = this.def.v?.[key] ?? this.def.active?.[key];
    return Array.isArray(v) ? v[Math.min(this.uses, v.length - 1)] : v;
  }

  get target() { return this.def.active?.target ?? 'passive'; }
  get castPoint() { return 0; }
  get castRange() { return this.def.active?.range ?? 0; }
  get manaCost() { return this.def.active?.mana ?? 0; }
  get isUlt() { return false; }
  get anywhere() { return !!this.def.active?.anywhere; }

  cooldown(u) {
    return (this.def.active?.cd ?? 0) * (1 - u.cdr / 100);
  }

  ready(w, u) {
    if (!this.def.active || w.time < this.cdEnd || u.mana < this.manaCost) return false;
    if (this.def.charges && this.charges <= 0) return false;
    if ((this.def.stick || this.def.flask) && this.charges <= 0) return false;
    return true;
  }
}

/** Built-in Town Portal every hero owns. */
export class Portal {
  constructor() {
    this.id = 'tp';
    this.def = {
      id: 'tp', name: 'Town Portal', target: 'point', channel: TP_CHANNEL, mana: 50, cd: TP_COOLDOWN, castPoint: 0.1, v: {},
    };
    this.level = 1;
    this.cdEnd = LONG_AGO;
    this.cdTotal = 0;
    this.isItem = true;
    this.on = false;
  }

  val(key) { return this.def.v[key] ?? this.def[key]; }
  get target() { return 'point'; }
  get castPoint() { return 0.1; }
  get castRange() { return 0; }
  get manaCost() { return 50; }
  get isUlt() { return false; }
  get anywhere() { return true; }
  cooldown(u) { return TP_COOLDOWN * (u.travel ? 0.5 : 1); }
  ready(w, u) { return w.time >= this.cdEnd && u.mana >= 50; }
}

/** An item as everyone who sees the hero may know it: 'boots', 'power_treads:agi' or 'bottle:haste'. */
export function publicItem(i, u) {
  if (!i) return '';
  const look = i.look(u);
  return look ? `${i.id}:${look}` : i.id;
}
