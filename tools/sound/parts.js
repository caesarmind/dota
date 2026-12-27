// Parts that many sounds share: a blade that rings, a blow that crunches, falling rock, fire, breath, a boom.
// All of them are cut from recordings (library.js) and lead with their strength, where 1 is a normal layer of a sound.
import { grains, line, loudness, mix, noise, rnd, thump } from './dsp.js';
import { any, blow } from './library.js';
import { bell, chime, choir, glass, glock, harp, hold, horn, rise, taiko } from './instruments.js';

const { min, max } = Math;
const FULL = 0.25; // loudness of a layer with strength 1

/**
 * One of several recordings, cut and bent until it fits. All layers made with it are equally loud at the same strength.
 * k: speed (0.5 = an octave lower and twice as long), vary: how much that differs from one to the next, t: seconds it may last,
 * a, z: seconds of fading in and out, lo, hi: nothing below, nothing above (Hz), from: seconds to leave out at the beginning,
 * whole: all blows of a recording, not just one, heart: the part of a long recording where most happens,
 * tight: how far the silence at the beginning is cut back (share of the peak)
 */
export function take(files, g = 1, { k = 1, vary = 0.06, t = Infinity, a = 0.001, z = 0.08, lo = 0, hi = 0, from = 0, whole = false, heart = false, tight = 0.03 } = {}) {
  const c = (whole || heart ? any : blow)(files);
  if (from) c.cut(from);
  c.trim(tight);
  const speed = k * rnd(1 - vary, 1 + vary);
  if (heart) c.cut(middle(c, t * speed));
  if (t < Infinity) c.cut(0, t * speed + 0.05);
  c.speed(speed);
  if (t < c.dur) c.cut(0, t);
  if (lo) c.hp(lo, 0.7);
  if (hi) c.lp(hi, 0.7);
  c.fade(a, min(z, c.dur * 0.7));
  return even(c, g);
}
/** Where in a long recording to begin, so that something happens within the next t seconds: one of its louder stretches, from a quieter moment on. */
function middle(c, t) {
  const h = 882;
  const e = Array.from({ length: Math.floor(c.d.length / h) }, (_, i) => c.d.subarray(i * h, i * h + h).reduce((a, v) => a + v * v, 0));
  const n = Math.max(1, Math.round((t * 44100) / h));
  if (e.length <= n) return 0;
  const sums = [e.slice(0, n).reduce((a, v) => a + v, 0)];
  for (let i = 1; i + n <= e.length; i++) sums.push(sums[i - 1] + e[i + n - 1] - e[i - 1]);
  const top = max(...sums);
  const good = sums.flatMap((v, i) => (v > top * 0.6 ? [i] : []));
  let i = good[Math.floor(rnd(good.length))];
  for (let k = i, j = 0; j < 8 && k > 0; j++) if (e[--k] < e[i]) i = k;
  return (i * h) / 44100;
}
/** Bring a layer to its strength. */
export const even = (c, g = 1) => c.gain((FULL * g) / max(1e-6, loudness([c])));
/** Weight below a blow: hardly heard, but felt. */
export const low = (g = 1, f0 = 120, f1 = 48, t = 0.2) => thump(f0, f1, t).gain(0.42 * g);
/** The same sound more than once: times in seconds. */
export const at = (times, make) => times.map((t, i) => make(i).at(t));

// --- metal ---------------------------------------------------------------------------------------------------------------------

