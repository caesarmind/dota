// Parts that many sounds share: a blade that rings, a blow that crunches, sparks, breath, a boom.
import { GLASS, METAL, PLATE, STONE, WOOD, crackle, grains, line, mix, noise, osc, ring, rnd, rubble, shimmer, thump, tones, whoosh } from './dsp.js';

const { sin, PI, exp } = Math;

export const clang = (f, t = 0.3, g = 1) => ring(tones(METAL, f, t, { bright: 0.86, short: 0.82 }), t * 1.2).gain(g * 0.4);
export const plate = (f, t = 0.2, g = 1) => mix(ring(tones(PLATE, f, t, { bright: 0.8 }), t * 1.2).gain(0.4), noise(0.02).bp(f * 3, 1).perc(0.0004, 0.02)).gain(g);
export const knock = (f, t = 0.1, g = 1) => mix(ring(tones(WOOD, f, t, { bright: 0.6 }), t * 1.3).gain(0.7), noise(0.014).bp(f * 4, 1).perc(0.0005, 0.014)).gain(g);
export const clack = (f, t = 0.05, g = 1) => mix(ring(tones(STONE, f, t, { bright: 0.75 }), t * 1.4).gain(0.6), noise(0.03).bp(f * 2, 0.9).perc(0.0008, 0.03)).gain(g);
export const squelch = (g = 1) => mix(noise(0.13).lp([1500, 240], 2.2).perc(0.004, 0.13), noise(0.08).bp([700, 300], 3).trem(38, 0.8).perc(0.012, 0.08).at(0.03)).gain(g);
export const slice = (t = 0.07, g = 1) => noise(t).hp([5200, 2200], 0.7).perc(0.002, t).gain(g);
/** The crunch between bass and hiss that small speakers can still play. */
export const bite = (f, t = 0.07, g = 1) => noise(t).bp([f * 1.5, f * 0.6], 0.8).perc(0.001, t).drive(1.5).gain(g);
export const boom = (f = 60, t = 0.9, g = 1) => mix(thump(f * 2.6, f * 0.6, t, { click: 0, drop: t * 0.13 }), noise(t * 0.8, 2).lp([420, 70]).perc(0.003, t * 0.8).gain(1.6)).drive(1.6).gain(g);
export const debris = (t = 1.1, f = 460, g = 0.5) => rubble(t, line([0, 52], [t, 5]), f).gain(g);
export const air = (t, lo, mid, hi, g = 1, q = 1.1) => whoosh(t, lo, mid, hi, { q }).gain(g);
export const chimes = (f, t = 0.7, g = 1) => shimmer([f, f * 1.5, f * 2, f * 2.52, f * 3], t, 0.035).gain(g);
export const sparks = (t, rate = 60, g = 1) => crackle(t, rate, 1800, 9000).gain(g);
/** Electricity: a buzz that breaks up. */
export const arc = (t, g = 1) => mix(osc('saw', (x) => 62 + 38 * sin(x * 91) + rnd(-14, 14), t).hp(700).gain(0.5).gain((x) => (rnd() < 0.72 ? 1 : 0.1) * exp(-x / t * 2.2)), noise(t).bp((x) => 2600 + 1800 * sin(x * 57), 0.9).trem(47, 0.9, 1).perc(0.001, t)).drive(2).gain(g);
/** A chord sung without words, for light and healing. */
export const glow = (freqs, t, g = 1, a = 0.09) => mix(freqs.map((f) => mix(osc('sine', (x) => f * (1 + 0.003 * sin(x * 31)), t), osc('tri', f * 1.004, t).gain(0.35), osc('sine', f * 2.003, t).gain(0.22)).gain(line([0, 0], [a, 1], [t * 0.45, 0.62], [t, 0])).gain(0.4))).gain(g);
/** Something sinister that slides. */
export const dark = (f0, f1, t, g = 1) => mix(osc('saw', (x) => (f0 + (f1 - f0) * (x / t)) * (1 + 0.03 * sin(x * 43)), t), osc('saw', [f0 * 1.013, f1 * 0.992], t), osc('square', [f0 / 2, f1 / 2], t).gain(0.6)).lp(line([0, 420], [t * 0.35, 1500], [t, 260]), 2.4).gain(line([0, 0], [0.02, 1], [t * 0.5, 0.6], [t, 0])).gain(0.5 * g);
export const brass = (f, t, g = 1, a = 0.05, bright = 1) => mix([0.994, 1, 1.007].map((k) => osc('saw', (x) => f * k * (1 - 0.035 * exp(-x / 0.03)), t))).lp(line([0, 260], [a, 2300 * bright], [t * 0.4, 1300 * bright], [t, 380]), 0.9).gain(line([0, 0], [a, 1], [t * 0.65, 0.72], [t, 0])).gain(0.26 * g);
export const drum = (f = 62, t = 0.9, g = 1) => mix(thump(f * 1.9, f, t, { click: 0, drop: 0.045 }), ring([[f * 1.59, 0.5, t * 0.35], [f * 2.14, 0.35, t * 0.25], [f * 2.65, 0.22, t * 0.2]], t * 0.6), noise(0.05, 1).lp(1100).perc(0.001, 0.05).gain(1.3)).gain(g);
export const coins = (n, g = 1) => mix(Array.from({ length: n }, (_, i) => ring([[rnd(3900, 4500), 1, 0.16], [rnd(5600, 6300), 0.7, 0.12], [rnd(7600, 8600), 0.5, 0.08], [rnd(2100, 2500), 0.25, 0.05]], 0.2).gain(rnd(0.5, 1)).at(i * rnd(0.035, 0.065)))).gain(0.5 * g);
export const leaves = (t, g = 1) => grains(t, 90, () => noise(0.018).hp(rnd(2600, 5200)).perc(0.002, 0.018).gain(rnd(0.2, 1))).gain(line([0, 0.4], [t * 0.3, 1], [t, 0])).gain(g);
export const splash = (t, g = 1) => mix(noise(t).bp([1700, 700], 0.6).perc(0.006, t), grains(t, 60, () => osc('sine', [rnd(600, 1600), rnd(1400, 3200)], 0.03).perc(0.004, 0.03).gain(rnd(0.1, 0.5)))).gain(g);
export const gunshot = (size, g = 1) => mix(
  noise(0.006).perc(0.0002, 0.006).gain(2.2), noise(0.16 * size).lp([9000, 500]).perc(0.0006, 0.16 * size).gain(1.5), thump(190, 46, 0.24 * size, { click: 0, drop: 0.03 }).gain(1.2), noise(0.7 * size, 1).lp([1900, 260]).perc(0.012, 0.7 * size).gain(0.5),
).drive(2.4).gain(g);
export const chain = (t, rate, g = 1) => grains(t, rate, () => ring([[rnd(1900, 2600), 1, 0.05], [rnd(3300, 4300), 0.9, 0.045], [rnd(5200, 6600), 0.6, 0.03]], 0.06).gain(rnd(0.3, 1))).gain(0.6 * g);
/** Ice that forms or bursts. */
export const icy = (t, f = 1700, g = 1) => mix(grains(t, line([0, 95], [t, 12]), () => ring(tones(GLASS, f * rnd(0.8, 2.4), rnd(0.04, 0.16), { bright: 0.6 }), 0.2).gain(rnd(0.1, 0.55))), noise(t * 0.6).hp([6800, 2600], 0.8).perc(0.002, t * 0.6).gain(0.5)).gain(g);
export const gulp = (g = 1) => mix([0, 0.15, 0.29].map((s, i) => mix(osc('sine', [210 + i * 30, 520 + i * 40], 0.07).perc(0.01, 0.07), noise(0.05).bp([500, 1300], 4).perc(0.01, 0.05).gain(0.6)).at(s))).gain(g);
export const roar = (f, t, g = 1) => mix(osc('saw', (x) => f * (1 + 0.35 * sin((PI * x) / t)) * (1 + rnd(-0.05, 0.05)), t), osc('saw', (x) => f * 0.503 * (1 + 0.3 * sin((PI * x) / t)), t).gain(0.8), noise(t).gain(0.35)).drive(2).bp(line([0, 380], [t * 0.35, 820], [t, 330]), 1.1).trem(29, 0.45).gain(line([0, 0], [t * 0.16, 1], [t * 0.7, 0.7], [t, 0])).gain(1.4 * g);
/** Metal drawn along metal. */
export const draw = (t, g = 1) => mix(noise(t).bp([2600, 7200], 5).gain(line([0, 0], [t * 0.8, 1], [t, 0])).gain(1.4), ring(tones(METAL, 2350, t * 1.6, { bright: 0.9 }), t * 1.7).gain(0.16).at(t * 0.7)).gain(g);
