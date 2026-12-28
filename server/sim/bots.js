// Computer players.
//
// TeamMind looks at the whole map a few times per second and picks a common goal (farm the lanes,
// group up and push, defend, kill the boss). Every BotBrain then decides what its own hero does:
// go home, run away, fight, or work towards the team goal - and issues normal player orders.
import { F, K, LANES, LONG_AGO, UPHILL_MISS } from '../../shared/constants.js';
import { HEROES } from '../../shared/heroes.js';
import { ITEMS, missingFor } from '../../shared/items.js';
import { BOSS_PITS, FOUNTAINS, LANE_GEO } from '../../shared/map.js';
import { clamp, segDist } from '../../shared/util.js';
import { CAST_ORDER, ITEM_AI, SKILL_AI, firstInLine, trapSpot } from './botskills.js';
import { armorMul, canAttack, uphill } from './combat.js';
import { buy, buyback, buybackCost, levelAbility, nearShop, sell } from './economy.js';
import { canCastNow, giveOrder, validTarget } from './orders.js';

export const DIFFICULTY = {
  easy: { think: 0.45, cast: 0.35, aim: 0.55, lastHit: 0.6, courage: 0.8, dodge: 0, kite: false },
  normal: { think: 0.32, cast: 0.6, aim: 0.7, lastHit: 0.72, courage: 0.95, dodge: 0.2, kite: true },
  hard: { think: 0.17, cast: 1, aim: 1, lastHit: 1, courage: 1.05, dodge: 0.6, kite: true },
  /** Plays like "hard" but earns more gold and experience than everybody else. */
  brutal: { think: 0.17, cast: 1, aim: 1, lastHit: 1, courage: 1.05, dodge: 0.6, kite: true, income: 1.3 },
};

/** Who goes to the middle: the first of these that a team has. */
const MID_HEROES = [
  'ignia', 'straw', 'boltz', 'bryony', 'mycel', 'vesper', 'zilk', 'grimbrok', 'ryuken', 'maleth', 'hopscotch', 'sylara', 'jakiro', 'kettle', 'aldric', 'tallow',
  'korgath', 'morg', 'barnacle', 'witch_doctor', 'elsyn', 'terrok', 'hulda', 'thalia',
];
const SUPPORTS = new Set(['elsyn', 'thalia', 'maleth', 'terrok', 'morg', 'hulda', 'kettle', 'mycel', 'witch_doctor', 'jakiro']);
const LANING_TIME = 480;
const TOWER_REACH = 650 + 70 + 26;
/** All on the banks: from the river a ward does not see the land. */
export const WARD_SPOTS = [[1350, 2250], [2300, 1900], [8650, 7750], [7700, 8100], [4550, 5150], [5450, 4850], [3250, 4150], [6750, 5850]];
const JUNK = ['tango', 'clarity', 'mango', 'salve', 'branch', 'gauntlets', 'slippers', 'mantle', 'ring_regen', 'ring_prot', 'sages_mask', 'ring_basilius', 'wizard_hat', 'wind_lace', 'circlet', 'quelling', 'dust', 'magic_stick', 'bottle', 'bracer', 'wraith_band', 'null_talisman', 'wand', 'ward', 'sentry'];

const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** The middle of an area; if it is a line that ends at x2, y2, the point of it that is closest to p. */
function heart(z, p) {
  if (!z.x2) return z;
  const [, t] = segDist(p.x, p.y, z.x, z.y, z.x2, z.y2);
  return { x: z.x + (z.x2 - z.x) * t, y: z.y + (z.y2 - z.y) * t };
}

/** Rough fighting strength: sqrt(durability x damage output). */
function power(w, u) {
  if (u._pwT === w.tick) return u._pw;
  let burst = 0;
  for (const ab of u.abilities ?? []) { // an illusion has none
    if (!ab.level || !ab.def.dmg || ab.def.target === 'passive' || w.time < ab.cdEnd || u.mana < ab.manaCost) continue;
    burst += ab.val('damage') ?? (ab.val('dps') ?? 0) * 3;
  }
  const dps = (u.avgDamage / u.atkInterval) * (u.dealt ?? 1);
  u._pwT = w.tick;
  u._pw = Math.sqrt((u.hp / armorMul(u.armor)) * (dps + burst / 5));
  return u._pw;
}

/** How much stronger an enemy is because of where the two stand: above 1 if we shoot up at it, below 1 if it shoots up at us. */
const highGround = (u, e) => (uphill(u, e) ? 1.15 : uphill(e, u) ? 0.87 : 1);

// --- shared helpers (also used for players who enable auto-buy / auto-skill) ---------------------------

export function autoSkill(w, h) {
  const order = HEROES[h.type].skill;
  while (h.points > 0) {
    const want = [0, 0, 0, 0];
    let done = false;
    for (const ch of order) {
      const slot = 'QWER'.indexOf(ch);
      want[slot]++;
      const ab = h.abilities[slot];
      if (ab.level < want[slot] && ab.canLevel(h.level)) {
        levelAbility(w, h, slot);
        done = true;
        break;
      }
    }
    if (!done && !levelAbility(w, h, 4)) break;
  }
}

function owns(p, id) {
  const has = (it) => it && (it.id === id || contains(it.id, id));
  return p.items.some(has) || p.stash.some(has);
}
function contains(id, part) {
  const { from } = ITEMS[id];
  return !!from && from.some((c) => c === part || contains(c, part));
}

/** Follow the hero's recommended build. Buys whole items when possible, otherwise the next component. */
export function autoShop(w, p) {
  const def = HEROES[p.heroId];
  if (!p.started) {
    p.started = true;
    if (w.time < 60) for (const id of def.start) if (p.gold >= ITEMS[id].cost) buy(w, p, id);
  }
  const next = def.build.find((id) => !owns(p, id));
  if (!next) return;
  const pool = [...p.items, ...p.stash].filter((i) => i && !i.reserved).map((i) => i.id);
  const plan = missingFor(next, pool);
  if (nearShop(p) && !p.items.includes(null) && plan.use.length === 0) {
    // make room by selling the least useful thing
    const junk = JUNK.find((id) => p.items.some((i) => i?.id === id && !i.reserved) && !contains(next, id));
    if (junk && (p.gold >= Math.min(plan.cost, 400) || p.stash.length)) sell(w, p, 'inv', p.items.findIndex((i) => i?.id === junk && !i.reserved));
  }
  if (p.gold >= plan.cost) {
    buy(w, p, next);
    return;
  }
  const free = p.items.filter((i) => !i).length + (6 - p.stash.length);
  if (free <= 1) return;
  const part = plan.buy.slice().sort((a, b) => ITEMS[b].cost - ITEMS[a].cost).find((id) => ITEMS[id].cost <= p.gold);
  // small change is kept until a sizeable component is affordable
  if (part && (ITEMS[part].cost >= 400 || plan.cost < 900)) buy(w, p, part);
}

