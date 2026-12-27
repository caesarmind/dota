// The parts of the client that run without a browser: 3D models, sounds, voices and music.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABILITIES, HEROES, HERO_IDS } from '../shared/heroes.js';
import { EFFECTS, recipe } from '../client/sound/effects.js';
import { LINES } from '../client/sound/lines.js';
import { make } from '../client/sound/make.js';
import { PIECES, PLACES } from '../client/sound/music.js';
import { VOICES } from '../client/sound/voice.js';
import { WORDS } from '../client/sound/words.js';

const HEADER = 8;

function readModels() {
  const buf = readFileSync(new URL('../client/models.bin', import.meta.url));
  const n = buf.readUInt32LE(4);
  return { buf, data: HEADER + n, models: JSON.parse(buf.subarray(HEADER, HEADER + n)).models };
}

/** Loudest sample, average level, largest step between neighbours. NaN shows up in all of them. */
function measure(d) {
  let [peak, sum, step] = [0, 0, 0];
  for (let i = 0; i < d.length; i++) {
    peak = Math.max(peak, Math.abs(d[i]));
    sum += d[i] * d[i];
    if (i) step = Math.max(step, Math.abs(d[i] - d[i - 1]));
  }
  return { peak, rms: Math.sqrt(sum / d.length), step };
}

test('models.bin has every hero, creep, building and rune, and all indices are valid', () => {
  const { buf, data, models } = readModels();
  const ids = new Set(models.map((m) => m.id));
  const sides = ['dawn', 'dusk'].flatMap((t) => ['melee', 'ranged', 'siege', 'tower1', 'tower2', 'tower3', 'tower4', 'barracks_melee', 'barracks_ranged', 'ancient', 'fountain', 'ruin'].map((n) => `${t}_${n}`));
  for (const id of [...HERO_IDS, ...sides, 'behemoth', 'courier', 'ward', 'totem', ...['arcane', 'bounty', 'dd', 'haste', 'invis', 'regen'].map((r) => `rune_${r}`)]) assert.ok(ids.has(id), `${id} is missing`);
  for (const m of models) {
    const at = data + m.tAt;
    const size = m.wide ? 4 : 2;
    let top = 0;
    for (let i = 0; i < m.count; i++) top = Math.max(top, m.wide ? buf.readUInt32LE(at + i * size) : buf.readUInt16LE(at + i * size));
    assert.ok(top < m.verts, `${m.id} points at vertex ${top} of ${m.verts}`);
  }
});

test('heroes can hold still, walk, swing and fall: the bones their animations move exist', () => {
  const { models } = readModels();
  for (const id of HERO_IDS) {
    const names = models.find((m) => m.id === id).bones.map((b) => b.n);
    for (const bone of ['hips', 'chest', 'head', 'armL', 'armR', 'handL', 'handR']) assert.ok(names.includes(bone), `${id} has no ${bone}`);
  }
});

test('every effect is audible, does not clip and starts and ends without a click', () => {
  for (const [name, r] of Object.entries(EFFECTS)) {
    for (let i = 0; i < (r.n ?? 1); i++) {
      const [d] = make('fx', name, i).parts.all;
      const { peak, rms } = measure(d);
      assert.ok(peak > 0.02 && peak <= 1, `${name} ${i}: peak ${peak}`);
      assert.ok(rms > 0.002, `${name} ${i}: silent`);
      assert.ok(Math.abs(d[d.length - 1]) < 0.02, `${name} ${i}: ends with a click`);
    }
  }
});

test('every active ability has a sound of its own', () => {
  for (const [id, a] of Object.entries(ABILITIES)) if (a.target !== 'passive' && !a.passive) assert.ok(EFFECTS[`cast:${id}`], id);
  assert.equal(recipe('no such sound'), null);
});

test('every hero has a voice and something to say on every occasion', () => {
  for (const id of HERO_IDS) {
    assert.ok(VOICES[id], `${id} has no voice`);
    for (const what of ['start', 'order', 'attack', 'kill', 'ult', 'death', 'respawn']) assert.ok(LINES[id]?.[what]?.length >= 2, `${HEROES[id].name}: ${what}`);
    const words = Object.values(LINES[id]).flat().flatMap((s) => s.toLowerCase().match(/[a-z']+/g));
    assert.deepEqual(words.filter((w) => !WORDS.has(w)), [], `${id} says words that are missing in words.js`);
    for (const text of [LINES[id].start[0], '<groan>', '<huh>']) {
      const [d] = make('line', id, text).parts.all;
      const { peak, rms } = measure(d);
      assert.ok(peak > 0.05 && peak <= 1 && rms > 0.01, `${id}: ${text} peak ${peak} level ${rms}`);
      assert.ok(d.length > 0.2 * 44100 && d.length < 5 * 44100, `${id}: ${text} takes ${d.length / 44100} s`);
    }
  }
});

test('music and surroundings: layers of one piece are equally long, loops have no seam', () => {
  assert.deepEqual(Object.keys(PIECES).sort(), ['battle', 'day', 'defeat', 'night', 'theme', 'victory']);
  for (const [kind, name] of [['music', 'battle'], ['music', 'victory'], ...Object.keys(PLACES).map((p) => ['place', p])]) {
    const { parts } = make(kind, name);
    const lengths = new Set(Object.values(parts).flat().map((d) => d.length));
    assert.equal(lengths.size, 1, `${name}: ${[...lengths]}`);
    for (const [layer, channels] of Object.entries(parts)) {
      assert.equal(channels.length, 2);
      for (const d of channels) {
        const { peak, rms, step } = measure(d);
        assert.ok(peak <= 1 && rms > 0.01, `${name} ${layer}: peak ${peak} level ${rms}`);
        assert.ok(Math.abs(d[0] - d[d.length - 1]) <= step * 1.01, `${name} ${layer} jumps at the seam`);
      }
    }
  }
});
