// Voices: a small speech synthesiser, built like the talking machines of the 1980s. A buzz (the vocal cords) and breath
// go through five resonances (throat and mouth) that glide from sound to sound; hisses and little explosions are added
// where tongue, teeth and lips make them. Each hero has a throat of a different size, a pitch and a temper.
import { Clip, R, TAU, line, mix, noise, rnd } from './dsp.js';
import { ORIGINAL_VOICES } from './originals.js';
import { WORDS } from './words.js';

const { sin, cos, exp, PI, tanh, floor, ceil, max, min, abs, sqrt } = Math;

/** Vowels: the three lowest resonances in Hz at the beginning and at the end; seconds when stressed, seconds at least. */
const VOWELS = {
  iy: [290, 2250, 3000, 280, 2300, 3050, 0.155, 0.06], ih: [400, 1950, 2560, 430, 1850, 2560, 0.135, 0.045], ey: [480, 1900, 2550, 330, 2200, 2800, 0.19, 0.08],
  eh: [550, 1800, 2500, 570, 1720, 2500, 0.15, 0.06], ae: [670, 1720, 2430, 680, 1620, 2430, 0.21, 0.07], aa: [740, 1120, 2460, 740, 1120, 2460, 0.22, 0.08],
  ao: [590, 900, 2430, 600, 920, 2430, 0.22, 0.08], ah: [640, 1200, 2420, 640, 1200, 2420, 0.14, 0.05], ow: [520, 1000, 2350, 380, 820, 2300, 0.21, 0.08],
  uh: [450, 1060, 2280, 460, 1120, 2300, 0.15, 0.05], uw: [330, 1000, 2240, 310, 880, 2240, 0.19, 0.07], ay: [720, 1180, 2480, 380, 2000, 2600, 0.24, 0.12],
  aw: [730, 1250, 2480, 430, 880, 2350, 0.25, 0.12], oy: [560, 850, 2400, 380, 1900, 2550, 0.26, 0.14], er: [480, 1330, 1680, 470, 1340, 1680, 0.18, 0.07],
  ax: [520, 1350, 2450, 520, 1350, 2450, 0.1, 0.04], ix: [420, 1750, 2500, 420, 1750, 2500, 0.09, 0.04],
};
/** Consonants. at: where the mouth is narrow; t: seconds; v: with the vocal cords; hiss: which noise; f: resonances */
const CONSONANTS = {
  p: { kind: 'stop', at: 'lip', t: 0.075 }, t: { kind: 'stop', at: 'gum', t: 0.065 }, k: { kind: 'stop', at: 'back', t: 0.07 }, ch: { kind: 'stop', at: 'palate', t: 0.055, hiss: 'sh', long: 0.075 },
  b: { kind: 'stop', at: 'lip', t: 0.07, v: 1 }, d: { kind: 'stop', at: 'gum', t: 0.055, v: 1 }, g: { kind: 'stop', at: 'back', t: 0.06, v: 1 }, jh: { kind: 'stop', at: 'palate', t: 0.045, v: 1, hiss: 'zh', long: 0.055 },
  f: { kind: 'hiss', at: 'lip', t: 0.1, hiss: 'f' }, th: { kind: 'hiss', at: 'teeth', t: 0.095, hiss: 'th' }, s: { kind: 'hiss', at: 'gum', t: 0.105, hiss: 's' }, sh: { kind: 'hiss', at: 'palate', t: 0.115, hiss: 'sh' },
  v: { kind: 'hiss', at: 'lip', t: 0.06, hiss: 'v', v: 0.5 }, dh: { kind: 'hiss', at: 'teeth', t: 0.05, hiss: 'dh', v: 0.5 }, z: { kind: 'hiss', at: 'gum', t: 0.08, hiss: 'z', v: 0.4 }, zh: { kind: 'hiss', at: 'palate', t: 0.075, hiss: 'zh', v: 0.4 },
  m: { kind: 'nose', at: 'lip', t: 0.075, f: [270, 1050, 2200] }, n: { kind: 'nose', at: 'gum', t: 0.065, f: [270, 1500, 2550] }, ng: { kind: 'nose', at: 'back', t: 0.08, f: [270, 2000, 2750] },
  l: { kind: 'glide', t: 0.065, f: [340, 1050, 2800] }, r: { kind: 'glide', t: 0.07, f: [340, 1120, 1520] }, w: { kind: 'glide', t: 0.07, f: [300, 660, 2200] }, y: { kind: 'glide', t: 0.06, f: [270, 2250, 3050] },
  hh: { kind: 'breath', t: 0.065 },
};
/** Resonances at the moment the mouth closes or opens at a place, next to a sound with resonances f. */
const CLOSED = {
  lip: ([a, b, c]) => [a * 0.3 + 160, b * 0.62 + 290, c * 0.6 + 840],
  teeth: ([a, b, c]) => [a * 0.3 + 170, b * 0.5 + 680, c * 0.5 + 1300],
  gum: ([a, b, c]) => [a * 0.3 + 160, b * 0.42 + 1040, c * 0.5 + 1350],
  palate: ([a, b, c]) => [a * 0.3 + 160, b * 0.4 + 1230, c * 0.5 + 1340],
  back: ([a, b, c]) => (b > 1500 ? [a * 0.3 + 160, b * 0.55 + 1080, b * 0.55 + 1480] : [a * 0.3 + 170, b * 0.75 + 390, c * 0.4 + 1290]),
};
/** Noises of the mouth: loudness compared with a vowel, and what they are made of. s: size of the mouth */
const HISS = {
  s: [0.36, (n, s) => mix(n.copy().bp(6000 * s, 1.5), n.copy().hp(7000 * s).gain(0.5))], z: [0.2, (n, s) => n.bp(5800 * s, 1.4)],
  sh: [0.42, (n, s) => mix(n.copy().bp(2700 * s, 2.4), n.copy().bp(4300 * s, 1.5).gain(0.6))], zh: [0.24, (n, s) => n.bp(2700 * s, 1.6)],
  f: [0.1, (n, s) => n.bp(5000 * s, 0.35)], th: [0.08, (n, s) => n.bp(6500 * s, 0.6)], v: [0.05, (n, s) => n.bp(4000 * s, 0.4)], dh: [0.05, (n, s) => n.bp(5000 * s, 0.5)],
};
/** The burst when a stop opens: loudness, seconds, colour */
const BURST = {
  lip: [0.3, 0.012, (n) => n.bp(1000, 0.6)], gum: [0.62, 0.018, (n, s) => n.bp(4200 * s, 0.9)], back: [0.62, 0.024, (n, s, f) => n.bp(min(3000, f * 1.05) * s, 2.2)], palate: [0.5, 0.014, (n, s) => n.bp(3200 * s, 1)],
};

