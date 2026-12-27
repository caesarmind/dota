// The parts of the client that run without a browser: 3D models, sounds, voices and music.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { register } from 'node:module';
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

test('whatever the server shows or shoots has a picture in both views and a sound', async () => {
  const root = new URL('../', import.meta.url);
  // browsers ask the server for /shared/...
  register(`data:text/javascript,export const resolve = (s, c, next) => next(s.startsWith('/shared/') ? '${root}' + s.slice(1) : s, c);`);
  const { PICTURES } = await import('../client/fx.js');
  const { PICTURES3 } = await import('../client/magic.js');
  const read = (...files) => files.map((f) => readFileSync(new URL(f, root), 'utf8')).join('\n');
  const folder = (dir) => read(...readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.js')).map((f) => dir + f));
  const server = folder('server/sim/');
  const all = (text, pattern) => [...new Set([...text.matchAll(pattern)].map((m) => m[1]))];
  const missing = (names, known) => names.filter((n) => !known.includes(n));

  const fx = all(server, /\bfx\('(\w+)'/g).filter((n) => n !== 'leap'); // that one moves the hero itself
  assert.ok(fx.length > 50, 'the effects were found in the source');
  assert.deepEqual(missing(fx, PICTURES.fx), [], 'effects without a flat picture');
  assert.deepEqual(missing(fx, PICTURES3.fx), [], 'effects without a 3D picture');

  const own = HERO_IDS.map((id) => HEROES[id].proj).filter(Boolean);
  const lines = all(server, /launchLinear\(w, \{[^{]*?sprite: '(\w+)'/g); // these fly straight ahead and are drawn one by one
  assert.ok(lines.length >= 4, 'the missiles were found in the source');
  for (const view of [read('client/magic.js'), read('client/fx.js', 'client/originals2d.js')]) for (const id of lines) assert.match(view, new RegExp(`'${id}'|\\b${id}\\(`));
  const shots = [...new Set([...all(server, /sprite: '(\w+)'/g), ...all(server, /sprite = '(\w+)'/g), ...own])].filter((id) => !lines.includes(id));
  assert.deepEqual(missing(shots, PICTURES3.shots), [], 'missiles without a 3D picture');
  assert.deepEqual(missing(shots, PICTURES.shots), [], 'missiles without a flat picture');
  for (const id of own) assert.ok(EFFECTS[`shot:${id}`], `shot:${id}`);

  const zones = all(server, /addZone\(\{\s*type: '(\w+)'/g);
  assert.ok(zones.length >= 6, 'the areas were found in the source');
  assert.deepEqual(missing(zones, PICTURES3.zones), [], 'areas without a 3D picture');

  const played = all(folder('client/'), /\bplay\((?:e, )?'([\w:]+)'/g);
  assert.ok(played.length > 50, 'the sounds were found in the source');
  assert.deepEqual(missing(played, Object.keys(EFFECTS)), [], 'sounds that nobody made');
});
