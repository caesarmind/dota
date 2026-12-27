// Building blocks for sounds: noise, oscillators, filters, struck metal and wood, strings, drums, echoes.
// Pure arithmetic without any browser functions, so that it runs in a worker and in tests.

export const TAU = Math.PI * 2;
const { sin, cos, exp, tan, tanh, abs, min, max, floor, ceil, PI, sqrt } = Math;

/** Samples per second. Music is made with fewer of them than effects (see setup). */
export let R = 44100;
let state = 1;

/** Start a new sound: everything that looks random is the same every time for the same number. */
export function setup(seed, rate = 44100) {
  state = (seed * 2654435761) >>> 0 || 1;
  R = rate;
}
export function rnd(a = 1, b) {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? v * a : a + v * (b - a);
}
export const pick = (list) => list[floor(rnd(list.length))];

/** A value that may change: a number, [from, to] over the length of the sound, or a function of seconds. */
const curve = (v, dur) => {
  if (typeof v === 'function') return v;
  if (Array.isArray(v)) {
    const k = Math.log(v[1] / v[0]) / dur;
    return (t) => v[0] * exp(k * min(t, dur));
  }
  return () => v;
};

/** Straight lines through [seconds, value] pairs. */
export const line = (...p) => (t) => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t < p[i][0]) return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (t - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
  return p[p.length - 1][1];
};

const STEP = 16; // samples between two looks at a changing value

export class Clip {
  constructor(data, start = 0) {
    this.d = data;
    this.start = start; // seconds, used by mix()
  }

  static empty(dur) { return new Clip(new Float32Array(ceil(dur * R))); }
  get dur() { return this.d.length / R; }
  copy() { return new Clip(this.d.slice(), this.start); }
  at(t) { this.start = t; return this; }

  // --- loudness --------------------------------------------------------------------------------------------

  /** Multiply by a number or a function of time. */
  gain(g) {
    const { d } = this;
    if (typeof g === 'number') for (let i = 0; i < d.length; i++) d[i] *= g;
    else {
      let a = g(0);
      for (let i = 0; i < d.length; i += STEP) {
        const b = g((i + STEP) / R);
        const n = min(STEP, d.length - i);
        for (let j = 0; j < n; j++) d[i + j] *= a + ((b - a) * j) / STEP;
        a = b;
      }
    }
    return this;
  }

  /** Rise in `a` seconds, then fall; after `d` seconds a thousandth is left. */
  perc(a, d) {
    const k = 6.9 / d;
    const n = this.d.length;
    const na = max(1, a * R);
    const out = min(n, 0.004 * R);
    for (let i = 0; i < n; i++) this.d[i] *= (i < na ? i / na : exp((-(i - na) / R) * k)) * (n - i < out ? (n - i) / out : 1);
    return this;
  }

  /** Soft start and end. */
  fade(a = 0.005, b = 0.02) {
    const { d } = this;
    const [na, nb] = [min(d.length, floor(a * R)), min(d.length, floor(b * R))];
    for (let i = 0; i < na; i++) d[i] *= 0.5 - 0.5 * cos((PI * i) / na);
    for (let i = 0; i < nb; i++) d[d.length - 1 - i] *= 0.5 - 0.5 * cos((PI * i) / nb);
    return this;
  }

  /** Trembling: depth 0..1 */
  trem(freq, depth, shape = 0) {
    const f = curve(freq, this.dur);
    let p = rnd();
    for (let i = 0; i < this.d.length; i++) {
      if (i % STEP === 0) this.step = f(i / R) / R;
      p += this.step;
      const w = shape ? (p % 1 < 0.5 ? 1 : 0) : 0.5 + 0.5 * sin(TAU * p);
      this.d[i] *= 1 - depth * w;
    }
    return this;
  }

  /** Warm distortion: the louder, the more it is squeezed. */
  drive(k) {
    const n = tanh(k);
    for (let i = 0; i < this.d.length; i++) this.d[i] = tanh(this.d[i] * k) / n;
    return this;
  }