/** Letters to sounds, for words that are not in the list. */
const GUESS = [['tion', 'sh ax n'], ['igh', 'ay'], ['sh', 'sh'], ['ch', 'ch'], ['th', 'th'], ['ck', 'k'], ['ng', 'ng'], ['oo', 'uw'], ['ee', 'iy'], ['ea', 'iy'], ['ou', 'aw'], ['ow', 'ow'], ['ai', 'ey'], ['ay', 'ey'], ['oa', 'ow'], ['er', 'er'], ['ir', 'er'], ['ur', 'er'], ['ar', 'aa r'], ['or', 'ao r'], ['al', 'ao l'], ['qu', 'k w'],
  ['a', 'ae'], ['b', 'b'], ['c', 'k'], ['d', 'd'], ['e', 'eh'], ['f', 'f'], ['g', 'g'], ['h', 'hh'], ['i', 'ih'], ['j', 'jh'], ['k', 'k'], ['l', 'l'], ['m', 'm'], ['n', 'n'], ['o', 'aa'], ['p', 'p'], ['r', 'r'], ['s', 's'], ['t', 't'], ['u', 'ah'], ['v', 'v'], ['w', 'w'], ['x', 'k s'], ['y', 'iy'], ['z', 'z']];

function guess(word) {
  const out = [];
  let s = word.replace(/'/g, '').replace(/([^aeiou])\1/g, '$1');
  if (s.length > 3 && /[aeiou].*[^aeiou]e$/.test(s)) s = s.slice(0, -1); // a silent e
  while (s) {
    const [letters, sounds] = GUESS.find(([q]) => s.startsWith(q)) ?? [s[0], ''];
    if (sounds) out.push(...sounds.split(' '));
    s = s.slice(letters.length);
  }
  const i = out.findIndex((p) => VOWELS[p]);
  if (i >= 0) out[i] += '1';
  return out;
}

/** Text to a list of sounds { p: name, stress, first, last }, with { rest: seconds } where there is punctuation. */
export function read(text) {
  const out = [];
  for (const [w] of text.toLowerCase().matchAll(/[a-z']+|[.,!?-]+/g)) {
    if (!/[a-z]/.test(w)) {
      if (out.length) out.push({ rest: w.startsWith('..') ? 0.4 : w[0] === ',' ? 0.12 : 0.2 });
      continue;
    }
    const say = WORDS.get(w) ?? guess(w);
    say.forEach((s, i) => out.push({ p: s.replace('1', ''), stress: s.endsWith('1') ? 1 : 0, first: i === 0, last: i === say.length - 1 }));
  }
  while (out.at(-1)?.rest) out.pop();
  return out;
}

/** How long each sound lasts, and small changes that quick speech makes. */
function timing(list, pace) {
  let final = true; // no other vowel follows before the next pause
  for (let i = list.length - 1; i >= 0; i--) {
    const q = list[i];
    if (q.rest) {
      q.d = q.rest / pace;
      final = true;
      continue;
    }
    const [a, b] = [list[i - 1], list[i + 1]];
    const vowel = VOWELS[q.p];
    if (vowel) {
      const c = CONSONANTS[b?.p];
      let k = (q.stress ? 0.9 : 0.5) + (final ? 0.35 : 0);
      if (c && !b.first && !c.v && (c.kind === 'stop' || c.kind === 'hiss')) k *= 0.8; // short before p, t, k, s
      q.d ??= (vowel[7] + (vowel[6] - vowel[7]) * k) / pace;
      final = false;
      continue;
    }
    const c = CONSONANTS[q.p];
    q.flap = (q.p === 't' || q.p === 'd') && !q.first && !!VOWELS[a?.p] && !!VOWELS[b?.p] && !b.stress && !b.first; // water, little
    const crowd = (CONSONANTS[a?.p] && !q.first) || (CONSONANTS[b?.p] && !q.last);
    q.d ??= (q.flap ? 0.026 : c.t * (crowd ? 0.8 : 1) * (!b || b.rest ? 1.2 : 1)) / sqrt(pace);
  }
  return list;
}

/**
 * Speak.
 * @param {object[]} list from read(); d: seconds, if they are not to be chosen here
 * @param {object} o f: pitch in Hz; size: 1 = grown human, 0.8 = giant, 1.2 = small; rough: gravel 0..1; breath 0..1; pace: 1 = normal;
 *   sing: how much the pitch moves 0..1; tune: pitch over the whole line, a function of 0..1; mask: 1 speaks through metal; end: how the pitch ends
 */
export function speak(list, { f = 120, size = 1, rough = 0, breath = 0.1, pace = 1, sing = 0.4, tune = null, mask = 0, drive = 1, tail = 0.1, effort = 0.5, end = 0.76 } = {}) {
  timing(list, pace);
  // 1. when everything happens
  const segs = [];
  let t = 0.02;
  let vot = 0; // seconds of breath after the last stop, before the vocal cords start
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    const [a, b] = [list[i - 1], list[i + 1]];
    const c = CONSONANTS[q.p];
    const vowel = VOWELS[q.p];
    const s = { q, c, t, d: q.d, wait: 0, from: vowel?.slice(0, 3) ?? c?.f ?? null, to: vowel?.slice(3, 6) ?? c?.f ?? null };
    if (vot && (vowel || c?.kind === 'glide')) {
      s.wait = vot;
      s.d += vot * 0.7;
    }
    vot = 0;
    segs.push(s);
    t += s.d;
    if (c?.kind !== 'stop' || q.flap) continue;
    s.open = t;
    const free = b && !b.rest && (VOWELS[b.p] || CONSONANTS[b.p].kind === 'glide'); // something with a voice follows
    if (c.long) t += c.long;
    else if (free) vot = c.v ? 0.008 : a?.p === 's' && !q.first ? 0.018 : (c.at === 'back' ? 0.062 : c.at === 'lip' ? 0.045 : 0.055) * (b.stress || VOWELS[b.p] === undefined ? 1 : 0.6);
    else if (!b || b.rest) t += c.v ? 0.03 : 0.055;
    else t += 0.014;
  }
  const spoken = t;
  const n = floor((t + tail) * R);
  // 2. how the resonances move: they pass through certain values where two sounds meet
  const H = floor(R * 0.002);
  const K = ceil(n / H) + 2;
  const track = () => new Float32Array(K);
  const [F1, F2, F3, av, ah, dull, wide, pitch] = [track(), track(), track(), track(), track(), track(), track(), track()];
  const voiced = (s) => s?.from;
  const meet = (x, y) => { // resonances at the border of two neighbours
    if (!x || x.q.rest) return y?.from ?? null;
    if (!y || y.q.rest) return x.to;
    if (voiced(x) && voiced(y)) {
      if (y.c?.kind === 'nose') return CLOSED[y.c.at](x.to);
      if (x.c?.kind === 'nose') return CLOSED[x.c.at](y.from);
      const k = x.c ? 0.55 : y.c ? 0.45 : 0.5;
      return x.to.map((v, j) => v * k + y.from[j] * (1 - k));
    }
    if (voiced(x) && y.c?.at) return CLOSED[y.c.at](x.to);
    if (voiced(y) && x.c?.at) return CLOSED[x.c.at](y.from);
    return null;
  };
  const known = [VOWELS.ax.slice(0, 3)];
  const glide = (t0, t1, a, b, fast = 1) => {
    const k0 = max(0, floor((t0 * R) / H));
    const k1 = min(K - 1, ceil((t1 * R) / H));
    for (let k = k0; k <= k1; k++) {
      const u = t1 > t0 ? min(1, max(0, ((k * H) / R - t0) / (t1 - t0))) : 1;
      const w = u * u * (3 - 2 * u);
      const w1 = min(1, u * fast);
      F1[k] = a[0] + (b[0] - a[0]) * w1;
      F2[k] = a[1] + (b[1] - a[1]) * w;
      F3[k] = a[2] + (b[2] - a[2]) * w;
    }
  };
  segs.forEach((s, i) => {
    const [x, y] = [segs[i - 1], segs[i + 1]];
    const next = segs.slice(i).find(voiced)?.from;
    const left = meet(x, s) ?? known[0];
    let right = meet(s, y) ?? next ?? known[0];
    const until = y ? y.t : s.t + s.d;
    if (voiced(s)) {
      const slow = (n2) => (n2?.c?.kind === 'glide' ? 0.075 : n2?.c?.kind === 'hiss' ? 0.05 : n2?.c ? 0.045 : 0.06);
      const tone = s.c?.kind === 'nose' ? 0.3 : 0.42;
      const [tl, tr] = [min(slow(x) + s.wait * 0.6, s.d * tone), min(slow(y), s.d * tone)];
      glide(s.t, s.t + tl, left, s.from, 1.7);
      glide(s.t + tl, s.t + s.d - tr, s.from, s.to);
      glide(s.t + s.d - tr, until, s.to, right);
    } else {
      if (s.q.rest) right = next ?? left;
      glide(s.t, until, left, right);
    }
    known[0] = right;
    // who makes the sound: cords, breath, nose
    const kind = s.c?.kind;
    const amp = s.q.rest ? 0 : s.q.flap ? 0.5 : !s.c ? 0.76 + 0.24 * (s.q.stress ?? 1) : kind === 'glide' ? 0.72 : kind === 'nose' ? 0.6 : kind === 'stop' ? (s.c.v ? 0.34 : 0) : s.c.v ?? 0;
    for (let k = floor((s.t * R) / H); k < min(K, (until * R) / H); k++) {
      const u = (k * H) / R - s.t;
      const out = kind === 'stop' && !s.q.flap && u > s.d; // the mouth is open again
      av[k] = u < s.wait || out ? 0 : amp;
      ah[k] = u < s.wait ? 0.62 : kind === 'breath' ? 0.6 : out && !s.c.v && !s.c.long ? 0.3 : 0;
      dull[k] = kind === 'stop' && !s.q.flap ? 1 : kind === 'nose' ? 0.3 : kind === 'hiss' ? 0.4 : 0;
      wide[k] = kind === 'nose' ? 1 : u < s.wait ? 0.8 : 0;
    }
  });
  for (let k = floor((spoken * R) / H); k < K; k++) [F1[k], F2[k], F3[k]] = known[0];
  // 3. the melody: slowly down, up on every stressed syllable, and an end that says whether it was a question
  const range = 0.1 + sing * 0.3;
  const notes = [];
  let from = 0;
  segs.forEach((s, i) => {
    const done = i === segs.length - 1;
    if (!s.q.rest && !done) return;
    const part = segs.slice(from, i + 1).filter((q) => VOWELS[q.q.p]);
    const [t0, t1] = [segs[from].t, s.t + s.d];
    const strong = part.filter((q) => q.q.stress);
    const last = strong.at(-1) ?? part.at(-1);
    const fall = (x) => 1.08 - 0.2 * ((x - t0) / max(0.3, t1 - t0));
    notes.push([t0, fall(t0)]);
    for (const q of strong.length ? strong : part.slice(-1)) {
      const nuclear = q === last;
      const mid = q.t + q.wait + q.d * (nuclear ? 0.3 : 0.4);
      if (done && end > 1 && nuclear) notes.push([q.t, fall(q.t) - range * 0.2], [mid, fall(mid) - range * 0.3]);
      else notes.push([max(t0, q.t - 0.03), fall(q.t)], [mid, fall(mid) + range * (nuclear ? 1 : 0.7) * rnd(0.85, 1.15)], [q.t + q.d + 0.05, fall(q.t + q.d)]);
    }
    notes.push([t1, done ? (end > 1 ? end : end * (1.04 - range * 0.2)) : fall(t1) + 0.03]);
    from = i + 1;
  });
  notes.sort((x, y) => x[0] - y[0]);
  const melody = tune ? (x) => tune(min(1, x / spoken)) : line(...notes);
  for (let k = 0; k < K; k++) pitch[k] = melody((k * H) / R) * (1 + 0.01 * sin((k * H * 31) / R) + 0.006 * sin((k * H * 73) / R));
  // nothing in a mouth jumps
  const soft = (a, w) => { const b = a.slice(); for (let k = 0; k < K; k++) { let s = 0; for (let j = -w; j <= w; j++) s += b[min(K - 1, max(0, k + j))]; a[k] = s / (2 * w + 1); } };
  for (const a of [F1, F2, F3]) soft(a, 3);
  for (const a of [av, ah, dull, wide]) soft(a, 2);
  soft(pitch, 9);
  // 4. air cut into pulses by the vocal cords, then five resonances one after the other
  const open = 0.7 - effort * 0.22;
  const [y1, y2] = [new Float64Array(5), new Float64Array(5)];
  const co = [0, 1, 2, 3, 4].map(() => [1, 0, 0]);
  const out = new Float32Array(n);
  const slack = 0.75 + 0.35 * size;
  const steep = 1 - exp((-TAU * (1500 + effort * 5200)) / R); // how sharp the pulses are
  const deep = 1 - exp((-TAU * 260) / R);
  let [ph, amp, jit, soft1, soft2, sub] = [0, 1, 1, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const k = floor(i / H);
    const u = (i % H) / H;
    const L = (a) => a[k] + (a[k + 1] - a[k]) * u;
    if (i % H === 0) {
      const w = 1 + wide[k] * 1.5;
      const hz = [F1[k] * size, F2[k] * size, F3[k] * size, max(3450, F3[k] + 480) * size, 4500 * size];
      const bw = [(62 + F1[k] * 0.03) * w, (70 + F2[k] * 0.012) * w, (90 + F3[k] * 0.022) * w, 230, 320];
      for (let q = 0; q < 5; q++) {
        const c = -exp((-TAU * bw[q] * slack) / R);
        const b = 2 * exp((-PI * bw[q] * slack) / R) * cos((TAU * min(R * 0.45, hz[q])) / R);
        co[q] = [1 - b - c, b, c];
      }
    }
    ph += (f * L(pitch) * jit) / R;
    if (ph >= 1) {
      ph -= 1;
      sub ^= 1;
      jit = 1 + rnd(-1, 1) * (0.008 + rough * 0.06);
      amp = (1 + rnd(-1, 1) * (0.03 + rough * 0.25)) * (sub ? 1 : 1 - rough * 0.55);
    }
    const x = ph / open;
    const pulse = x < 1 ? (2 * x - 3 * x * x) * amp : 0;
    soft1 += (pulse - soft1) * steep;
    soft2 += (soft1 - soft2) * deep;
    const v = L(av);
    const m = L(dull);
    let s = (soft1 * (1 - m) + soft2 * 1.6 * m) * v + (rnd() * 2 - 1) * (L(ah) * 0.2 + breath * 0.1 * v * (x < 1 ? 1 : 0.3));
    for (let q = 0; q < 5; q++) {
      const [a, b, c] = co[q];
      const y = a * s + b * y1[q] + c * y2[q];
      y2[q] = y1[q];
      y1[q] = y;
      s = y;
    }
    out[i] = s;
  }
  // 5. hisses and little explosions, measured against the vowels
  let [sum, count] = [1e-9, 1];
  for (let i = 0; i < n; i += 4) if (av[floor(i / H)] > 0.65) { sum += out[i] * out[i]; count++; }
  const loud = sqrt(sum / count);
  let voice = new Clip(out);
  const mouth = 0.5 + 0.5 * size;
  const put = (c, level, at) => { let e = 1e-12; for (const q of c.d) e += q * q; extra.push(c.gain((level * loud) / sqrt(e / c.d.length)).at(max(0, at))); };
  const extra = [];
  for (const s of segs) {
    if (!s.c || s.q.flap) continue;
    if (s.c.kind === 'hiss') {
      const [level, colour] = HISS[s.c.hiss];
      put(colour(noise(s.d + 0.03), mouth).fade(min(0.03, s.d * 0.35), min(0.035, s.d * 0.4)), level * (s.q.first ? 1.1 : 1), s.t - 0.012);
    }
    if (s.open) {
      const [level, d, colour] = BURST[s.c.at];
      const next = segs[segs.indexOf(s) + 1];
      put(colour(noise(d * (s.c.v ? 0.7 : 1)), mouth, next?.from?.[1] ?? F2[floor((s.t * R) / H)]).perc(0.0008, d), level * (s.c.v ? 0.7 : 1) * (!next || next.q.rest ? 0.7 : 1), s.open);
      if (s.c.long) put(HISS[s.c.hiss][1](noise(s.c.long + 0.02), mouth).fade(0.006, 0.035), HISS[s.c.hiss][0] * 1.1, s.open + 0.006);
    }
  }
  voice = mix(voice, voice.copy().hp(1700, 0.6).gain(0.9)); // presence
  if (drive > 1) voice.norm(0.9 * drive).drive(1).gain(loud / 0.3);
  voice = mix(voice, extra).hp(75);
  if (mask) voice = mix(voice.copy().gain(0.75), voice.copy().bp(1250, 1.6).gain(mask * 0.9), voice.copy().echo(0.0043, 0.5 * mask, 3, 5000).gain(0.35));
  return voice;
}

/** Sounds of pain, made of the same throat. */
const CRIES = {
  huh: (o) => speak([{ p: 'hh' }, { p: 'ah', d: 0.12 }], { ...o, tune: line([0, 1.05], [1, 0.85]), effort: 0.6 }),
  groan: (o) => speak([{ p: 'ah', d: 0.16 }, { p: 'ao', d: 0.34 }, { p: 'uw', d: 0.34 }], { ...o, tune: line([0, 1.45], [0.3, 1.2], [1, 0.62]), effort: 0.7, breath: 0.35 }),
};

/** How everybody sounds. */
export const VOICES = {
  korgath: { f: 84, size: 0.86, rough: 0.5, breath: 0.12, sing: 0.45, drive: 2, effort: 0.95, pace: 0.95 }, // shouts
  morg: { f: 66, size: 0.8, rough: 0.45, breath: 0.24, sing: 0.45, drive: 1.6, effort: 0.7, pace: 0.8 }, // slow and wet
  aldric: { f: 112, size: 0.97, rough: 0.06, breath: 0.06, sing: 0.5, mask: 0.6, effort: 0.75, pace: 0.96 }, // speaks through a helmet
  terrok: { f: 56, size: 0.76, rough: 0.6, breath: 0.18, sing: 0.25, drive: 2, effort: 0.8, pace: 0.75 }, // stones that grind
  ryuken: { f: 106, size: 0.98, rough: 0.1, breath: 0.15, sing: 0.5, effort: 0.6, pace: 0.97 }, // calm
  boltz: { f: 126, size: 1.04, rough: 0.28, breath: 0.1, sing: 0.9, effort: 0.85, pace: 1.12 }, // quick and gruff
  vesper: { f: 188, size: 1.12, rough: 0.02, breath: 0.5, sing: 0.5, effort: 0.35, pace: 1 }, // almost whispers
  sylara: { f: 206, size: 1.13, rough: 0, breath: 0.16, sing: 0.55, effort: 0.6, pace: 1 },
  elsyn: { f: 194, size: 1.12, rough: 0.02, breath: 0.22, sing: 0.6, effort: 0.5, pace: 0.92 },
  ignia: { f: 214, size: 1.1, rough: 0.22, breath: 0.18, sing: 0.8, drive: 1.5, effort: 1, pace: 1.06 }, // crackles
  maleth: { f: 98, size: 1.03, rough: 0.55, breath: 0.35, sing: 0.8, drive: 1.3, effort: 0.5, pace: 0.88 }, // hoarse
  thalia: { f: 98, size: 0.93, rough: 0.05, breath: 0.08, sing: 0.65, effort: 0.8, pace: 0.9 }, // a preacher
  ...ORIGINAL_VOICES,
};

/** Say a line, or give a cry if the text is the name of one in angle brackets: "<groan>" */
export function utter(hero, text) {
  const o = VOICES[hero] ?? VOICES.aldric;
  const cry = /^<(\w+)>$/.exec(text)?.[1];
  let c;
  if (cry) c = (CRIES[cry] ?? CRIES.huh)(o);
  else {
    const loud = text.includes('!') ? 1 : 0;
    const asks = text.trim().endsWith('?') && !/^(who|what|where|how|why|when)\b/i.test(text);
    c = speak(read(text), { ...o, f: o.f * (1 + loud * 0.1), effort: min(1, o.effort + loud * 0.15), sing: min(1, o.sing + loud * 0.2), end: asks ? 1.32 : 0.78 });
  }
  if (hero === 'terrok') c = mix(c, noise(c.dur, 2).lp(160).gain(1.2).gain(envelopeOf(c)));
  if (hero === 'ignia' || o.sparks) c = mix(c, noise(c.dur).hp(3800).trem(23, 0.9).gain(o.sparks ?? 0.12).gain(envelopeOf(c)));
  if (hero === 'elsyn' || hero === 'vesper' || o.echo) c = c.echo(0.09, o.echo ?? 0.22, 3, 3600);
  return c.fade(0.004, 0.03);
}

/** How loud a sound is at each moment. */
function envelopeOf(c) {
  const w = floor(R * 0.01);
  const e = [];
  const peak = max(1e-6, c.peak());
  for (let i = 0; i < c.d.length; i += w) {
    let m = 0;
    for (let j = i; j < min(c.d.length, i + w); j++) m = max(m, abs(c.d[j]));
    e.push((m / peak) * 0.8);
  }
  return (t) => tanh(e[min(e.length - 1, floor(t * 100))] ?? 0) * peak;
}
