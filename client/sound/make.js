// From a name to a finished sound: chooses the recipe, balances bass, sets the level.
import { loudness, setup, space } from './dsp.js';
import { recipe } from './effects.js';
import { perform, place } from './music.js';
import { utter } from './voice.js';

/** Loudness of a sound with v: 1. Peaks are about three times as high, so this leaves room for them. */
const FULL = 0.34;

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/** Small speakers play nothing below 200 Hz, and big ones too much: at most `share` of the energy may be down there. */
function tame(c, share) {
  const low = c.copy().lp(190, 0.7);
  let [a, b] = [1e-12, 1e-12];
  for (let i = 0; i < c.d.length; i++) {
    a += low.d[i] ** 2;
    b += (c.d[i] - low.d[i]) ** 2;
  }
  const k = Math.sqrt((share * b) / ((1 - share) * a));
  if (k < 1) for (let i = 0; i < c.d.length; i++) c.d[i] += low.d[i] * (k - 1);
  return c;
}

/** Bring to a level; what still sticks out is bent back softly. */
function level(channels, target) {
  const k = target / Math.max(1e-6, loudness(channels));
  for (const c of channels) for (let i = 0; i < c.d.length; i++) {
    const v = c.d[i] * k;
    const a = Math.abs(v);
    c.d[i] = a < 0.7 ? v : Math.sign(v) * (0.7 + 0.29 * Math.tanh((a - 0.7) / 0.29));
  }
  return channels;
}

/** One effect. Returns a list of channels. */
export function effect(name, variant = 0) {
  const r = recipe(name);
  if (!r) return null;
  setup(hash(name) + variant * 7919);
  const c = r.make(r.dur ?? variant);
  const quiet = r.dur ? c : tame(c, r.low ?? 0.55).fade(0, 0.006);
  return level([quiet], FULL * r.v);
}

/** A hero says something. */
export function line(hero, text) {
  setup(hash(hero + text));
  return level([tame(utter(hero, text), 0.6)], FULL * 0.75);
}

/** The echo of the surroundings, for the convolver. */
export function echo() {
  setup(4711);
  return space();
}

const plain = (rate, parts) => ({ rate, parts: Object.fromEntries(Object.entries(parts).map(([k, ch]) => [k, ch.map((c) => c.d)])) });

/**
 * Everything the game may ask for.
 * @returns {{ rate: number, parts: Object<string, Float32Array[]> } | null} parts: layers of channels
 */
export function make(kind, name, arg) {
  if (kind === 'music' || kind === 'place') {
    const { rate, parts } = kind === 'music' ? perform(name) : place(name);
    return plain(rate, parts);
  }
  const all = kind === 'line' ? line(name, arg) : kind === 'echo' ? echo() : effect(name, arg);
  return all && plain(44100, { all });
}
