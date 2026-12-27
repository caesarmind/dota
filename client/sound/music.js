// The music of LANcients, written for this game and played by instruments made of arithmetic.
// A piece is a list of layers of the same length, so that the game can fade them in and out while they run in step.
import { BELL, Clip, R, TAU, crackle, line, loop, mix, noise, osc, pluck, ring, rnd, room, setup, thump, tones } from './dsp.js';

const { sin, cos, exp, PI, floor, max, min, tanh } = Math;

/** Notes by name: 'd4', 'bb3', 'f#5' */
const STEPS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const hz = (n) => {
  const [, l, s, o] = /^([a-g])([#b]?)(\d)$/.exec(n);
  return 440 * 2 ** ((STEPS[l] + (s === '#' ? 1 : s === 'b' ? -1 : 0) + (Number(o) + 1) * 12 - 69) / 12);
};

// --- instruments: (frequency, seconds, strength 0..1) => Clip ---------------------------------------------------------

/** Several bowed instruments together. a: seconds until they are there */
function strings(f, d, v = 0.7, { a = 0.28, bright = 1, r = 0.45, n = 4 } = {}) {
  const total = d + r;
  const parts = Array.from({ length: n }, () => {
    const det = 1 + rnd(-0.0055, 0.0055);
    const [vib, ph] = [rnd(4.6, 5.8), rnd(TAU)];
    return osc('saw', (t) => f * det * (1 + 0.0034 * sin(t * vib * TAU + ph) * min(1, t * 2.5)), total).at(rnd(0.02));
  });
  return mix(parts).lp((t) => (700 + 1900 * v * bright) * (0.7 + 0.3 * min(1, t / a)) + f, 0.6).hp(f * 0.7, 0.6)
    .gain(line([0, 0], [a, 1], [max(a + 0.01, d), 0.86], [total, 0])).gain((0.2 * v) / Math.sqrt(n / 4));
}

/** Short strokes, for anything that drives forward. */
function spiccato(f, d, v = 0.7) {
  const t = min(0.32, d * 1.4 + 0.06);
  return mix([0.996, 1.004, 2.003].map((k) => osc('saw', f * k, t).gain(k > 2 ? 0.45 : 1)), noise(0.02).bp(2600, 1).perc(0.001, 0.02).gain(0.7)).lp([1800 + 4200 * v, 800], 0.8).hp(160, 0.6).perc(0.007, t).gain(0.52 * v);
}

/** Horns and trombones; loud ones are brighter. */
function horn(f, d, v = 0.7, { a = 0.07, r = 0.22, bright = 1 } = {}) {
  const total = d + r;
  const open = 420 + 2300 * v * v * bright;
  const parts = [0.995, 1, 1.0045].map((k, i) => {
    const ph = rnd(TAU);
    return osc('saw', (t) => f * k * (1 - 0.022 * exp(-t / 0.045)) * (1 + 0.0028 * sin(t * 31 + ph) * min(1, max(0, t - 0.3) * 2)), total).at(i * 0.006);
  });
  return mix(parts).lp((t) => f + open * (t < a ? t / a : 0.62 + 0.38 * exp(-(t - a) * 2.6)), 0.85).gain(line([0, 0], [a, 1], [a + 0.18, 0.82], [max(a + 0.19, d), 0.76], [total, 0])).gain(0.27 * v);
}

/** People who sing "ah" or "oh" without words. */
function choir(f, d, v = 0.7, { vowel = 'a', a = 0.4, r = 0.7, n = 4 } = {}) {
  const total = d + r;
  const F = { a: [[720, 1], [1120, 0.55], [2600, 0.2], [3300, 0.12]], o: [[480, 1], [820, 0.5], [2500, 0.1], [3200, 0.05]], u: [[330, 1], [720, 0.32], [2300, 0.05]] }[vowel];
  const src = mix(Array.from({ length: n }, () => {
    const det = 1 + rnd(-0.007, 0.007);
    const [vib, ph] = [rnd(4.4, 5.9), rnd(TAU)];
    return osc('saw', (t) => f * det * (1 + 0.0062 * sin(t * vib * TAU + ph) * min(1, t * 1.4)), total).at(rnd(0.05));
  }), noise(total).gain(0.07)).lp(2600 + f, 0.6);
  const k = f > 330 ? 1.13 : 1; // women have shorter throats
  return mix(F.map(([q, g]) => src.copy().bp(q * k, 5.5).gain(g)), src.copy().lp(f * 1.6, 0.7).gain(0.22)).gain(line([0, 0], [a, 1], [max(a + 0.01, d), 0.9], [total, 0])).gain((0.5 * v) / Math.sqrt(n / 4));
}

const harp = (f, d, v = 0.7) => pluck(f, min(2.6, d + 1.4), { bright: 0.55 + 0.3 * v, hold: 0.9965, soft: 0.5 }).lp(2600 + 4200 * v).gain(0.42 * v);
const lute = (f, d, v = 0.7) => pluck(f, min(1.7, d + 0.8), { bright: 0.75, hold: 0.9935, soft: 0.15 }).peakEq(420, 2, 0.7).gain(0.36 * v);
const bell = (f, d, v = 0.7) => ring(tones(BELL, f, 2.4, { bright: 0.62 }), 2.5).gain(0.15 * v);
/** A small wooden flute with audible breath. */
function flute(f, d, v = 0.7, { a = 0.06, r = 0.16 } = {}) {
  const total = d + r;
  const ph = rnd(TAU);
  const pitch = (t) => f * (1 - 0.03 * exp(-t / 0.035)) * (1 + 0.0065 * sin(t * 5.1 * TAU + ph) * min(1, max(0, t - 0.25) * 1.6));
  return mix(osc('sine', pitch, total, { phase: 0 }), osc('sine', (t) => pitch(t) * 2, total, { phase: 0 }).gain(0.2), osc('sine', (t) => pitch(t) * 3, total, { phase: 0 }).gain(0.07),
    noise(total).bp(f * 2, 2.2).gain(0.13), noise(0.05).bp(f * 3, 1).perc(0.004, 0.05).gain(0.35)).gain(line([0, 0], [a, 1], [max(a + 0.01, d), 0.82], [total, 0])).gain(0.3 * v);
}
const bass = (f, d, v = 0.7) => mix(osc('saw', f, d + 0.25).lp([900, 320], 0.8), osc('sine', f, d + 0.25).gain(0.35)).gain(line([0, 0], [0.03, 1], [max(0.04, d), 0.7], [d + 0.25, 0])).gain(0.3 * v);

/** A big drum. t: seconds it booms; fast rhythms need a short one */
const taiko = (v = 0.8, f = 58, t = 0.8) => mix(thump(f * 2.4, f, t, { click: 0, drop: 0.04 }).gain(0.6), ring([[f * 1.59, 0.5, t * 0.4], [f * 2.14, 0.4, t * 0.34], [f * 2.65, 0.34, t * 0.26], [f * 3.5, 0.26, t * 0.2], [f * 5.1, 0.16, t * 0.13]], t * 0.6), noise(0.08, 1).bp(420 + 700 * v, 0.6).perc(0.001, 0.08).gain(2.6 * v), noise(0.012).hp(1800).perc(0.0005, 0.012).gain(0.5 * v)).gain(0.5 * v);
const tom = (v = 0.7, f = 110) => mix(thump(f * 1.7, f, 0.42, { click: 0, drop: 0.035 }), noise(0.05, 1).lp(1500).perc(0.001, 0.05).gain(1.2 * v)).gain(0.5 * v);
const frame = (v = 0.6) => mix(thump(170, 92, 0.3, { click: 0, drop: 0.02 }), noise(0.12).bp(900, 0.7).perc(0.001, 0.12).gain(0.35)).gain(0.42 * v);
const rim = (v = 0.6) => mix(ring([[840, 1, 0.05], [1710, 0.6, 0.035]], 0.07).gain(0.4), noise(0.03).hp(2600).perc(0.0006, 0.03).gain(0.4)).gain(0.5 * v);
const shaker = (v = 0.5) => noise(0.075).hp(5200, 0.7).perc(0.022, 0.06).gain(0.2 * v);
const cymbal = (d = 2, v = 0.7) => mix(noise(d).hp(4200, 0.7).perc(0.004, d).gain(0.34), ring([[3180, 0.5, d * 0.7], [4370, 0.5, d * 0.6], [5230, 0.4, d * 0.5], [6810, 0.4, d * 0.4]], d).gain(0.08)).gain(v);
const swell = (d = 1.5, v = 0.6) => noise(d).hp([6500, 3200], 0.7).gain((t) => (t / d) ** 2.6).fade(0, 0.03).gain(0.32 * v);
const anvil = (v = 0.6) => ring([[1180, 1, 0.5], [1690, 0.8, 0.4], [2540, 0.6, 0.3], [3810, 0.5, 0.2], [5270, 0.3, 0.14]], 0.6).gain(0.2 * v);

// --- the sheet ------------------------------------------------------------------------------------------------------------

/** Two channels that instruments are placed on. */
export class Stage {
  constructor(beats, bpm, tail = 5) {
    this.beat = 60 / bpm;
    this.dur = beats * this.beat;
    this.L = Clip.empty(this.dur + tail);
    this.Q = Clip.empty(this.dur + tail);
  }

  /** pan: -1 left .. 1 right; loose: seconds of human imprecision */
  put(clip, beat, { pan = 0, loose = 0.006 } = {}) {
    const s = max(0, floor((beat * this.beat + rnd(-loose, loose) + clip.start) * R));
    const [a, b] = [cos((pan + 1) * PI * 0.25) * 1.2, sin((pan + 1) * PI * 0.25) * 1.2];
    const { d } = clip;
    const n = min(d.length, this.L.d.length - s);
    for (let i = 0; i < n; i++) {
      this.L.d[s + i] += d[i] * a;
      this.Q.d[s + i] += d[i] * b;
    }
    return this;
  }

  /**
   * Play notes: 'd4:1.5 e4:.5 -:1 d4+f4+a4:2' (length in beats, - is a rest).
   * @param play instrument, @param o v: strength, pan, len: share of the length that is held, swing of strength
   */
  play(instrument, text, { from = 0, v = 0.7, pan = 0, len = 0.95, opt, loose, accent = 0.12, up = 1 } = {}) {
    let at = from;
    for (const w of text.trim().split(/\s+/)) {
      if (w === '|') continue;
      const [names, l] = w.split(':');
      const beats = Number(l ?? 1);
      if (names !== '-') {
        const strong = at % 4 < 0.01 ? 1 + accent : at % 1 < 0.01 ? 1 : 1 - accent;
        for (const q of names.split('+')) this.put(instrument(hz(q) * up, beats * this.beat * len, v * strong * rnd(0.93, 1.05), opt), at, { pan: pan + rnd(-0.06, 0.06), loose });
      }
      at += beats;
    }
    return this;
  }

  /** Drums: one letter per step; upper case is loud, . is a rest. */
  drums(map, rows, { from = 0, bars = 1, step = 0.25, v = 1, pan = 0 } = {}) {
    for (const row of rows) {
      const [k, pattern] = row.split(/\s+/, 2);
      const s = pattern.replace(/\|/g, '');
      for (let i = 0; i < (bars * 4) / step; i++) {
        const c = s[i % s.length];
        if (c === '.') continue;
        const loud = c === c.toUpperCase() ? 1 : 0.55;
        this.put(map[k](v * loud * rnd(0.88, 1.06)), from + i * step, { pan: pan + (k.charCodeAt(0) % 5 - 2) * 0.13 });
      }
    }
    return this;
  }

  /** Into the hall, and closed to a loop if wanted. */
  done({ time = 2.4, wet = 0.34, dark = 0.36, target = 0.1, loops = true, wide = 1.15, low = 0.3, high = 0.02 } = {}) {
    let ch = room(this.L, { right: this.Q, time, wet, dark, wide, tail: 0.5 });
    ch = loops ? loop(ch, this.dur) : ch.map((c) => c.fade(0.002, 0.6));
    for (const c of ch) balance(c.hp(34), low, high);
    const k = target / max(1e-6, average(ch));
    for (const c of ch) for (let i = 0; i < c.d.length; i++) { const v = c.d[i] * k; c.d[i] = v > 0.75 || v < -0.75 ? Math.sign(v) * (0.75 + 0.24 * tanh((Math.abs(v) - 0.75) / 0.24)) : v; }
    return ch;
  }
}

/** The last touch: not too much bass, and always a little air at the top. low, high: share of the energy below 200 Hz, above 4 kHz */
function balance(c, low, high) {
  const a = c.copy().lp(190, 0.7);
  const b = c.copy().hp(3200, 0.6);
  let [ea, eb, em] = [1e-9, 1e-9, 1e-9];
  for (let i = 0; i < c.d.length; i++) {
    ea += a.d[i] ** 2;
    eb += b.d[i] ** 2;
    em += (c.d[i] - a.d[i]) ** 2;
  }
  const ka = min(1, Math.sqrt((low * em) / ((1 - low) * ea))) - 1;
  const kb = min(3.2, max(1, Math.sqrt((high * (em + min(ea, em * low))) / eb))) - 1;
  for (let i = 0; i < c.d.length; i++) c.d[i] += a.d[i] * ka + b.d[i] * kb;
  return c;
}

/** Loudness over the whole piece, deep tones count less. */
function average(ch) {
  let [s, n] = [0, 0];
  for (const c of ch) { const q = c.copy().hp(90); for (const v of q.d) s += v * v; n += q.d.length; }
  return Math.sqrt(s / n);
}

/** Broken chords for harp or lute. */
const arp = (chord, order, len = 0.5) => order.map((i) => `${chord[i]}:${len}`).join(' ');

// --- the pieces -------------------------------------------------------------------------------------------------------------

/** Chords as [bass, tones low to high] */
const C = {
  dm: ['d2', ['d3', 'a3', 'd4', 'f4', 'a4']], bb: ['bb1', ['bb2', 'f3', 'bb3', 'd4', 'f4']], f: ['f2', ['f3', 'a3', 'c4', 'f4', 'a4']], c: ['c2', ['c3', 'g3', 'c4', 'e4', 'g4']],
  gm: ['g1', ['g2', 'd3', 'bb3', 'd4', 'g4']], a: ['a1', ['a2', 'e3', 'a3', 'c#4', 'e4']], asus: ['a1', ['a2', 'e3', 'a3', 'd4', 'e4']], eb: ['eb2', ['eb3', 'bb3', 'eb4', 'g4', 'bb4']], am: ['a1', ['a2', 'e3', 'a3', 'c4', 'e4']],
  fmaj: ['f2', ['f3', 'c4', 'e4', 'a4', 'c5']], g: ['g1', ['g2', 'd3', 'b3', 'd4', 'g4']], dm9: ['d2', ['d3', 'a3', 'e4', 'f4', 'a4']], bbmaj: ['bb1', ['bb2', 'f3', 'a3', 'd4', 'f4']], cadd: ['c2', ['c3', 'g3', 'd4', 'e4', 'g4']], d: ['d2', ['d3', 'a3', 'd4', 'f#4', 'a4']], e: ['e2', ['e3', 'b3', 'd4', 'g4', 'b4']],
};
const pad = (s, names, { inst = strings, v = 0.5, beats = 4, opt, low = true, from = 0, spread = 0.5, top = 5 } = {}) => {
  names.forEach((n, i) => {
    const [b, t] = C[n];
    if (low) s.put(inst(hz(b) * 2, beats * s.beat, v * 0.9, opt), from + i * beats, { pan: 0.25, loose: 0.02 });
    t.slice(1, top).forEach((q, j, l) => s.put(inst(hz(q), beats * s.beat, v * (1 - j * 0.09), opt), from + i * beats, { pan: ((j / Math.max(1, l.length - 1)) * 2 - 1) * spread, loose: 0.02 }));
  });
};

const KIT = { t: (v) => taiko(v), k: (v) => taiko(v, 48), T: (v) => taiko(v, 66, 0.36), b: (v) => taiko(v, 52, 0.5), m: (v) => tom(v), h: (v) => tom(v, 156), f: (v) => frame(v), r: (v) => rim(v), s: (v) => shaker(v), a: (v) => anvil(v) };

const THEME_A = 'd4:1.5 e4:.5 f4:1 a4:1 | bb4:2 a4:1 g4:1 | a4:1.5 f4:.5 c5:2 | g4:3 e4:1';
const THEME_B = 'd4:1.5 e4:.5 f4:1 a4:1 | d5:2 c5:1 bb4:1 | d5:1 c5:.5 bb4:.5 a4:1 g4:1 | a4:4';
const THEME_C = 'f4:1.5 g4:.5 a4:1 bb4:1 | c5:2 e5:2 | f5:1.5 e5:.5 d5:1 c5:1 | a4:3 f4:1 | g4:1.5 a4:.5 bb4:1 d5:1 | f5:2 e5:1 d5:1 | eb5:2 d5:1 bb4:1 | c#5:2 e5:2';

export const PIECES = {
  /** Behind the lobby: the main theme, first far away, then with everybody. */
  theme: { bpm: 84, rate: 24000, beats: 64, target: 0.095, layers: { all: (s) => {
    const A = ['dm', 'bb', 'f', 'c', 'dm', 'bb', 'gm', 'a'];
    const B = ['bb', 'c', 'dm', 'f', 'gm', 'dm', 'eb', 'a'];
    pad(s, A, { v: 0.36, opt: { a: 0.5 } });
    pad(s, B, { from: 32, v: 0.46, opt: { a: 0.35, bright: 1.2 } });
    A.forEach((n, i) => s.play(harp, arp(C[n][1], [0, 1, 2, 3, 4, 3, 2, 1]), { from: i * 4, v: 0.8, pan: -0.45 }));
    B.forEach((n, i) => s.play(harp, arp(C[n][1], [0, 2, 1, 3, 2, 4, 3, 1]), { from: 32 + i * 4, v: 0.85, pan: -0.45 }));
    s.play(horn, `${THEME_A} ${THEME_B}`, { v: 0.62, pan: 0.2, opt: { a: 0.09 } });
    s.play(flute, `-:16 -:8 -:2 f5:1 e5:1 | e5:2 -:2`, { v: 0.4, pan: -0.2 });
    s.play(horn, THEME_C, { from: 32, v: 0.78, pan: 0.2 });
    s.play(horn, THEME_C, { from: 32, v: 0.5, pan: 0.45, up: 0.5 });
    s.play(strings, THEME_C, { from: 32, v: 0.55, pan: -0.35, up: 2, opt: { a: 0.12, bright: 1.3 } });
    pad(s, B, { from: 32, inst: choir, v: 0.42, low: false, opt: { vowel: 'a' } });
    s.drums(KIT, ['t D...........d...', 'f ....d.....d.d...'], { from: 0, bars: 8, v: 0.8 });
    s.drums(KIT, ['t D.....d.D.....d.', 'k D...............', 'm ....d.d.....d.dd', 's s.s.s.s.s.s.s.s.'], { from: 32, bars: 8, v: 1.1 });
    s.put(swell(2.4, 0.8), 28.6).put(cymbal(3, 0.5), 32).put(swell(1.6, 0.6), 61.7);
  } } },

  /** While nothing happens: thin and calm, so that one hears the forest. */
  day: { bpm: 76, beats: 64, rate: 24000, target: 0.075, layers: {
    base: (s) => {
      const H = ['fmaj', 'g', 'am', 'fmaj', 'cadd', 'g', 'fmaj', 'fmaj', 'dm9', 'am', 'bbmaj', 'cadd', 'dm9', 'g', 'fmaj', 'cadd'];
      pad(s, H, { v: 0.2, opt: { a: 0.9, r: 0.9, bright: 0.9 } });
      H.forEach((n, i) => s.play(harp, arp(C[n][1], i % 2 ? [0, 2, 3, 4, 2, 3] : [0, 1, 3, 2, 4, 3], 0.5), { from: i * 4 + (i % 4 === 3 ? 0.5 : 0), v: 0.72, pan: -0.35 }));
    },
    tune: (s) => {
      s.play(flute, '-:4 -:2 c5:1 d5:1 | e5:3 d5:.5 c5:.5 | a4:4 | -:2 g4:1 a4:1 | b4:2.5 a4:.5 g4:1 | a4:4 | -:4', { v: 0.6, pan: 0.2 });
      s.play(flute, '-:2 d5:1 e5:1 | c5:2 b4:1 a4:1 | f4:3 g4:1 | e4:4 | -:2 f4:1 a4:1 | b4:2 d5:2 | c5:3 a4:1 | g4:4', { from: 32, v: 0.6, pan: 0.2 });
      s.play(lute, '-:4 a3:1 e4:1 b3:1 e4:1 -:8 c4:1 g4:1 d4:2 -:8 -:4 a3:1 e4:1 c4:2 -:8 d4:1 a4:1 f4:2 -:4 c4:1 e4:1 g4:2', { v: 0.8, pan: 0.5 });
    },
  } },

  night: { bpm: 66, beats: 48, rate: 24000, target: 0.07, layers: {
    base: (s) => {
      const H = ['dm9', 'bbmaj', 'gm', 'am', 'dm9', 'bbmaj', 'eb', 'asus', 'dm9', 'gm', 'bbmaj', 'am'];
      pad(s, H, { v: 0.4, opt: { a: 1.1, r: 1.1, bright: 0.45 }, top: 4 });
      pad(s, H, { inst: choir, v: 0.2, low: false, opt: { vowel: 'u', a: 1.2, r: 1.2 }, top: 4 });
      H.forEach((n, i) => { if (i % 2 === 0) s.play(bell, arp([...C[n][1], 'e5', 'f5'], [4, 6, 3], 1.5), { from: i * 4 + 1, v: 0.9, pan: -0.4, up: 2 }); });
    },
    tune: (s) => {
      s.play(flute, '-:6 a4:1 bb4:1 | a4:2 f4:1 e4:1 | d4:4 | -:6 e4:1 f4:1 | g4:2 f4:1 eb4:1 | d4:3 e4:1 | a3:4 -:12', { v: 0.5, pan: 0.25, up: 1 });
      s.play(strings, '-:32 d3:3 f3:1 | g3:4 | f3:2 d3:2 | c3:2 e3:2', { v: 0.42, pan: -0.25, opt: { a: 0.4, n: 2, bright: 0.8 } });
    },
  } },

  /** When it gets serious: drums and strings first, brass and voices when several heroes fight. */
  battle: { bpm: 138, beats: 64, target: 0.11, layers: {
    drive: (s) => {
      const H = ['dm', 'dm', 'bb', 'c', 'dm', 'dm', 'gm', 'a', 'dm', 'f', 'bb', 'c', 'gm', 'bb', 'eb', 'a'];
      H.forEach((n, i) => {
        const [b, t] = C[n];
        const r = hz(b) * 2;
        [0, 0, 1, 0, 2, 0, 1, 0].forEach((q, k) => s.put(spiccato(q ? hz(t[q]) : r, 0.5 * s.beat, k % 4 ? 0.62 : 0.85), i * 4 + k * 0.5, { pan: k % 2 ? 0.35 : -0.35, loose: 0.004 }));
        [0, 3, 6].forEach((k) => s.put(bass(r * 0.5, 0.42 * s.beat * 2, 0.75), i * 4 + k * 0.5, { loose: 0.004 }));
        s.put(bass(r, 0.4 * s.beat, 0.5), i * 4 + 3.5, { loose: 0.004 });
      });
      s.drums(KIT, ['T D.....d.D..d....', 'm ....d.......d.d.', 's S.s.S.s.S.s.S.s.', 'r ....R.......R...'], { bars: 8, v: 0.85 });
      s.drums(KIT, ['T D..d..d.D..d..d.', 'b D.......D.......', 'm ....d..d....d.dd', 'h ..........d.....', 's S.s.S.s.S.s.S.s.', 'r ....R.......R..r'], { from: 32, bars: 8, v: 0.9 });
      s.drums(KIT, ['m ..............DD', 'h ............dd..'], { from: 28, bars: 1, v: 0.9 });
      s.drums(KIT, ['T D.D.D.DDD.DDDDDD'], { from: 60, bars: 1, v: 0.8 });
      s.put(cymbal(2.4, 0.45), 0).put(cymbal(2.4, 0.5), 32).put(swell(1.4, 0.6), 28.8);
    },
    power: (s) => {
      s.play(horn, 'd4:3 a3:1 | d4:2 e4:1 f4:1 | f4:3 d4:1 | e4:2 g4:2 | a4:3 f4:1 | d4:2 f4:2 | g4:2 bb4:1 g4:1 | a4:2 c#5:2', { v: 0.85, pan: 0.25, opt: { a: 0.045, bright: 1.25 } });
      s.play(horn, 'd3:4 | d3:4 | bb2:4 | c3:4 | d3:4 | d3:4 | g2:4 | a2:4 | d3:4 | f3:4 | bb2:4 | c3:4 | g2:4 | bb2:4 | eb3:4 | a2:4', { v: 0.8, pan: -0.2, opt: { a: 0.05, bright: 1.1 } });
      s.play(horn, 'd5:1.5 c5:.5 a4:2 | c5:1.5 a4:.5 f4:2 | bb4:1.5 a4:.5 bb4:1 d5:1 | c5:2 e5:2 | d5:1.5 bb4:.5 g4:2 | f4:1 g4:1 bb4:1 d5:1 | eb5:2 g5:1 eb5:1 | c#5:2 a4:2', { from: 32, v: 0.9, pan: 0.25, opt: { a: 0.045, bright: 1.3 } });
      const H = ['dm', 'dm', 'bb', 'c', 'dm', 'dm', 'gm', 'a', 'dm', 'f', 'bb', 'c', 'gm', 'bb', 'eb', 'a'];
      pad(s, H, { inst: choir, v: 0.6, low: false, opt: { vowel: 'a', a: 0.12, r: 0.35 } });
      s.drums(KIT, ['a D.......D.......', 'b D...D...D...D...'], { bars: 16, v: 0.6 });
      s.put(cymbal(2.6, 0.7), 0).put(cymbal(2.6, 0.6), 16).put(cymbal(2.6, 0.75), 32).put(cymbal(2.6, 0.6), 48).put(swell(1.6, 0.8), 60.3);
    },
  } },

  victory: { bpm: 96, beats: 26, target: 0.13, once: true, layers: { all: (s) => {
    s.play(horn, 'd4:.5 d4:.5 f#4:.5 a4:.5 d5:2 | c5:1 bb4:1 c5:2 | d5:1.5 e5:.5 f#5:2 | e5:1 c#5:1 d5:4', { v: 0.95, pan: 0.2, opt: { a: 0.04, bright: 1.3 } });
    s.play(horn, 'a3:.5 a3:.5 d4:.5 f#4:.5 a4:2 | g4:1 f4:1 g4:2 | a4:1.5 c5:.5 d5:2 | c5:1 a4:1 a4:4', { v: 0.75, pan: -0.2, opt: { a: 0.04 } });
    s.play(strings, '-:2 d5+f#5+a5:2 | c5+e5+g5:4 | d5+f#5+a5:4 | a4+c#5+e5:2 | d5+f#5+a5+d6:6', { v: 0.7, pan: -0.3, opt: { a: 0.12, bright: 1.3 } });
    s.play(bass, '-:2 d2:2 | bb1:2 c2:2 | d2:4 | a1:2 | d2:6', { v: 0.9 });
    s.play(choir, '-:2 d4+f#4+a4:2 | bb3+d4+f4:2 c4+e4+g4:2 | d4+f#4+a4:4 | a3+c#4+e4:2 | d4+f#4+a4+d5:7', { v: 0.75, opt: { vowel: 'a', a: 0.14 } });
    s.play(bell, '-:12 d5:.5 f#5:.5 a5:.5 d6:.5 f#6:2', { v: 0.8, pan: -0.4 });
    s.drums(KIT, ['T d.d.ddDDD.......'], { bars: 1, v: 0.9 });
    [2, 4, 6, 8, 12, 14].forEach((b) => s.put(taiko(1), b).put(cymbal(2.6, b === 14 || b === 2 ? 0.9 : 0.45), b));
    [12, 12.5, 13, 13.25, 13.5, 13.75].forEach((b, i) => s.put(taiko(0.5 + i * 0.08, 64), b));
  } } },

  defeat: { bpm: 60, beats: 16, target: 0.1, once: true, layers: { all: (s) => {
    s.play(strings, 'd4+f4+a4:3 c4+e4+a4:1 | bb3+d4+g4:4 | a3+d4+f4:2 a3+c#4+e4:2 | d3+a3+d4+f4:4', { v: 0.7, opt: { a: 0.45, bright: 0.7, r: 1 } });
    s.play(strings, 'a4:2 g4:1 f4:1 | d5:2 bb4:1 g4:1 | f4:2 e4:2 | d4:4', { v: 0.6, pan: -0.25, opt: { a: 0.3, n: 2 } });
    s.play(choir, 'd3+a3:4 | g3+bb3:4 | a3+f3:2 a3+e3:2 | d3+a3:4', { v: 0.6, opt: { vowel: 'o', a: 0.6, r: 1 } });
    s.play(horn, '-:8 -:2 a3:2 | d3:4', { v: 0.5, pan: 0.3, opt: { a: 0.2, bright: 0.6 } });
    s.play(bell, 'd3:4 d3:4 d3:4 d3:4', { v: 1 });
    [0, 4, 8, 12].forEach((b) => s.put(taiko(0.7, 44), b));
  } } },
};

// --- surroundings ------------------------------------------------------------------------------------------------------------

/** Loops of two channels. The two sides are made separately, so that they surround the listener. */
const both = (dur, make) => {
  const over = 1.2;
  return [0, 1].map(() => {
    const c = make(dur + over);
    const n = floor(dur * R);
    const o = new Float32Array(n);
    const f = c.d.length - n;
    for (let i = 0; i < n; i++) o[i] = i < f ? c.d[i] * Math.sqrt(i / f) + c.d[n + i] * Math.sqrt(1 - i / f) : c.d[i];
    return new Clip(o);
  });
};
export const PLACES = {
  /** Leaves in the wind. */
  forest: { target: 0.05, make: () => both(13, (d) => {
    const [a, b] = [rnd(TAU), rnd(TAU)];
    const gust = (t) => 0.55 + 0.3 * sin(t * 0.48 * 2 + a) + 0.15 * sin(t * 1.93 + b);
    return mix(noise(d, 1).bp((t) => 520 + 380 * gust(t), 0.5).gain(gust), noise(d).bp((t) => 3600 + 1500 * gust(t), 0.6).gain((t) => 0.1 * gust(t) ** 2));
  }) },
  river: { target: 0.06, make: () => both(9, (d) => {
    const drops = Clip.empty(d);
    const c = mix(noise(d, 1).bp(620, 0.5).gain(0.9), noise(d).bp(2400, 0.7).gain((t) => 0.12 + 0.05 * sin(t * 3.1)), noise(d, 2).lp(220).gain(0.8));
    for (let t = 0; t < d - 0.1; t += rnd(0.012, 0.07)) { // bubbles
      const f = rnd(420, 1900);
      const q = osc('sine', [f, f * rnd(1.15, 1.7)], rnd(0.02, 0.055)).perc(0.006, 0.05).gain(rnd(0.05, 0.4));
      const s = floor(t * R);
      for (let i = 0; i < q.d.length && s + i < drops.d.length; i++) drops.d[s + i] += q.d[i];
    }
    return mix(c, drops);
  }) },
  /** Crickets. */
  night: { target: 0.035, make: () => both(11, (d) => {
    const c = noise(d, 1).bp(420, 0.5).gain(0.25);
    const all = [c];
    for (let k = 0; k < 5; k++) {
      const f = rnd(3900, 5200);
      const [gap, rate, loud, ph] = [rnd(0.5, 1.5), rnd(26, 40), rnd(0.08, 0.3), rnd(1)];
      all.push(osc('sine', f, d).gain((t) => { const x = (t + ph) % gap; const y = (x * rate) % 1; return x < gap * 0.45 && y < 0.5 ? loud * sin(y * TAU) ** 2 : 0; }));
    }
    return mix(all);
  }) },
  /** The land of Dusk: a deep breath that never ends, and glowing cracks. */
  dusk: { target: 0.05, make: () => both(14, (d) => {
    const [a, b] = [rnd(TAU), rnd(TAU)];
    return mix(noise(d, 2).lp(190).gain(0.45), noise(d, 1).bp((t) => 340 + 170 * sin(t * 0.9 + b), 2.4).gain((t) => 0.45 + 0.35 * sin(t * 0.62 + a)), [82.4, 123.5, 164.8, 196].map((f, i) => osc('saw', (t) => f * (1 + 0.004 * sin(t * 0.7 + i + a)), d).lp(420, 1.2).gain((t) => (0.12 + 0.1 * sin(t * (0.45 + i * 0.13) + b + i * 2)) / (i + 1))), crackle(d, 3, 700, 3200).gain(0.5));
  }) },
};

/** One piece: { layer: [left, right], ... } */
export function perform(name) {
  const p = PIECES[name];
  const rate = p.rate ?? 32000;
  const out = {};
  Object.entries(p.layers).forEach(([k, write], i) => {
    setup(name.length * 971 + i * 31 + name.charCodeAt(0), rate);
    const s = new Stage(p.beats, p.bpm);
    write(s);
    out[k] = s.done({ target: p.target * (k === 'tune' ? 0.8 : k === 'power' ? 1.05 : 1), loops: !p.once, ...(name === 'battle' ? { time: 1.7, wet: 0.26, low: 0.24, high: 0.04 } : name === 'night' ? { time: 3.4, wet: 0.45 } : {}) });
  });
  return { rate, parts: out };
}

export function place(name) {
  const rate = 32000;
  setup(name.length * 577 + name.charCodeAt(1), rate);
  const ch = PLACES[name].make();
  const k = PLACES[name].target / max(1e-6, average(ch));
  return { rate, parts: { all: ch.map((c) => c.gain(k)) } };
}
