// Recipes for all effects. Most have three layers: the first bite, the body, and what is left in the air.
import {
  BELL, Clip, GLASS, METAL, PLATE, STONE, WOOD, crackle, fire, fm, grains, line, mix, noise, osc, pick, pluck, ring, rnd, rubble, shimmer, thump, tones, whoosh,
} from './dsp.js';

const { sin, PI, exp } = Math;

// --- parts that many sounds share ------------------------------------------------------------------------------------

const clang = (f, t = 0.3, g = 1) => ring(tones(METAL, f, t, { bright: 0.86, short: 0.82 }), t * 1.2).gain(g * 0.4);
const plate = (f, t = 0.2, g = 1) => mix(ring(tones(PLATE, f, t, { bright: 0.8 }), t * 1.2).gain(0.4), noise(0.02).bp(f * 3, 1).perc(0.0004, 0.02)).gain(g);
const knock = (f, t = 0.1, g = 1) => mix(ring(tones(WOOD, f, t, { bright: 0.6 }), t * 1.3).gain(0.7), noise(0.014).bp(f * 4, 1).perc(0.0005, 0.014)).gain(g);
const clack = (f, t = 0.05, g = 1) => mix(ring(tones(STONE, f, t, { bright: 0.75 }), t * 1.4).gain(0.6), noise(0.03).bp(f * 2, 0.9).perc(0.0008, 0.03)).gain(g);
const squelch = (g = 1) => mix(noise(0.13).lp([1500, 240], 2.2).perc(0.004, 0.13), noise(0.08).bp([700, 300], 3).trem(38, 0.8).perc(0.012, 0.08).at(0.03)).gain(g);
const slice = (t = 0.07, g = 1) => noise(t).hp([5200, 2200], 0.7).perc(0.002, t).gain(g);
/** The crunch between bass and hiss that small speakers can still play. */
const bite = (f, t = 0.07, g = 1) => noise(t).bp([f * 1.5, f * 0.6], 0.8).perc(0.001, t).drive(1.5).gain(g);
const boom = (f = 60, t = 0.9, g = 1) => mix(thump(f * 2.6, f * 0.6, t, { click: 0, drop: t * 0.13 }), noise(t * 0.8, 2).lp([420, 70]).perc(0.003, t * 0.8).gain(1.6)).drive(1.6).gain(g);
const debris = (t = 1.1, f = 460, g = 0.5) => rubble(t, line([0, 52], [t, 5]), f).gain(g);
const air = (t, lo, mid, hi, g = 1, q = 1.1) => whoosh(t, lo, mid, hi, { q }).gain(g);
const chimes = (f, t = 0.7, g = 1) => shimmer([f, f * 1.5, f * 2, f * 2.52, f * 3], t, 0.035).gain(g);
const sparks = (t, rate = 60, g = 1) => crackle(t, rate, 1800, 9000).gain(g);
/** Electricity: a buzz that breaks up. */
const arc = (t, g = 1) => mix(osc('saw', (x) => 62 + 38 * sin(x * 91) + rnd(-14, 14), t).hp(700).gain(0.5).gain((x) => (rnd() < 0.72 ? 1 : 0.1) * exp(-x / t * 2.2)), noise(t).bp((x) => 2600 + 1800 * sin(x * 57), 0.9).trem(47, 0.9, 1).perc(0.001, t)).drive(2).gain(g);
/** A chord sung without words, for light and healing. */
const glow = (freqs, t, g = 1, a = 0.09) => mix(freqs.map((f) => mix(osc('sine', (x) => f * (1 + 0.003 * sin(x * 31)), t), osc('tri', f * 1.004, t).gain(0.35), osc('sine', f * 2.003, t).gain(0.22)).gain(line([0, 0], [a, 1], [t * 0.45, 0.62], [t, 0])).gain(0.4))).gain(g);
/** Something sinister that slides. */
const dark = (f0, f1, t, g = 1) => mix(osc('saw', (x) => (f0 + (f1 - f0) * (x / t)) * (1 + 0.03 * sin(x * 43)), t), osc('saw', [f0 * 1.013, f1 * 0.992], t), osc('square', [f0 / 2, f1 / 2], t).gain(0.6)).lp(line([0, 420], [t * 0.35, 1500], [t, 260]), 2.4).gain(line([0, 0], [0.02, 1], [t * 0.5, 0.6], [t, 0])).gain(0.5 * g);
const brass = (f, t, g = 1, a = 0.05, bright = 1) => mix([0.994, 1, 1.007].map((k) => osc('saw', (x) => f * k * (1 - 0.035 * exp(-x / 0.03)), t))).lp(line([0, 260], [a, 2300 * bright], [t * 0.4, 1300 * bright], [t, 380]), 0.9).gain(line([0, 0], [a, 1], [t * 0.65, 0.72], [t, 0])).gain(0.26 * g);
const drum = (f = 62, t = 0.9, g = 1) => mix(thump(f * 1.9, f, t, { click: 0, drop: 0.045 }), ring([[f * 1.59, 0.5, t * 0.35], [f * 2.14, 0.35, t * 0.25], [f * 2.65, 0.22, t * 0.2]], t * 0.6), noise(0.05, 1).lp(1100).perc(0.001, 0.05).gain(1.3)).gain(g);
const coins = (n, g = 1) => mix(Array.from({ length: n }, (_, i) => ring([[rnd(3900, 4500), 1, 0.16], [rnd(5600, 6300), 0.7, 0.12], [rnd(7600, 8600), 0.5, 0.08], [rnd(2100, 2500), 0.25, 0.05]], 0.2).gain(rnd(0.5, 1)).at(i * rnd(0.035, 0.065)))).gain(0.5 * g);
const leaves = (t, g = 1) => grains(t, 90, () => noise(0.018).hp(rnd(2600, 5200)).perc(0.002, 0.018).gain(rnd(0.2, 1))).gain(line([0, 0.4], [t * 0.3, 1], [t, 0])).gain(g);
const splash = (t, g = 1) => mix(noise(t).bp([1700, 700], 0.6).perc(0.006, t), grains(t, 60, () => osc('sine', [rnd(600, 1600), rnd(1400, 3200)], 0.03).perc(0.004, 0.03).gain(rnd(0.1, 0.5)))).gain(g);
const gunshot = (size, g = 1) => mix(
  noise(0.006).perc(0.0002, 0.006).gain(2.2), noise(0.16 * size).lp([9000, 500]).perc(0.0006, 0.16 * size).gain(1.5), thump(190, 46, 0.24 * size, { click: 0, drop: 0.03 }).gain(1.2), noise(0.7 * size, 1).lp([1900, 260]).perc(0.012, 0.7 * size).gain(0.5),
).drive(2.4).gain(g);
const chain = (t, rate, g = 1) => grains(t, rate, () => ring([[rnd(1900, 2600), 1, 0.05], [rnd(3300, 4300), 0.9, 0.045], [rnd(5200, 6600), 0.6, 0.03]], 0.06).gain(rnd(0.3, 1))).gain(0.6 * g);
/** Ice that forms or bursts. */
const icy = (t, f = 1700, g = 1) => mix(grains(t, line([0, 95], [t, 12]), () => ring(tones(GLASS, f * rnd(0.8, 2.4), rnd(0.04, 0.16), { bright: 0.6 }), 0.2).gain(rnd(0.1, 0.55))), noise(t * 0.6).hp([6800, 2600], 0.8).perc(0.002, t * 0.6).gain(0.5)).gain(g);
const gulp = (g = 1) => mix([0, 0.15, 0.29].map((s, i) => mix(osc('sine', [210 + i * 30, 520 + i * 40], 0.07).perc(0.01, 0.07), noise(0.05).bp([500, 1300], 4).perc(0.01, 0.05).gain(0.6)).at(s))).gain(g);
const roar = (f, t, g = 1) => mix(osc('saw', (x) => f * (1 + 0.35 * sin((PI * x) / t)) * (1 + rnd(-0.05, 0.05)), t), osc('saw', (x) => f * 0.503 * (1 + 0.3 * sin((PI * x) / t)), t).gain(0.8), noise(t).gain(0.35)).drive(2).bp(line([0, 380], [t * 0.35, 820], [t, 330]), 1.1).trem(29, 0.45).gain(line([0, 0], [t * 0.16, 1], [t * 0.7, 0.7], [t, 0])).gain(1.4 * g);
/** Metal drawn along metal. */
const draw = (t, g = 1) => mix(noise(t).bp([2600, 7200], 5).gain(line([0, 0], [t * 0.8, 1], [t, 0])).gain(1.4), ring(tones(METAL, 2350, t * 1.6, { bright: 0.9 }), t * 1.7).gain(0.16).at(t * 0.7)).gain(g);

