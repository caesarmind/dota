// Tools of the sound studio: cut, bend, filter, layer and place recordings in rooms.
// Pure arithmetic without packages. Everything runs once, when tools/build-sounds.js makes the files the game plays.

export const TAU = Math.PI * 2;
const { sin, cos, exp, tan, tanh, abs, min, max, floor, ceil, round, PI, sqrt } = Math;

/** Samples per second, everywhere. */
export const R = 44100;
let state = 1;

/** Start a new sound: everything that looks random is the same every time for the same number. */
export function setup(seed) { state = (seed * 2654435761) >>> 0 || 1; }
export function rnd(a = 1, b) {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? v * a : a + v * (b - a);
}
export const pick = (list) => list[floor(rnd(list.length))];
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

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

/** For reading between two samples without dulling or ringing: a bell-shaped sinc, 16 zeros to each side, 512 places in between. */
const ZEROS = 16;
const FINE = 512;
const SINC = (() => {
  const t = new Float64Array(ZEROS * FINE + 2);
  for (let i = 0; i <= ZEROS * FINE; i++) {
    const x = i / FINE;
    const w = 0.5 + 0.5 * cos((PI * x) / ZEROS);
    t[i] = (x === 0 ? 1 : sin(PI * x) / (PI * x)) * w;
  }
  return t;
})();

export class Clip {
  constructor(data, start = 0) {
    this.d = data;
    this.start = start; // seconds, used by mix()
  }

  static empty(dur) { return new Clip(new Float32Array(max(1, ceil(dur * R)))); }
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
  fade(a = 0.003, b = 0.03) {
    const { d } = this;
    const [na, nb] = [min(d.length, floor(a * R)), min(d.length, floor(b * R))];
    for (let i = 0; i < na; i++) d[i] *= 0.5 - 0.5 * cos((PI * i) / na);
    for (let i = 0; i < nb; i++) d[d.length - 1 - i] *= 0.5 - 0.5 * cos((PI * i) / nb);
    return this;
  }

  /** Not everything at the same strength: slow, irregular swelling. depth 0..1, speed in changes per second */
  flutter(depth, speed) {
    let [a, b, u] = [rnd(), rnd(), 0];
    const step = speed / R;
    for (let i = 0; i < this.d.length; i++) {
      u += step;
      if (u >= 1) { u -= 1; a = b; b = rnd(); }
      const w = u * u * (3 - 2 * u);
      this.d[i] *= 1 - depth * (a + (b - a) * w);
    }
    return this;
  }

  /** Warm distortion: the louder, the more it is squeezed. */
  drive(k) {
    const n = tanh(k);
    for (let i = 0; i < this.d.length; i++) this.d[i] = tanh(this.d[i] * k) / n;
    return this;
  }