// --- team level -----------------------------------------------------------------------------------------

export class TeamMind {
  constructor(w, team) {
    this.w = w;
    this.team = team;
    this.brains = [];
    this.lanes = { top: {}, mid: {}, bot: {} };
    this.task = { type: 'lane', until: LANING_TIME };
    this.ping = null; // { x, y, until } set by human team mates
    this.next = LONG_AGO;
    this.assignAt = -999;
    this.seen = new Map();
  }

  /** Lane coordinate as seen from our own base. */
  q(lane, s) { return this.team === 0 ? s : LANE_GEO[lane].length - s; }
  at(lane, q) { return LANE_GEO[lane].at(this.q(lane, q)); }

  update() {
    const { w } = this;
    if (w.time < this.next) return;
    this.next = w.time + 0.4;
    for (const lane of LANES) this.scanLane(lane);
    for (const e of w.heroes) if (e.team !== this.team && !e.dead && w.vision.canSee(this.team, e)) this.seen.set(e, { x: e.x, y: e.y, t: w.time });
    if (w.time < LANING_TIME && w.time > this.assignAt + 8) this.assignLanes();
    this.chooseTask();
    this.useGlyph();
  }

  scanLane(lane) {
    const { w, team } = this;
    const geo = LANE_GEO[lane];
    const info = { ally: -1, enemy: geo.length + 1, allies: 0, enemies: 0, ownQ: 0, next: null, nextQ: geo.length };
    const mine = [];
    const theirs = [];
    for (const c of w.units) {
      if (c.kind !== K.CREEP || c.dead || c.lane !== lane || c.s === undefined) continue;
      (c.team === team ? mine : theirs).push(this.q(lane, c.s));
    }
    if (mine.length) info.ally = Math.max(...mine);
    if (theirs.length) info.enemy = Math.min(...theirs);
    info.allies = mine.filter((q) => q > info.ally - 600).length;
    info.enemies = theirs.filter((q) => q < info.enemy + 600).length;
    for (const b of w.buildings) {
      if (b.dead || b.kind === K.FOUNTAIN || b.lane !== lane) continue;
      b.s ??= geo.project(b.x, b.y).s;
      const q = this.q(lane, b.s);
      if (b.team === team) {
        if (b.kind === K.TOWER) info.ownQ = Math.max(info.ownQ, q);
      } else if (!b.locked && (!info.next || q < info.nextQ)) {
        info.next = b;
        info.nextQ = q;
      }
    }
    if (!info.next) {
      // lane is open: tier 4 towers, then the ancient
      const end = this.at(lane, geo.length);
      const open = w.buildings.filter((b) => !b.dead && !b.locked && b.team !== team && b.kind !== K.FOUNTAIN && !LANES.includes(b.lane));
      open.sort((a, b) => Math.hypot(a.x - end[0], a.y - end[1]) - Math.hypot(b.x - end[0], b.y - end[1]));
      info.next = open[0] ?? null;
      info.nextQ = geo.length + 400;
    }
    this.lanes[lane] = info;
  }

  assignLanes() {
    this.assignAt = this.w.time;
    const want = { top: 2, mid: 1, bot: 2 };
    for (const h of this.w.heroes) {
      if (h.team !== this.team || h.player.brain) continue;
      // humans go wherever they like; bots fill in around them
      let best = null;
      let bd = 1500;
      for (const lane of LANES) {
        const pr = LANE_GEO[lane].project(h.x, h.y);
        if (pr.d < bd && this.q(lane, pr.s) > 1500) {
          bd = pr.d;
          best = lane;
        }
      }
      if (best) h.humanLane = best;
      if (h.humanLane) want[h.humanLane]--;
    }
    const free = this.brains.slice();
    const keep = [];
    for (const b of free) {
      if (b.lane && want[b.lane] > 0) {
        want[b.lane]--;
        keep.push(b);
      }
    }
    const rest = free.filter((b) => !keep.includes(b));
    if (want.mid > 0 && rest.length) {
      rest.sort((a, b) => MID_HEROES.indexOf(a.h.type) - MID_HEROES.indexOf(b.h.type));
      rest.shift().lane = 'mid';
      want.mid--;
    }
    // a core and a support per side lane
    rest.sort((a, b) => SUPPORTS.has(a.h.type) - SUPPORTS.has(b.h.type));
    let flip = this.w.rng() < 0.5;
    for (const b of rest) {
      const first = flip ? 'top' : 'bot';
      const second = flip ? 'bot' : 'top';
      b.lane = want[first] > 0 ? first : want[second] > 0 ? second : first;
      want[b.lane]--;
      flip = !flip;
    }
  }

  strength(team) {
    return this.w.heroes.reduce((s, h) => s + (h.team === team && !h.dead ? power(this.w, h) : 0), 0);
  }

