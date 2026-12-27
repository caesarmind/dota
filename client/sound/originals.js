// Everything one hears from the ten heroes of shared/originals.js: spells, missiles, voices, and what they say.
import { BELL, GLASS, fire, grains, line, mix, noise, osc, ring, rnd, thump, tones } from './dsp.js';
import { air, arc, bite, boom, brass, chain, chimes, clack, clang, dark, debris, draw, drum, glow, knock, leaves, roar, slice, sparks, splash, squelch } from './parts.js';

const { sin, exp } = Math;

/** Something made of iron and springs that snaps shut. */
const snap = (f = 900, g = 1) => mix(clack(f, 0.03, 0.9), clang(f * 2.6, 0.05, 0.35).at(0.012)).gain(g);
/** A fuse that burns. */
const fizz = (t, g = 1) => mix(noise(t).hp(2600).trem(31, 0.7).gain(line([0, 0], [0.04, 0.9], [t * 0.9, 1], [t, 0])), sparks(t, 80, 0.7)).gain(g);
/** A rocket that leaves. */
const rocket = (t, g = 1) => mix(noise(t).hp([900, 3800]).perc(0.03, t).gain(0.9), osc('sine', [500, 1900], t).gain(line([0, 0], [t * 0.2, 0.22], [t, 0])), sparks(t, 60, 0.5)).gain(g);
/** Fire without warmth: a breath with voices in it. */
const ghostly = (t, f = 220, g = 1) => mix(air(t, 300, 1700, 500, 0.9, 0.9), glow([f, f * 1.19, f * 1.5], t, 0.55, t * 0.2), noise(t, 1).bp([1200, 500], 2).trem(11, 0.5).perc(t * 0.3, t).gain(0.4)).gain(g);
/** A snake, annoyed. */
const hiss = (t, g = 1) => noise(t).bp([6200, 4200], 1.1).trem(17, 0.35).gain(line([0, 0], [t * 0.15, 1], [t * 0.7, 0.8], [t, 0])).gain(g);
/** A mouthful of venom. */
const spit = (t, g = 1) => mix(noise(t).bp([1400, 3400], 1.8).perc(0.01, t).gain(1.3), squelch(0.5)).gain(g);
/** A flask that breaks. */
const glass = (f, t, g = 1) => mix(noise(0.02).hp(3000).perc(0.0005, 0.02), grains(t, line([0, 80], [t, 8]), () => ring(tones(GLASS, f * rnd(0.8, 2.2), rnd(0.04, 0.14), { bright: 0.6 }), 0.18).gain(rnd(0.15, 0.6)))).gain(g);
const bubbles = (t, rate, g = 1) => grains(t, rate, () => osc('sine', [rnd(170, 420), rnd(430, 950)], 0.055).perc(0.02, 0.055).gain(rnd(0.3, 1))).gain(g);
const boing = (f0, f1, t, g = 1) => osc('tri', (x) => f0 + (f1 - f0) * (x / t) + 70 * sin(x * 95) * exp(-x * 7), t).perc(0.005, t).gain(g);
/** A thin blade of silver that sings. */
const silver = (f, t, g = 1) => ring([[f, 1, t], [f * 1.004, 0.8, t], [f * 2.76, 0.5, t * 0.6], [f * 5.4, 0.26, t * 0.4]], t * 1.2).gain(0.42 * g);
const flames = (t, g = 1) => fire(t, 1.2).gain(line([0, 0], [0.04, 1.5], [t, 0])).gain(g);

