// When and how bots use each ability and item.
//
// SKILL_AI[id](b, ab, t) returns a cast order ({ t } or { x, y } or {}) or null.
//   b: BotBrain (see bots.js), t: the enemy hero being fought (may be null)
//   b.mode: 'fight' | 'harass' | 'push' | 'retreat'
import { F, K } from '../../shared/constants.js';
import { segDist } from '../../shared/util.js';

const NOW = {}; // cast without a target
const magicOn = (t, dmg) => dmg * (1 - t.mr);
const disabled = (t) => (t.states & (F.STUN | F.HEX | F.ROOT | F.AIR | F.TAUNT)) !== 0;
const lockdown = (t) => (t.states & (F.STUN | F.HEX | F.AIR)) !== 0;
const fighting = (b) => b.mode === 'fight';

/** Aim a skill-shot at where the target will be. */
function lead(b, ab, t) {
  const { h } = b;
  const d = Math.hypot(t.x - h.x, t.y - h.y);
  return b.predict(t, ab.castPoint + (ab.def.speed ? d / ab.def.speed : 0) + (ab.def.v?.delay ?? 0));
}

/** Nuke or disable a hero in range: always in fights, sparingly for harassment. */
function poke(b, ab, t, { harassMana = 0.6 } = {}) {
  if (!t || !b.canReach(ab, t)) return null;
  if (fighting(b) || b.mode === 'retreat') return true;
  return b.mode === 'harass' && b.manaPct > harassMana ? true : null;
}