  chooseTask() {
    const { w, team } = this;
    if (this.ping && w.time > this.ping.until) this.ping = null;
    const alive = w.heroes.filter((h) => h.team === team && !h.dead);
    const foes = w.heroes.filter((h) => h.team !== team && !h.dead);

    // someone is knocking on our inner buildings
    let threat = null;
    for (const b of w.buildings) {
      if (b.team !== team || b.dead || b.kind === K.FOUNTAIN || w.time - b.lastHit > 4) continue;
      const near = foes.filter((e) => D(e, b) < 1300 && w.vision.canSee(team, e)).length;
      const weight = b.kind === K.ANCIENT ? 5 : b.kind === K.BARRACKS ? 3 : b.tier;
      if (near >= (weight >= 3 ? 1 : 2) && (!threat || weight > threat.weight)) threat = { b, weight, near };
    }
    if (threat && (threat.weight >= 2 || w.time > 300)) {
      const lane = LANES.includes(threat.b.lane) ? threat.b.lane : LANES.reduce((m, l) => (this.lanes[l].enemy < this.lanes[m].enemy ? l : m));
      this.task = { type: 'defend', lane, b: threat.b, until: w.time + 6 };
      return;
    }
    const towersDown = w.buildings.filter((b) => b.dead && b.kind === K.TOWER).length;
    if (w.time < LANING_TIME && towersDown < 4 && this.task.type === 'lane') return;
    if (w.time < this.task.until && !(this.task.type === 'boss' && !w.boss)) {
      // give up a push when the fight was lost
      if (this.task.type === 'push' && alive.length <= foes.length - 2) this.task = { type: 'lane', until: w.time + 15 };
      return;
    }
    const mine = this.strength(team);
    const theirs = this.strength(1 - team) + 1;
    const healthy = alive.filter((h) => h.hp > h.maxHp * 0.6).length;
    const was = this.task.type;
    if (was !== 'boss' && w.boss && w.time > 660 && healthy >= 4 && mine > theirs * 1.25 && w.rng() < 0.35) {
      this.task = { type: 'boss', until: w.time + 50 }; // no lane: everyone gathers at the pit
    } else if (healthy >= Math.min(4, w.heroes.filter((h) => h.team === team).length) && mine > theirs * ((was === 'push' ? 1.15 : 0.95) - Math.min(0.25, w.siege * 0.03))) {
      this.task = { type: 'push', lane: this.pickPushLane(), until: w.time + 70 };
    } else this.task = { type: 'lane', until: w.time + 25 + w.rng() * 15 };
  }

  pickPushLane() {
    let best = 'mid';
    let bestScore = -Infinity;
    for (const lane of LANES) {
      const i = this.lanes[lane];
      if (!i.next) continue;
      const tier = i.next.kind === K.TOWER ? i.next.tier : i.next.kind === K.BARRACKS ? 3 : 4;
      const front = Math.max(i.ally, i.ownQ);
      const near = this.brains.filter((b) => !b.h.dead && LANE_GEO[lane].project(b.h.x, b.h.y).d < 1200).length;
      const score = (front - i.nextQ) / 2500 + (tier >= 4 ? 2 : (3 - tier) * 0.35) + near * 0.25 + this.w.rng() * 0.6;
      if (score > bestScore) {
        bestScore = score;
        best = lane;
      }
    }
    return best;
  }

  useGlyph() {
    const { w, team } = this;
    if (w.time < w.glyphAt[team]) return;
    for (const b of w.buildings) {
      if (b.team !== team || b.dead || b.kind === K.FOUNTAIN || b.hp > b.maxHp * 0.3 || w.time - b.lastHit > 1) continue;
      if (b.kind === K.TOWER && b.tier < 2) continue;
      if (w.heroes.filter((h) => h.team !== team && !h.dead && D(h, b) < 1000).length >= 2) {
        w.glyph(team);
        return;
      }
    }
  }
}

// --- individual hero ---------------------------------------------------------------------------------------

export class BotBrain {
  constructor(w, player, difficulty = 'normal') {
    this.w = w;
    this.p = player;
    this.h = player.hero;
    this.diff = DIFFICULTY[difficulty] ?? DIFFICULTY.normal;
    this.mind = w.minds[player.team] ??= new TeamMind(w, player.team);
    this.mind.brains.push(this);
    this.lane = null;
    this.target = null;
    this.mode = 'idle';
    this.recovering = false;
    this.next = w.time + w.rng() * 0.5;
    this.nextShop = LONG_AGO;
    this.nextWard = LONG_AGO;
    this.side = (player.id % 5) - 2;
    this.pushing = false;
    this.sieging = false;
    this.foes = [];
    this.mates = [];
    this.hpPct = 1;
    this.manaPct = 1;
  }

  /** Hand the hero back to a human. */
  detach() {
    this.mind.brains = this.mind.brains.filter((b) => b !== this);
    this.p.brain = null;
    this.p.income = 1;
  }

  update() {
    const { w } = this;
    if (w.time < this.next) return;
    this.next = w.time + this.diff.think * (0.85 + w.rng() * 0.3);
    this.think();
  }

  think() {
    const { w, h } = this;
    if (h.points > 0) autoSkill(w, h);
    if (w.time >= this.nextShop) {
      this.nextShop = w.time + 1.5 + w.rng();
      this.shop();
    }
    if (h.dead) {
      this.target = null;
      this.recovering = false;
      this.considerBuyback();
      return;
    }
    if (h.motion || h.omni || h.cast || h.stunned || h.has(F.TAUNT)) return;
    this.perceive();
    this.switches();
    if (h.channel) {
      this.reviewChannel();
      return;
    }
    if (this.dodge()) return;
    this.mode = this.decide();
    this.pushing = this.mode === 'push' || (this.mind.task.type !== 'lane' && this.mode !== 'fight') || h.level >= 8;
    this.sieging = false;
    if (this.useItems()) return;
    switch (this.mode) {
      case 'recover': this.recover(); break;
      case 'retreat': this.retreat(); break;
      case 'backoff': this.backoff(); break;
      case 'fight': this.fight(); break;
      default: this.objective();
    }
  }

  // --- perception ----------------------------------------------------------------------------------------

  perceive() {
    const { w, h } = this;
    this.hpPct = h.hp / h.maxHp;
    this.manaPct = h.maxMana ? h.mana / h.maxMana : 1;
    this.foes = w.units.filter((e) => e.heroic && this.visibleFoe(e) && D(e, h) < 1500).sort((a, b) => D(a, h) - D(b, h));
    this.mates = w.heroes.filter((m) => m !== h && m.team === h.team && !m.dead && D(m, h) < 1250);
    this.chaser = this.foes.find((e) => D(e, h) < 1000 && !e.stunned) ?? null;
    this.towerOnMe = w.buildings.some((b) => !b.dead && b.target === h && b.team !== h.team);
  }

  visibleFoe(e) { return !e.dead && e.team !== this.h.team && this.w.vision.canSee(this.h.team, e); }
  distTo(o) { return Math.hypot(o.x - this.h.x, o.y - this.h.y); }
  calm(sec) { return this.w.time - this.h.lastHeroHit > sec; }
  armorFactor(t) { return armorMul(t.armor); }

  canReach(ab, t, extra = 0) {
    return this.distTo(t) <= ab.castRange + (ab.isItem ? 0 : this.h.castRangeBonus) + t.radius + this.h.radius + extra;
  }