// --- magic by element: the gesture before the effect ----------------------------------------------------------------------

const ELEMENTS = {
  rage: (p) => mix(roar(92 * p, 0.6, 0.9), drum(58, 0.5, 0.7), air(0.35, 200, 700, 250, 0.5)),
  blood: (p) => mix(squelch(1.1), dark(190 * p, 90 * p, 0.6, 0.8), thump(95, 48, 0.2, { click: 0.1 }), thump(88, 44, 0.24, { click: 0.1 }).at(0.22)),
  steel: (p) => mix(draw(0.22, 0.9), air(0.3, 500, 2300 * p, 900, 0.8)),
  storm: (p) => mix(arc(0.4, 0.8), air(0.4, 300, 1500 * p, 500, 0.7), boom(52, 0.5, 0.5).at(0.03)),
  earth: (p) => mix(clack(240 * p, 0.12, 0.9), debris(0.55, 340 * p, 0.8), boom(58, 0.45, 0.8), osc('saw', [70, 52], 0.45).lp(300).perc(0.02, 0.45).gain(0.5)),
  nature: (p) => mix(leaves(0.5, 0.7), knock(300 * p, 0.12, 0.6), glow([294 * p, 440 * p, 587 * p], 0.8, 0.5)),
  shadow: (p) => mix(dark(260 * p, 520 * p, 0.42, 0.9), noise(0.42).bp([900, 3800], 2.4).perc(0.2, 0.42).gain(0.6).reverse()),
  frost: (p) => mix(icy(0.5, 1900 * p, 0.8), air(0.45, 900, 3600, 1500, 0.5), chimes(1250 * p, 0.6, 0.35)),
  wind: (p) => mix(air(0.6, 300, 1500 * p, 420, 1.1, 1.6), air(0.5, 700, 2900 * p, 1100, 0.4, 3).at(0.05)),
  fire: (p) => mix(air(0.34, 240, 1300 * p, 380, 1.1, 0.8), sparks(0.45, 70, 0.6), boom(64, 0.35, 0.5)),
  hex: (p) => mix(fm((t) => 520 * p * (1 + 0.4 * sin(t * 27)), 1.51, 3, 0.45).perc(0.02, 0.45).gain(0.5), chimes(820 * p, 0.4, 0.4), dark(170, 260, 0.4, 0.5)),
  holy: (p) => mix(glow([392 * p, 494 * p, 587 * p, 784 * p], 0.9, 0.7, 0.05), ring(tones(BELL, 784 * p, 0.9, { bright: 0.7 }), 1).gain(0.14), sparks(0.4, 26, 0.16)),
  toxic: () => mix(noise(0.8, 1).bp(line([0, 500], [0.8, 900]), 0.8).trem(9, 0.6).gain(line([0, 0], [0.1, 1], [0.8, 0])).gain(1.2), grains(0.8, 24, () => osc('sine', [rnd(130, 260), rnd(300, 620)], 0.09).perc(0.03, 0.09).gain(rnd(0.3, 0.8)))),
  gun: () => mix(clang(1500, 0.05, 0.8), knock(420, 0.05, 0.8).at(0.05), clang(2300, 0.06, 0.7).at(0.1)),
};
/** Which element an ability belongs to, and how high it sounds. */
const CASTS = {
  blood_hunger: ['blood', 1], rot_cloud: ['toxic', 1], chain_hook: ['steel', 0.7], storm_hammer: ['storm', 1], great_cleave: ['steel', 0.8], fissure: ['earth', 1.1], titan_grip: ['earth', 0.8],
  blade_storm: ['steel', 1], healing_totem: ['nature', 1], grapeshot: ['gun', 1], shadow_dagger: ['shadow', 1.4], phantom_strike: ['shadow', 1], frost_arrows: ['frost', 1.3], gust: ['wind', 1.1], multishot: ['wind', 1.5],
  frost_nova: ['frost', 1], frostbite: ['frost', 0.8], flame_wave: ['fire', 0.9], pillar_of_flame: ['fire', 1.2], bone_spikes: ['earth', 1.4], hex: ['hex', 1], mana_leech: ['shadow', 0.7], purifying_light: ['holy', 1.12], dawn_shield: ['holy', 0.84],
};