export const ORIGINAL_SOUNDS = {
  // --- the gesture before the spell -------------------------------------------------------------------------------------
  'cast:buried_pot': { v: 0.26, make: () => mix(snap(760), snap(1080, 0.6).at(0.1), grains(0.2, 40, () => noise(0.04, 1).bp(rnd(300, 900), 1).perc(0.004, 0.04)).gain(0.8)) },
  'cast:sticky_stew': { v: 0.34, wet: 0.25, make: () => mix(fizz(0.36, 0.5), squelch(1.1).at(0.06), air(0.36, 300, 1200, 400, 0.8)) },
  'cast:boil_over': { v: 0.5, wet: 0.4, reach: 1.5, make: () => mix(fizz(0.5, 0.8), rocket(0.35, 0.7).at(0.18)) },
  'cast:dinner_is_served': { v: 0.6, wet: 0.5, reach: 2.2, make: () => mix([0, 0.13, 0.26, 0.39].map((t, i) => clack(i % 2 ? 1500 : 1900, 0.03, 0.8).at(t)), ring(tones(BELL, 1568, 0.5, { bright: 0.8 }), 0.6).trem(26, 0.9).gain(0.4).at(0.42), knock(170, 0.2, 1.2).at(0.42), fizz(0.6, 0.6).at(0.2)) },
  'cast:spore_ring': { v: 0.3, wet: 0.35, make: () => mix(noise(0.3, 1).bp([700, 1900], 0.8).perc(0.03, 0.3), glow([330, 494, 659], 0.6, 0.6), leaves(0.3, 0.4)) },
  'cast:dormancy': { v: 0.36, wet: 0.5, make: () => mix(ghostly(1.1, 196), noise(0.9, 1).bp([900, 300], 1).perc(0.3, 0.9).gain(0.5)) },
  'cast:back_to_the_soil': { v: 0.55, wet: 0.6, reach: 1.6, make: () => mix(ring(tones(BELL, 147, 1.6, { bright: 0.72 }), 1.8).gain(0.5), dark(120, 60, 0.9, 0.9), draw(0.35, 0.9).at(0.05)) },
  'cast:firecracker': { v: 0.36, wet: 0.3, make: () => mix(flames(0.4, 1), air(0.35, 300, 1700, 500, 0.8), chimes(784, 0.5, 0.35)) },
  'cast:treacle': { v: 0.32, make: () => mix(ring(tones(GLASS, 1400, 0.12, { bright: 0.6 }), 0.16).gain(0.5), fizz(0.35, 0.5).at(0.04), air(0.25, 300, 1000, 400, 0.6)) },
  'cast:pep_pie': { v: 0.4, wet: 0.35, make: () => mix(drum(74, 0.4, 0.8), drum(74, 0.4, 0.9).at(0.13), roar(104, 0.35, 0.6).at(0.05), air(0.3, 500, 1900, 800, 0.5)) },
  'cast:skipping_spark': { n: 2, v: 0.26, make: () => mix(arc(0.22, 1), air(0.2, 900, 3000, 1400, 0.4)) },
  'cast:sky_needle': { v: 0.34, wet: 0.35, make: () => mix(arc(0.3, 0.8), osc('sine', [500, 2400], 0.25).perc(0.2, 0.25).gain(0.3), boom(60, 0.4, 0.4)) },
  'cast:whole_sky': { v: 0.7, wet: 0.7, reach: 3, make: () => mix(noise(1.6, 2).lp([500, 90]).trem(9, 0.5).perc(0.3, 1.6).gain(2), arc(0.9, 0.8), brass(110, 1.2, 0.5, 0.2)) },
  'cast:hot_wax': { v: 0.36, wet: 0.45, make: () => mix(ghostly(0.5, 196), sparks(0.4, 60, 0.4)) },
  'cast:brine_jet': { v: 0.38, wet: 0.3, make: () => mix(roar(82, 0.3, 0.7), splash(0.4, 1).at(0.08), bubbles(0.3, 50, 0.6)) },
  'cast:claw_sweep': { v: 0.36, make: () => mix(chain(0.3, 46, 0.9), air(0.3, 250, 1100, 350, 0.9).at(0.05), roar(78, 0.25, 0.5)) },
  'cast:undertow': { v: 0.66, wet: 0.6, reach: 2.2, make: () => mix(brass(87, 1.1, 1, 0.12, 0.7), brass(131, 1, 0.5, 0.16, 0.7), noise(1.1, 1).bp([250, 900], 0.7).perc(0.9, 1.1).gain(1.2)) },
  'cast:ink_cloud': { v: 0.34, wet: 0.25, make: () => mix(snap(1300, 0.7), noise(0.35).bp([2600, 700], 0.8).perc(0.02, 0.35).at(0.05), air(0.3, 300, 900, 250, 0.8)) },
  'cast:tongue_snatch': { v: 0.3, make: () => mix(osc('sine', [260, 1500], 0.1).perc(0.02, 0.1), air(0.16, 900, 3000, 1400, 0.7)) },
  'cast:poison_darts': { v: 0.26, make: () => mix(bubbles(0.5, 30, 0.9), hiss(0.35, 0.6)) },
  'cast:nettle_patch': { v: 0.42, wet: 0.35, reach: 1.2, make: () => mix(spit(0.3, 1), bubbles(0.8, 46, 1).at(0.15), hiss(0.5, 0.5), air(0.5, 300, 1100, 500, 0.4)) },
  'cast:deep_thorn': { v: 0.44, wet: 0.35, make: () => mix(hiss(0.5, 1.1), dark(160, 330, 0.4, 0.6), grains(0.4, 60, () => clack(rnd(1800, 2600), 0.012, rnd(0.2, 0.6)))) },
  'cast:ground_pound': { v: 0.36, make: () => mix(roar(90, 0.35, 0.9), air(0.3, 200, 800, 300, 0.8)) },
  'cast:frenzy': { v: 0.46, wet: 0.35, reach: 1.2, make: () => mix(roar(118, 0.45, 1.1), [0.1, 0.22, 0.34].map((t) => slice(0.06, 0.7).at(t))) },
  'cast:too_angry': { v: 0.74, wet: 0.5, reach: 1.8, make: () => mix(roar(74, 1.1, 1.3), roar(111, 0.8, 0.6).at(0.15), drum(60, 0.8, 0.8)) },
  'cast:lucent_beam': { v: 0.32, wet: 0.5, make: () => mix(chimes(880, 0.5, 0.7), air(0.35, 900, 2600, 1400, 0.5)) },
  'cast:curtain_call': { v: 0.6, wet: 0.7, reach: 1.8, make: () => mix(glow([147, 220, 294, 440], 1.6, 1, 0.3), dark(220, 110, 1.2, 0.7), air(1, 300, 1200, 500, 0.5)) },

  // --- missiles ---------------------------------------------------------------------------------------------------------------
  'shot:bomb': { n: 3, v: 0.24, make: () => mix(air(0.24, 250, 1000, 350, 0.8), fizz(0.3, 0.6)) },
  'shot:plague': { n: 3, v: 0.22, make: () => mix(noise(0.16, 1).bp([500, 1500], 1.2).perc(0.02, 0.16), dark(300, 420, 0.16, 0.4)) },
  'shot:spark': { n: 4, v: 0.25, make: () => mix(arc(0.13, 0.9), osc('tri', [1400, 500], 0.08).perc(0.001, 0.08).gain(0.4)) },
  'shot:venom': { n: 4, v: 0.25, make: () => mix(spit(rnd(0.09, 0.12)), hiss(0.12, 0.4)) },
  'shot:toxin': { n: 4, v: 0.28, make: () => mix(spit(rnd(0.1, 0.13), 1.1), bubbles(0.22, 50, 0.6)) },
  'shot:glaive': { n: 4, v: 0.2, make: () => mix(silver(rnd(900, 1200), 0.35, 0.8), air(0.2, 800, 2400, 1200, 0.7, 2).trem(30, 0.5)) },
  'shot:fireball': { n: 2, v: 0.46, reach: 1.2, make: () => mix(air(0.5, 300, 2000, 700, 1.1, 0.8), flames(0.55, 1), sparks(0.4, 60, 0.4)) },
  'shot:flask': { v: 0.32, make: () => mix(air(0.5, 200, 800, 300, 1).trem(9, 0.6), fizz(0.45, 0.4)) },
  'shot:ghostfire': { n: 2, v: 0.4, wet: 0.3, make: () => ghostly(0.55, rnd(230, 260)) },
  'shot:brine': { n: 2, v: 0.44, make: () => mix(noise(0.45, 1).bp([1800, 700], 0.8).perc(0.02, 0.45).gain(1.1), splash(0.4, 0.8)) },
  'shot:viper': { v: 0.5, wet: 0.35, reach: 1.3, make: () => mix(hiss(0.5, 1), spit(0.16, 1.2), dark(330, 150, 0.4, 0.7)) },
  'wpn:glaive': { n: 5, v: 0.3, make: () => mix(silver(rnd(800, 1150), 0.3, 1), thump(170, 70, 0.08), bite(700, 0.04, 0.5)) },
  'wpn:plague': { n: 3, v: 0.24, make: () => mix(noise(0.12, 1).bp([1200, 400], 1).perc(0.002, 0.12), osc('sine', [520, 240], 0.1).perc(0.004, 0.1).gain(0.5)) },
  'wpn:venom': { n: 4, v: 0.26, make: () => mix(squelch(0.9), noise(0.16).hp(3200).perc(0.004, 0.16).gain(0.4), thump(180, 90, 0.05)) },
  'wpn:bomb': { n: 3, v: 0.4, reach: 1.2, make: () => mix(boom(78, 0.35, 0.8), noise(0.12).lp([6000, 700]).perc(0.0006, 0.12), sparks(0.25, 60, 0.4)) },

  // --- what happens then --------------------------------------------------------------------------------------------------------
  leap: { n: 2, v: 0.3, make: () => mix(air(0.35, 300, 1500, 500, 1), thump(130, 60, 0.1, { click: 0.4 })) },
  dig: { n: 3, v: 0.3, make: () => mix(grains(0.3, 40, () => noise(0.04, 1).bp(rnd(300, 900), 1).perc(0.004, 0.04)), clack(240, 0.06, 0.6), snap(700, 0.5).at(0.14)) },
  fuse: { v: 0.42, reach: 1.3, make: () => mix(noise(0.9).hp(2600).trem(31, 0.7).gain(line([0, 0], [0.05, 0.8], [0.85, 1], [0.9, 0])), sparks(0.9, 90, 0.8), osc('sine', [600, 1500], 0.9).gain(line([0, 0], [0.8, 0.14], [0.9, 0]))) },
  mineblast: { n: 3, v: 0.8, wet: 0.5, reach: 2, make: () => mix(boom(54, 1, 1.3), noise(0.4).lp([7000, 500]).perc(0.001, 0.4).gain(1.4), clang(700, 0.3, 0.5), debris(0.9, 480, 0.9), sparks(0.7, 50, 0.4)) },
  bigblast: { v: 1, wet: 0.65, reach: 3, make: () => mix(boom(42, 2, 1.6), boom(50, 1, 1).at(0.12), noise(0.7).lp([6500, 300]).perc(0.002, 0.7).gain(1.4), flames(1.4, 1), debris(1.8, 380, 1.2), ring(tones(BELL, 220, 1.6), 1.8).gain(0.25)) },
  splat: { n: 3, v: 0.46, wet: 0.2, make: () => mix(squelch(1.5), thump(130, 50, 0.16).gain(0.8), noise(0.2, 1).lp([1300, 300]).perc(0.004, 0.2), bubbles(0.6, 22, 0.7).at(0.1)) },
  blastoff: { v: 0.62, wet: 0.4, reach: 1.6, make: () => mix(rocket(0.9, 1.2), boom(62, 0.5, 1), flames(0.7, 0.8)) },
  pulse: { n: 2, v: 0.46, wet: 0.4, reach: 1.2, make: () => mix(noise(0.5, 1).bp([400, 2000], 0.8).perc(0.02, 0.5), glow([196, 294, 349, 587], 1, 0.7, 0.04), leaves(0.5, 0.7), dark(180, 90, 0.6, 0.4)) },
  shroud: { v: 0.42, wet: 0.5, make: () => mix(ghostly(1.4, 220), glow([196, 294, 392, 587], 1.6, 0.6, 0.25), air(1, 500, 300, 200, 0.5)) },
  reaper: { v: 0.52, wet: 0.5, reach: 1.3, make: () => mix(chain(0.6, 40, 0.8), dark(90, 210, 1.3, 0.9), glow([147, 156, 220], 1.4, 0.5, 0.6), draw(0.4, 0.8).at(1)) },
  reap: { v: 0.8, wet: 0.6, reach: 1.8, make: () => mix(air(0.2, 600, 3200, 900, 1.2), slice(0.09, 1.5).at(0.08), clang(1300, 0.5, 0.8).at(0.1), boom(46, 1.1, 1.2).at(0.1), ring(tones(BELL, 110, 2, { bright: 0.72 }), 2.2).gain(0.5).at(0.1)) },
  firehit: { n: 2, v: 0.62, wet: 0.35, reach: 1.5, make: () => mix(boom(66, 0.6, 1), flames(0.8, 1.2), noise(0.2).lp([7000, 700]).perc(0.001, 0.2).gain(1.2), chimes(1175, 0.6, 0.5).at(0.06), sparks(0.6, 60, 0.5)) },
  ignite: { n: 2, v: 0.52, wet: 0.3, make: () => mix(glass(1500, 0.3, 1), squelch(0.8).at(0.03), flames(1, 1.2).at(0.06), air(0.4, 300, 1300, 400, 0.7).at(0.05)) },
  bloodlust: { n: 2, v: 0.44, wet: 0.3, make: () => mix(roar(126, 0.4, 0.9), drum(86, 0.5, 0.9), air(0.4, 500, 2400, 900, 0.7), chimes(784, 0.5, 0.35).at(0.08)) },
  dice: { v: 0.6, wet: 0.35, reach: 1.2, make: () => mix([0, 0.07, 0.13, 0.24, 0.31, 0.46].map((t, i) => knock(rnd(900, 1400), 0.035, 1 - i * 0.1).at(t)), [784, 988, 1175, 1568].map((f, i) => ring(tones(BELL, f, 0.8, { bright: 0.6 }), 0.9).gain(0.2).at(0.42 + i * 0.06))) },
  spark: { n: 4, v: 0.4, wet: 0.3, make: () => mix(arc(0.2, 1), osc('saw', [2600, 500], 0.09).perc(0.001, 0.09).gain(0.3), thump(160, 70, 0.07)) },
  needle: { n: 2, v: 0.66, wet: 0.5, reach: 1.6, make: () => mix(noise(0.03).perc(0.0003, 0.03).gain(2), arc(0.5, 1), boom(52, 0.9, 1)) },
  thunder: { n: 2, v: 0.9, wet: 0.65, reach: 2.6, make: () => mix(noise(0.04).perc(0.0003, 0.04).gain(2), arc(0.7, 1), boom(42, 1.7, 1.4), noise(1.6, 2).lp([700, 70]).trem(13, 0.5).perc(0.03, 1.6).gain(1.8)) },
  skycall: { v: 0.85, wet: 0.7, reach: 3, make: () => mix(arc(0.8, 1), noise(2, 2).lp([900, 80]).trem(8, 0.6).perc(0.05, 2).gain(2), boom(46, 1.5, 1)) },
  ghosthit: { n: 2, v: 0.52, wet: 0.4, make: () => mix(ghostly(0.7, 175), noise(0.2).lp([5000, 500]).perc(0.001, 0.2).gain(0.9), thump(140, 50, 0.2), glow([349, 370], 0.6, 0.4)) },
  flare: { n: 2, v: 0.54, wet: 0.35, make: () => mix(slice(0.08, 1.2), clang(1500, 0.5, 0.8), bite(620, 0.12, 1.2), ghostly(0.6, 294, 0.8), thump(150, 50, 0.15)) },
  relight: { v: 0.6, wet: 0.6, reach: 1.8, make: () => mix(air(0.5, 1200, 500, 200, 1), glow([147, 175, 220, 349], 2.8, 0.8, 2.2), noise(2.9, 1).bp([400, 1500], 1).trem(9, 0.4).gain(line([0, 0.1], [2.6, 0.9], [2.9, 0])), ring(tones(BELL, 98, 2.4, { bright: 0.7 }), 2.6).gain(0.3)) },
  splash: { n: 3, v: 0.5, wet: 0.25, make: () => mix(splash(0.5, 1.2), thump(120, 50, 0.16), bubbles(0.4, 30, 0.5)) },
  rattle: { n: 2, v: 0.5, wet: 0.25, make: () => mix(chain(0.35, 60, 0.8), splash(0.35, 0.8), clack(500, 0.06)) },
  sweep: { n: 2, v: 0.54, wet: 0.25, make: () => mix(air(0.36, 220, 1500, 380, 1.3), clang(420, 0.3, 0.7).at(0.1), chain(0.3, 40, 0.7), splash(0.25, 0.5).at(0.08)) },
  tide: { v: 0.95, wet: 0.6, reach: 2.6, make: () => mix(noise(1.5, 1).bp(line([0, 300], [0.45, 1400], [1.5, 350]), 0.6).gain(line([0, 0], [0.42, 1.5], [0.6, 1], [1.5, 0])), splash(1, 1.2).at(0.42), boom(44, 1.3, 1.4).at(0.42)) },
  tongue: { n: 2, v: 0.5, make: () => mix(boing(300, 1100, 0.14, 0.9), squelch(1).at(0.1), thump(190, 80, 0.08).at(0.12)) },
  stab: { n: 3, v: 0.5, wet: 0.2, make: () => mix(slice(0.06, 1.2), clang(rnd(2500, 3200), 0.12, 0.6), bite(700, 0.08, 1.2), thump(170, 60, 0.1)) },
  fade: { n: 2, v: 0.24, wet: 0.35, make: () => mix(chimes(1319, 0.5, 0.7), air(0.4, 1800, 900, 400, 0.4)) },
  viperhit: { v: 0.62, wet: 0.35, reach: 1.2, make: () => mix(thump(180, 50, 0.2, { click: 1 }), bite(500, 0.12, 1.5), squelch(1.2).at(0.03), hiss(0.4, 0.8).at(0.05), dark(300, 140, 0.4, 0.6)) },
  eclipse: { v: 0.6, wet: 0.7, reach: 2, make: () => mix(glow([294, 370, 440, 587], 1.8, 0.9, 0.25), chimes(1175, 1.2, 0.7).at(0.15), thump(90, 40, 0.5)) },
  moonbeam: { n: 3, v: 0.5, wet: 0.5, reach: 1.3, make: () => mix(air(0.16, 3000, 1500, 700, 0.6, 2), chimes(rnd(1000, 1300), 0.6, 0.9).at(0.02), thump(140, 50, 0.2).at(0.02)) },
};

