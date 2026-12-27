// Instruments, played by people and recorded note by note: strings, brass, drums and bells of an orchestra, a choir, a harp.
// Each is a function of (frequency, seconds, strength 0..1) and gives a Clip that may ring on after its time.
import { R, mix, pick, rnd } from './dsp.js';
import { about, any, names, rec } from './library.js';

const { sin, cos, sqrt, log2, abs, max, min, floor, PI } = Math;

const STEPS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
/** Notes by name: 'd4', 'bb3', 'f#5' */
export const hz = (n) => {
  const [, l, s, o] = /^([a-g])([#b]?)(\d)$/.exec(n);
  return 440 * 2 ** ((STEPS[l] + (s === '#' ? 1 : s === 'b' ? -1 : 0) + (Number(o) + 1) * 12 - 69) / 12);
};

const DYNAMICS = { ppp: 0.1, pp: 0.2, p: 0.35, mp: 0.45, mf: 0.6, f: 0.75, ff: 0.9, fff: 1 };
const pools = new Map();
/** All recorded notes that fit a pattern: { name, f: pitch, v: strength 0..1 } */
function notes(pattern) {
  if (!pools.has(pattern)) {
    const list = names(pattern).filter((n) => about()[n].f0).map((name) => {
      const layer = Number(/_v(\d)/.exec(name)?.[1] ?? 0);
      return { name, f: about()[name].f0, layer, v: DYNAMICS[/_(ppp|pp|p|mp|mf|f|ff|fff)(?=_|$)/.exec(name)?.[1]] };
    });
    const top = max(...list.map((n) => n.layer));
    for (const n of list) n.v ??= top ? n.layer / top : 0.7;
    pools.set(pattern, list);
  }
  return pools.get(pattern);
}

/** The recorded note that is nearest in pitch and strength, bent to the wanted pitch. Another take each time, if there are several. */
export function note(pattern, f, v = 0.7) {
  const all = notes(pattern);
  const far = (n) => abs(log2(n.f / f) * 12);
  const near = min(...all.map(far));
  const close = all.filter((n) => far(n) < near + 0.6);
  const off = min(...close.map((n) => abs(n.v - v)));
  const n = pick(close.filter((q) => abs(q.v - v) < off + 0.02));
  return rec(n.name).trim(0.03).speed(f / n.f);
}

/** Make a held note last: its middle is repeated, one end fading into the other. */
export function hold(c, t) {
  const need = floor(t * R);
  if (c.d.length >= need) return c;
  const [a, b] = [floor(c.d.length * 0.3), floor(c.d.length * 0.78)];
  const x = floor(min(0.35 * R, (b - a) * 0.4));
  const o = new Float32Array(need + b);
  o.set(c.d.subarray(0, b));
  for (let at = b - x; at < need; at += b - a - x) {
    for (let i = 0; i < b - a; i++) {
      const w = i < x ? i / x : 1;
      o[at + i] = o[at + i] * (i < x ? sqrt(1 - w) : 0) + c.d[a + i] * sqrt(w);
    }
  }
  c.d = o.slice(0, need);
  return c;
}

/** Shape of a held note: in within a, out within r after d seconds, and never quite still in between. */
const bow = (c, d, { a, r }) => hold(c, d + r).cut(0, d + r).gain((t) => (t < a ? sin((t / a) * PI * 0.5) : t > d ? cos(min(1, (t - d) / r) * PI * 0.5) ** 1.4 : 1) * (0.86 + 0.14 * sin(PI * min(1, t / max(0.1, d)))));

/** The bowed instruments of an orchestra, each in its place: two groups together where their ranges meet. */
export function strings(f, d, v = 0.7, { a = 0.28, bright = 1, r = 0.45 } = {}) {
  const who = f < 62 ? ['vsco/*contrabass*susvib*'] : f < 130 ? ['vsco/*contrabass*susvib*', 'vsco/*cello*susvib*'] : f < 230 ? ['vsco/*cello*susvib*'] : f < 400 ? ['vsco/*viola*susvib*', 'vsco/*cello*susvib*'] : f < 620 ? ['vsco/*violin_section*susvib*', 'vsco/*viola*susvib*'] : ['vsco/*violin_section*susvib*'];
  return mix(who.map((w, i) => bow(note(w, f, v), d, { a, r }).gain(i ? 0.6 : 1).at(i * rnd(0.004, 0.02)))).lp(2200 + 7000 * v * bright, 0.5).gain(0.3 * v);
}

/** Bows that shiver: suspense. */
export const tremolo = (f, d, v = 0.7, { a = 0.2, r = 0.3 } = {}) => bow(note(f < 230 ? 'vsco/*cello*trem*' : 'vsco/*violin_section*trem*', f, v), d, { a, r }).gain(0.4 * v);

/** Short strokes, for anything that drives forward. */
export function spiccato(f, d, v = 0.7) {
  const who = f < 100 ? ['vsco/*contrabass*spic*', 'vsco/*cello*spic*'] : f < 210 ? ['vsco/*cello*spic*'] : f < 420 ? ['vsco/*viola*spic*', 'vsco/*cello*spic*'] : ['vsco/*violin_section*spic*', 'vsco/*viola*spic*'];
  return mix(who.map((w, i) => note(w, f, v).cut(0, 0.6).fade(0.001, 0.25).gain(i ? 0.6 : 1))).gain(0.55 * v);
}

/** Horns; loud ones are joined by trombones below and a trumpet above. */
export function horn(f, d, v = 0.7, { a = 0.07, r = 0.22, bright = 1 } = {}) {
  const loud = v * bright;
  const c = [bow(note('vsco/*f_horn__sus__*', f, v), d, { a, r })];
  if (loud > 0.85 && f < 480) c.push(bow(note('vsco/*tenor_trombone__sus__*', f, v), d, { a, r }).gain(0.55));
  if (loud > 0.95 && f > 280) c.push(bow(note('vsco/*trumpet__sus__*', f, v), d, { a, r }).gain(0.4));
  if (loud > 0.7 && f < 150) c.push(bow(note('vsco/*tuba__sus__*', f, v), d, { a, r }).gain(0.5));
  return mix(c.map((q, i) => q.at(i * 0.006))).lp(1500 + 7500 * v * bright, 0.5).gain(0.34 * v);
}

/** People who sing "ah" or "oh" without words. */
export function choir(f, d, v = 0.7, { vowel = 'a', a = 0.4, r = 0.7 } = {}) {
  const c = bow(note(vowel === 'a' ? 'choir/ahh*' : 'choir/ohh*', f, v), d, { a, r });
  return (vowel === 'u' ? c.lp(1400 + f, 0.6) : c).gain(0.42 * v);
}

/** Wet fingers on the rim of a wine glass. */
export const glass = (f, d, v = 0.7, { a = 0.15, r = 0.5 } = {}) => bow(note('vcsl/*wine_glasses__sustains*', f, v), d, { a, r }).gain(0.34 * v);
export const harp = (f, d, v = 0.7) => note('vcsl/*folk_harp*', f, v).cut(0, min(4, d + 2.6)).fade(0.001, 1).gain(0.5 * v);
export const lute = (f, d, v = 0.7) => note('vcsl/*strumstick*', f, v).cut(0, min(3, d + 1.6)).fade(0.001, 0.8).lp(5200, 0.6).gain(0.36 * v);
export const bell = (f, d, v = 0.7) => note('vcsl/*tubular_bells*', f, v).cut(0, max(1, min(6, d + 2.5))).fade(0.001, min(2.4, d + 1)).gain(0.24 * v);
export const chime = (f, d, v = 0.7) => note('vcsl/*hand_chimes*', f, v).cut(0, max(0.6, min(5, d + 2))).fade(0.001, min(2, d + 0.6)).gain(0.3 * v);
/** Small bars of steel, very clear. */
export const glock = (f, d, v = 0.7) => note('vsco/*glock_medium*', f, v).cut(0, d + 0.6).fade(0.001, d * 0.6 + 0.3).gain(0.26 * v);
export const vibes = (f, d, v = 0.7) => note('vcsl/*vibes_soft*', f, v).cut(0, d + 0.8).fade(0.001, d * 0.5 + 0.4).gain(0.3 * v);
/** A wooden flute with audible breath. */
export const flute = (f, d, v = 0.7, { a = 0.05, r = 0.18 } = {}) => bow(note('vcsl/*baroque_{alto,tenor}_recorder*sus*', f, v), d, { a, r }).lp(6500, 0.5).gain(0.3 * v);
export const bass = (f, d, v = 0.7) => mix(note('vsco/*contrabass*spic*', f, v).cut(0, d + 0.4).fade(0.001, 0.3), bow(note('vsco/*tuba__stac__*', f, v), min(d, 0.5), { a: 0.01, r: 0.2 }).gain(0.45)).gain(0.6 * v);

// --- drums and metal: (strength, ...) ------------------------------------------------------------------------------------------

const hit = (patterns, v, { speed = 1, t = 3, fade = 0.6, g = 1 } = {}) => any(...patterns).speed(speed * rnd(0.985, 1.015)).cut(0, t).fade(0, min(fade, t * 0.8)).gain(g * v);
/** A big drum. t: seconds it booms; fast rhythms need a short one */
export const taiko = (v = 0.8, f = 58, t = 1.2) => mix(
  hit(v > 0.55 ? ['vsco/*ethniclargemallet_hit_f*', 'vsco/*ethniclargesticks_hit_f*', 'vsco/*ethniclargehand_hit_f*'] : ['vsco/*ethniclargemallet_hit_{mf,pp}*', 'vsco/*ethniclargesticks_hit_m*'], v, { speed: f / 58, t, fade: t * 0.6, g: 0.9 }),
  hit(v > 0.55 ? ['vsco/*bdrumnewhit_v{5,6}*'] : ['vsco/*bdrumnewhit_v{3,4}*'], v, { speed: f / 62, t, fade: t * 0.7, g: 0.6 }),
);
export const tom = (v = 0.7, f = 110) => hit(v > 0.55 ? ['vsco/*drums__tenor*_f*'] : ['vsco/*drums__tenor*_m*'], v, { speed: f / 120, t: 0.8, fade: 0.4, g: 0.7 });
export const frame = (v = 0.6) => hit(['vcsl/*frame_drum*'], v, { t: 1, fade: 0.5, g: 0.6 });
/** Two boards that clap together. */
export const clap = (v = 0.6) => hit(['vcsl/*slapstick_quiet*'], v, { t: 0.3, fade: 0.15, g: 0.45 });
export const shaker = (v = 0.5) => hit(['vcsl/*shaker_small*{up,down}*'], v, { t: 0.3, fade: 0.1, g: 0.35 });
export const cymbal = (d = 2, v = 0.7) => hit(v > 0.6 ? ['vsco/*cymbal-crash1_ff*'] : ['vsco/*cymbal-crash1_m*'], v, { t: d + 1.5, fade: d, g: 0.6 });
/** Any recording that grows, cut so that its loudest moment comes after d seconds. */
export function rise(c, d, after = 0.12) {
  let top = 0;
  for (let i = 0, best = 0, e = 0; i < c.d.length; i++) { e += (abs(c.d[i]) - e) * 0.002; if (e > best) { best = e; top = i; } }
  return c.cut(max(0, top / R - d), top / R + after).fade(d * 0.5, after);
}
/** A cymbal that grows; its end is where it was put plus d. */
export const swell = (d = 1.5, v = 0.6) => rise(any('vsco/*suscymb1-cresc-*'), d).gain(0.6 * v);
export const anvil = (v = 0.6) => hit(['vsco/*anvil_hit1*'], v, { t: 1.2, fade: 0.8, g: 0.3 });