  peak() {
    let m = 0;
    for (const v of this.d) if (v > m) m = v; else if (-v > m) m = -v;
    return m;
  }
  norm(p = 1) { const m = this.peak(); return m > 1e-9 ? this.gain(p / m) : this; }

  // --- filters ---------------------------------------------------------------------------------------------

  filter(kind, freq, q = 0.8) {
    const { d } = this;
    const f = curve(freq, this.dur);
    let [s1, s2, a1, a2, a3, k] = [0, 0, 0, 0, 0, 1 / q];
    for (let i = 0; i < d.length; i++) {
      if (i % STEP === 0) {
        const g = tan(PI * min(0.49, max(8, f(i / R)) / R));
        a1 = 1 / (1 + g * (g + k));
        a2 = g * a1;
        a3 = g * a2;
      }
      const v3 = d[i] - s2;
      const v1 = a1 * s1 + a2 * v3;
      const v2 = s2 + a2 * s1 + a3 * v3;
      s1 = 2 * v1 - s1;
      s2 = 2 * v2 - s2;
      d[i] = kind === 'lp' ? v2 : kind === 'bp' ? v1 * k : d[i] - k * v1 - v2;
    }
    return this;
  }
  lp(f, q) { return this.filter('lp', f, q); }
  hp(f, q) { return this.filter('hp', f, q); }
  bp(f, q) { return this.filter('bp', f, q); }

  /** Lift or lower a region: a little of the band-passed sound added. */
  peakEq(f, q, amount) {
    const b = this.copy().bp(f, q);
    for (let i = 0; i < this.d.length; i++) this.d[i] += b.d[i] * amount;
    return this;
  }

  // --- time ------------------------------------------------------------------------------------------------

  reverse() { this.d.reverse(); return this; }

  /** Faster and higher, or slower and lower. */
  speed(k) {
    const n = floor(this.d.length / k);
    const o = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = i * k;
      const j = floor(x);
      o[i] = this.d[j] + ((this.d[j + 1] ?? 0) - this.d[j]) * (x - j);
    }
    this.d = o;
    return this;
  }

  /** Echoes: delay in seconds, how much comes back each time. */
  echo(delay, back, times = 4, dark = 2400) {
    const n = floor(delay * R);
    const o = new Float32Array(this.d.length + n * times);
    o.set(this.d);
    let part = this.copy();
    for (let k = 1; k <= times; k++) {
      part = part.lp(dark).gain(back);
      for (let i = 0; i < part.d.length; i++) o[i + n * k] += part.d[i];
    }
    this.d = o;
    return this;
  }
}

/** Add sounds up; each starts at its own time (see Clip.at). */
export function mix(...clips) {
  const list = clips.flat().filter(Boolean);
  let n = 0;
  for (const c of list) n = max(n, floor(c.start * R) + c.d.length);
  const o = new Float32Array(n);
  for (const c of list) {
    const s = floor(c.start * R);
    const { d } = c;
    for (let i = max(0, -s); i < d.length; i++) o[s + i] += d[i];
  }
  return new Clip(o);
}

/** Many small sounds spread at random. rate: per second, may change over time. make(t) returns one of them. */
export function grains(dur, rate, make) {
  const f = curve(rate, dur);
  const list = [];
  for (let t = 0; t < dur;) {
    t += -Math.log(1 - rnd() * 0.999) / max(0.5, f(t));
    if (t < dur) list.push(make(t).at(t));
  }
  return list.length ? mix(list) : Clip.empty(0.01);
}

// --- sources --------------------------------------------------------------------------------------------------

