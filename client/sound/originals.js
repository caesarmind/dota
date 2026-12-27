// Everything one hears from the ten heroes of shared/originals.js: spells, missiles, voices, and what they say.
import { BELL, PLATE, fire, grains, line, mix, noise, osc, pluck, ring, rnd, thump, tones } from './dsp.js';
import { air, arc, bite, boom, brass, chimes, clack, clang, dark, debris, draw, drum, glow, gulp, knock, leaves, roar, slice, sparks, splash, squelch } from './parts.js';

const { sin, exp, min } = Math;

/** The lid of a copper pot. */
const lid = (f, g = 1) => mix(ring(tones(PLATE, f, 0.24, { bright: 0.82 }), 0.3).gain(0.5), knock(f * 0.55, 0.04, 0.5)).gain(g);
/** Steam forced through a spout. */
const whistle = (t, f0, f1, g = 1) => {
  const f = (x) => f0 + (f1 - f0) * min(1, (x / t) * 1.4) + 26 * sin(x * 74);
  return mix(osc('sine', f, t), osc('sine', (x) => f(x) * 2.01, t).gain(0.22), noise(t).hp(3200).gain(0.4)).gain(line([0, 0], [t * 0.4, 0.55], [t * 0.85, 1], [t, 0])).gain(g);
};
const bubbles = (t, rate, g = 1) => grains(t, rate, () => osc('sine', [rnd(170, 420), rnd(430, 950)], 0.055).perc(0.02, 0.055).gain(rnd(0.3, 1))).gain(g);
const boing = (f0, f1, t, g = 1) => osc('tri', (x) => f0 + (f1 - f0) * (x / t) + 70 * sin(x * 95) * exp(-x * 7), t).perc(0.005, t).gain(g);
/** A thin ring of metal. */
const hoop = (f, t, g = 1) => ring([[f, 1, t], [f * 1.004, 0.8, t], [f * 2.76, 0.5, t * 0.6], [f * 5.4, 0.26, t * 0.4]], t * 1.2).gain(0.42 * g);
const shells = (t, rate, g = 1) => grains(t, rate, () => clack(rnd(900, 2300), 0.03, rnd(0.3, 1))).gain(g);
/** A breath through a long tube. */
const puff = (t, g = 1) => mix(noise(t).bp([900, 2700], 2.2).perc(0.012, t).gain(1.4), osc('sine', [260, 170], t * 0.8).perc(0.004, t * 0.8).gain(0.6)).gain(g);
const flames = (t, g = 1) => fire(t, 1.2).gain(line([0, 0], [0.04, 1.5], [t, 0])).gain(g);

