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
  /** Point-targeted without having to walk into range first. */
  get anywhere() { return !!this.def.anywhere; }

  cooldown(u) {
    let cd = this.def.cd ? this.val('cd') : 0;
    cd *= 1 - u.cdr / 100;
    if (this.isUlt) cd *= 1 - u.ultCdr / 100;
    return cd;
  }

  canLevel(heroLevel) {
    return this.level < this.maxLevel && heroLevel >= requiredHeroLevel(this.id, this.level + 1);
  }

  /** Off cooldown and affordable (does not look at silences etc.). */
  ready(w, u) {
    return this.level > 0 && this.def.target !== 'passive' && w.time >= this.cdEnd && u.mana >= this.manaCost;
  }
}

export class Item {
  constructor(id, w) {
    this.id = id;
    this.def = ITEMS[id];
    this.charges = this.def.charges ?? 0;
    this.cdEnd = LONG_AGO;
    this.cdTotal = 0;
    this.boughtAt = w ? w.time : 0;
    this.uses = 0;
    this.level = 1;
    this.isItem = true;
    this.on = false;
  }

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
    if (this.def.stick && this.charges <= 0) return false;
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
  cooldown(u) { return TP_COOLDOWN * (u.hasTravel ? 0.5 : 1); }
  ready(w, u) { return w.time >= this.cdEnd && u.mana >= 50; }
}