/**
 * name: { make, v: loudness 0..1, n: variants, wet: echo of the surroundings, reach: how far it carries (1 = normal), gap: ms }
 * Every recipe is levelled afterwards, so the numbers in it only set the balance of its layers.
 */
export const EFFECTS = {
  // --- blows: how the weapon moves, how it bites, and what it bites into -----------------------------------------------------
  'swing:blade': { n: 4, v: 0.2, make: () => mix(air(rnd(0.2, 0.26), 600, rnd(2300, 3100), 1000, 1, 1.5), ring(tones(METAL, 2900, 0.2), 0.25).gain(0.03).at(0.06)) },
  'swing:heavy': { n: 4, v: 0.24, make: () => air(rnd(0.3, 0.38), 180, rnd(760, 1050), 260, 1, 1.2) },
  'swing:claw': { n: 3, v: 0.18, make: () => mix([0, 0.03, 0.06].map((t) => air(0.14, 900, rnd(2600, 3600), 1300, 0.7, 2).at(t))) },
  'swing:small': { n: 4, v: 0.1, gap: 90, make: () => air(rnd(0.13, 0.19), 500, rnd(1500, 2300), 700, 1, 1.4) },
  'wpn:blade': { n: 5, v: 0.36, make: () => mix(slice(rnd(0.05, 0.08), 0.9), bite(rnd(700, 950), 0.08, 1.1), clang(rnd(1700, 2300), 0.15, 0.8), thump(150, 62, 0.11, { click: 0.4 }).gain(0.6)) },
  'wpn:axe': { n: 5, v: 0.46, make: () => mix(slice(0.06, 0.8), bite(rnd(480, 640), 0.12, 1.6), knock(rnd(230, 280), 0.09, 0.8), thump(140, 48, 0.18, { click: 0.6 }).gain(0.8), clang(rnd(820, 1050), 0.18, 0.7)) },
  'wpn:blunt': { n: 5, v: 0.44, make: () => mix(thump(rnd(120, 150), 46, 0.2, { click: 0.9 }).gain(0.9), bite(rnd(330, 430), 0.11, 1.7), clack(rnd(300, 420), 0.07, 1.1)) },
  'wpn:claw': { n: 5, v: 0.34, make: () => mix([0, 0.022, 0.045].map((t) => mix(noise(0.05).bp([rnd(3000, 3800), 1500], 1.8).perc(0.001, 0.05), bite(rnd(700, 1000), 0.05, 0.6)).at(t)), thump(130, 60, 0.09).gain(0.5)) },
  'wpn:dagger': { n: 5, v: 0.32, make: () => mix(slice(0.045, 1.2), clang(rnd(2900, 3600), 0.08, 0.5), thump(190, 90, 0.06, { click: 0.3 })) },
  'wpn:arrow': { n: 4, v: 0.3, make: () => mix(noise(0.014).bp(2100, 0.8).perc(0.0004, 0.014).gain(1.6), knock(rnd(300, 380), 0.05), osc('sine', rnd(210, 250), 0.17).trem(31, 0.8).perc(0.002, 0.17).gain(0.4)) },
  'wpn:bullet': { n: 4, v: 0.3, make: () => mix(noise(0.03).hp(1600).perc(0.0004, 0.03).gain(1.3), thump(210, 80, 0.08), rnd() < 0.3 ? osc('sine', [rnd(3600, 4400), 1500], 0.22).perc(0.004, 0.22).gain(0.22) : null) },
  'wpn:fire': { n: 4, v: 0.32, make: () => mix(air(0.2, 400, 1500, 400, 0.9, 0.8), sparks(0.22, 80, 0.7), thump(120, 60, 0.11)) },
  'wpn:frost': { n: 4, v: 0.3, make: () => mix(icy(0.2, 2100, 1), clack(1500, 0.03, 0.4), thump(150, 80, 0.07)) },
  'wpn:shadow': { n: 4, v: 0.3, make: () => mix(dark(rnd(230, 300), 90, 0.22, 1), noise(0.1).bp([2400, 700], 1.5).perc(0.002, 0.1).gain(0.6)) },
  'wpn:storm': { n: 3, v: 0.34, make: () => mix(arc(0.16, 1), thump(130, 50, 0.13)) },
  'wpn:spark': { n: 4, v: 0.14, make: () => mix(osc('tri', [rnd(900, 1300), 340], 0.07).perc(0.001, 0.07), noise(0.04).bp(2300, 1.2).perc(0.001, 0.04).gain(0.7)) },
  'wpn:boulder': { n: 3, v: 0.5, reach: 1.3, make: () => mix(boom(62, 0.4, 0.8), clack(260, 0.1), debris(0.5, 420, 0.8)) },
  'wpn:tower': { n: 3, v: 0.5, reach: 1.3, make: () => mix(boom(74, 0.4, 0.8), air(0.3, 600, 1700, 300, 0.7, 0.8), sparks(0.3, 60, 0.6)) },
  'mat:flesh': { n: 5, v: 0.24, make: () => mix(squelch(0.8), thump(rnd(110, 140), 55, 0.1, { click: 0.2 })) },
  'mat:metal': { n: 5, v: 0.24, make: () => mix(plate(rnd(560, 760), rnd(0.12, 0.2)), clang(rnd(1400, 2100), 0.13, 0.35)) },
  'mat:wood': { n: 5, v: 0.24, make: () => mix(knock(rnd(230, 330), 0.09), grains(0.09, 60, () => noise(0.012).bp(rnd(900, 2300), 2).perc(0.0006, 0.012).gain(rnd(0.3, 0.9)))) },
  'mat:stone': { n: 5, v: 0.28, make: () => mix(clack(rnd(260, 420), 0.07), debris(0.22, 620, 0.6)) },
  'mat:bone': { n: 4, v: 0.24, make: () => mix(clack(rnd(820, 1150), 0.045), knock(rnd(560, 760), 0.04, 0.6)) },
  'hit:stone': { n: 3, v: 0.3, make: () => mix(clack(330, 0.08), debris(0.25, 560, 0.7)) },
  hit: { n: 3, v: 0.3, make: () => mix(thump(140, 60, 0.1, { click: 0.6 }), squelch(0.6)) },
  crit: { n: 3, v: 0.62, wet: 0.35, reach: 1.2, make: () => mix(slice(0.12, 1), bite(760, 0.2, 2.2), bite(330, 0.16, 1.4), thump(190, 44, 0.3, { click: 1 }), clang(rnd(1250, 1500), 0.45, 0.9), squelch(0.6).at(0.02)) },
  death: { n: 3, v: 0.5, wet: 0.4, reach: 1.4, make: () => mix(thump(120, 40, 0.34, { click: 0.7 }).at(0.34), noise(0.2).lp(700).perc(0.004, 0.2).at(0.36), plate(480, 0.16, 0.5).at(0.42), plate(710, 0.14, 0.3).at(0.53), dark(240, 70, 0.9, 0.7), noise(0.9, 1).bp([900, 200], 1).perc(0.05, 0.9).gain(0.6)) },
  'creepdeath:wood': { n: 4, v: 0.26, make: () => mix(knock(rnd(180, 240), 0.14), grains(0.24, 70, () => noise(0.014).bp(rnd(700, 2600), 1.6).perc(0.0006, 0.014).gain(rnd(0.3, 1))), leaves(0.3, 0.5), osc('tri', [rnd(420, 520), 170], 0.18).perc(0.02, 0.18).gain(0.5)) },
  'creepdeath:ember': { n: 4, v: 0.26, make: () => mix(osc('saw', (t) => rnd(330, 350) * exp(-t * 4) + 60, 0.26).bp(900, 1.2).perc(0.012, 0.26).gain(1.2), air(0.3, 500, 1700, 400, 0.7, 0.8), sparks(0.35, 60, 0.6)) },
  creepdeath: { n: 4, v: 0.28, make: () => mix(roar(rnd(95, 130), 0.34, 0.8), thump(105, 45, 0.22, { click: 0.5 }).at(0.2)) },
  'death:beast': { n: 2, v: 0.6, wet: 0.5, reach: 1.8, make: () => mix(roar(58, 1.6, 1), thump(80, 28, 0.7, { click: 0.6 }).at(1.15), debris(0.8, 330, 0.6).at(1.15)) },
  collapse: { n: 2, v: 0.85, wet: 0.55, reach: 2, make: () => mix(boom(46, 1.4, 1.1), debris(2.4, 330, 1.3), debris(2.2, 700, 0.7).at(0.15), boom(38, 1.1, 0.8).at(0.75), noise(2.6, 2).lp([600, 90]).perc(0.25, 2.6).gain(2), sparks(1.6, 30, 0.4)) },
  bigcollapse: { v: 1, wet: 0.7, reach: 6, make: () => mix(boom(40, 2.6, 1.3), debris(4.4, 300, 1.4), debris(4, 620, 0.8).at(0.3), [0.7, 1.35, 2.1, 2.9].map((t, i) => boom(42 - i * 3, 1.6, 0.9).at(t)), noise(5, 2).lp([520, 60]).perc(0.6, 5).gain(2.6), glow([110, 165, 220, 330], 4.6, 0.8, 1.6), arc(1.2, 0.3).at(0.5)) },

  // --- missiles leave -----------------------------------------------------------------------------------------------------
  'shot:bullet': { n: 4, v: 0.42, wet: 0.3, reach: 1.3, make: () => mix(gunshot(rnd(0.75, 0.95)), clang(1700, 0.04, 0.3).at(0.13)) },
  'shot:snipe': { n: 1, v: 0.95, wet: 0.7, reach: 4, make: () => mix(gunshot(2.2, 1.2), boom(54, 0.8, 0.8)).echo(0.21, 0.38, 5, 1500) },
  'shot:arrow': { n: 4, v: 0.24, make: () => mix(pluck(rnd(150, 180), 0.13, { bright: 0.2, hold: 0.93 }).gain(1.1), knock(520, 0.03, 0.4), air(0.17, 1200, 3400, 1900, 0.6, 2.2)) },
  'shot:frostarrow': { n: 4, v: 0.27, make: () => mix(pluck(rnd(160, 190), 0.13, { bright: 0.2, hold: 0.93 }), air(0.24, 1500, 4200, 2300, 0.6, 2.2), icy(0.25, 2400, 0.45), chimes(1900, 0.3, 0.16)) },
  'shot:frost': { n: 3, v: 0.23, make: () => mix(air(0.24, 800, 3000, 1500, 0.8, 1.8), chimes(rnd(1300, 1600), 0.35, 0.28), icy(0.15, 2600, 0.3)) },
  'shot:fire': { n: 3, v: 0.27, make: () => mix(air(0.26, 300, 1200, 420, 1, 0.8), sparks(0.26, 60, 0.55), osc('sine', [240, 110], 0.18).perc(0.01, 0.18).gain(0.5)) },
  'shot:shadow': { n: 3, v: 0.25, make: () => mix(dark(rnd(190, 230), rnd(390, 450), 0.26, 0.9), air(0.26, 900, 2300, 1100, 0.5, 2.6)) },
  'shot:creepbolt': { n: 4, v: 0.1, gap: 80, make: () => mix(osc('sine', [rnd(300, 380), rnd(760, 900)], 0.09).perc(0.008, 0.09), air(0.12, 700, 2100, 900, 0.5, 2)) },
  'shot:boulder': { n: 3, v: 0.34, make: () => mix(knock(150, 0.2), osc('saw', (t) => 88 + 26 * sin(t * 60), 0.2).bp(800, 2).perc(0.03, 0.2).gain(0.5), pluck(74, 0.35, { bright: 0.1, hold: 0.95 }).gain(1.2).at(0.12), air(0.4, 180, 620, 240, 0.9).at(0.14)) },
  'shot:feather': { n: 3, v: 0.16, make: () => air(0.22, 700, 1800, 800, 1, 1.6).trem(34, 0.7) },
  'shot:tower': { n: 3, v: 0.42, wet: 0.35, reach: 1.4, make: () => mix(osc('saw', [520, 84], 0.3).lp([3400, 420], 1.6).perc(0.004, 0.3).gain(0.6), air(0.34, 500, 1900, 420, 0.9, 0.8), thump(120, 45, 0.24), sparks(0.3, 50, 0.4)) },
  'shot:fountain': { n: 2, v: 0.4, make: () => mix(osc('saw', [1250, 210], 0.24).lp([6000, 900], 2).perc(0.002, 0.24).gain(0.5), chimes(1500, 0.3, 0.3), splash(0.25, 0.4)) },
  'shot:hammer': { n: 1, v: 0.5, wet: 0.35, reach: 1.4, make: () => mix(air(0.7, 200, 900, 500, 1.2).trem(15, 0.75), arc(0.55, 0.6), clang(420, 0.5, 0.5)) },
  'shot:dagger': { n: 2, v: 0.34, make: () => mix(draw(0.13, 0.7), air(0.3, 1400, 4200, 2200, 0.8, 2.6).trem(26, 0.6), dark(300, 480, 0.24, 0.35)) },

  // --- lines ------------------------------------------------------------------------------------------------------------------
  'line:hook': { v: 0.5, wet: 0.35, reach: 1.5, make: () => mix(chain(0.85, line([0, 26], [0.4, 62], [0.85, 40]), 1.4), air(0.7, 260, 1100, 500, 0.9), clang(760, 0.3, 0.7)) },
  'line:gust': { v: 0.46, wet: 0.4, reach: 1.3, make: () => mix(air(0.95, 260, 1500, 380, 1.3, 1.5), air(0.8, 700, 2700, 900, 0.5, 5).at(0.06), leaves(0.7, 0.3)) },
  'line:flamewave': { v: 0.58, wet: 0.35, reach: 1.4, make: () => mix(fire(1.1, 1.2).gain(line([0, 0], [0.07, 1.4], [1.1, 0])), air(0.8, 200, 1300, 320, 1.2, 0.7), boom(56, 0.6, 0.7)) },
  'line:spikes': { v: 0.55, wet: 0.35, reach: 1.4, make: () => mix(Array.from({ length: 8 }, (_, i) => mix(clack(520 + i * 60, 0.07), noise(0.08).bp([2600, 700], 1).perc(0.001, 0.08).gain(0.7), thump(120, 54, 0.12)).gain(1 - i * 0.07).at(i * 0.062)), boom(54, 0.6, 0.6), debris(0.8, 760, 0.5).at(0.1)) },

  // --- spells and other events ---------------------------------------------------------------------------------------------------
  swoosh: { n: 2, v: 0.42, wet: 0.3, make: () => mix(air(0.3, 300, 1700, 420, 1.1), air(0.3, 700, 2900, 900, 0.7, 2).at(0.16), clang(1300, 0.2, 0.25).at(0.1)) },
  slash: { n: 4, v: 0.46, wet: 0.35, reach: 1.2, make: () => mix(air(0.16, 1100, 4600, 2000, 0.9, 2), slice(0.1, 0.9).at(0.06), clang(rnd(2300, 2900), 0.4, 0.45).at(0.06), thump(170, 60, 0.13).at(0.06)) },
  bash: { n: 2, v: 0.5, make: () => mix(thump(170, 42, 0.26, { click: 1 }).gain(1.4), plate(420, 0.3, 0.7), ring([[1750, 1, 0.5], [1764, 0.9, 0.5], [2630, 0.4, 0.35]], 0.6).gain(0.2)) },
  execute: { v: 0.95, wet: 0.6, reach: 2.4, make: () => mix(draw(0.3, 1), slice(0.16, 1.5).at(0.27), clang(560, 1.2, 1).at(0.28), boom(50, 1.1, 1.3).at(0.28), squelch(1).at(0.3), debris(0.5, 500, 0.4).at(0.34)) },
  hookhit: { v: 0.62, wet: 0.35, reach: 1.5, make: () => mix(squelch(1.4), clang(940, 0.35, 0.8), thump(150, 45, 0.24, { click: 1 }).gain(1.3), chain(0.5, 50, 0.8).at(0.08)) },
  blast: { n: 2, v: 0.68, wet: 0.45, reach: 1.7, make: () => mix(boom(58, 0.8, 1.2), noise(0.35).lp([6500, 500]).perc(0.001, 0.35).gain(1.2), arc(0.5, 0.45), debris(0.6, 520, 0.6)) },
  quake: { n: 2, v: 0.55, wet: 0.35, reach: 1.4, make: () => mix(boom(48, 0.75, 1.3), clack(210, 0.16), debris(0.8, 380, 1)) },
  bigquake: { v: 1, wet: 0.65, reach: 3, make: () => mix(boom(40, 1.9, 1.6), [0.12, 0.27, 0.45].map((t) => boom(46, 0.9, 0.8).at(t)), debris(2.2, 320, 1.4), clack(170, 0.3, 1.2), noise(1.8, 2).lp([380, 60]).trem(17, 0.5).perc(0.05, 1.8).gain(2.4)) },
  mortar: { n: 2, v: 0.5, wet: 0.35, reach: 1.4, make: () => mix([0, 0.055, 0.12, 0.17, 0.25].map((t) => mix(noise(0.09).lp([5200, 700]).perc(0.0008, 0.09), thump(160, 60, 0.12)).gain(rnd(0.5, 1)).at(t)), debris(0.4, 600, 0.5)) },
  blink: { n: 2, v: 0.42, wet: 0.35, make: () => mix(noise(0.22).bp([500, 4200], 1.8).perc(0.19, 0.22).gain(1.2), osc('sine', [300, 1500], 0.22).gain(line([0, 0], [0.2, 0.6], [0.22, 0])), thump(260, 70, 0.14, { click: 0.6 }).at(0.21), chimes(1700, 0.4, 0.3).at(0.21)) },
  volley: { v: 0.46, wet: 0.3, reach: 1.3, make: () => mix(Array.from({ length: 7 }, (_, i) => mix(pluck(rnd(150, 200), 0.12, { bright: 0.2, hold: 0.93 }), air(0.22, 1400, 3800, 2000, 0.6, 2.2)).gain(rnd(0.6, 1)).at(i * 0.021)), chimes(2100, 0.3, 0.12)) },
  ice: { n: 2, v: 0.58, wet: 0.45, reach: 1.4, make: () => mix(icy(0.9, 1500, 1.3), boom(70, 0.5, 0.7), chimes(1050, 0.9, 0.4), noise(0.5).hp([5200, 1800]).perc(0.002, 0.5).gain(0.7)) },
  icicle: { n: 4, v: 0.3, wet: 0.35, make: () => mix(air(0.16, 2900, 2100, 900, 0.7, 2.4), icy(0.4, rnd(1700, 2300), 1).at(0.12), thump(150, 60, 0.12).at(0.12)) },
  fireblast: { v: 0.72, wet: 0.45, reach: 1.7, make: () => mix(boom(56, 0.9, 1.1), fire(1.5, 1.3).gain(line([0, 0], [0.04, 1.7], [0.5, 0.9], [1.5, 0])), air(0.7, 220, 1500, 300, 1.1, 0.7)) },
  zap: { v: 0.95, wet: 0.65, reach: 2.4, make: () => mix(noise(0.04).perc(0.0003, 0.04).gain(2), arc(0.9, 1.1), osc('saw', [1700, 58], 0.5).lp([7000, 500]).perc(0.001, 0.5).gain(0.7), boom(44, 1.6, 1.4).at(0.02), noise(1.7, 2).lp([700, 70]).trem(11, 0.5).perc(0.04, 1.7).gain(1.8)) },
  chain: { n: 3, v: 0.36, wet: 0.3, make: () => mix(arc(0.26, 1), osc('saw', [2300, 420], 0.12).perc(0.001, 0.12).gain(0.3), thump(140, 60, 0.1)) },
  hex: { v: 0.5, wet: 0.3, make: () => mix(osc('sine', (t) => 950 * exp(-t * 5.2) + 170, 0.32).perc(0.01, 0.34).gain(0.8), noise(0.18).lp(1200).perc(0.004, 0.18).at(0.28), [0.42, 0.64].map((t, i) => osc('saw', (x) => (i ? 118 : 104) + 26 * sin(x * 24), 0.17).bp(line([0, 420], [0.09, 950], [0.17, 520]), 2.6).trem(46, 0.75).perc(0.02, 0.19).gain(2.4).at(t))) },
  leech: { v: 0.34, wet: 0.35, make: () => mix(dark(120, 330, 1.7, 0.8), osc('sine', [260, 620], 1.7).trem(7, 0.7).gain(line([0, 0], [0.25, 0.6], [1.7, 0])), noise(1.7).bp([700, 2300], 4).trem(7, 0.8).gain(line([0, 0], [0.3, 0.9], [1.7, 0]))) },
  holy: { v: 0.52, wet: 0.6, reach: 1.4, make: () => mix(glow([392, 494, 587, 784, 988], 1.7, 1, 0.06), ring(tones(BELL, 784, 1.9, { bright: 0.72 }), 2).gain(0.2), chimes(1568, 1, 0.3).at(0.05), air(0.6, 500, 2400, 900, 0.4)) },
  shield: { v: 0.45, wet: 0.45, reach: 1.2, make: () => mix(ring(tones(PLATE, 392, 1.3, { bright: 0.72 }), 1.4).gain(0.4), glow([392, 587, 880], 1, 0.6, 0.02), air(0.4, 400, 1500, 600, 0.5)) },
  wind: { v: 0.42, wet: 0.4, reach: 1.3, make: () => mix(air(2.4, 220, 1000, 320, 1.4, 1.6).trem(3.4, 0.5), air(2.2, 600, 2100, 700, 0.5, 6).trem(3.4, 0.6).at(0.1), leaves(1.8, 0.3)) },

  // --- casting ------------------------------------------------------------------------------------------------------------------------
  ...Object.fromEntries(Object.entries(CASTS).map(([id, [el, p]]) => [`cast:${id}`, { v: 0.32, wet: 0.3, make: () => ELEMENTS[el](p) }])),
  cast: { v: 0.28, wet: 0.3, make: () => ELEMENTS.hex(1) },
  'cast:warlords_taunt': { v: 0.72, wet: 0.5, reach: 1.6, make: () => mix(roar(78, 1.15, 1.2), brass(98, 1.1, 0.7), drum(56, 0.8, 0.9)) },
  'cast:war_cry': { v: 0.58, wet: 0.5, reach: 1.5, make: () => mix(brass(147, 0.9, 1), brass(220, 0.9, 0.8).at(0.04), brass(294, 0.85, 0.6).at(0.08), drum(60, 0.8, 1), roar(120, 0.6, 0.4)) },
  'cast:gods_might': { v: 0.9, wet: 0.6, reach: 2.2, make: () => mix(noise(0.55).bp([300, 3200], 1).perc(0.5, 0.55).gain(1), [[110, 0.5], [165, 0.53], [220, 0.56], [330, 0.6]].map(([f, t]) => brass(f, 1.6, 1.1, 0.04, 1.3).at(t)), boom(44, 1.6, 1.3).at(0.5), drum(54, 1.1, 1.1).at(0.5), arc(0.9, 0.35).at(0.5), glow([220, 330, 440], 1.8, 0.6, 0.1).at(0.5)) },
  'cast:echo_slam': { v: 0.7, wet: 0.5, reach: 1.8, make: () => mix(roar(66, 0.7, 1), debris(0.5, 300, 0.8), osc('saw', [40, 82], 0.5).lp(420).gain(line([0, 0], [0.45, 1], [0.5, 0]))) },
  'cast:omnislash': { v: 0.75, wet: 0.5, reach: 2, make: () => mix(draw(0.4, 1.1), air(0.5, 600, 4800, 1500, 1, 1.6), brass(294, 0.9, 0.5).at(0.32), drum(70, 0.6, 1).at(0.34), clang(2350, 1.1, 0.5).at(0.36)) },
  'cast:assassinate': { v: 0.4, wet: 0.3, make: () => mix(clang(1700, 0.06, 0.8), clang(2500, 0.05, 0.8).at(0.09), knock(380, 0.06, 0.8).at(0.16)) },
  aim: { v: 0.36, wet: 0.3, reach: 1.6, make: () => mix(clang(1500, 0.06, 0.8), clang(2300, 0.05, 0.7).at(0.12), osc('sine', [420, 1250], 1.4).trem(9, 0.4).gain(line([0, 0], [0.3, 0.25], [1.3, 0.5], [1.4, 0])).at(0.15), noise(1.4).bp([1100, 3600], 6).gain(line([0, 0], [1.3, 0.7], [1.4, 0])).at(0.15)) },
  'cast:blizzard': { v: 0.62, wet: 0.6, reach: 2, make: () => mix(air(2.6, 420, 1900, 520, 1.3, 1.4).trem(2.7, 0.45), air(2.4, 900, 3600, 1300, 0.6, 5).trem(3.1, 0.5), icy(2, 1600, 0.6), glow([220, 330, 494], 2.2, 0.4, 0.5)) },
  'cast:soulfire_bolt': { v: 0.5, wet: 0.4, reach: 1.5, make: () => mix(noise(0.4).bp([300, 3800], 1).perc(0.36, 0.4), arc(0.4, 0.5), ELEMENTS.fire(1.2)) },
  'cast:finger_of_doom': { v: 0.55, wet: 0.5, reach: 1.6, make: () => mix(dark(70, 210, 0.45, 1.3), noise(0.42).bp([200, 2400], 1.2).perc(0.38, 0.42), arc(0.4, 0.4)) },
  'cast:guardian_angel': { v: 0.85, wet: 0.8, reach: 3, make: () => mix(glow([294, 440, 554, 659, 880, 1109], 3, 1.2, 0.35), [0, 0.11, 0.22, 0.33, 0.44].map((t, i) => ring(tones(BELL, [587, 740, 880, 1109, 1175][i], 2, { bright: 0.7 }), 2.1).gain(0.2).at(t)), air(1.4, 400, 2600, 800, 0.6), brass(294, 1.4, 0.35, 0.2).at(0.1)) },
  'cast:headsman': { v: 0.4, make: () => mix(draw(0.28, 1), roar(88, 0.4, 0.6)) },
  'cast:devour': { v: 0.6, wet: 0.35, reach: 1.3, make: () => mix(roar(62, 0.6, 1), [0.55, 1.05, 1.6, 2.15, 2.6].map((t) => mix(squelch(1.2), clack(rnd(620, 900), 0.05, 0.6), roar(rnd(64, 82), 0.3, 0.5)).at(t))) },

  // --- items, runes, growing stronger ----------------------------------------------------------------------------------------------------
  item: { v: 0.3, wet: 0.3, make: () => mix(chimes(880, 0.5, 0.6), air(0.25, 600, 2200, 1000, 0.5)) },
  'item:potion': { v: 0.36, make: () => mix(knock(900, 0.03, 0.5), gulp(1).at(0.08), glow([523, 784], 0.7, 0.3).at(0.35)) },
  'item:tango': { v: 0.32, make: () => mix(leaves(0.35, 1), [0.12, 0.3, 0.46].map((t) => noise(0.06).bp(rnd(1200, 2100), 1).perc(0.006, 0.06).gain(1.2).at(t))) },
  'item:ward': { v: 0.36, make: () => mix(knock(190, 0.16), thump(120, 60, 0.14, { click: 0.6 }), chimes(1175, 0.7, 0.25).at(0.1)) },
  'item:boots': { v: 0.34, make: () => mix(air(0.45, 400, 2600, 900, 1), chimes(1047, 0.4, 0.3)) },
  'item:horn': { v: 0.5, wet: 0.5, reach: 1.4, make: () => mix(brass(196, 0.9, 1), brass(294, 0.9, 0.7).at(0.03), glow([392, 587], 0.9, 0.3)) },
  rune: { v: 0.42, wet: 0.45, make: () => mix(chimes(659, 1, 0.8), glow([330, 494, 659, 988], 1.1, 0.6, 0.03), air(0.5, 500, 3000, 1200, 0.5)) },
  level: { v: 0.6, wet: 0.5, make: () => mix(noise(0.45).hp([2200, 7000]).perc(0.42, 0.45).gain(0.35), [523, 659, 784, 1047, 1319].map((f, i) => pluck(f, 0.9, { bright: 0.7 }).gain(0.6).at(i * 0.055)), glow([523, 659, 784, 1047], 1.4, 0.8, 0.12).at(0.2), ring(tones(BELL, 1047, 1.5, { bright: 0.7 }), 1.6).gain(0.16).at(0.26), drum(66, 0.6, 0.6).at(0.24)) },
  aegis: { v: 0.7, wet: 0.7, reach: 2, make: () => mix(glow([262, 392, 523, 659, 784], 3, 1, 1.2), ring(tones(BELL, 523, 2.6), 2.8).gain(0.3), noise(2.4).bp([500, 4200], 1).perc(2.2, 2.4).gain(0.4)) },
  respawn: { v: 0.5, wet: 0.6, make: () => mix(noise(0.7).bp([600, 4200], 1.2).perc(0.64, 0.7).gain(0.7), glow([294, 440, 587, 740, 880], 1.8, 1, 0.25).at(0.4), [587, 880, 1175].map((f, i) => ring(tones(BELL, f, 1.3), 1.4).gain(0.16).at(0.6 + i * 0.08))) },

  // --- steps of your own hero ---------------------------------------------------------------------------------------------------------------
  'step:grass': { n: 5, v: 0.045, gap: 120, make: () => mix(noise(0.07, 1).bp(rnd(700, 1100), 0.7).perc(0.012, 0.07), leaves(0.07, 0.4)) },
  'step:stone': { n: 5, v: 0.05, gap: 120, make: () => mix(clack(rnd(420, 560), 0.025, 0.7), thump(140, 80, 0.05, { click: 0.4 }), noise(0.05).bp(2600, 1).perc(0.008, 0.05).gain(0.2)) },
  'step:water': { n: 5, v: 0.08, gap: 120, make: () => splash(rnd(0.16, 0.22), 1) },

  // --- interface -------------------------------------------------------------------------------------------------------------------------------
  order: { n: 3, v: 0.1, make: () => mix(knock(rnd(640, 700), 0.035), osc('sine', [520, 380], 0.05).perc(0.002, 0.05).gain(0.4)) },
  click: { n: 2, v: 0.2, make: () => mix(knock(540, 0.05), ring([[2350, 0.3, 0.05]], 0.06)) },
  buy: { n: 2, v: 0.38, make: () => mix(coins(7, 1), knock(330, 0.05, 0.4), thump(160, 90, 0.07, { click: 0.2 }).gain(0.5)) },
  sell: { n: 2, v: 0.34, make: () => mix(coins(5, 1), air(0.2, 500, 1500, 700, 0.3)) },
  gold: { n: 4, v: 0.22, gap: 40, make: () => coins(2, 1) },
  error: { v: 0.26, make: () => mix([0, 0.1].map((t) => mix(osc('square', 146, 0.08).lp(900).perc(0.004, 0.08), knock(180, 0.06, 0.6)).at(t))) },
  ping: { v: 0.5, wet: 0.3, make: () => mix(ring(tones(BELL, 988, 1, { bright: 0.62 }), 1.1).gain(0.5), ring(tones(BELL, 1319, 1.2, { bright: 0.62 }), 1.3).gain(0.5).at(0.13)) },
  learn: { v: 0.34, wet: 0.2, make: () => mix(noise(0.16).bp([1500, 4200], 1).perc(0.09, 0.16).gain(0.6), chimes(784, 0.6, 0.7).at(0.07)) },
  chat: { v: 0.2, make: () => mix(osc('sine', [740, 990], 0.06).perc(0.004, 0.06), osc('sine', [990, 1180], 0.08).perc(0.004, 0.08).at(0.07)) },

  // --- news of the match ---------------------------------------------------------------------------------------------------------------------------
  announce: { v: 0.62, wet: 0.5, make: () => mix(noise(0.5).bp([300, 2600], 0.9).perc(0.46, 0.5).gain(0.7), boom(48, 1.3, 1.1).at(0.46), drum(58, 1, 1).at(0.46), brass(73.4, 1.4, 0.8, 0.05, 0.8).at(0.46)) },
  kill: { v: 0.66, wet: 0.45, make: () => mix(drum(64, 0.9, 1.2), brass(147, 0.9, 1), brass(220, 0.9, 0.8), brass(294, 1.1, 0.9).at(0.14), brass(440, 1, 0.5).at(0.14), drum(72, 0.7, 0.9).at(0.14), coins(5, 0.5).at(0.2)) },
  allydeath: { v: 0.44, wet: 0.6, make: () => mix(ring(tones(BELL, 196, 2.6, { bright: 0.68 }), 2.7).gain(0.6), brass(98, 1.1, 0.5, 0.18, 0.5), drum(48, 1, 0.7)) },
  enemydeath: { v: 0.4, wet: 0.45, make: () => mix(drum(60, 0.8, 1), brass(220, 0.6, 0.6), brass(330, 0.7, 0.5).at(0.1)) },
  first: { v: 0.85, wet: 0.6, make: () => mix([0, 0.13, 0.26, 0.36, 0.44].map((t, i) => drum(58 + i * 3, 0.6, 0.6 + i * 0.12).at(t)), [[147, 0.52], [220, 0.52], [294, 0.54], [349, 0.56], [440, 0.6]].map(([f, t]) => brass(f, 1.7, 0.9, 0.05, 1.2).at(t)), boom(46, 1.6, 1).at(0.52), clang(1200, 1.4, 0.3).at(0.52)) },
  horn: { v: 0.8, wet: 0.8, make: () => mix(brass(110, 2.4, 1, 0.3, 0.75), brass(165, 2.3, 0.9, 0.35, 0.75).at(0.05), brass(220, 2.2, 0.5, 0.4, 0.8).at(0.1), brass(146.8, 2.6, 1, 0.12, 0.9).at(2), brass(220, 2.5, 1, 0.14, 0.9).at(2), brass(293.7, 2.4, 0.7, 0.2, 0.9).at(2.05), drum(50, 1.4, 1).at(2)) },
  tower: { v: 0.7, wet: 0.5, make: () => mix(drum(56, 1, 1.1), [[196, 0], [247, 0.03], [294, 0.06], [392, 0.1]].map(([f, t]) => brass(f, 1.3, 0.9).at(t)), drum(64, 0.7, 0.9).at(0.32), drum(70, 0.8, 0.9).at(0.46)) },
  towerlost: { v: 0.7, wet: 0.6, make: () => mix(drum(50, 1.2, 1.1), [[196, 0], [233, 0.02], [147, 0.05]].map(([f, t]) => brass(f, 1.6, 0.9, 0.08, 0.7).at(t)), ring(tones(BELL, 147, 2.4), 2.5).gain(0.4)) },
  warning: { v: 0.6, wet: 0.5, make: () => mix(brass(220, 0.42, 1), brass(330, 0.42, 0.8), brass(220, 0.7, 1).at(0.5), brass(330, 0.7, 0.8).at(0.5)) },
};

