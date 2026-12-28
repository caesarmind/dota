// A Unit is anything with health that stands on the map: heroes, creeps, buildings, wards...
import { F, K, LONG_AGO, isBuildingKind } from '../../shared/constants.js';
import { clamp } from '../../shared/util.js';
import { VISION } from './vision.js';

const PROP_KEYS = [
  'str', 'agi', 'int', 'all', 'dmg', 'dmgPct', 'creepDmg', 'as', 'armor', 'ms', 'msPct', 'hp', 'mp',
  'hpRegen', 'mpRegen', 'hpRegenPct', 'lifesteal', 'spellLifesteal', 'spellAmp', 'castRange', 'cdr', 'ultCdr', 'ultAmp',
  'statusRes', 'cleave', 'block', 'plate', 'range', 'dmgTaken', 'healTaken', 'reflect', 'mpRegenPct',
];

/** States that break casts and channels when applied. */
export const HARD_DISABLE = F.STUN | F.HEX | F.AIR;

export class Unit {
  constructor(w, o) {
    this.w = w;
    this.id = w.nextId++;
    this.kind = o.kind;
    this.type = o.type; // hero id, 'melee' / 'ranged' / 'siege', neutral type...
    this.name = o.name ?? o.type;
    this.team = o.team;
    this.x = o.x;
    this.y = o.y;
    this.facing = o.facing ?? 0;
    this.radius = o.radius ?? 24;
    this.isBuilding = isBuildingKind(o.kind);
    this.isHero = o.kind === K.HERO;
    this.flying = !!o.flying;
    this.owner = o.owner ?? null; // summoner; receives kill credit
    this.trueSight = o.trueSight ?? 0;
    this.visionRange = o.vision ?? VISION[o.kind] ?? [500, 500];

    const b = o.base ?? {};
    this.base = {
      hp: 100, mp: 0, hpRegen: 0, mpRegen: 0, armor: 0, mr: 0, ms: 0, dmg: [0, 0], range: 100, bat: 1.7, atkPoint: 0.4,
      proj: null, projSpeed: 900, turn: 14, as: 100, ...b,
    };
    this.attr = o.attr ?? null; // heroes: { primary, str: [base, gain], ... }
    this.level = o.level ?? 1;
    this.attrLevel = 0;

    this.mods = []; // from abilities and items, rebuilt when `modsDirty`
    this.buffs = [];
    this.modsDirty = false;
    this.dirty = true;

    this.dead = false;
    this.states = 0;
    this.moving = false;
    this.order = null;
    this.queue = [];
    this.path = null;
    this.windup = null;
    this.nextAttack = LONG_AGO;
    this.cast = null;
    this.channel = null;
    this.motion = null;
    this.lastHit = -99; // last time damaged by anything
    this.lastHeroHit = -99; // ... by an enemy hero (or tower)
    this.hp = 1;
    this.mana = 0;
    this.maxHp = 1;
    this.maxMana = 0;
    this.shieldMax = 0;
    this.think = 0;
    this._p = {};
    this.recalc();
    this.hp = this.maxHp;
    this.mana = this.maxMana;
  }

  /** A hero, or a copy of one that nobody may tell from it. */
  get heroic() { return this.isHero || !!this.illusion; }
  /** A summoned thing such as the Healing Ward, but not an illusion. */
  get summoned() { return this.kind === K.SUMMON && !this.illusion; }
  get hidden() { return (this.states & F.INVIS) !== 0; }
  get melee() { return !this.base.proj; }
  get stunned() { return (this.states & (F.STUN | F.AIR)) !== 0; }
  get immune() { return (this.states & F.IMMUNE) !== 0; }
  get invuln() { return (this.states & F.INVULN) !== 0; }
  /** Can neither cast spells nor use items. */
  get silenced() { return (this.states & (F.SILENCE | F.HEX | F.STUN | F.AIR)) !== 0; }
  get muted() { return (this.states & (F.HEX | F.STUN | F.AIR)) !== 0; }
  get avgDamage() { return (this.dmgMin + this.dmgMax) / 2 + this.bonusDmg; }

  visionRadius(night) { return this.visionRange[night ? 1 : 0]; }