export const ORIGINAL_SOUNDS = {
  // --- the gesture before the spell -------------------------------------------------------------------------------------
  'cast:buried_pot': { v: 0.26, make: () => mix(lid(640), lid(880, 0.5).at(0.09), knock(240, 0.1, 0.8).at(0.02)) },
  'cast:sticky_stew': { v: 0.34, wet: 0.25, make: () => mix(lid(520, 0.6), squelch(1.2).at(0.05), air(0.36, 300, 1200, 400, 0.8)) },
  'cast:boil_over': { v: 0.5, wet: 0.4, reach: 1.5, make: () => mix(whistle(0.5, 900, 2500), bubbles(0.5, 60, 0.6)) },
  'cast:dinner_is_served': { v: 0.62, wet: 0.55, reach: 2.2, make: () => mix([0, 0.16, 0.32].map((t) => mix(ring(tones(BELL, 1175, 0.9, { bright: 0.75 }), 1).gain(0.4), clang(1900, 0.12, 0.4)).at(t)), lid(300, 1).at(0.5), bubbles(0.7, 40, 0.5).at(0.45)) },
  'cast:spore_ring': { v: 0.3, wet: 0.35, make: () => mix(noise(0.3, 1).bp([700, 1900], 0.8).perc(0.03, 0.3), glow([330, 494, 659], 0.6, 0.6), leaves(0.3, 0.4)) },
  'cast:dormancy': { v: 0.34, wet: 0.5, make: () => mix(glow([196, 294, 370, 494], 1.3, 0.9, 0.2), noise(0.9, 1).bp([900, 300], 1).perc(0.3, 0.9).gain(0.6)) },
  'cast:back_to_the_soil': { v: 0.55, wet: 0.6, reach: 1.6, make: () => mix(ring(tones(BELL, 147, 1.6, { bright: 0.72 }), 1.8).gain(0.5), dark(120, 60, 0.9, 0.9), debris(0.6, 300, 0.6)) },
  'cast:firecracker': { v: 0.34, wet: 0.25, make: () => mix(noise(0.18).hp([2500, 6500]).perc(0.05, 0.18).gain(1.2), sparks(0.4, 90, 0.8).at(0.1), air(0.2, 400, 1600, 600, 0.5)) },
  'cast:treacle': { v: 0.32, make: () => mix(gulp(0.9), air(0.25, 300, 1000, 400, 0.6)) },
  'cast:pep_pie': { v: 0.32, wet: 0.3, make: () => mix(chimes(784, 0.6, 0.8), knock(420, 0.05, 0.5), glow([392, 523, 659], 0.7, 0.5)) },
  'cast:skipping_spark': { n: 2, v: 0.26, make: () => mix(arc(0.22, 1), air(0.2, 900, 3000, 1400, 0.4)) },
  'cast:sky_needle': { v: 0.34, wet: 0.35, make: () => mix(arc(0.3, 0.8), osc('sine', [500, 2400], 0.25).perc(0.2, 0.25).gain(0.3), boom(60, 0.4, 0.4)) },
  'cast:whole_sky': { v: 0.7, wet: 0.7, reach: 3, make: () => mix(noise(1.6, 2).lp([500, 90]).trem(9, 0.5).perc(0.3, 1.6).gain(2), arc(0.9, 0.8), brass(110, 1.2, 0.5, 0.2)) },
  'cast:hot_wax': { v: 0.34, wet: 0.3, make: () => mix(air(0.34, 260, 1500, 420, 1.1, 0.8), sparks(0.4, 70, 0.6), squelch(0.6)) },
  'cast:brine_jet': { v: 0.38, wet: 0.3, make: () => mix(roar(82, 0.3, 0.7), splash(0.4, 1).at(0.08), bubbles(0.3, 50, 0.6)) },
  'cast:claw_sweep': { v: 0.34, make: () => mix(clack(720, 0.05, 1), clack(620, 0.05, 1).at(0.07), air(0.3, 250, 1100, 350, 0.9).at(0.05)) },
  'cast:undertow': { v: 0.66, wet: 0.6, reach: 2.2, make: () => mix(brass(87, 1.1, 1, 0.12, 0.7), brass(131, 1, 0.5, 0.16, 0.7), noise(1.1, 1).bp([250, 900], 0.7).perc(0.9, 1.1).gain(1.2)) },
  'cast:ink_cloud': { v: 0.34, wet: 0.25, make: () => mix(squelch(1), air(0.3, 300, 900, 250, 0.9), bubbles(0.3, 40, 0.5)) },
  'cast:tongue_snatch': { v: 0.3, make: () => mix(osc('sine', [260, 1500], 0.1).perc(0.02, 0.1), air(0.16, 900, 3000, 1400, 0.7)) },
  'cast:poison_darts': { v: 0.26, make: () => mix(bubbles(0.5, 30, 0.9), noise(0.3, 1).bp(900, 1).perc(0.05, 0.3)) },
  'cast:nettle_patch': { v: 0.42, wet: 0.35, reach: 1.2, make: () => mix(leaves(0.7, 1.2), grains(0.5, 26, () => knock(rnd(500, 1100), 0.03, rnd(0.3, 1))), air(0.5, 300, 1100, 500, 0.5)) },
  'cast:deep_thorn': { v: 0.42, wet: 0.35, make: () => mix(osc('saw', [90, 320], 0.3).lp(900).perc(0.26, 0.3).gain(0.5), draw(0.25, 0.7), leaves(0.3, 0.6)) },
  'cast:ground_pound': { v: 0.36, make: () => mix(roar(90, 0.35, 0.9), air(0.3, 200, 800, 300, 0.8)) },
  'cast:frenzy': { v: 0.46, wet: 0.35, reach: 1.2, make: () => mix(roar(118, 0.45, 1.1), [0.1, 0.22, 0.34].map((t) => slice(0.06, 0.7).at(t))) },
  'cast:too_angry': { v: 0.74, wet: 0.5, reach: 1.8, make: () => mix(roar(74, 1.1, 1.3), roar(111, 0.8, 0.6).at(0.15), drum(60, 0.8, 0.8)) },
  'cast:lucent_beam': { v: 0.32, wet: 0.5, make: () => mix(chimes(880, 0.5, 0.7), air(0.35, 900, 2600, 1400, 0.5)) },
  'cast:curtain_call': { v: 0.6, wet: 0.7, reach: 1.8, make: () => mix(glow([147, 220, 294, 440], 1.6, 1, 0.3), dark(220, 110, 1.2, 0.7), air(1, 300, 1200, 500, 0.5)) },

  // --- missiles ---------------------------------------------------------------------------------------------------------------
  'shot:ember': { n: 3, v: 0.22, make: () => mix(air(0.22, 350, 1400, 500, 1, 0.9), sparks(0.2, 60, 0.5)) },
  'shot:spore': { n: 3, v: 0.22, make: () => mix(noise(0.14, 1).bp([500, 1500], 1.2).perc(0.02, 0.14), osc('sine', [420, 760], 0.14).perc(0.02, 0.14).gain(0.5)) },
  'shot:spark': { n: 4, v: 0.25, make: () => mix(arc(0.13, 0.9), osc('tri', [1400, 500], 0.08).perc(0.001, 0.08).gain(0.4)) },
  'shot:thorn': { n: 4, v: 0.24, make: () => mix(puff(rnd(0.08, 0.1)), air(0.14, 1500, 3600, 2200, 0.4, 2.4)) },
  'shot:poisondart': { n: 4, v: 0.26, make: () => mix(puff(rnd(0.08, 0.1)), bubbles(0.2, 40, 0.5)) },
  'shot:hoop': { n: 4, v: 0.2, make: () => mix(hoop(rnd(900, 1200), 0.35, 0.8), air(0.2, 800, 2400, 1200, 0.7, 2).trem(30, 0.5)) },
  'shot:cracker': { n: 2, v: 0.44, reach: 1.2, make: () => mix(noise(0.5).hp([1200, 4200]).perc(0.02, 0.5).gain(0.8), air(0.5, 400, 2200, 900, 0.9).trem(38, 0.4), sparks(0.5, 70, 0.5)) },
  'shot:treacle': { v: 0.3, make: () => air(0.5, 200, 800, 300, 1).trem(9, 0.6) },
  'shot:wax': { n: 2, v: 0.38, make: () => mix(air(0.4, 250, 1200, 400, 1, 0.8), fire(0.45, 0.8)) },
  'shot:brine': { n: 2, v: 0.44, make: () => mix(noise(0.45, 1).bp([1800, 700], 0.8).perc(0.02, 0.45).gain(1.1), splash(0.4, 0.8)) },
  'shot:bigthorn': { v: 0.5, wet: 0.35, reach: 1.3, make: () => mix(puff(0.13, 1.2), pluck(98, 0.3, { bright: 0.2, hold: 0.95 }), air(0.35, 1200, 3800, 1900, 0.7, 2.2)) },
  'wpn:hoop': { n: 5, v: 0.3, make: () => mix(hoop(rnd(800, 1150), 0.3, 1), thump(170, 70, 0.08), bite(700, 0.04, 0.5)) },
  'wpn:spore': { n: 3, v: 0.24, make: () => mix(noise(0.12, 1).bp([1200, 400], 1).perc(0.002, 0.12), osc('sine', [520, 240], 0.1).perc(0.004, 0.1).gain(0.5)) },

  // --- what happens then --------------------------------------------------------------------------------------------------------
  leap: { n: 2, v: 0.3, make: () => mix(air(0.35, 300, 1500, 500, 1), thump(130, 60, 0.1, { click: 0.4 })) },
  dig: { n: 3, v: 0.3, make: () => mix(grains(0.3, 40, () => noise(0.04, 1).bp(rnd(300, 900), 1).perc(0.004, 0.04)), clack(240, 0.06, 0.6), lid(560, 0.3).at(0.12)) },
  fuse: { v: 0.42, reach: 1.3, make: () => mix(noise(0.9).hp(2600).trem(31, 0.7).gain(line([0, 0], [0.05, 0.8], [0.85, 1], [0.9, 0])), sparks(0.9, 90, 0.8), osc('sine', [600, 1500], 0.9).gain(line([0, 0], [0.8, 0.14], [0.9, 0]))) },
  potblast: { n: 3, v: 0.8, wet: 0.5, reach: 2, make: () => mix(boom(54, 1, 1.3), noise(0.4).lp([7000, 500]).perc(0.001, 0.4).gain(1.4), lid(420, 0.7), clang(900, 0.4, 0.4), debris(0.9, 480, 0.8), sparks(0.7, 50, 0.4)) },
  bigblast: { v: 1, wet: 0.65, reach: 3, make: () => mix(boom(42, 2, 1.6), boom(50, 1, 1).at(0.12), noise(0.7).lp([6500, 300]).perc(0.002, 0.7).gain(1.4), flames(1.4, 1), debris(1.8, 380, 1.2), ring(tones(BELL, 220, 1.6), 1.8).gain(0.25)) },
  splat: { n: 3, v: 0.46, wet: 0.2, make: () => mix(squelch(1.5), thump(130, 50, 0.16).gain(0.8), noise(0.2, 1).lp([1300, 300]).perc(0.004, 0.2), bubbles(0.6, 22, 0.7).at(0.1)) },
  boil: { v: 0.6, wet: 0.4, reach: 1.6, make: () => mix(noise(0.9).hp([1200, 4200]).perc(0.02, 0.9).gain(0.9), whistle(0.5, 1700, 2900, 0.5), boom(62, 0.5, 0.9)) },
  spores: { n: 2, v: 0.46, wet: 0.4, reach: 1.2, make: () => mix(noise(0.5, 1).bp([400, 2000], 0.8).perc(0.02, 0.5), glow([294, 440, 587, 880], 1, 0.7, 0.04), grains(0.7, 30, () => osc('sine', rnd(1200, 2800), 0.05).perc(0.01, 0.05).gain(rnd(0.1, 0.35)))) },
  dormant: { v: 0.4, wet: 0.5, make: () => mix(glow([196, 294, 392, 587], 1.6, 1, 0.25), air(1, 500, 300, 200, 0.5)) },
  roots: { v: 0.5, wet: 0.35, make: () => mix(osc('saw', (t) => 70 + 30 * sin(t * 23) + 20 * sin(t * 57), 0.9).bp(520, 3).trem(27, 0.7).gain(line([0, 0], [0.1, 1.4], [0.7, 1], [0.9, 0])), debris(0.9, 320, 0.8), leaves(0.6, 0.5)) },
  grave: { v: 0.8, wet: 0.6, reach: 1.8, make: () => mix(boom(46, 1.2, 1.3), ring(tones(BELL, 110, 2, { bright: 0.72 }), 2.2).gain(0.5), dark(200, 50, 0.9, 1), debris(1, 360, 1)) },
  crackers: { n: 2, v: 0.62, wet: 0.35, reach: 1.5, make: () => mix(Array.from({ length: 9 }, (_, i) => mix(noise(0.05).lp([9000, 1500]).perc(0.0004, 0.05).gain(1.5), thump(rnd(160, 240), 80, 0.06)).gain(rnd(0.5, 1)).at(i * 0.052 + rnd(0, 0.02))), sparks(0.7, 60, 0.5)) },
  treacle: { n: 2, v: 0.5, wet: 0.3, make: () => mix(clack(760, 0.05, 1), grains(0.2, 60, () => clack(rnd(900, 2200), 0.03, rnd(0.3, 0.9))), squelch(1.3).at(0.03), air(0.4, 300, 1300, 400, 0.7).at(0.05), fire(0.7, 0.8).at(0.08)) },
  munch: { n: 2, v: 0.34, make: () => mix([0, 0.13, 0.25].map((t) => noise(0.07).bp(rnd(900, 1900), 1).perc(0.006, 0.07).gain(1.2).at(t)), chimes(1047, 0.5, 0.5).at(0.22)) },
  dice: { v: 0.6, wet: 0.35, reach: 1.2, make: () => mix([0, 0.07, 0.13, 0.24, 0.31, 0.46].map((t, i) => knock(rnd(900, 1400), 0.035, 1 - i * 0.1).at(t)), [784, 988, 1175, 1568].map((f, i) => ring(tones(BELL, f, 0.8, { bright: 0.6 }), 0.9).gain(0.2).at(0.42 + i * 0.06))) },
  spark: { n: 4, v: 0.4, wet: 0.3, make: () => mix(arc(0.2, 1), osc('saw', [2600, 500], 0.09).perc(0.001, 0.09).gain(0.3), thump(160, 70, 0.07)) },
  needle: { n: 2, v: 0.66, wet: 0.5, reach: 1.6, make: () => mix(noise(0.03).perc(0.0003, 0.03).gain(2), arc(0.5, 1), boom(52, 0.9, 1)) },
  thunder: { n: 2, v: 0.9, wet: 0.65, reach: 2.6, make: () => mix(noise(0.04).perc(0.0003, 0.04).gain(2), arc(0.7, 1), boom(42, 1.7, 1.4), noise(1.6, 2).lp([700, 70]).trem(13, 0.5).perc(0.03, 1.6).gain(1.8)) },
  skycall: { v: 0.85, wet: 0.7, reach: 3, make: () => mix(arc(0.8, 1), noise(2, 2).lp([900, 80]).trem(8, 0.6).perc(0.05, 2).gain(2), boom(46, 1.5, 1)) },
  waxhit: { n: 2, v: 0.5, wet: 0.2, make: () => mix(squelch(1), air(0.3, 300, 1500, 400, 0.9, 0.8), sparks(0.3, 80, 0.7), thump(140, 55, 0.16)) },
  flare: { n: 2, v: 0.5, wet: 0.35, make: () => mix(air(0.35, 400, 2600, 500, 1.1, 0.8), flames(0.6, 1), chimes(1568, 0.5, 0.25)) },
  relight: { v: 0.6, wet: 0.6, reach: 1.8, make: () => mix(air(0.5, 1200, 500, 200, 1), glow([220, 330, 440, 554], 2.8, 0.7, 2.2), fire(2.9, 0.8).gain(line([0, 0.1], [2.6, 1.2], [2.9, 0]))) },
  splash: { n: 3, v: 0.5, wet: 0.25, make: () => mix(splash(0.5, 1.2), thump(120, 50, 0.16), bubbles(0.4, 30, 0.5)) },
  rattle: { n: 2, v: 0.5, wet: 0.25, make: () => mix(shells(0.35, 50, 1), splash(0.35, 0.8), clack(500, 0.06)) },
  sweep: { n: 2, v: 0.52, wet: 0.25, make: () => mix(air(0.34, 250, 1500, 400, 1.2), clack(520, 0.07).at(0.08), clack(640, 0.07).at(0.18), shells(0.3, 30, 0.5)) },
  tide: { v: 0.95, wet: 0.6, reach: 2.6, make: () => mix(noise(1.5, 1).bp(line([0, 300], [0.45, 1400], [1.5, 350]), 0.6).gain(line([0, 0], [0.42, 1.5], [0.6, 1], [1.5, 0])), splash(1, 1.2).at(0.42), boom(44, 1.3, 1.4).at(0.42)) },
  tongue: { n: 2, v: 0.5, make: () => mix(boing(300, 1100, 0.14, 0.9), squelch(1).at(0.1), thump(190, 80, 0.08).at(0.12)) },
  stab: { n: 3, v: 0.5, wet: 0.2, make: () => mix(slice(0.06, 1.2), clang(rnd(2500, 3200), 0.12, 0.6), bite(700, 0.08, 1.2), thump(170, 60, 0.1)) },
  fade: { n: 2, v: 0.24, wet: 0.35, make: () => mix(chimes(1319, 0.5, 0.7), air(0.4, 1800, 900, 400, 0.4)) },
  thornhit: { v: 0.62, wet: 0.35, reach: 1.2, make: () => mix(thump(180, 50, 0.2, { click: 1 }), bite(500, 0.12, 1.5), leaves(0.3, 0.6), dark(300, 140, 0.4, 0.6)) },
  eclipse: { v: 0.6, wet: 0.7, reach: 2, make: () => mix(glow([294, 370, 440, 587], 1.8, 0.9, 0.25), chimes(1175, 1.2, 0.7).at(0.15), thump(90, 40, 0.5)) },
  moonbeam: { n: 3, v: 0.5, wet: 0.5, reach: 1.3, make: () => mix(air(0.16, 3000, 1500, 700, 0.6, 2), chimes(rnd(1000, 1300), 0.6, 0.9).at(0.02), thump(140, 50, 0.2).at(0.02)) },
};