/** For audio.js: how they swing, how they bite, what they are made of. */
export const ORIGINAL_BLOWS = {
  kettle: [0, 0, 'flesh'], mycel: [0, 0, 'flesh'], hulda: ['heavy', 'blunt', 'flesh'], straw: [0, 0, 'stone'], tallow: ['heavy', 'blade', 'metal'],
  barnacle: ['heavy', 'blunt', 'flesh'], zilk: ['blade', 'dagger', 'flesh'], bryony: [0, 0, 'flesh'], grimbrok: ['claw', 'claw', 'flesh'], hopscotch: [0, 0, 'flesh'],
};
/** What their missiles sound like when they arrive. Spells bring sounds of their own. */
export const ORIGINAL_IMPACTS = { bomb: 'bomb', plague: 'plague', spark: 'spark', venom: 'venom', toxin: 'venom', glaive: 'glaive' };

export const ORIGINAL_VOICES = {
  kettle: { f: 244, size: 1.2, rough: 0.3, breath: 0.14, sing: 1, effort: 0.85, pace: 1.18 }, // squeaks, far too cheerful
  mycel: { f: 112, size: 1, rough: 0.12, breath: 0.6, sing: 0.3, mask: 0.4, effort: 0.3, pace: 0.82, echo: 0.2 }, // through a mask
  hulda: { f: 94, size: 0.84, rough: 0.28, breath: 0.1, sing: 1, drive: 1.6, effort: 0.95, pace: 0.94 }, // big and jolly
  straw: { f: 100, size: 0.9, rough: 0.12, breath: 0.1, sing: 0.85, drive: 1.5, effort: 0.95, pace: 0.88, sparks: 0.1, echo: 0.14 }, // from very high above
  tallow: { f: 86, size: 0.88, rough: 0.2, breath: 0.5, sing: 0.5, mask: 0.3, effort: 0.65, pace: 0.82, echo: 0.32 }, // hollow
  barnacle: { f: 70, size: 0.8, rough: 0.55, breath: 0.2, sing: 0.5, drive: 1.7, effort: 0.7, pace: 0.82 }, // salt water in the throat
  zilk: { f: 152, size: 1.14, rough: 0.12, breath: 0.45, sing: 0.85, effort: 0.45, pace: 1.14 }, // sly
  bryony: { f: 186, size: 1.08, rough: 0.06, breath: 0.62, sing: 0.45, effort: 0.5, pace: 0.92 }, // hisses
  grimbrok: { f: 78, size: 0.82, rough: 0.6, breath: 0.15, sing: 0.7, drive: 2.1, effort: 1, pace: 1.02 }, // growls
  hopscotch: { f: 210, size: 1.12, rough: 0.02, breath: 0.24, sing: 0.7, effort: 0.7, pace: 0.96, echo: 0.1 }, // cool and clear
};