/** Voices of birds and animals for the surroundings: single calls, thrown in at random. */
export const CALLS = {
  'bird:day': { n: 6, v: 0.13, wet: 0.7, make: () => {
    const f = rnd(2300, 4300);
    const sing = pick([
      () => mix(Array.from({ length: 5 }, (_, i) => osc('sine', [f * 1.2, f * 0.86], 0.07).perc(0.012, 0.08).at(i * 0.115))),
      () => mix(osc('sine', (t) => f * (1 + 0.08 * sin(t * 190)), 0.42).gain(line([0, 0], [0.05, 1], [0.32, 0.8], [0.42, 0])), osc('sine', [f * 0.8, f * 1.1], 0.1).perc(0.02, 0.1).at(0.5)),
      () => mix([1, 1.19, 0.94, 1.33].map((k, i) => osc('sine', [f * k, f * k * 0.93], 0.11).perc(0.02, 0.12).at(i * 0.15))),
      () => mix(osc('sine', [f * 0.62, f * 0.6], 0.2).fade(0.03, 0.06), osc('sine', [f * 0.5, f * 0.49], 0.3).fade(0.03, 0.1).at(0.24)),
    ]);
    return sing().gain(0.6);
  } },
  'bird:owl': { n: 3, v: 0.12, wet: 0.9, make: () => mix([[0, 0.3], [0.5, 0.14], [0.68, 0.5]].map(([t, d]) => mix(osc('sine', [410, 372], d), osc('sine', [820, 744], d).gain(0.12), noise(d).bp(400, 3).gain(0.12)).fade(0.05, 0.1).at(t))) },
  'bird:crow': { n: 4, v: 0.12, wet: 0.8, make: () => mix(Array.from({ length: 1 + (rnd() * 3 | 0) }, (_, i) => mix(osc('saw', (t) => 560 - 330 * t, 0.26), osc('saw', (t) => 581 - 340 * t, 0.26), noise(0.26).gain(0.5)).bp(line([0, 1100], [0.08, 1700], [0.26, 1000]), 1.6).trem(71, 0.6).gain(line([0, 0], [0.03, 1], [0.18, 0.7], [0.26, 0])).at(i * 0.42))) },
  'bird:whisper': { n: 4, v: 0.09, wet: 1, make: () => noise(1.5).bp(line([0, 900], [0.3, rnd(1500, 2600)], [0.7, rnd(700, 1200)], [1.1, rnd(1800, 3000)], [1.5, 900]), 5).trem(rnd(5, 9), 0.7).gain(line([0, 0], [0.4, 1], [1, 0.8], [1.5, 0])) },
  'bird:frog': { n: 4, v: 0.08, wet: 0.5, make: () => mix(Array.from({ length: 2 + (rnd() * 3 | 0) }, (_, i) => osc('saw', (x) => 122 + 22 * sin(x * 30), 0.13).bp(line([0, 520], [0.06, 1050], [0.13, 600]), 3).trem(52, 0.75).perc(0.02, 0.15).at(i * rnd(0.2, 0.26)))) },
};

/** Sounds that start softly and go on until somebody stops them, as loops of one channel. */
export const DRONES = {
  'loop:fire': { v: 0.1, dur: 4, make: (d) => fire(d, 0.9) },
};

/** Does anybody know this name? cast:unknown falls back to cast, and so on. */
export const recipe = (name) => EFFECTS[name] ?? CALLS[name] ?? DRONES[name] ?? null;
export { Clip };