/** For audio.js: how they swing, how they bite, what they are made of. */
export const ORIGINAL_BLOWS = {
  kettle: [0, 0, 'metal'], mycel: [0, 0, 'flesh'], hulda: ['heavy', 'blunt', 'flesh'], straw: [0, 0, 'wood'], tallow: ['blade', 'blunt', 'metal'],
  barnacle: ['heavy', 'claw', 'stone'], zilk: ['blade', 'dagger', 'flesh'], bryony: [0, 0, 'wood'], grimbrok: ['claw', 'claw', 'flesh'], hopscotch: [0, 0, 'flesh'],
};
/** What their missiles sound like when they arrive. Spells bring sounds of their own. */
export const ORIGINAL_IMPACTS = { ember: 'fire', spore: 'spore', spark: 'spark', thorn: 'arrow', poisondart: 'arrow', hoop: 'hoop' };

export const ORIGINAL_VOICES = {
  kettle: { f: 216, size: 1.09, rough: 0.34, breath: 0.2, sing: 1, effort: 0.6, pace: 1.02 }, // a grandmother
  mycel: { f: 168, size: 1.08, rough: 0.05, breath: 0.55, sing: 0.35, effort: 0.35, pace: 0.84, echo: 0.24 }, // soft, from far away
  hulda: { f: 146, size: 0.91, rough: 0.16, breath: 0.1, sing: 1, drive: 1.4, effort: 0.95, pace: 0.98 }, // big and jolly
  straw: { f: 118, size: 1.02, rough: 0.42, breath: 0.4, sing: 0.9, drive: 1.5, effort: 0.7, pace: 1.1, sparks: 0.14 }, // dry, with sparks
  tallow: { f: 122, size: 0.95, rough: 0.04, breath: 0.12, sing: 0.75, mask: 0.3, effort: 0.75, pace: 0.94 }, // gallant
  barnacle: { f: 72, size: 0.82, rough: 0.55, breath: 0.2, sing: 0.5, drive: 1.7, effort: 0.7, pace: 0.82 }, // an old sailor
  zilk: { f: 152, size: 1.14, rough: 0.12, breath: 0.45, sing: 0.85, effort: 0.45, pace: 1.14 }, // sly
  bryony: { f: 226, size: 1.15, rough: 0.14, breath: 0.14, sing: 0.6, effort: 0.75, pace: 1.04 }, // sharp
  grimbrok: { f: 92, size: 0.88, rough: 0.6, breath: 0.15, sing: 0.7, drive: 2.1, effort: 1, pace: 1.08 }, // growls
  hopscotch: { f: 234, size: 1.17, rough: 0.02, breath: 0.12, sing: 1, effort: 0.85, pace: 1.14 }, // always on stage
};