  recalc() {
    const P = this._p;
    for (const k of PROP_KEYS) P[k] = 0;
    let mr = 1 - this.base.mr / 100;
    let ev = 1;
    let miss = 1;
    let boots = 0;
    let states = 0;
    this.crits = null;
    this.travel = 0; // level of Boots of Travel
    this.physImmune = false;

    const add = (src, n) => {
      const props = src.props;
      if (props) {
        for (const k in props) {
          const v = props[k];
          if (k === 'mr') mr *= 1 - v / 100;
          else if (k === 'evasion') ev *= 1 - v / 100;
          else if (k === 'miss') miss *= 1 - v / 100;
          else if (k === 'boots') boots = Math.max(boots, v);
          else if (k === 'tp') this.travel = Math.max(this.travel, v);
          else if (k === 'physImmune') this.physImmune = true;
          else if (k !== 'chosen') P[k] += v * n;
        }
      }
      if (src.states) states |= src.states;
      if (src.crit) (this.crits ??= []).push(src.crit);
    };
    for (const m of this.mods) add(m, 1);
    for (const b of this.buffs) add(b, b.stacks);

    const b = this.base;
    let hp = b.hp + P.hp;
    let mp = b.mp + P.mp;
    let hpRegen = b.hpRegen + P.hpRegen;
    let mpRegen = b.mpRegen + P.mpRegen;
    let armor = b.armor + P.armor;
    let as = b.as + P.as;
    let main = 0;
    if (this.attr) {
      const a = this.attr;
      const lv = this.level - 1;
      const bonus = P.all + this.attrLevel * 2;
      this.str = a.str[0] + a.str[1] * lv + P.str + bonus;
      this.agi = a.agi[0] + a.agi[1] * lv + P.agi + bonus;
      this.int = a.int[0] + a.int[1] * lv + P.int + bonus;
      hp += this.str * 20;
      mp += this.int * 12;
      hpRegen += this.str * 0.1;
      mpRegen += this.int * 0.05;
      armor += this.agi / 6;
      as += this.agi;
      main = this[a.primary];
    }
    this.dmgMin = b.dmg[0] + main;
    this.dmgMax = b.dmg[1] + main;
    this.baseDmg = (this.dmgMin + this.dmgMax) / 2;
    this.bonusDmg = P.dmg + (this.baseDmg * P.dmgPct) / 100;
    this.creepDmg = P.creepDmg;

    hp = Math.max(1, Math.round(hp));
    mp = Math.max(0, Math.round(mp));
    if (hp !== this.maxHp) {
      if (!this.dead) this.hp = Math.max(1, (this.hp / this.maxHp) * hp);
      this.maxHp = hp;
    }
    if (mp !== this.maxMana) {
      this.mana = this.maxMana > 0 ? (this.mana / this.maxMana) * mp : mp;
      this.maxMana = mp;
    }
    this.hpRegen = hpRegen + (hp * P.hpRegenPct) / 100;
    this.mpRegen = mpRegen + (mp * P.mpRegenPct) / 100;
    this.armor = armor;
    this.mr = 1 - mr;
    this.evasion = 1 - ev;
    this.missChance = 1 - miss;
    this.as = clamp(as, 20, 600);
    this.atkInterval = b.bat / (this.as / 100);
    this.atkPoint = b.atkPoint / (this.as / 100);
    this.range = b.range + P.range;
    this.lifesteal = P.lifesteal;
    this.spellLifesteal = P.spellLifesteal;
    this.spellAmp = P.spellAmp;
    this.castRangeBonus = P.castRange;
    this.cdr = Math.min(60, P.cdr);
    this.ultCdr = P.ultCdr;
    this.ultAmp = P.ultAmp;
    this.statusRes = Math.min(70, P.statusRes);
    this.cleave = P.cleave;
    this.block = P.block; // stops a part of most attacks
    this.plate = P.plate; // takes the same amount off every attack
    this.healTakenMul = Math.max(0, 1 + P.healTaken / 100);
    this.reflect = P.reflect;
    this.dmgTakenMul = Math.max(0, 1 + P.dmgTaken / 100);

    if (P.msPct < 0) states |= F.SLOW;
    let ms = (b.ms + boots + P.ms) * Math.max(0.15, 1 + P.msPct / 100);
    ms = b.ms > 0 ? clamp(ms, 100, 550) : 0;
    if (states & F.HASTE) ms = Math.max(ms, 550);
    if (states & F.HEX) ms = Math.min(ms, 130);
    if (states & (F.ROOT | F.STUN | F.AIR)) ms = 0;
    this.ms = ms;
    if (states & F.HEX) states |= F.DISARM;
    this.states = states;
    this.dirty = false;
  }

  buff(id) {
    for (const b of this.buffs) if (b.id === id) return b;
    return null;
  }

  has(state) { return (this.states & state) !== 0; }

  /** Revealed to a team by dust etc. */
  revealedTo(team) {
    for (const b of this.buffs) if (b.revealTo === team) return true;
    return false;
  }

  /** Stop whatever the unit is doing right now, but keep its order. */
  interrupt() {
    this.windup = null;
    this.cast = null;
    if (this.channel) this.endChannel(false);
    this.moving = false;
  }

  endChannel(completed) {
    const c = this.channel;
    this.channel = null;
    if (c?.onEnd) c.onEnd(completed);
  }

  /** All modifier objects with hooks: permanent ones and active buffs. */
  forEachMod(hook, fn) {
    for (const m of this.mods) if (m[hook]) fn(m);
    if (this.buffs.length) for (const b of this.buffs.slice()) if (b[hook]) fn(b);
  }
}