  foesNear(x, y, r) { return this.foes.filter((e) => Math.hypot(e.x - x, e.y - y) <= r && !e.invuln); }

  creepsNear(x, y, r) {
    const { w, h } = this;
    return w.units.filter((c) => (c.kind === K.CREEP || (c.kind === K.NEUTRAL && c.awake)) && !c.dead && c.team !== h.team
      && Math.hypot(c.x - x, c.y - y) <= r && w.vision.canSee(h.team, c));
  }

  underTower(x, y, margin = 30) {
    return this.w.buildings.some((b) => !b.dead && b.team !== this.h.team && (b.kind === K.TOWER || b.kind === K.FOUNTAIN)
      && Math.hypot(b.x - x, b.y - y) < (b.kind === K.TOWER ? TOWER_REACH : 1300) + margin);
  }

  lineBlocked(x0, y0, x1, y1, half, ignore) { return firstInLine(this.w, this.h, x0, y0, x1, y1, half, ignore) !== null; }

  predict(t, time) {
    let { x, y } = t;
    if (t.moving && !(t.states & (F.STUN | F.ROOT | F.HEX))) {
      x += Math.cos(t.facing) * t.ms * time * 0.85;
      y += Math.sin(t.facing) * t.ms * time * 0.85;
    }
    const err = (1 - this.diff.aim) * 260;
    if (err) {
      const a = this.w.rng() * Math.PI * 2;
      x += Math.cos(a) * err * this.w.rng();
      y += Math.sin(a) * err * this.w.rng();
    }
    return { x, y };
  }