/** color: 0 white, 1 pink (softer), 2 brown (rumble) */
export function noise(dur, color = 0) {
  const c = Clip.empty(dur);
  const { d } = c;
  let [a, b, e] = [0, 0, 0];
  for (let i = 0; i < d.length; i++) {
    const w = rnd() * 2 - 1;
    if (color === 0) d[i] = w;
    else if (color === 1) {
      a = 0.99765 * a + w * 0.099046;
      b = 0.963 * b + w * 0.2965164;
      e = 0.57 * e + w * 1.0526913;
      d[i] = (a + b + e + w * 0.1848) * 0.28;
    } else {
      a = (a + 0.02 * w) / 1.02;
      d[i] = a * 3.5;
    }
  }
  return c;
}

/** kind: sine, saw, square, tri. freq: number, [from, to] or function of time. */
export function osc(kind, freq, dur, { phase = rnd(), width = 0.5 } = {}) {
  const c = Clip.empty(dur);
  const { d } = c;
  const f = curve(freq, dur);
  let p = phase % 1;
  let s = 0;
  const blep = (x, dt) => { // rounds off the corners that would ring
    if (x < dt) { const q = x / dt; return q + q - q * q - 1; }
    if (x > 1 - dt) { const q = (x - 1) / dt; return q * q + q + q + 1; }
    return 0;
  };
  for (let i = 0; i < d.length; i++) {
    if (i % STEP === 0) s = min(0.45, f(i / R) / R);
    if (kind === 'sine') d[i] = sin(TAU * p);
    else if (kind === 'saw') d[i] = 2 * p - 1 - blep(p, s);
    else if (kind === 'square') d[i] = (p < width ? 1 : -1) + blep(p, s) - blep((p + 1 - width) % 1, s);
    else d[i] = 4 * abs(p - 0.5) - 1;
    p += s;
    if (p >= 1) p -= 1;
  }
  return c;
}

/** One tone that bends another: bells, strange creatures. ratio and depth of the bending tone. */
export function fm(freq, ratio, depth, dur) {
  const c = Clip.empty(dur);
  const f = curve(freq, dur);
  const m = curve(depth, dur);
  let [p, q, s, k] = [0, 0, 0, 0];
  for (let i = 0; i < c.d.length; i++) {
    if (i % STEP === 0) {
      s = f(i / R) / R;
      k = m(i / R);
    }
    c.d[i] = sin(TAU * p + k * sin(TAU * q));
    p += s;
    q += s * ratio;
  }
  return c;
}

/**
 * Something solid that rings after a blow: a few tones, each dying at its own speed.
 * @param {number[][]} tones [frequency, loudness, seconds until it is gone]
 */
export function ring(tones, dur, { spread = 0.012 } = {}) {
  const c = Clip.empty(dur);
  const { d } = c;
  for (const [f0, a, t60] of tones) {
    const f = f0 * (1 + rnd(-spread, spread));
    if (f > R * 0.46) continue;
    const r = exp(-6.9 / (t60 * R));
    const b = 2 * r * cos((TAU * f) / R);
    const c2 = -r * r;
    let y1 = sin((TAU * f) / R) * a; // starts at zero, so there is no click
    let y2 = 0;
    const n = min(d.length, ceil(t60 * R * 1.3));
    for (let i = 0; i < n; i++) {
      d[i] += y1;
      const y = b * y1 + c2 * y2;
      y2 = y1;
      y1 = y;
    }
  }
  return c.fade(0.0004, 0.01);
}

export const METAL = [1, 1.47, 2.09, 2.56, 3.18, 3.97, 5.02, 6.3];
export const PLATE = [1, 1.73, 2.31, 3.13, 4.02, 4.9, 6.7];
export const WOOD = [1, 2.57, 4.65, 6.9];
export const STONE = [1, 1.38, 1.93, 2.74, 3.6];
export const BELL = [0.5, 1, 1.19, 1.5, 2, 2.74, 3, 4.07, 5.4];
export const GLASS = [1, 1.62, 2.41, 3.36, 4.27, 5.63];
/** The tones of a material around a base frequency; higher ones are softer and shorter. */
export const tones = (set, f, t60, { bright = 0.75, short = 0.8 } = {}) => set.map((m, i) => [f * m, bright ** i, t60 * short ** i]);