/** Two blades that meet. */
export const clash = (g = 1, o = {}) => take(['clash/*norse_sword*blade_on_blade', 'clash/*sabre*blade_on_blade', 'clash/*katana*blade_on_blade'], g, { t: 0.7, z: 0.4, lo: 200, ...o });
/** A light blade: knives and daggers. */
export const clink = (g = 1, o = {}) => take(['clash/dagger_*blade_on_blade', 'clash/seax_dagger_*', 'tiny/*sword-clash*'], g, { t: 0.4, z: 0.25, lo: 600, ...o });
/** Something heavy of iron against iron: maces, axes. */
export const clank = (g = 1, o = {}) => take(['clash/mace_{norse_sword,axe,sabre,katana}_*', 'clash/axe_*blade_on_blade'], g, { t: 0.7, z: 0.4, ...o });
/** Armour that is hit, a pot, a sheet of iron: short and dull. */
export const plate = (g = 1, o = {}) => take(['iron/metal_hit_*', 'bfh/*_metal_hit_*', 'cc2/*_metal_hit_*', 'iron/metal_sheet_*'], g, { t: 0.4, z: 0.25, ...o });
/** A hammer on an anvil. */
export const anvil = (g = 1, o = {}) => take(['vsco/*anvil_hit1*', 'vcsl/*anvil_hit*', 'vsco/*brakedrum*'], g, { t: 1.4, z: 1, ...o });
/** Metal drawn along metal, out of the sheath. */
export const draw = (g = 1, o = {}) => take(['arms/katana_draw_fast', 'arms/sabre_draw_fast', 'arms/dagger_draw_fast', 'rpg2/*sword-unsheathe*'], g, { t: 0.7, z: 0.25, lo: 300, ...o });
export const chain = (g = 1, t = 0.6) => mix(
  at(Array.from({ length: Math.ceil(t / 0.16) }, (_, i) => i * 0.16 + rnd(0.07)), () => take(['rpg/chain_*'], rnd(0.5, 0.8) * g, { k: rnd(0.75, 0.95), t: 0.4, z: 0.25, hi: 8000 })),
  take(['coin-sounds/*_0'], 0.4 * g, { k: 0.55, t, z: t * 0.5, heart: true, lo: 250, hi: 6000 }),
  take(['chain-winch-sounds/*'], 0.25 * g, { k: 1.15, t, z: t * 0.4, whole: true }),
);
/** Small mechanics: locks, triggers, springs. */
export const lock = (g = 1, o = {}) => take(['rpg/lock_*', 'iron/lock_open_01', 'cc2/*_lock_open_*', 'arms/crossbow_lever_trigger', 'arms/crossbow_set_nut*'], g, { t: 0.25, z: 0.1, lo: 200, ...o });
export const spring = (g = 1, o = {}) => take(['iron/metal_spring_*', 'cc/spring_*'], g, { t: 0.5, z: 0.25, ...o });
export const coins = (g = 1, o = {}) => take(['rpg/item_coins_*', 'coin-sounds/*_0', 'things/sfx_coins-shake-{02,04,05,06}'], g, { t: 0.8, z: 0.4, lo: 500, ...o });

// --- air -----------------------------------------------------------------------------------------------------------------------

/** A blade through the air. */
export const swish = (g = 1, o = {}) => take(['arms/{katana,sabre,dagger,seax}_swing', 'swosh/*swosh-{09,10,11,14,18,22,27}', 'battle-sound-effects/*swish*'], g, { t: 0.4, a: 0.02, z: 0.2, lo: 260, ...o });
/** An axe, a club, a hook on its way. */
export const heave = (g = 1, o = {}) => take(['arms/{axe,spear}_swing', 'swosh/*swosh-{02,06,09,27}'], g, { k: 0.75, t: 0.55, a: 0.04, z: 0.25, lo: 130, hi: 5000, ...o });
/** Moving air that swells and fades: a gust, a spell on its way. */
export const gust = (g = 1, t = 0.8, o = {}) => {
  const c = any('wind1/wind{1,3,4,5}', 'wind-whoosh-loop/*', 'wind/*');
  c.cut(middle(c, t * 1.6)).cut(0, t * 1.6 + 0.1).speed(line([0, 0.8], [t * 0.35, 1.45], [t, 0.7])).cut(0, t);
  if (o.lo ?? 180) c.hp(o.lo ?? 180);
  if (o.hi) c.lp(o.hi);
  return even(c.gain(line([0, 0], [t * 0.3, 1], [t * 0.55, 0.8], [t, 0])), g);
};
/** Breath, spray, steam. */
export const hush = (g = 1, t = 0.4, lo = 1500, hi = 9000) => even(noise(t, 1).hp(lo).lp(hi).gain(line([0, 0], [t * 0.12, 1], [t, 0])), g);
/** Something approaches and stops: sucked in rather than blown out. */
export const suck = (g = 1, t = 0.5, o = {}) => even(rise(rnd() < 0.5 ? any('vsco/*suscymb1-cresc-*').speed(o.k ?? 1) : any('vsco/*cymbal-crash1_m*').cut(0, t * 1.5 + 0.3).speed(o.k ?? 1).reverse(), t, 0.02).hp(o.lo ?? 300), g);