export const ORIGINAL_LINES = {
  kettle: {
    start: ['Mind your step!', 'Who wants fireworks?'], order: ['Digging, digging.', 'Left? Right? Down!', 'Do not shake me.', 'I smell powder.'], attack: ['Catch!', 'Hot, hot, hot!', 'Here, hold this!'],
    kill: ['You stepped in it.', 'Boom! Again!', 'That was a short fuse.', 'Anybody left?'], ult: ['Cover your ears!', 'Tick, tock, tick!'], death: ['Wrong... string...', 'Oh. That one... was mine...'], respawn: ['I have more powder!', 'Up from below!'],
  },
  mycel: {
    start: ['The doctor is in.', 'Who feels unwell?'], order: ['Softly now.', 'I drift.', 'Show me where it hurts.', 'Do not touch.'], attack: ['Breathe in.', 'Be still.', 'This will sting.'],
    kill: ['There is no cure.', 'Rest now.', 'Next patient, please.', 'It was too late for you.'], ult: ['Your time is up!', 'The harvest begins!'], death: ['Who will... heal me...', 'A small... fever...'], respawn: ['Cured.', 'Death is an old friend.'],
  },
  hulda: {
    start: ['I feel lucky today!', 'Who wants to bet?'], order: ['Big steps!', 'Off we go!', 'Why not?', 'Heads or tails? Heads!'], attack: ['Catch!', 'Magic! Or club!', 'Boom, boom, boom!'],
    kill: ['Did I do that?', 'Lucky me!', 'Twice, just to be sure!', 'You lose, friend.'], ult: ['And again!', 'Double or nothing!'], death: ['My luck... ran out...', 'One more... roll...'], respawn: ['Best of three?', 'The book says I live!'],
  },
  straw: {
    start: ['A storm is coming.', 'Look up, little ones.'], order: ['The sky moves with me.', 'I walk. Stone walks.', 'Make way for thunder.', 'So be it.'], attack: ['Thunder!', 'Feel that tingle?', 'Stand still!'],
    kill: ['Lights out!', 'Burnt toast.', 'The sky answers.', 'A little spark was enough.'], ult: ['The whole sky is mine!', 'Look up!'], death: ['A crack... in the stone...', 'The sky... fades...'], respawn: ['Good as new. Better!', 'Lightning does strike twice!'],
  },
  tallow: {
    start: ['Your king is here. Kneel.', 'Nobody wears this crown.'], order: ['I shall go ahead.', 'A king is in no hurry.', 'My robe knows the way.', 'So be it.'], attack: ['Face your king!', 'Kneel!', 'Cold, is it not?'],
    kill: ['One less.', 'You may go.', 'Good night, sir.', 'Ashes and smoke.'], ult: ['I am not done!', 'Not even death keeps me!'], death: ['Empty... again...', 'Hold... my crown...'], respawn: ['The king is back.', 'Where is my crown?'],
  },
  barnacle: {
    start: ['I smell blood in the water.', 'The tide sent me.'], order: ['Aye, aye.', 'With the tide.', 'Slow and salty.', 'Out of my sea!'], attack: ['Anchor down!', 'Get off my beach!', 'Taste the sea!'],
    kill: ['Fish food.', 'Washed away.', 'That is one for the gulls.', 'Back to the deep.'], ult: ['The sea wants a word!', 'Down you go!'], death: ['The tide... goes out...', 'Throw me... back in...'], respawn: ['Back with the tide.', 'Sharks never sleep!'],
  },
  zilk: {
    start: ['You did not see me.', 'I was here all along.'], order: ['Already there.', 'Which wall?', 'Quick and quiet.', 'Nobody looks up.'], attack: ['Behind you, friend.', 'Do not turn.', 'Close your eyes.'],
    kill: ['You never saw me.', 'Thank you, thank you.', 'Two blades, one back.', 'Poor you. Lucky me.'], ult: ['Now you see me, now you do not.', 'Blend in!'], death: ['I went... pale...', 'You... saw me...'], respawn: ['A new colour!', 'Fresh skin, old habits.'],
  },
  bryony: {
    start: ['Yellow says stay away.', 'Who wants a kiss?'], order: ['I slide.', 'Through the grass.', 'No legs, no hurry.', 'Yes, yes.'], attack: ['This will sting!', 'One drop is enough.', 'Hold still, snack.'],
    kill: ['Look, do not touch.', 'So slow. So sweet.', 'You should see your face.', 'Sleep now.'], ult: ['To the bone!', 'All my poison!'], death: ['My last... skin...', 'So... cold...'], respawn: ['New skin, same teeth.', 'Did you miss me?'],
  },
  grimbrok: {
    start: ['Who wakes the bear?', 'The stars are angry.'], order: ['What now?', 'Out of my way!', 'I am not shouting!', 'Moving, moving.'], attack: ['Left! Right!', 'Say that again!', 'Come to the bear!'],
    kill: ['Stay down!', 'Was that your face?', 'I feel better.', 'Who else?'], ult: ['Now I am really angry!', 'I feel nothing!'], death: ['I just need... a nap...', 'The stars... go out...'], respawn: ['A good winter sleep.', 'Round two!'],
  },
  hopscotch: {
    start: ['The moon is up.', 'Ride with me.'], order: ['Follow the light.', 'Up and over!', 'The moon knows the way.', 'Swift as night.'], attack: ['Catch the moon!', 'They always come back.', 'Watch closely!'],
    kill: ['Good night.', 'Cut by moonlight.', 'The night is mine.', 'Sweet dreams.'], ult: ['Now it is night!', 'Goodnight, sun!'], death: ['The moon... goes down...', 'So... dark...'], respawn: ['The moon will rise again.', 'A new moon!'],
  },
};