/** A plucked or bowed string (Karplus and Strong). bright 0..1, soft: how muffled the finger is */
export function pluck(freq, dur, { bright = 0.6, hold = 0.996, soft = 0.35 } = {}) {
  const c = Clip.empty(dur);
  const { d } = c;
  const s = 0.5 + 0.5 * bright;
  const len = R / freq - (1 - s); // the muffling filter below takes a part of a sample
  const n = max(2, floor(len));
  const frac = len - n;
  const buf = new Float32Array(n + 1);
  let q = 0;
  for (let i = 0; i <= n; i++) {
    q += (rnd() * 2 - 1 - q) * (1 - soft);
    buf[i] = q;
  }
  let mean = 0;
  for (const v of buf) mean += v / buf.length;
  for (let i = 0; i <= n; i++) buf[i] -= mean;
  let [p, last] = [0, 0];
  for (let i = 0; i < d.length; i++) {
    const a = buf[p];
    const b = buf[(p + 1) % (n + 1)];
    const v = a + (b - a) * (1 - frac);
    d[i] = v;
    const w = (s * v + (1 - s) * last) * hold;
    last = v;
    buf[p] = w;
    p = (p + 1) % (n + 1);
  }
  return c.fade(0.0008, 0.03);
}

/** A blow that is felt more than heard: a tone that drops fast. */
export function thump(f0, f1, dur, { click = 0.25, drop = 0.05 } = {}) {
  const c = osc('sine', (t) => f1 + (f0 - f1) * exp(-t / drop), dur, { phase: 0 }).perc(0.0015, dur);
  return click ? mix(c, noise(0.012).lp(1800).perc(0.0005, 0.012).gain(click)) : c;
}

/** Air: a band of noise that rises to `mid` and falls back. */
export function whoosh(dur, lo, mid, hi, { q = 1.1, top = 0.45 } = {}) {
  return noise(dur, 1).bp(line([0, lo], [dur * top, mid], [dur, hi]), q).gain((t) => sin(PI * min(1, t / dur) ** 0.8) ** 2).gain(3);
}

/** Embers and sparks: short clicks of different colour. */
export const crackle = (dur, rate, lo = 900, hi = 5200) => grains(dur, rate, () => noise(rnd(0.003, 0.012)).bp(rnd(lo, hi), 1.4).perc(0.0004, 0.012).gain(rnd() ** 2 * 1.8));

/** Fire that breathes. */
export const fire = (dur, size = 1) => mix(
  noise(dur, 2).lp(260 / size).gain(1.5).trem(7, 0.35),
  noise(dur, 1).bp(line([0, 420 / size], [dur * 0.3, 1100 / size], [dur, 500 / size]), 0.7).gain(1.1).trem(11, 0.4),
  crackle(dur, 34).gain(0.6),
);

/** Stones that fall: big ones first. */
export const rubble = (dur, rate, f = 420) => grains(dur, rate, (t) => {
  const g = f * rnd(0.55, 1.9) * (1 + t / dur);
  return mix(ring(tones(STONE, g, 0.06), 0.09).gain(0.5), noise(0.05).bp(g * 2.2, 1).perc(0.001, 0.05).gain(0.9)).gain(rnd(0.25, 1) * (1 - (t / dur) * 0.75));
});

/** A chord of small bells that shimmers upwards. */
export const shimmer = (freqs, dur, step = 0.03) => mix(freqs.map((f, i) => ring(tones(GLASS, f, dur * 0.8, { bright: 0.4 }), dur).at(i * step).gain(0.5)));

// --- rooms -----------------------------------------------------------------------------------------------------