// --- bodies, earth, wood ---------------------------------------------------------------------------------------------------------

/** A dull blow against a body. */
export const thud = (g = 1, o = {}) => take(['punch/*', '5-hit-sounds-dying/ogg_hit*', 'cc2/*_hit_*', 'bfh/bfh1_hit_*'], g, { t: 0.35, z: 0.2, hi: 4500, ...o });
/** Something gives way that should not. */
export const crunch = (g = 1, o = {}) => take(['fleshy-bone-breaksnap-sfx/*', 'deep-bone-crackbreak-sfx/*'], g, { t: 0.4, z: 0.2, ...o });
/** Flesh, mud, slime. */
export const squelch = (g = 1, o = {}) => take(['splat/*', 'mud/mud_{02,05,08,12,16,20}', 'wet/slime_*'], g, { t: 0.45, z: 0.25, ...o });
/** The edge goes in. */
export const slice = (g = 1, o = {}) => take(['kenney/ogg_knifeslice*', 'rpg/blade_*', 'tiny/*apple-cut*'], g, { t: 0.25, z: 0.12, ...o });
/** Stone against stone. */
export const rock = (g = 1, o = {}) => take(['bfh/*_rock_breaking_*', 'bfh/*_rock_hit_*', 'bfh/*_rock_falling_*', 'rpg/stones_*'], g, { t: 0.6, z: 0.3, ...o });
/** Rubble that comes down, first a lot, then less. */
export const debris = (g = 1, t = 1.1, k = 1) => mix(t > 1.6 ? take(['battle-at-sea/ship_{destroyed_short,ram_ship_shortened}'], 0.7 * g, { k: 0.9 * k, t, from: rnd(0.4), z: t * 0.6, whole: true }) : null, even(grains(t, line([0, 16], [t * 0.4, 9], [t, 3]), (x) => take(['bfh/*_rock_falling_*', 'bfh/*_falling_*', 'rpg/stones_*', 'cc2/*_stones_*'], rnd(0.4, 1) * (1 - (x / t) * 0.7), { k: k * rnd(0.6, 1.1), t: 0.7, z: 0.35 })), g));
/** Sand and earth. */
export const dirt = (g = 1, o = {}) => take(['fantozzis-footsteps-grasssand-stone/*flac*sand*', '42-snow-and-gravel-footsteps/*gravel_*', 'tiny/*soil-steps*'], g, { t: 0.4, z: 0.2, ...o });
export const wood = (g = 1, o = {}) => take(['iron/wood_hit_*', 'bfh/*_wood_hit_*', 'cc2/*_wood_hit_*', 'iron/wood_hammer_*'], g, { t: 0.35, z: 0.2, ...o });
export const crack = (g = 1, o = {}) => take(['iron/wood_{breaking,cracking}_*', 'bfh/*_wood_breaking_*', 'tiny/*twigs-break*'], g, { t: 0.5, z: 0.2, ...o });
export const creak = (g = 1, t = 0.6, o = {}) => take(['tree-creaking/*', 'kenney/ogg_creak*', 'arms/english_longbow_draw'], g, { t, a: 0.03, z: t * 0.4, ...o });
export const leaves = (g = 1, t = 0.6, o = {}) => take(['leaf/*'], g, { t, a: 0.02, z: t * 0.5, lo: 400, ...o });
/** Glass that breaks. */
export const shards = (g = 1, o = {}) => take(['bfh/*_glass_breaking_*', 'glass-break/*', 'cc/glass_*'], g, { t: 0.9, z: 0.5, ...o });
/** Ice that forms or bursts. */
export const icy = (g = 1, o = {}) => take(['shards/*', 'ice-spells/*', 'freeze-spell-0/*'], g, { t: 1, z: 0.6, lo: 300, ...o });

// --- fire, explosions, lightning ---------------------------------------------------------------------------------------------------