export const ORIGINAL_LINES = {
  kettle: {
    start: ['Who wants lunch?', 'Mind your step, dears.'], order: ['Coming, coming.', 'My knees, my knees.', 'Something smells good there.', 'Just a little walk.'], attack: ['Eat up!', 'Hot, hot, hot!', 'Taste this!'],
    kill: ['Too much pepper?', 'You stepped in it.', 'Boiled to perfection.', 'No seconds for you!'], ult: ['Dinner is served!', 'Everyone to the table!'], death: ['Turn off... the stove...', 'I left... the lid on...'], respawn: ['Now, where was my ladle?', 'Old pots boil best.'],
  },
  mycel: {
    start: ['All things return.', 'The soil is patient.'], order: ['Softly now.', 'Roots know the way.', 'I drift.', 'Where it is damp.'], attack: ['Breathe in.', 'Rest here a while.', 'Be still and grow.'],
    kill: ['Good soil.', 'Something will grow here.', 'Sleep now.', 'You feed us all.'], ult: ['Back to the soil!', 'The earth is calling you!'], death: ['I was... never gone...', 'Spread... my spores...'], respawn: ['I grew back.', 'After rain, I rise.'],
  },
  hulda: {
    start: ['I feel lucky today!', 'Who wants to bet?'], order: ['Big steps!', 'Off we go!', 'Why not?', 'Heads or tails? Heads!'], attack: ['Catch!', 'Here comes trouble!', 'Boom, boom, boom!'],
    kill: ['Did I do that?', 'Lucky me!', 'Twice, just to be sure!', 'You lose, friend.'], ult: ['And again!', 'Double or nothing!'], death: ['My luck... ran out...', 'One more... roll...'], respawn: ['Best of three?', 'I always win the next one!'],
  },
  straw: {
    start: ['A storm is coming.', 'No crows today.'], order: ['Creak.', 'I sway that way.', 'Straw feet, quiet feet.', 'Walking! Still fun.'], attack: ['Zap!', 'Feel that tingle?', 'Shoo!'],
    kill: ['Shoo, for good.', 'Burnt toast.', 'Lights out!', 'One crow less.'], ult: ['The whole sky is mine!', 'Look up!'], death: ['Just... a bundle... of straw...', 'Tell the crows... they won...'], respawn: ['Stuffed and ready!', 'Lightning does strike twice!'],
  },
  tallow: {
    start: ['I burn for you, my friends!', 'Let there be light.'], order: ['By my flame.', 'I shall go ahead.', 'Carefully. No draft.', 'I light the way.'], attack: ['Have some wax!', 'Burn bright!', 'Face the flame!'],
    kill: ['Snuffed out.', 'You were a short wick.', 'Good night, sir.', 'Ashes and smoke.'], ult: ['I am not done!', 'Light me again!'], death: ['Somebody... blew me out...', 'Dark... again...'], respawn: ['Lit once more!', 'A new wick, the same king!'],
  },
  barnacle: {
    start: ['Low tide. Good time to walk.', 'My tower, my rules.'], order: ['Sideways it is.', 'Aye, aye.', 'Carry the house along.', 'Slow and salty.'], attack: ['Snip, snip!', 'Get off my beach!', 'Taste the sea!'],
    kill: ['Fish food.', 'Washed away.', 'That is one for the gulls.', 'Back to the deep.'], ult: ['The sea wants a word!', 'Down you go!'], death: ['The tide... goes out...', 'Who will... feed the gulls...'], respawn: ['Back with the tide.', 'Still living in the tower!'],
  },
  zilk: {
    start: ['You did not see me.', 'Such full pockets here.'], order: ['Already there.', 'Which wall?', 'Quick and sticky.', 'Nobody looks up.'], attack: ['Is that gold?', 'Behind you, friend.', 'Let me hold that for you.'],
    kill: ['Finders, keepers.', 'Thank you, thank you.', 'Your purse was heavy.', 'Poor you. Rich me.'], ult: ['Now you see me, now you do not.', 'Blend in!'], death: ['I went... pale...', 'Keep... the change...'], respawn: ['A new colour!', 'Fresh skin, old habits.'],
  },
  bryony: {
    start: ['Stay off my hedge.', 'I bloom at war.'], order: ['Do not push me.', 'Through the brambles.', 'I know a short cut.', 'Fine. Prickly, but fine.'], attack: ['This will sting!', 'Thorns first!', 'Bleed a little!'],
    kill: ['Pruned.', 'Look, do not touch.', 'Compost.', 'Every rose, you know.'], ult: ['To the bone!', 'One long thorn!'], death: ['Cut... down...', 'My roots... go deep...'], respawn: ['I grew back angry.', 'Spring, with spikes!'],
  },
  grimbrok: {
    start: ['Who is calm? Not me!', 'Let me at them!'], order: ['What now?', 'Out of my way!', 'I am not shouting!', 'Moving, moving.'], attack: ['Left! Right!', 'Say that again!', 'Want some?'],
    kill: ['Stay down!', 'Was that your face?', 'I feel better.', 'Who else?'], ult: ['Now I am really angry!', 'I feel nothing!'], death: ['I just need... a nap...', 'That... was rude...'], respawn: ['Where is the one who hit me?', 'Round two!'],
  },
  hopscotch: {
    start: ['Welcome to the show!', 'Front row seats, everyone!'], order: ['Hop, hop!', 'With a bounce!', 'Light as a hare.', 'Up and over!'], attack: ['Catch the ring!', 'Watch closely!', 'And a one, and a two!'],
    kill: ['Applause, please!', 'What a show!', 'Take a bow!', 'Ta da!'], ult: ['The big finish!', 'Curtain up!'], death: ['The show... must go on...', 'Who turned off... the lights...'], respawn: ['An encore, already?', 'Back by popular demand!'],
  },
};