export const SKILL_AI = {
  // --- Axe
  warlords_taunt(b, ab) {
    const n = b.foesNear(b.h.x, b.h.y, ab.def.radius - 25).length;
    return n >= 2 || (n >= 1 && fighting(b)) ? NOW : null;
  },
  blood_hunger: (b, ab, t) => (poke(b, ab, t, { harassMana: 0.55 }) && !t.buff('blood_hunger') ? { t } : null),
  headsman(b, ab) {
    const t = b.foes.find((e) => b.canReach(ab, e, 260) && e.hp < ab.val('threshold') - 10 && !e.immuneToExecute);
    return t ? { t } : null;
  },

  // --- Pudge
  chain_hook(b, ab, t) {
    const cand = [t, ...b.foes].find((e) => e && !e.invuln && b.canReach(ab, e, -60) && (fighting(b) || b.hpPct > 0.55));
    if (!cand || b.mode === 'retreat') return null;
    const p = lead(b, ab, cand);
    if (b.lineBlocked(b.h.x, b.h.y, p.x, p.y, ab.def.width / 2 + 12, cand)) return null;
    if (b.underTower(b.h.x, b.h.y)) return null;
    return p;
  },
  rot_cloud(b, ab) {
    const foes = b.foesNear(b.h.x, b.h.y, ab.def.radius + 20).length;
    const creeps = b.creepsNear(b.h.x, b.h.y, ab.def.radius).length;
    const want = (foes > 0 && b.hpPct > 0.12) || (creeps >= 2 && b.hpPct > 0.6 && b.pushing);
    return want !== ab.on ? NOW : null;
  },
  devour: (b, ab, t) => (t && fighting(b) && b.canReach(ab, t, 120) && !lockdown(t) ? { t } : null),

  // --- Sven
  storm_hammer(b, ab, t) {
    if (b.mode === 'retreat') return b.chaser && b.canReach(ab, b.chaser) ? { t: b.chaser } : null;
    if (!poke(b, ab, t, { harassMana: 0.85 }) || lockdown(t)) return null;
    return { t };
  },
  war_cry: (b) => ((fighting(b) && b.foes.length) || (b.mode === 'retreat' && b.chaser) ? NOW : null),
  gods_might: (b, ab, t) => ((fighting(b) && t && b.distTo(t) < 700 && t.hp > 250) || (b.sieging && b.manaPct > 0.5) ? NOW : null),

  // --- Earthshaker
  fissure(b, ab, t) {
    if (b.mode === 'retreat') return b.chaser ? lead(b, ab, b.chaser) : null;
    return poke(b, ab, t, { harassMana: 0.8 }) && b.distTo(t) < 1000 && !lockdown(t) ? lead(b, ab, t) : null;
  },
  titan_grip(b, ab, t) {
    if (b.h.buff('titan_grip')) return null;
    if (t && fighting(b) && b.distTo(t) < 330) return NOW;
    return b.sieging && b.manaPct > 0.45 ? NOW : null;
  },
  echo_slam(b, ab) {
    const near = b.foesNear(b.h.x, b.h.y, 520);
    const creeps = b.creepsNear(b.h.x, b.h.y, 560).length;
    const dmg = ab.val('damage') + ab.val('echo') * (near.length * 2 + creeps);
    return near.length >= 2 || near.some((e) => e.hp < magicOn(e, dmg)) ? NOW : null;
  },

  // --- Juggernaut
  blade_storm(b, ab, t) {
    const near = b.foesNear(b.h.x, b.h.y, 250).length;
    if (b.mode === 'retreat') return b.chaser && b.distTo(b.chaser) < 500 ? NOW : null;
    if (fighting(b) && near && (t.hp < magicOn(t, ab.val('dps') * 3.5) || b.foes.length >= 2 || b.hpPct < 0.5)) return NOW;
    return b.pushing && b.manaPct > 0.7 && b.creepsNear(b.h.x, b.h.y, 250).length >= 3 ? NOW : null;
  },
  healing_totem(b) {
    const hurt = [b.h, ...b.mates].filter((a) => b.distTo(a) < 500 && a.hp < a.maxHp * 0.6).length;
    return hurt >= 2 || (b.hpPct < 0.55 && b.h.hp > 150) ? NOW : null;
  },
  omnislash(b, ab, t) {
    if (!t || !b.canReach(ab, t, 80) || !(fighting(b) || b.hpPct < 0.4)) return null;
    const crowd = b.w.enemiesIn(b.h, t.x, t.y, 425).length;
    const per = (b.h.avgDamage + ab.val('bonus')) * b.armorFactor(t);
    return t.hp < (per * ab.val('slashes') * 1.15) / Math.max(1, crowd * 0.7) || b.foesNear(t.x, t.y, 425).length >= 3 ? { t } : null;
  },

  // --- Sniper
  grapeshot(b, ab, t) {
    if (t && b.canReach(ab, t, -100) && (fighting(b) || b.mode === 'retreat' || (b.mode === 'harass' && b.manaPct > 0.65))) return b.predict(t, 0.8);
    if (b.pushing && b.manaPct > 0.7) return b.wavePoint(ab, 4);
    return null;
  },
  assassinate(b, ab) {
    if (b.foesNear(b.h.x, b.h.y, 450).length) return null;
    const t = b.w.heroes.find((e) => b.visibleFoe(e) && b.canReach(ab, e) && e.hp < magicOn(e, ab.val('damage')) * 0.98 && e.hp > 60);
    return t ? { t } : null;
  },

  // --- Phantom Assassin
  shadow_dagger(b, ab, t) {
    if (poke(b, ab, t, { harassMana: 0.4 })) return { t };
    if (b.mode === 'retreat' || b.manaPct < 0.6) return null;
    const dmg = ab.val('base') + (b.h.avgDamage * ab.val('pct')) / 100;
    const c = b.creepsNear(b.h.x, b.h.y, ab.castRange).find((q) => q.hp < dmg * b.armorFactor(q) * 0.85 && b.distTo(q) > 280);
    return c ? { t: c } : null;
  },
  phantom_strike(b, ab, t) {
    if (b.mode === 'retreat') return b.escapeTo(ab.castRange);
    return t && fighting(b) && b.canReach(ab, t) && (b.distTo(t) > 220 || b.hpPct > 0.5) ? { t } : null;
  },

  // --- Drow Ranger
  frost_arrows(b, ab, t) {
    const want = (fighting(b) || b.mode === 'harass') && !!t && b.manaPct > 0.15;
    return want !== ab.on ? NOW : null;
  },
  gust(b, ab, t) {
    const close = b.foesNear(b.h.x, b.h.y, 420)[0];
    if (close && (b.mode === 'retreat' || fighting(b))) return b.predict(close, 0.3);
    return t && fighting(b) && b.distTo(t) < 700 && !t.silenced && !lockdown(t) ? lead(b, ab, t) : null;
  },
  multishot(b, ab, t) {
    if (t && fighting(b) && b.distTo(t) < 850) return b.predict(t, 0.4);
    if (b.pushing && b.manaPct > 0.65) return b.wavePoint(ab, 4);
    return null;
  },

  // --- Crystal Maiden
  frost_nova(b, ab, t) {
    if (t && b.canReach(ab, t, 250) && poke(b, ab, t, { harassMana: 0.65 })) return b.aoePoint(ab, t);
    if (b.pushing && b.manaPct > 0.75) return b.wavePoint(ab, 4);
    return null;
  },
  frostbite(b, ab, t) {
    if (b.mode === 'retreat') return b.chaser && b.canReach(ab, b.chaser) ? { t: b.chaser } : null;
    return poke(b, ab, t, { harassMana: 0.85 }) && !disabled(t) ? { t } : null;
  },
  blizzard(b, ab) {
    if (b.mode === 'retreat' || b.hpPct < 0.3) return null;
    const near = b.foesNear(b.h.x, b.h.y, 620);
    if (near.some((e) => b.distTo(e) < 300 && !disabled(e)) && b.mates.length === 0) return null;
    return near.length >= 2 || near.some((e) => disabled(e) && e.hp < 900) ? NOW : null;
  },

  // --- Lina
  flame_wave(b, ab, t) {
    if (t && b.distTo(t) < 850 && poke(b, ab, t, { harassMana: 0.5 })) return lead(b, ab, t);
    if (b.pushing && b.manaPct > 0.55) return b.wavePoint(ab, 3);
    return null;
  },
  pillar_of_flame(b, ab, t) {
    if (b.mode === 'retreat') return b.chaser && b.canReach(ab, b.chaser) ? b.predict(b.chaser, 0.9) : null;
    if (!t || !b.canReach(ab, t, 120) || !poke(b, ab, t, { harassMana: 0.8 })) return null;
    return b.aoePoint(ab, t, 0.85);
  },
  soulfire_bolt(b, ab) {
    const t = b.foes.find((e) => !e.immune && b.canReach(ab, e, 60) && e.hp < magicOn(e, ab.val('damage')) * (fighting(b) ? 1.35 : 1.02) && e.hp > 90);
    return t ? { t } : null;
  },

  // --- Lion
  bone_spikes(b, ab, t) {
    if (b.mode === 'retreat') return b.chaser && b.distTo(b.chaser) < 700 ? lead(b, ab, b.chaser) : null;
    return t && b.distTo(t) < 740 && poke(b, ab, t, { harassMana: 0.75 }) && !lockdown(t) ? lead(b, ab, t) : null;
  },
  hex(b, ab, t) {
    if (b.mode === 'retreat') return b.chaser && b.canReach(ab, b.chaser) ? { t: b.chaser } : null;
    if (!fighting(b)) return null;
    const e = b.foes.filter((q) => b.canReach(ab, q, 80) && !lockdown(q) && !q.immune).sort((p, q) => q.avgDamage - p.avgDamage)[0];
    return e ? { t: e } : null;
  },
  mana_leech(b, ab, t) {
    if (b.manaPct > (b.foes.length ? 0.3 : 0.6) || b.foesNear(b.h.x, b.h.y, 450).length) return null;
    if (t && b.canReach(ab, t) && t.mana > 80 && b.mode !== 'retreat') return { t };
    if (b.foes.length) return null;
    const c = b.creepsNear(b.h.x, b.h.y, 700).find((q) => q.type === 'ranged');
    return c ? { t: c } : null;
  },
  finger_of_doom(b, ab) {
    const dmg = ab.val('damage') + ab.stacks * ab.val('perKill');
    const t = b.foes.find((e) => !e.immune && b.canReach(ab, e, 60) && e.hp < magicOn(e, dmg) * (fighting(b) ? 1.35 : 1.02) && e.hp > 90);
    return t ? { t } : null;
  },

  // --- Omniknight
  purifying_light(b, ab, t) {
    const hurt = [b.h, ...b.mates]
      .filter((a) => b.canReach(ab, a, 150) && a.hp < a.maxHp - ab.val('heal') * 0.8 && a.hp < a.maxHp * (b.foes.length ? 0.62 : 0.45))
      .sort((p, q) => p.hp / p.maxHp - q.hp / q.maxHp)[0];
    if (hurt && (b.foes.length || b.manaPct > 0.5)) return { t: hurt };
    if (t && b.manaPct > 0.4) {
      const near = [b.h, ...b.mates].find((a) => b.canReach(ab, a) && Math.hypot(a.x - t.x, a.y - t.y) < ab.def.radius - 20);
      if (near && (fighting(b) || b.manaPct > 0.7)) return { t: near };
    }
    return null;
  },
  dawn_shield(b, ab) {
    if (!b.foes.length) return null;
    const a = [b.h, ...b.mates].filter((q) => b.canReach(ab, q, 100) && !q.buff('dawn_shield') && b.w.time - q.lastHeroHit < 1.5)
      .sort((p, q) => p.hp - q.hp)[0];
    return a && (a.hp < a.maxHp * 0.85 || disabled(a)) ? { t: a } : null;
  },
  guardian_angel(b) {
    const group = [b.h, ...b.mates].filter((a) => b.distTo(a) < 850);
    const avg = group.reduce((s, a) => s + a.hp / a.maxHp, 0) / group.length;
    return b.foes.length >= 2 && group.length >= 2 && avg < 0.62 && group.some((a) => b.w.time - a.lastHeroHit < 1.5) ? NOW : null;
  },
};