/** A burst of flames. */
export const flame = (g = 1, t = 0.8, o = {}) => take(['staff/*staff_{1,3,12,14,15,16}-audio', 'rpg/spell_fire_{02,04,06}'], g, { t, a: 0.01, z: t * 0.6, heart: true, ...o });
/** Something catches fire all at once. */
export const ignite = (g = 1, t = 0.6, o = {}) => take(['flare-ignition/*', 'staff/*staff_{18,19}-audio', 'rpg/spell_fire_*'], g, { t, z: t * 0.6, whole: true, ...o });
/** The crackle of wood that burns. */
export const crackle = (g = 1, t = 0.8, o = {}) => take(['fire-crackling/*', 'fireplace-sound-loop/*'], g, { t, a: 0.02, z: t * 0.6, lo: 500, heart: true, ...o });
/** An explosion at close range; k below 1 makes it bigger. */
export const boom = (g = 1, t = 1, o = {}) => mix(
  take(['chunky-explosion/*', 'battle-at-sea/cannon_hit_{1,ship_short,wall_no_splash}', 'cannon-fire/*', 'bang/bang_*'], 0.8 * g, { t, z: t * 0.7, whole: true, ...o }),
  low(g, 110 * (o.k ?? 1) ** 0.5, 38, min(1, t * 0.6)),
);
/** The long low roll that remains. */
export const rumble = (g = 1, t = 1.4, o = {}) => take(['battle-at-sea/cannon_{fire,hit}_*', 'cannon-fire/*', 'chunky-explosion/*', 'muffled-distant-explosion/*'], g, { k: 0.8, t, z: t * 0.8, hi: 1600, whole: true, ...o });
export const gunshot = (g = 1, t = 0.6, o = {}) => mix(take(['guns/*{mosin_nagant,marlin_336,model_1894,arisaka,mossberg}*'], g, { t, z: t * 0.8, ...o }), low(0.7 * g, 170, 50, 0.16));
/** A rocket, a fuse, a firework. */
export const fuse = (g = 1, t = 0.5, o = {}) => take(['staff/*staff_{22,24}-audio', 'bang/fw_{03,04,05}', 'flare-ignition/*'], g, { t, z: t * 0.5, lo: 700, heart: true, ...o });
/** Electricity that jumps. */
export const arc = (g = 1, t = 0.4, o = {}) => mix(
  take(['volt/{recharge,snaploop}', 'staff/*staff_22-audio'], 0.8 * g, { t, z: t * 0.6, lo: 250, heart: true, ...o }).flutter(0.7, 26),
  take(['spell-sounds/electricspell'], 0.7 * g, { k: 1.1, t, z: t * 0.7, lo: 200, heart: true, ...o }),
  take(['bang/fw_{03,04,05}', 'flare-ignition/*'], 0.5 * g, { k: 1.3, t, z: t * 0.6, lo: 1500, heart: true, ...o }),
);
export const thunder = (g = 1, t = 2, o = {}) => (rnd() < 0.5 ? take(['cc2/*thunder_01'], g, { from: 0.72, k: 1.1, t, z: t * 0.6, whole: true, ...o }) : take(['rain-long-thunder/*'], g, { from: 21.35, k: 1.2, t, z: t * 0.6, whole: true, ...o }));

// --- water ---------------------------------------------------------------------------------------------------------------------------

export const splash = (g = 1, o = {}) => take(['wet/splash_{01,02,03,05,11,12,14}', 'cc/splash_*', 'water-splash-and-sand-footsteps/splash*'], g, { k: 0.85, t: 0.9, z: 0.5, ...o });
export const bubbles = (g = 1, t = 0.5, o = {}) => take(['wet/loop_bubbles_*', 'bubble-sound-effects/bubbles-loop*', '30-cc0-sfx-loops/water_boiling'], g, { t, a: 0.03, z: t * 0.5, heart: true, ...o });
export const gulp = (g = 1, o = {}) => take(['liquid-bottle-drink-set/*swallow*'], g, { t: 0.6, z: 0.15, ...o });

// --- creatures --------------------------------------------------------------------------------------------------------------------------

