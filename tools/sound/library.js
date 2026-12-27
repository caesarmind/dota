// The shelf with the recordings. They are not part of the project (over 3 GB): tools/sound/fetch.py gets them from the places
// named in tools/sound/sources.json, all of them free for any use, and puts them on the shelf as mono or stereo files of 32 bits.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { Clip, pick } from './dsp.js';

export const HOME = process.env.LANCIENTS_SOUND ?? join(homedir(), '.cache', 'lancients-sound');
const LIB = join(HOME, 'lib');
/** Short names for the packs. */
const PACKS = {
  rpg: '80-cc0-rpg-sfx', cc: '100-cc0-sfx', cc2: '100-cc0-sfx-2', bang: '25-cc0-bang-firework-sfx', mud: '25-cc0-mud-sfx', wet: '40-cc0-water-splash-slime-sfx', bfh: '75-cc0-breaking-falling-hit-sfx',
  beast: '80-cc0-creature-sfx', beast2: '80-cc0-creture-sfx-2', iron: '100-cc0-metal-and-wood-sfx', kenney: '50-rpg-sound-effects',
  clash: 'medieval-sound-effects-weapon-impacts', arms: 'medieval-sound-effects-weapon-textures', tiny: 'fantasy-sound-effects-tinysized-sfx', things: 'fantasy-accessory-sfx-library', rpg2: 'rpg-sound-pack', splat: '8-wet-squish-slurp-impacts',
  guns: 'the-free-firearm-sound-library', swosh: 'swish-bamboo-stick-weapon-swhoshes', staff: 'fire-staff-sound-effects', volt: 'electricity-game-sound-pack', shards: 'ice-breakingshattering', leaf: '20-rustles-dry-leaves', field: 'cc0-nature-rain-water-ambiences-11-long-field-recordings-_c2_b7-52-min',
};
const long = (name) => { const [p, ...rest] = name.split('/'); return `${PACKS[p] ?? p}/${rest.join('/')}`; };

let index = null;
/** What is known about every recording: { sec, ch, rms, hz: brightness, attack, tonal, f0: pitch of a note, cuts: single blows [from, to, strength] } */
export const about = () => (index ??= existsSync(join(LIB, 'index.json')) ? JSON.parse(readFileSync(join(LIB, 'index.json'), 'utf8')) : {});

const open = new Map();
export const used = new Set(); // for the credits

/** The channels of a sound file with 32 bits per sample, each a Float32Array. */
export function read(file) {
  const b = readFileSync(file);
  let at = 12;
  let n = 1;
  while (b.toString('latin1', at, at + 4) !== 'data') {
    if (b.toString('latin1', at, at + 4) === 'fmt ') n = b.readUInt16LE(at + 10);
    at += 8 + b.readUInt32LE(at + 4) + (b.readUInt32LE(at + 4) & 1);
  }
  const from = b.byteOffset + at + 8;
  const all = new Float32Array(b.buffer.slice(from, from + ((b.readUInt32LE(at + 4) >> 2) << 2)));
  const len = Math.floor(all.length / n);
  return n === 1 ? [all] : Array.from({ length: n }, (_, k) => Float32Array.from({ length: len }, (__, i) => all[i * n + k]));
}

/** All channels of a recording as they are on the shelf. */
export function channels(name) {
  const id = long(name);
  used.add(id);
  if (!open.has(id)) open.set(id, read(join(LIB, `${id}.wav`)));
  return open.get(id).map((d) => new Clip(d.slice()));
}

/** A recording on one channel. from, to: seconds */
export function rec(name, from = 0, to = Infinity) {
  const ch = channels(name);
  if (ch.length > 1) { const [a, b] = ch; for (let i = 0; i < a.d.length; i++) a.d[i] = (a.d[i] + b.d[i]) / 2; }
  return from || to < Infinity ? ch[0].cut(from, to) : ch[0];
}

const lists = new Map();
/** Names of all recordings that fit: 'iron/metal_hit_*' */
export function names(pattern) {
  if (!lists.has(pattern)) {
    const id = long(pattern);
    const rx = new RegExp(`^${id.replace(/[.+^$()|[\]\\#]/g, '\\$&').replace(/\*/g, '.*').replace(/\{([^}]*)\}/g, (_, l) => `(${l.replace(/,/g, '|')})`)}$`);
    const found = Object.keys(about()).filter((n) => rx.test(n));
    if (!found.length) throw new Error(`nothing on the shelf fits ${pattern}`);
    lists.set(pattern, found);
  }
  return lists.get(pattern);
}

/** One of several recordings, another one each time. Patterns and names may be mixed. */
const oneOf = (patterns) => pick(patterns.flat().flatMap((p) => (/[*{]/.test(p) ? names(p) : [long(p)])));
export const any = (...patterns) => rec(oneOf(patterns));

/** Like any(), but only a single blow of a recording that holds several of them. */
export function blow(...patterns) {
  const name = oneOf(patterns);
  const cuts = about()[name]?.cuts;
  if (!cuts) return rec(name);
  const loud = cuts.filter((c) => c[2] > 0.4);
  const [from, to] = pick(loud.length ? loud : cuts);
  return rec(name, Math.max(0, from - 0.004), to + 0.03);
}