/** Sound in a large room. Returns two channels. time: seconds until it is gone, dark: 0..1 */
export function room(clip, { time = 1.8, dark = 0.35, wet = 0.3, dry = 1, pre = 0.012, tail = time * 0.8, right = null, wide = 1 } = {}) {
  const n = max(clip.d.length, right?.d.length ?? 0) + floor(tail * R);
  const L = new Float32Array(n);
  const Q = new Float32Array(n);
  const k = R / 44100;
  const lens = [1687, 1931, 2137, 2389, 2621, 2887, 3109, 3391].map((v) => floor(v * k));
  const lines = lens.map((v) => new Float32Array(v));
  const at = lens.map(() => 0);
  const low = lens.map(() => 0);
  const back = lens.map((v) => 10 ** ((-3 * v) / R / time));
  const x = new Float32Array(8);
  const pd = floor(pre * R);
  const [a, b] = [clip.d, right?.d ?? clip.d];
  // short allpasses blur the first echoes
  const ap = [113, 337, 211, 463].map((v) => ({ b: new Float32Array(floor(v * k)), p: 0 }));
  const blur = (q, v) => {
    const y = q.b[q.p];
    const w = v + y * -0.62;
    q.b[q.p] = w;
    if (++q.p >= q.b.length) q.p = 0;
    return y + w * 0.62;
  };
  for (let i = 0; i < n; i++) {
    const j = i - pd;
    const il = blur(ap[1], blur(ap[0], j >= 0 && j < a.length ? a[j] : 0));
    const ir = blur(ap[3], blur(ap[2], j >= 0 && j < b.length ? b[j] : 0));
    let sum = 0;
    for (let q = 0; q < 8; q++) {
      const v = lines[q][at[q]];
      low[q] += (v - low[q]) * (1 - dark);
      x[q] = low[q] * back[q];
      sum += x[q];
    }
    sum *= 0.25;
    let [wl, wr] = [0, 0];
    for (let q = 0; q < 8; q++) {
      lines[q][at[q]] = x[q] - sum + (q & 1 ? ir : il);
      if (++at[q] >= lens[q]) at[q] = 0;
      if (q & 1) wr += q & 2 ? x[q] : -x[q];
      else wl += q & 2 ? -x[q] : x[q];
    }
    const mid = (wl + wr) * 0.5;
    const side = (wl - wr) * 0.5 * wide;
    L[i] = (i < a.length ? a[i] * dry : 0) + (mid + side) * wet * 0.6;
    Q[i] = (i < b.length ? b[i] * dry : 0) + (mid - side) * wet * 0.6;
  }
  return [new Clip(L), new Clip(Q)];
}

/** How the outdoors answers: what the convolver of the game uses for all effects. */
export function space(time = 1.7) {
  const make = () => {
    const c = noise(time).lp([7000, 900]).perc(0.002, time).gain(0.5);
    for (let i = 0; i < 9; i++) c.d[floor(rnd(0.011, 0.11) * R)] += rnd(-1, 1) * 1.6; // walls and trunks close by
    return c.hp(140);
  };
  return [make(), make()];
}

/** Close a loop: what rings on after the end is heard at the beginning. */
export function loop(channels, dur) {
  const n = floor(dur * R);
  return channels.map((c) => {
    const o = c.d.slice(0, n);
    for (let i = n; i < c.d.length; i++) o[(i - n) % n] += c.d[i];
    return new Clip(o);
  });
}

/**
 * Loudness as an ear judges it, roughly: the loudest twentieth of a second, deep tones count less.
 * Used to give all effects the same level before they are mixed.
 */
export function loudness(channels) {
  let best = 0;
  const w = floor(0.05 * R);
  const parts = channels.map((c) => c.copy().hp(110, 0.7).peakEq(3000, 0.8, 0.6).d);
  for (let i = 0; i < parts[0].length; i += w >> 1) {
    let s = 0;
    for (const p of parts) for (let j = i; j < min(p.length, i + w); j++) s += p[j] * p[j];
    best = max(best, sqrt(s / w / channels.length));
  }
  return best;
}