/** Voices of beasts by size. */
const THROATS = {
  small: ['beast/monster_*', 'monster-sound-effects-pack/*', 'rpg2/*npc_gutteral_beast*'],
  big: ['rpg2/*npc_ogre*', 'beast/{roar,troll}_*', 'beast2/roar_*', 'big-scary-troll-sounds/{scrapped,troll-roars}*'],
  bear: ['bear-growls/flac*', 'gorilla-sounds/flac_gorilla_{roar,snarl_*}'],
  huge: ['monster-or-beast-sounds/*beast_growl_2', 'wolf-monster-sound/*', 'osare-minotaur-sounds/*', 'big-scary-troll-sounds/troll-roars*', 'ghost-monster-voice-moaning-growling/*wav*{02,03,04}'],
};
export const roar = (g = 1, who = 'big', o = {}) => take(THROATS[who], g, { t: 1.2, a: 0.01, z: 0.4, ...o });
/** A snake, annoyed. */
export const hiss = (g = 1, t = 0.4) => mix(hush(0.8 * g, t, 3200, 9500).flutter(0.4, 26), take(['tiny/*compressed-air-spray*'], 0.5 * g, { t, z: t * 0.6, hi: 9500 }));

// --- light and darkness -----------------------------------------------------------------------------------------------------------------

/** Many small bells one after the other. up: they climb */
export const sparkle = (g = 1, t = 0.9, o = {}) => take(['vsco/*belltree_stroke*', 'vcsl/*belltree_stroke*', 'vcsl/*windchimes_{asc1,fastasc1,desc1}'], g, { t, z: t * 0.7, whole: true, lo: 500, ...o });
/** Three notes on bells, one after the other: a harp gives them their edge. */
export const chimes = (f, g = 1, t = 0.8) => even(mix([1, 1.5, 2].map((k, i) => mix(chime(f * k, t * 0.6, 0.8 - i * 0.15), glock(f * k, t * 0.6, 0.6), harp(f * k, t * 0.5, 0.8)).at(i * 0.045))).cut(0, t * 1.7).fade(0.001, t), g);
export const toll = (f, g = 1, t = 2) => even(bell(f, t, 0.9).cut(0, t * 1.4).fade(0.001, t * 0.8), g);
/** A chord for light and healing: wine glasses and a choir. */
export const glow = (freqs, g = 1, t = 1, { a = 0.08, voices = 0.5 } = {}) => even(mix(freqs.map((f) => mix(glass(f < 380 ? f * 2 : f, t * 0.55, 0.8, { a, r: t * 0.6 }), voices ? choir(f, t * 0.55, 0.8, { a: a + 0.03, r: t * 0.6 }).gain(voices) : null))), g);
/** Something sinister that slides. down: it sinks instead of rising */
export const dark = (g = 1, t = 0.6, { down = false, k = 1 } = {}) => {
  const c = any('vsco/*suscymb1-bow-*', 'vsco/*gongscrape_*', 'vsco/*bassdrum_rub*', 'vcsl/*gong_scrape*').trim(0.1);
  c.speed(down ? [0.85 * k, 0.5 * k] : [0.5 * k, 0.85 * k]);
  return even(hold(c, t).cut(0, t).lp(2600).gain(line([0, 0], [min(0.12, t * 0.2), 1], [t * 0.6, 0.7], [t, 0])), g);
};
/** Voices of the dead in a cold draught. */
export const ghostly = (g = 1, t = 0.8, o = {}) => mix(take(['rpg2/*npc_shade*', 'ghost-breath/*'], g, { t, a: 0.05, z: t * 0.6, ...o }), gust(0.5 * g, t, { hi: 3000 }));
/** A spell: breath, bowed metal that slides, small bells. k: higher or lower. Never a synthesiser, that is what sounds cheap. */
export const magic = (g = 1, t = 1, { k = 1 } = {}) => even(mix(
  take(['spell-sounds/{healing,teleport,electricspell2}'], 0.8, { k, t, a: 0.02, z: t * 0.6, heart: true, lo: 200 }),
  gust(0.4, t, { lo: 600 }),
  take(['vcsl/*windchimes_{asc1,fastasc1,desc1}', 'vsco/*belltree_stroke*'], 0.5, { k, t, a: t * 0.15, z: t * 0.6, lo: 900, heart: true }),
), g);

// --- the orchestra, for what matters -------------------------------------------------------------------------------------------------------

/** A chord of brass. */
export const brass = (freqs, g = 1, t = 1, { a = 0.04, bright = 1.2, v = 0.95 } = {}) => even(mix([freqs].flat().map((f) => horn(f, t * 0.7, v, { a, r: t * 0.35, bright }))), g);
export const drum = (g = 1, f = 60, t = 1) => even(taiko(0.95, f, t), g);

export { mix, rnd };