  /** Centre of an area spell that hits the target and, if possible, its neighbours. */
  aoePoint(ab, t, time = 0.4) {
    const r = ab.val('radius');
    const p = this.predict(t, time);
    const group = this.foes.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) < r * 1.3);
    if (group.length > 1) {
      const cx = group.reduce((s, e) => s + e.x, 0) / group.length;
      const cy = group.reduce((s, e) => s + e.y, 0) / group.length;
      if (Math.hypot(cx - p.x, cy - p.y) < r * 0.8) return { x: cx, y: cy };
    }
    return p;
  }

  /** Where to aim an area spell or skill-shot so that it hits at least `n` creeps. */
  wavePoint(ab, n) {
    const { h } = this;
    const reach = ab.castRange;
    const creeps = this.creepsNear(h.x, h.y, reach);
    if (creeps.length < n) return null;
    let best = null;
    let bestN = n - 1;
    for (const c of creeps) {
      let hits = 0;
      if (ab.def.target === 'dir') {
        const a = Math.atan2(c.y - h.y, c.x - h.x);
        const half = ab.def.cone ? 200 : ab.def.width / 2;
        for (const o of creeps) if (segDist(o.x, o.y, h.x, h.y, h.x + Math.cos(a) * reach, h.y + Math.sin(a) * reach)[0] < half + 15) hits++;
      } else for (const o of creeps) if (D(o, c) < ab.val('radius') * 0.9) hits++;
      if (hits > bestN) {
        bestN = hits;
        best = c;
      }
    }
    return best ? { x: best.x, y: best.y } : null;
  }

  clusterPoint(r) {
    let best = null;
    for (const e of this.foes) {
      const n = this.foes.filter((o) => D(o, e) < r).length;
      if (!best || n > best.n) best = { x: e.x, y: e.y, n };
    }
    return best;
  }

  homeward(d) {
    const f = FOUNTAINS[this.h.team];
    const a = Math.atan2(f.y - this.h.y, f.x - this.h.x);
    const k = Math.min(d, this.distTo(f));
    return { x: this.h.x + Math.cos(a) * k, y: this.h.y + Math.sin(a) * k };
  }

  /** A place `d` away in the direction of the enemy base, give or take. */
  ahead(d) {
    const f = FOUNTAINS[1 - this.h.team];
    const a = Math.atan2(f.y - this.h.y, f.x - this.h.x) + (this.w.rng() - 0.5) * 1.4;
    return { x: this.h.x + Math.cos(a) * d, y: this.h.y + Math.sin(a) * d };
  }

  /** A friendly unit to blink to when running away. */
  escapeTo(range) {
    const { w, h } = this;
    const f = FOUNTAINS[h.team];
    const here = D(h, f);
    let best = null;
    let gain = 350;
    for (const u of w.units) {
      if (u.dead || u.team !== h.team || u === h || (u.kind !== K.HERO && u.kind !== K.CREEP) || this.distTo(u) > range) continue;
      const g = here - D(u, f);
      if (g > gain) {
        gain = g;
        best = u;
      }
    }
    return best ? { t: best } : null;
  }

  // --- decisions ---------------------------------------------------------------------------------------------

  decide() {
    const { w, h, foes, mates, diff } = this;
    const tanky = h.maxHp > 1500 || h.attr.primary === 'str';
    const farFromBase = D(h, FOUNTAINS[h.team]) > 2500;
    if (this.recovering && ((this.hpPct > 0.9 && this.manaPct > 0.7) || (farFromBase && this.hpPct > 0.75 && this.manaPct > 0.35))) this.recovering = false;

    const close = foes.filter((e) => D(e, h) < 1000);
    const mine = power(w, h) + mates.reduce((s, m) => s + (D(m, h) < 950 && m.hp > m.maxHp * 0.25 ? power(w, m) * 0.9 : 0), 0);
    const theirs = close.reduce((s, e) => s + power(w, e) * (e.stunned || e.has(F.HEX) ? 0.6 : 1) * highGround(h, e), 0);
    this.ratio = theirs > 0 ? mine / theirs : 9;

    const t = this.pickTarget();
    this.target = t;
    const finish = t && this.canFinish(t);
    const low = tanky ? 0.32 : 0.4;
    if (!this.recovering && !finish) {
      if (this.hpPct < low) this.recovering = true;
      else if (!close.length && this.calm(5) && farFromBase && this.manaPct < 0.12 && this.hpPct < 0.6) this.recovering = true;
    }
    if (this.recovering && !finish) return 'recover';
    if (this.towerOnMe && !(t && this.mayDive(t)) && !(this.mind.task.type !== 'lane' && this.hpPct > 0.55 && mates.length >= 2)) return 'backoff';
    if (close.length && this.ratio < 0.78 / diff.courage && !finish && !this.nearHome()) return 'retreat';
    if (t) {
      const laning = this.mind.task.type === 'lane' && w.time < LANING_TIME;
      const engage = (laning ? 1.5 : 1.15) / diff.courage;
      const provoked = w.time - h.lastHeroHit < 1.5 && this.ratio > 0.85;
      if (finish || this.ratio > engage || provoked || this.nearHome()) return 'fight';
    }
    return 'objective';
  }

  /** Defending the base: never run from there. */
  nearHome() { return D(this.h, FOUNTAINS[this.h.team]) < 1900; }

  pickTarget() {
    const { h } = this;
    let best = null;
    let bestScore = -Infinity;
    for (const e of this.foes) {
      const d = D(e, h);
      if (d > 1150 || e.invuln || e.has(F.AIR)) continue;
      if (this.underTower(e.x, e.y) && !this.mayDive(e)) continue;
      const ehp = e.hp / armorMul(e.armor) + (e.physImmune ? 3000 : 0);
      const score = 900 / (ehp + 250) + (1 - d / 1200) * 0.9 + (e === this.target ? 0.2 : 0) + (e.stunned || e.has(F.ROOT | F.HEX) ? 0.25 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  /** Damage this hero can deal within a few seconds. */
  burstOn(t, seconds = 3) {
    const { w, h } = this;
    let dmg = (h.avgDamage / h.atkInterval) * seconds * armorMul(t.armor) * (uphill(h, t) ? 1 - UPHILL_MISS : 1);
    let { mana } = h;
    for (const ab of h.abilities) {
      if (!ab.level || !ab.def.dmg || ab.def.target === 'passive' || w.time < ab.cdEnd || mana < ab.manaCost) continue;
      const v = ab.val('damage') ?? (ab.val('dps') ?? 0) * Math.min(3, ab.val('duration') ?? 3);
      mana -= ab.manaCost;
      dmg += v * (ab.def.dmg === 'physical' ? armorMul(t.armor) : t.immune ? 0 : 1 - t.mr);
    }
    return dmg;
  }

  canFinish(t) {
    if (this.hpPct < 0.12 || this.distTo(t) > 900) return false;
    if (this.hpPct < 0.25 && this.foes.length > 1) return false;
    const help = this.mates.filter((m) => D(m, t) < 700).reduce((s, m) => s + (m.avgDamage / m.atkInterval) * 2 * armorMul(t.armor), 0);
    return t.hp < (this.burstOn(t, 2.2) + help) * 0.78 * this.diff.courage;
  }

  mayDive(t) {
    if (this.distTo(t) > 800 || D(t, FOUNTAINS[1 - this.h.team]) < 1500) return false;
    if (this.mates.length >= 2 && this.hpPct > 0.55 && this.ratio > 1.3) return true;
    return this.hpPct > 0.5 && t.hp < this.burstOn(t, 1.6) * 0.8 && this.h.level >= 4;
  }

  considerBuyback() {
    const { w, p, h } = this;
    if (w.time < 900 || h.respawnAt - w.time < 15 || p.gold < buybackCost(p) * 1.3) return;
    const a = w.ancients[p.team];
    const danger = w.buildings.some((b) => b.team === p.team && !b.dead && w.time - b.lastHit < 2 && (b === a || b.kind === K.BARRACKS || b.tier === 4));
    if (danger) buyback(w, p);
  }

  reviewChannel() {
    const { w, h } = this;
    if (h.channel.ab.id === 'death_ward') {
      const ward = w.units.find((u) => u.type === 'death_ward' && u.owner === h && !u.dead);
      const near = (more) => this.foes.filter((e) => ward && !e.invuln && D(e, ward) < h.channel.ab.val('radius') + more);
      const [weakest] = near(0).sort((a, b) => a.hp - b.hp);
      if (weakest) giveOrder(w, h, { type: 'attack', t: weakest });
      else if (!near(250).length) giveOrder(w, h, { type: 'stop' });
      return;
    }
    if (h.channel.ab.id === 'tp' && this.chaser && this.distTo(this.chaser) < 450 && this.hpPct > 0.5 && this.ratio > 1) giveOrder(this.w, h, { type: 'stop' });
    if (h.channel?.ab.id === 'blizzard' && !this.foesNear(h.x, h.y, 800).length) giveOrder(this.w, h, { type: 'stop' });
  }

  /** Step out of areas that hurt. */
  dodge() {
    const { w, h } = this;
    if (!this.diff.dodge || w.time < (this.dodgeUntil ?? LONG_AGO)) return false;
    let bad = null;
    const near = (z, r, more) => {
      const { x, y } = heart(z, h);
      if (z.team !== h.team && this.distTo({ x, y }) < r + more) bad = { x, y, r };
    };
    for (const z of w.hazards) near(z, z.r, 30);
    if (bad && w.rng() > this.diff.dodge) bad = null;
    // nobody stays in a wall of fire, not even in a fight
    if (!bad) for (const z of w.zones) if (z.hostile && z.type !== 'blizzard' && (this.mode !== 'fight' || z.type === 'macropyre')) near(z, z.radius, 0);
    if (!bad) return false;
    this.dodgeUntil = w.time + 0.5;
    const a = this.distTo(bad) < 5 ? w.rng() * 6.28 : Math.atan2(h.y - bad.y, h.x - bad.x);
    giveOrder(w, h, { type: 'move', x: bad.x + Math.cos(a) * (bad.r + 90), y: bad.y + Math.sin(a) * (bad.r + 90) });
    return true;
  }

  // --- acting ---------------------------------------------------------------------------------------------------

  go(x, y) {
    const o = this.h.order;
    if (o?.type === 'move' && Math.hypot(o.x - x, o.y - y) < 70) return;
    if (Math.hypot(this.h.x - x, this.h.y - y) < 30) return;
    giveOrder(this.w, this.h, { type: 'move', x, y });
  }

  hit(t) {
    const o = this.h.order;
    if (o?.type === 'attack' && o.t === t) return;
    giveOrder(this.w, this.h, { type: 'attack', t });
  }

  cast(ab, o) { giveOrder(this.w, this.h, { type: 'cast', ab, ...o }); }

  /** What stays on until it is switched off again has to be looked at all the time, not only in a fight. */
  switches() {
    const { w, h } = this;
    for (const ab of h.abilities) if (ab.target === 'toggle' && canCastNow(w, h, ab) && SKILL_AI[ab.id](this, ab, this.target)) this.cast(ab, {});
  }

  /** Try all abilities in priority order. Returns true if one that takes time was ordered. */
  useSkills() {
    const { w, h } = this;
    if (h.silenced) return false;
    if (h.order?.type === 'cast') return true;
    for (const i of CAST_ORDER[h.type]) {
      const ab = h.abilities[i];
      if (!canCastNow(w, h, ab) || w.time < (ab.holdUntil ?? LONG_AGO)) continue;
      const o = SKILL_AI[ab.id](this, ab, this.target);
      if (!o || (o.t && !validTarget(w, h, ab, o.t))) continue;
      if (w.rng() > this.diff.cast) {
        ab.holdUntil = w.time + 0.9; // hesitate
        continue;
      }
      this.cast(ab, o);
      if (ab.target !== 'toggle' && ab.target !== 'autocast') return true;
    }
    return false;
  }

  useItems() {
    const { w, h, p } = this;
    if (h.muted || h.has(F.INVIS)) return false;
    for (const it of p.items) {
      if (!it || !ITEM_AI[it.id] || !canCastNow(w, h, it)) continue;
      const o = ITEM_AI[it.id](this, it, this.target);
      if (!o || (o.t && !validTarget(w, h, it, o.t))) continue;
      this.cast(it, o);
      if (it.target !== 'none') return true;
    }
    return this.placeWard();
  }

  placeWard() {
    const { w, h, p } = this;
    if (w.time < this.nextWard || this.foes.length) return false;
    const it = p.items.find((i) => i?.id === 'ward' || i?.id === 'sentry');
    if (!it || !it.ready(w, h)) return false;
    const spot = WARD_SPOTS.find(([x, y]) => Math.hypot(x - h.x, y - h.y) < 1000
      && !w.units.some((u) => u.kind === K.WARD && u.team === h.team && !u.dead && Math.hypot(u.x - x, u.y - y) < 900));
    if (!spot) return false;
    this.nextWard = w.time + 20;
    this.cast(it, { x: spot[0], y: spot[1] });
    return true;
  }

  recover() {
    const { w, h } = this;
    const f = FOUNTAINS[h.team];
    if (this.chaser && this.distTo(this.chaser) < 900 && this.useSkills()) return;
    const d = D(h, f);
    if (d < 700) {
      if (h.order) giveOrder(w, h, { type: 'stop' });
      return;
    }
    const alone = !this.foes.some((e) => D(e, h) < 1300) && this.calm(2.5);
    if (d > 3600 && alone && canCastNow(w, h, h.tp)) {
      this.cast(h.tp, { x: f.x, y: f.y });
      return;
    }
    this.go(f.x + (h.team === 0 ? 150 : -150), f.y + (h.team === 0 ? -150 : 150));
  }

  retreat() {
    if (this.useSkills()) return;
    const f = FOUNTAINS[this.h.team];
    // run to the closest friendly tower that is on the way home
    let goal = f;
    let best = Infinity;
    const home = D(this.h, f);
    for (const b of this.w.buildings) {
      if (b.dead || b.team !== this.h.team || b.kind !== K.TOWER || D(b, f) > home - 250) continue;
      const d = this.distTo(b);
      if (d < best) {
        best = d;
        goal = b;
      }
    }
    if (goal === f || best > 260) {
      const a = Math.atan2(f.y - goal.y, f.x - goal.x);
      this.go(goal.x + Math.cos(a) * 160, goal.y + Math.sin(a) * 160);
    } else this.go(f.x, f.y);
  }

  backoff() {
    const { w, h } = this;
    const b = w.buildings.find((q) => !q.dead && q.target === h) ?? null;
    if (!b) return;
    const f = FOUNTAINS[h.team];
    const away = Math.atan2(h.y - b.y, h.x - b.x);
    const home = Math.atan2(f.y - h.y, f.x - h.x);
    const x = h.x + Math.cos(away) * 260 + Math.cos(home) * 260;
    const y = h.y + Math.sin(away) * 260 + Math.sin(home) * 260;
    const [px, py] = w.nav.nearestFree(x, y);
    this.go(px, py);
  }

  fight() {
    const { w, h } = this;
    const t = this.target;
    if (!t) return;
    if (this.useSkills()) return;
    const d = this.distTo(t) - t.radius - h.radius;
    const wait = h.nextAttack - w.time;
    if (this.diff.kite && !h.windup && wait > 0.2) {
      if (!h.melee && t.melee && d < Math.min(330, h.range * 0.6) && h.ms > 0) {
        // keep melee heroes at a distance between shots
        const a = Math.atan2(h.y - t.y, h.x - t.x);
        const x = h.x + Math.cos(a) * 170;
        const y = h.y + Math.sin(a) * 170;
        if (!w.nav.blockedAt(x, y)) {
          this.go(x, y);
          return;
        }
      } else if (t.moving && d > h.range * 0.6 && Math.cos(t.facing - Math.atan2(t.y - h.y, t.x - h.x)) > 0.3) {
        this.go(t.x, t.y);
        return;
      } else if (uphill(h, t) && d > 150 && this.hpPct > 0.4 && !this.underTower(t.x, t.y)) {
        // climb between two shots instead of missing from below
        this.go(t.x, t.y);
        return;
      }
    }
    if (h.has(F.SPIN)) this.go(t.x, t.y);
    else this.hit(t);
  }

  // --- objectives --------------------------------------------------------------------------------------------------

  objective() {
    const { w, mind } = this;
    if (mind.ping && !mind.ping.done?.has(this) && this.distTo(mind.ping) < 7000) {
      if (this.distTo(mind.ping) < 350) (mind.ping.done ??= new Set()).add(this);
      else {
        this.travel(mind.ping.x, mind.ping.y);
        return;
      }
    }
    if (this.grabRune()) return;
    const trap = trapSpot(this);
    if (trap) {
      this.cast(trap.ab, { x: trap.x, y: trap.y });
      return;
    }
    const { task } = mind;
    if (task.type === 'boss' && w.boss) {
      this.goBoss();
      return;
    }
    if (task.type === 'lane' && w.time > LANING_TIME * 0.6 && this.farmJungle()) return;
    this.playLane(task.lane ?? this.farmLane());
  }

  /** During farming phases, spread over the lanes. */
  farmLane() {
    const { w, mind } = this;
    if (w.time < LANING_TIME) return this.lane ?? 'mid';
    if (w.time > (this.rethinkLane ?? LONG_AGO)) {
      this.rethinkLane = w.time + 20 + w.rng() * 10;
      let bestScore = -Infinity;
      for (const lane of LANES) {
        const i = mind.lanes[lane];
        const taken = mind.brains.filter((b) => b !== this && !b.h.dead && b.lane === lane).length;
        const [x, y] = mind.at(lane, Math.max(0, i.enemy - 200));
        const score = -taken * 1.6 - this.distTo({ x, y }) / 4000 + (i.enemy < i.ownQ + 600 ? 1.2 : 0) + w.rng() * 0.5;
        if (score > bestScore) {
          bestScore = score;
          this.lane = lane;
        }
      }
    }
    return this.lane ?? 'mid';
  }

  grabRune() {
    const { w, h } = this;
    if (!w.runes.length || this.hpPct < 0.45) return false;
    for (const r of w.runes) {
      const d = this.distTo(r);
      if (d > 1100 || w.heroes.some((m) => m !== h && m.team === h.team && !m.dead && D(m, r) < d)) continue;
      if (this.foes.some((e) => D(e, r) < d * 0.8)) continue;
      this.go(r.x, r.y);
      return true;
    }
    return false;
  }

  /** Walk, or take a portal when the way is long. */
  travel(x, y) {
    const { w, h } = this;
    const d = Math.hypot(x - h.x, y - h.y);
    if (w.time > 25 && d > 3800 && !this.foes.length && this.calm(3) && canCastNow(w, h, h.tp)) {
      let bd = Infinity;
      for (const b of w.buildings) if (!b.dead && b.team === h.team) bd = Math.min(bd, Math.hypot(b.x - x, b.y - y));
      if (bd < d - 2600) {
        this.cast(h.tp, { x, y });
        return;
      }
    }
    this.go(x, y);
  }

  playLane(lane) {
    const { w, h, mind } = this;
    const info = mind.lanes[lane];
    const geo = LANE_GEO[lane];
    const pr = geo.project(h.x, h.y);
    const myQ = mind.q(lane, pr.s);
    const defend = mind.task.type === 'defend';
    const contact = info.ally >= 0 && info.enemy - info.ally < 750;
    const gap = h.melee ? 150 : Math.min(h.range * 0.8, 520);

    let stand;
    if (contact) stand = Math.min(info.enemy - gap, info.ally + 60);
    else if (info.enemy < info.ownQ + 700) stand = Math.min(info.enemy - gap, info.ownQ - 60); // meet them at our tower
    else if (info.ally > info.ownQ - 100) stand = info.ally - 140;
    else stand = info.ownQ - 160;

    // buildings
    const foe = info.next;
    if (foe && !defend) {
      const cover = w.units.filter((c) => c.kind === K.CREEP && !c.dead && c.team === h.team && D(c, foe) < TOWER_REACH).length;
      const dB = this.distTo(foe) - foe.radius - h.radius;
      const safe = this.ratio > 1.15 || !this.foes.length;
      const strong = cover >= 2 || (cover >= 1 && foe.hp < foe.maxHp * 0.25) || (this.mates.length >= 3 && cover >= 1);
      if (strong && safe && this.hpPct > 0.4 && dB < 1100 && canAttack(w, h, foe) && foe.target !== h) {
        const creepClose = this.creepsNear(h.x, h.y, h.range + 150).length;
        if (creepClose < 3 || foe.hp < foe.maxHp * 0.3 || this.mates.length >= 2) {
          this.sieging = true;
          if (this.useSkills()) return;
          this.hit(foe);
          return;
        }
      }
      if (foe.kind === K.TOWER && !(strong && safe)) stand = Math.min(stand, info.nextQ - TOWER_REACH - 190);
      else if (foe.kind !== K.TOWER && cover === 0) stand = Math.min(stand, info.nextQ - 700);
    }
    stand = clamp(stand, 0, geo.length);
    const [cx, cy] = mind.at(lane, stand);
    const [ax, ay] = mind.at(lane, Math.min(geo.length, stand + 60));
    const a = Math.atan2(ay - cy, ax - cx);
    const x = cx - Math.sin(a) * this.side * 75;
    const y = cy + Math.cos(a) * this.side * 75;
    const d = Math.hypot(x - h.x, y - h.y);

    if (d > 1500) {
      if (this.travelCreeps()) return;
      this.travel(x, y);
      return;
    }
    if (this.lastHit()) return;
    if (this.harass()) return;
    if (this.pushing || defend || info.enemies > info.allies + 1) {
      const c = this.creepsNear(h.x, h.y, h.range + 260).sort((p, q) => p.hp - q.hp)[0];
      if (c && !this.underTowerAlone(c)) {
        this.mode = 'push';
        if (this.useSkills()) return;
        this.hit(c);
        return;
      }
    }
    if (d > 90) this.go(x, y);
    else if (h.order?.type === 'move') giveOrder(w, h, { type: 'stop' });
    // step out of a tower's range even when the stand point is reached
    if (myQ > info.nextQ - TOWER_REACH - 120 && foe?.kind === K.TOWER && stand < myQ - 100) this.go(x, y);
  }

  underTowerAlone(c) {
    return this.underTower(c.x, c.y, -60) && !this.w.units.some((u) => u.kind === K.CREEP && !u.dead && u.team === this.h.team && D(u, c) < 500);
  }

  /** Kill creeps that happen to be right next to the road. */
  travelCreeps() {
    const c = this.creepsNear(this.h.x, this.h.y, this.h.range + 150)[0];
    if (!c || this.foes.length || this.underTowerAlone(c)) return false;
    this.hit(c);
    return true;
  }

  /** Time the killing blow on dying creeps; deny our own. */
  lastHit() {
    const { w, h, diff } = this;
    if (h.has(F.DISARM)) return false;
    if (h.windup && h.windup.t.kind === K.CREEP) return true;
    const reach = h.range + h.radius;
    let best = null;
    let bestScore = 0;
    let soon = null;
    for (const c of w.units) {
      if (c.kind !== K.CREEP || c.dead) continue;
      const own = c.team === h.team;
      const d = this.distTo(c) - c.radius;
      if (d > reach + 330 || (own && c.hp > c.maxHp * 0.5) || !canAttack(w, h, c)) continue;
      const eta = h.atkPoint + 0.08 + Math.max(0, h.nextAttack - w.time) + Math.max(0, d - reach) / Math.max(150, h.ms) + (h.melee ? 0 : Math.min(d, reach) / h.base.projSpeed);
      const left = c.hp - this.incoming(c) * eta * diff.lastHit;
      const dmg = (h.dmgMin + h.bonusDmg + h.creepDmg) * armorMul(c.armor) * (c.type === 'siege' ? 0.6 : 1) * (diff.lastHit < 1 ? 0.8 + w.rng() * 0.6 * (1.4 - diff.lastHit) : 0.98);
      if (left <= dmg && left > -dmg * 0.6 && !this.underTowerAlone(c)) {
        const score = (own ? 0.5 : c.gold / 40 + 0.5) + (1 - left / dmg) * 0.3;
        if (score > bestScore) {
          bestScore = score;
          best = c;
        }
      } else if (!own && left < dmg * 2.6 && (!soon || c.hp < soon.hp)) soon = c;
    }
    if (best) {
      this.hit(best);
      return true;
    }
    // walk into position for the next one, unless that is dangerous
    if (soon && !this.pushing && this.ratio > 0.9 && !this.underTower(soon.x, soon.y)) {
      const d = this.distTo(soon) - soon.radius;
      if (d > reach - 20) {
        const a = Math.atan2(h.y - soon.y, h.x - soon.x);
        this.go(soon.x + Math.cos(a) * (reach + soon.radius - 40), soon.y + Math.sin(a) * (reach + soon.radius - 40));
        return true;
      }
    }
    return false;
  }

  /** Damage per second a creep is currently taking from others. */
  incoming(c) {
    let dps = 0;
    for (const u of this.w.units) {
      if (u.dead || u === this.h || u.team === c.team) continue;
      const t = u.isHero ? u.order?.t ?? u.autoTarget : u.target;
      if (t === c && Math.hypot(u.x - c.x, u.y - c.y) < u.range + 110) dps += u.avgDamage / u.atkInterval;
    }
    for (const b of this.w.buildings) if (b.target === c && !b.dead) dps += b.avgDamage / b.atkInterval;
    return dps * armorMul(c.armor);
  }

  harass() {
    const { h } = this;
    if (this.hpPct < 0.5 || this.ratio < 0.85) return false;
    const t = this.foes.find((e) => this.distTo(e) < Math.max(h.range + 120, 700) && !e.invuln && !this.underTower(e.x, e.y));
    if (!t) return false;
    this.target = t;
    this.mode = 'harass';
    if (this.useSkills()) return true;
    const d = this.distTo(t) - t.radius - h.radius;
    // trade blows only when the enemy wave is not going to punish it
    if (d < h.range + 40 && this.w.time >= h.nextAttack && this.creepsNear(h.x, h.y, 450).length <= 2 && this.hpPct > t.hp / t.maxHp - 0.15) {
      this.hit(t);
      return true;
    }
    return false;
  }

  farmJungle() {
    const { w, h, mind } = this;
    if (SUPPORTS.has(h.type) && h.level < 9) return false;
    if (this.hpPct < 0.5) return false;
    let camp = this.camp;
    const alive = (c) => c.units.some((u) => !u.dead);
    if (!camp || !alive(camp) || w.time > this.campUntil) {
      camp = null;
      // creeps in our lane come first
      const lane = mind.lanes[this.farmLane()];
      const [lx, ly] = mind.at(this.lane ?? 'mid', Math.max(0, Math.min(lane.enemy, lane.nextQ) - 200));
      if (lane.enemies > 0 && this.distTo({ x: lx, y: ly }) < 2200) return false;
      let bd = 2200;
      for (const c of w.camps) {
        const need = { small: 3, medium: 6, large: 8, ancient: 13 }[c.type];
        if (c.side !== h.team || h.level < need || !alive(c) || mind.brains.some((b) => b !== this && b.camp === c)) continue;
        const d = this.distTo(c);
        if (d < bd) {
          bd = d;
          camp = c;
        }
      }
      this.camp = camp;
      this.campUntil = w.time + 30;
    }
    if (!camp) return false;
    const t = camp.units.filter((u) => !u.dead).sort((a, b) => a.hp - b.hp)[0];
    if (this.distTo(camp) > 600) this.go(camp.x, camp.y);
    else {
      this.mode = 'push';
      this.pushing = true;
      if (!this.useSkills()) this.hit(t);
    }
    return true;
  }

  goBoss() {
    const { w, h } = this;
    const { boss } = w;
    const pit = BOSS_PITS.find((q) => Math.hypot(q.x - boss.home[0], q.y - boss.home[1]) < 50);
    const ready = w.heroes.filter((m) => m.team === h.team && !m.dead && D(m, boss) < 1100).length;
    if (this.distTo(boss) < 1000 && (ready >= 3 || boss.hp < boss.maxHp * 0.5)) {
      if (this.useSkills()) return;
      this.hit(boss);
    } else this.travel(pit.ex + this.side * 40, pit.ey - this.side * 40);
  }

  /** Does an enemy hero turn invisible? */
  facesStealth() {
    return this.w.heroes.some((e) => e.team !== this.h.team && (e.abilities.some((ab) => ab.id === 'change_colour' && ab.level) || e.player.items.some((it) => it?.id === 'shadow_blade')));
  }

  shop() {
    const { w, p, h } = this;
    autoShop(w, p);
    const has = (id) => p.items.some((i) => i?.id === id) || p.stash.some((i) => i.id === id);
    const room = p.items.includes(null);
    if (SUPPORTS.has(h.type) && w.time > (this.wardShop ?? 150) && room && p.gold > 200 && !has('ward')) {
      this.wardShop = w.time + 260;
      buy(w, p, 'ward');
    }
    if (w.time > (this.dustShop ?? 400) && room && p.gold > 350 && !has('dust') && (SUPPORTS.has(h.type) || h.level > 12) && this.facesStealth()) {
      this.dustShop = w.time + 120;
      buy(w, p, 'dust');
    }
    if (w.time < 780 && w.time > 60 && room && p.gold >= 160 && this.hpPct < 0.5 && !has('salve') && !h.buff('salve') && !this.recovering) buy(w, p, 'salve');
  }
}

/** Attach bots to every player flagged as one. */
export function addBot(w, player, difficulty) {
  player.brain = new BotBrain(w, player, difficulty);
  player.income = player.brain.diff.income ?? 1;
  return player.brain;
}