  /** Makes loud and soft parts more alike. over: from this level on, ratio: how much, make: level afterwards */
  press(over = 0.25, ratio = 3, { attack = 0.004, release = 0.09 } = {}) {
    const [ka, kr] = [1 - exp(-1 / (attack * R)), 1 - exp(-1 / (release * R))];
    let e = 0;
    for (let i = 0; i < this.d.length; i++) {
      const v = abs(this.d[i]);
      e += (v - e) * (v > e ? ka : kr);
      if (e > over) this.d[i] *= (over / e) ** (1 - 1 / ratio);
    }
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

  /** Lift (amount > 0) or lower (-1 < amount < 0) a region. */
  tone(f, q, amount) {
    const b = this.copy().bp(f, q);
    for (let i = 0; i < this.d.length; i++) this.d[i] += b.d[i] * amount;
    return this;
  }

  // --- time ------------------------------------------------------------------------------------------------

  reverse() { this.d.reverse(); return this; }
  cut(from, to = Infinity) { this.d = this.d.slice(max(0, floor(from * R)), min(this.d.length, max(0, to * R))); return this; }

  /** Leave out silence at both ends. */
  trim(level = 0.02, before = 0.002) {
    const t = this.peak() * level;
    let [a, b] = [0, this.d.length - 1];
    while (a < b && abs(this.d[a]) < t) a++;
    while (b > a && abs(this.d[b]) < t * 0.3) b--;
    this.d = this.d.slice(max(0, a - floor(before * R)), b + 1);
    return this;
  }

  /** Faster and higher, or slower and lower, like a tape. k: a number, [from, to] or a function of seconds of the result */
  speed(k) {
    if (k === 1) return this;
    const { d } = this;
    const f = curve(k, this.dur);
    const out = [];
    let x = 0;
    let [r, cutoff, reach] = [1, 1, ZEROS];
    for (let i = 0; x < d.length; i++) {
      if (i % STEP === 0) {
        r = max(0.05, f(i / R));
        cutoff = min(1, 0.97 / r); // above this nothing is left that could fold back
        reach = ZEROS / cutoff;
      }
      let s = 0;
      for (let j = max(0, ceil(x - reach)), e = min(d.length - 1, floor(x + reach)); j <= e; j++) {
        const p = abs(x - j) * cutoff * FINE;
        const q = p | 0;
        s += d[j] * (SINC[q] + (SINC[q + 1] - SINC[q]) * (p - q));
      }
      out.push(s * cutoff);
      x += r;
    }
    this.d = Float32Array.from(out);
    return this;
  }

  /** Longer (k > 1) or shorter at the same pitch: short pieces are laid over each other where they fit best. */
  stretch(k, { grain = 0.05, seek = 0.012 } = {}) {
    if (abs(k - 1) < 0.01) return this;
    const { d } = this;
    const n = floor(grain * R);
    const half = n >> 1;
    const s = floor(seek * R);
    const o = new Float32Array(ceil(d.length * k) + n);
    let from = 0;
    for (let at = 0; at < o.length - n; at += half) {
      const want = floor(at / k);
      let best = want;
      if (at) { // what would have followed the last piece is the best neighbour
        let top = -Infinity;
        for (let c = max(0, want - s); c <= want + s; c += 4) {
          let sum = 0;
          for (let j = 0; j < half; j += 6) sum += (d[c + j] ?? 0) * (d[from + half + j] ?? 0);
          if (sum > top) [top, best] = [sum, c];
        }
      }
      for (let j = 0; j < n; j++) o[at + j] += (d[best + j] ?? 0) * (0.5 - 0.5 * cos((TAU * j) / n));
      from = best;
    }
    for (let j = 0; j < half; j++) o[j] = d[j] ?? 0;
    this.d = o.slice(0, ceil(d.length * k));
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

  /** A little of a room around the sound, on one channel. */
  in(space, wet = 0.2) {
    const w = convolve(this, space[0]);
    const o = new Float32Array(w.d.length);
    for (let i = 0; i < o.length; i++) o[i] = (this.d[i] ?? 0) + w.d[i] * wet;
    this.d = o;
    return this;
  }
}

/** Add sounds up; each starts at its own time (see Clip.at). */
export function mix(...clips) {
  const list = clips.flat(3).filter(Boolean);
  let n = 1;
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

// --- the little that is not recorded: air, and the weight below a blow -----------------------------------------------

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

/** A blow that is felt more than heard: a deep tone that drops fast. */
export function thump(f0, f1, dur, drop = 0.05) {
  const c = Clip.empty(dur);
  let p = 0;
  for (let i = 0; i < c.d.length; i++) {
    c.d[i] = sin(TAU * p);
    p += (f1 + (f0 - f1) * exp(-i / R / drop)) / R;
  }
  return c.perc(0.002, dur);
}

// --- rooms -----------------------------------------------------------------------------------------------------

/** Fast Fourier transform in place; n is a power of two. */
function fft(re, im, back = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  const half = n >> 1;
  const [wr, wi] = [new Float64Array(half), new Float64Array(half)];
  for (let i = 0; i < half; i++) { const a = ((back ? TAU : -TAU) * i) / n; wr[i] = cos(a); wi[i] = sin(a); }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1;
    const step = n / len;
    for (let i = 0; i < n; i += len) {
      for (let j = 0, k = 0; j < h; j++, k += step) {
        const [p, q] = [i + j, i + j + h];
        const xr = re[q] * wr[k] - im[q] * wi[k];
        const xi = re[q] * wi[k] + im[q] * wr[k];
        re[q] = re[p] - xr; im[q] = im[p] - xi;
        re[p] += xr; im[p] += xi;
      }
    }
  }
  if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

/** Every moment of a answered by all of b: a sound in a room, if b is the clap of a hand there. */
export function convolve(a, b) {
  const n = a.d.length + b.d.length - 1;
  const size = 2 ** ceil(Math.log2(n));
  const [re, im] = [new Float64Array(size), new Float64Array(size)];
  re.set(a.d);
  im.set(b.d); // both at once: one as the real, one as the imaginary part
  fft(re, im);
  const [xr, xi] = [new Float64Array(size), new Float64Array(size)];
  for (let i = 0; i < size; i++) {
    const j = (size - i) % size;
    const [ar, ai] = [(re[i] + re[j]) / 2, (im[i] - im[j]) / 2];
    const [br, bi] = [(im[i] + im[j]) / 2, (re[j] - re[i]) / 2];
    xr[i] = ar * br - ai * bi;
    xi[i] = ar * bi + ai * br;
  }
  fft(xr, xi, true);
  return new Clip(Float32Array.from(xr.subarray(0, n)), a.start);
}

/**
 * How a place answers a clap, on two channels. High tones die first, as air and walls swallow them.
 * time: seconds until it is gone, bright: 0..1, first: number of single echoes, spread: seconds over which they arrive, soft: seconds until the hall is full
 */
export function space({ time = 1.8, bright = 0.5, first = 14, spread = 0.09, soft = 0.02, tail = 1, seed = 1 } = {}) {
  setup(seed);
  const bands = [[120, 1.1], [250, 1.08], [500, 1], [1000, 0.92], [2000, 0.62 + 0.25 * bright], [4000, 0.34 + 0.36 * bright], [8000, 0.16 + 0.34 * bright]];
  const make = () => {
    const c = mix(bands.map(([f, k]) => noise(time * 1.15).bp(f, 1.1).gain((t) => (1 - exp(-t / soft)) * exp((-6.9 * t) / (time * k))))).gain(tail);
    for (let i = 0; i < first; i++) {
      const t = 0.007 + spread * ((i + rnd()) / first) ** 1.4;
      const g = (rnd() < 0.5 ? -1 : 1) * rnd(0.5, 1) * exp((-2.2 * t) / spread) * 2.4;
      const e = noise(0.0016).lp(2500 + 6000 * bright).fade(0.0004, 0.0008).gain(g); // a rough wall, not a mirror
      const s = floor(t * R);
      for (let j = 0; j < e.d.length; j++) c.d[s + j] += e.d[j] * 1.6;
    }
    let sum = 0;
    for (const v of c.d) sum += v * v;
    return c.hp(90, 0.6).gain(1 / sqrt(sum)).fade(0, 0.05);
  };
  return [make(), make()];
}

/** Two channels in a place. left and right may be the same clip. */
export function room(left, right, place, { wet = 0.3, dry = 1 } = {}) {
  return [[left, place[0]], [right, place[1]]].map(([c, p]) => {
    const w = convolve(c, p);
    for (let i = 0; i < w.d.length; i++) w.d[i] = w.d[i] * wet + (c.d[i] ?? 0) * dry;
    return w;
  });
}

/** Close a loop: what rings on after the end is heard at the beginning. */
export function loop(channels, dur) {
  const n = round(dur * R);
  return channels.map((c) => {
    const o = new Float32Array(n);
    for (let i = 0; i < c.d.length; i++) o[i % n] += c.d[i];
    return new Clip(o);
  });
}

// --- levels ----------------------------------------------------------------------------------------------------

/**
 * Loudness as an ear judges it, roughly: the loudest twentieth of a second, deep tones count less.
 * Used to give all effects the same level before they are mixed.
 */
export function loudness(channels) {
  let best = 0;
  const w = floor(0.05 * R);
  const parts = channels.map((c) => c.copy().hp(110, 0.7).tone(3000, 0.8, 0.6).d);
  for (let i = 0; i < parts[0].length; i += w >> 1) {
    let s = 0;
    for (const p of parts) for (let j = i; j < min(p.length, i + w); j++) s += p[j] * p[j];
    best = max(best, sqrt(s / w / channels.length));
  }
  return best;
}

/** Small speakers play nothing below 200 Hz, and big ones too much: at most `share` of the energy may be down there. */
export function tame(c, share) {
  const low = c.copy().lp(190, 0.7);
  let [a, b] = [1e-12, 1e-12];
  for (let i = 0; i < c.d.length; i++) {
    a += low.d[i] ** 2;
    b += (c.d[i] - low.d[i]) ** 2;
  }
  const k = sqrt((share * b) / ((1 - share) * a));
  if (k < 1) for (let i = 0; i < c.d.length; i++) c.d[i] += low.d[i] * (k - 1);
  return c;
}

/** Bring to a level; what still sticks out is bent back softly. */
export function level(channels, target) {
  const k = target / max(1e-6, loudness(channels));
  for (const c of channels) for (let i = 0; i < c.d.length; i++) {
    const v = c.d[i] * k;
    const a = abs(v);
    c.d[i] = a < 0.7 ? v : Math.sign(v) * (0.7 + 0.27 * tanh((a - 0.7) / 0.27));
  }
  return channels;
}