/** Order in which abilities are considered during a fight. */
export const CAST_ORDER = {
  korgath: [3, 0, 1], morg: [0, 3, 1], aldric: [2, 0, 3], terrok: [3, 0, 1], ryuken: [3, 0, 1], boltz: [3, 0],
  vesper: [0, 1], sylara: [0, 1, 2], elsyn: [3, 1, 0], ignia: [3, 1, 0], maleth: [3, 1, 0, 2], thalia: [3, 0, 1],
};

export const ITEM_AI = {
  tango: (b, it) => (b.h.maxHp - b.h.hp > 130 && !b.h.buff('tango') && !b.h.buff('salve') && b.hpPct < 0.86 ? NOW : null),
  salve: (b) => (b.hpPct < 0.55 && b.calm(4) && !b.h.buff('salve') && !b.foes.length ? { t: b.h } : null),
  clarity: (b) => (b.manaPct < 0.5 && b.calm(4) && !b.h.buff('clarity') && !b.foes.length ? { t: b.h } : null),
  magic_stick: stick,
  wand: stick,
  phase_boots: (b) => (b.h.moving ? NOW : null),
  arcane_boots: (b) => (b.h.maxMana - b.h.mana > 190 ? NOW : null),
  warding_pipe: (b) => (b.foes.length >= 2 && b.mode === 'fight' ? NOW : null),
  guardian_helm: (b, it) => {
    const hurt = [b.h, ...b.mates].filter((a) => b.distTo(a) < 1150 && a.maxHp - a.hp > 300 && a.hp < a.maxHp * 0.65).length;
    return hurt >= 2 || b.hpPct < 0.45 ? NOW : null;
  },
  force_staff(b) {
    if (b.mode !== 'retreat' || !b.chaser || b.distTo(b.chaser) > 700) return null;
    const away = Math.atan2(b.h.y - b.chaser.y, b.h.x - b.chaser.x);
    return Math.cos(b.h.facing - away) > 0.5 ? { t: b.h } : null;
  },
  cyclone_scepter(b, it, t) {
    if (b.mode === 'retreat' && b.chaser && b.canReach(it, b.chaser)) return { t: b.chaser };
    if (b.mode !== 'fight') return null;
    const other = b.foes.find((e) => e !== t && b.canReach(it, e) && !lockdown(e) && !e.immune);
    return other && b.foes.length > b.mates.length ? { t: other } : null;
  },
  blink(b, it, t) {
    if (b.mode === 'retreat') return b.chaser ? b.homeward(1200) : null;
    if (b.mode !== 'fight' || !t || b.hpPct < 0.45) return null;
    // initiators jump onto groups, casters only use it defensively
    if (b.h.type === 'terrok' || b.h.type === 'korgath') {
      const p = b.clusterPoint(420);
      const ult = b.h.abilities[b.h.type === 'terrok' ? 3 : 0];
      return p && b.distTo(p) > 400 && b.distTo(p) < 1250 && ult.ready(b.w, b.h) && (p.n >= 2 || t.hp < t.maxHp * 0.5) ? p : null;
    }
    return null;
  },
  ruin_rod: (b, it, t) => (t && b.canReach(it, t) && !t.immune && (b.mode === 'fight' || t.hp < magicOn(t, 480)) ? { t } : null),
  thornbloom: (b, it, t) => (t && b.mode === 'fight' && b.canReach(it, t) && !t.silenced && !t.immune ? { t } : null),
  frostguard: (b) => (b.foesNear(b.h.x, b.h.y, 800).length >= (b.mode === 'fight' ? 1 : 2) ? NOW : null),
  hex_scythe(b, it, t) {
    const e = b.mode === 'retreat' ? b.chaser : b.mode === 'fight' ? t : null;
    return e && b.canReach(it, e) && !lockdown(e) && !e.immune ? { t: e } : null;
  },
  thorn_mail: (b) => (b.foes.length && b.w.time - b.h.lastHeroHit < 0.7 && b.hpPct < 0.9 ? NOW : null),
  spellbreaker: (b, it, t) => (b.mode === 'fight' && t && b.foesNear(b.h.x, b.h.y, 750).length >= 2 && b.hpPct < 0.95 ? NOW : null),
  shadow_blade(b, it, t) {
    if (b.mode === 'retreat') return b.chaser ? NOW : null;
    return b.mode === 'fight' && t && b.distTo(t) > 600 && b.distTo(t) < 1300 ? NOW : null;
  },
  vampire_blade: (b, it, t) => (b.mode === 'fight' && t && b.distTo(t) < 300 && b.hpPct < 0.6 ? NOW : null),
};

function stick(b, it) {
  if (it.charges < 4) return null;
  const missing = b.h.maxHp - b.h.hp;
  return (b.hpPct < 0.3 && missing > 60) || (it.charges >= 10 && missing > 150 && b.h.maxMana - b.h.mana > 120) ? NOW : null;
}

/** Is any unit other than `ignore` in the way of a skill-shot? */
export function firstInLine(w, h, x0, y0, x1, y1, half, ignore) {
  const dT = Math.hypot(ignore.x - x0, ignore.y - y0);
  for (const u of w.units) {
    if (u.dead || u === h || u === ignore || u.kind === K.WARD || u.kind === K.COURIER || u.kind === K.SUMMON || u.kind === K.BOSS) continue;
    const [d, t] = segDist(u.x, u.y, x0, y0, x1, y1);
    if (d < half + u.radius && t > 0 && Math.hypot(u.x - x0, u.y - y0) < dT) return u;
  }
  return null;
}
