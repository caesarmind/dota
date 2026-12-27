// The parts of the client that run without a browser: 3D models, sounds, voices and music.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { register } from 'node:module';
import { ABILITIES, HEROES, HERO_IDS } from '../shared/heroes.js';
import { Figure, stepOf } from '../client/gl/figure.js';
import { MAX_BONES, Pose, Skeleton, Solver } from '../client/gl/rig.js';
import { GESTURE, STANCES } from '../client/gl/stances.js';
import { EFFECTS, recipe } from '../client/sound/effects.js';
import { LINES } from '../client/sound/lines.js';
import { make } from '../client/sound/make.js';
import { PIECES, PLACES } from '../client/sound/music.js';
import { ORIGINAL_IMPACTS } from '../client/sound/originals.js';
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

/** Where all joints of a figure are after it has been busy with `s` for a moment. */
function joints(fig, s) {
  const at = { x: 0, y: 0, z: 0, yaw: 0, scale: 1 };
  fig.update({ t: 1, walk: 0, move: 0, turn: 0, stun: 0, leap: 0, dead: 0, atk: null, blow: 0, cast: null, hurt: null, ...s }, at);
  return [...fig.solver.t];
}
/** How far the joint that moves most has come. */
const moved = (a, b) => {
  let far = 0;
  for (let i = 0; i < a.length; i += 3) far = Math.max(far, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]));
  return far;
};

test('heroes have the bones that their animations move', () => {
  const { models } = readModels();
  const two = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'legL', 'legR', 'weaponR'];
  const snake = ['hips', 'spine', 'chest', 'neck', 'head', 'jaw', 'tail1', 'tail6'];
  for (const id of HERO_IDS) {
    const m = models.find((x) => x.id === id);
    const names = m.bones.map((b) => b.n);
    for (const bone of m.info.rig === 'serpent' ? snake : two) assert.ok(names.includes(bone), `${id} has no ${bone}`);
    assert.ok(m.info.rig || STANCES[m.info.stance], `${id} stands like nobody else: ${m.info.stance}`);
    assert.ok(m.bones.length <= MAX_BONES, `${id} has ${m.bones.length} bones`);
  }
});

test('heroes visibly strike, cast, get hit, stagger and fall, and never fall apart', () => {
  const { models } = readModels();
  for (const id of HERO_IDS) {
    const fig = new Figure(models.find((m) => m.id === id));
    const rest = joints(fig, {});
    const see = (what, s, least) => {
      const now = joints(fig, s);
      assert.ok(now.every(Number.isFinite), `${id}, ${what}: a joint is nowhere`);
      const far = moved(rest, now);
      assert.ok(far > least && far < 400, `${id}, ${what}: moves ${far.toFixed(1)}`);
      return now;
    };
    see('walks', { move: 1, walk: 1.2 }, 8);
    for (let n = 0; n < (fig.stance.blows?.length ?? 2); n++) {
      const back = see(`blow ${n}, backswing`, { atk: ['wind', 0.6], blow: n }, 12);
      const hit = see(`blow ${n}, lands`, { atk: ['swing', 0.02], blow: n }, 12);
      assert.ok(moved(back, hit) > (fig.stance.snap ? 12 : 25), `${id}, blow ${n}: backswing and blow look alike (${moved(back, hit).toFixed(1)})`); // a gun only kicks
      assert.ok(moved(joints(fig, { atk: ['wind', 1], blow: n }), joints(fig, { atk: ['swing', 0], blow: n })) < 6, `${id}, blow ${n}: jumps at the moment it lands`);
    }
    for (const a of HEROES[id].abilities) {
      if (['passive', 'toggle', 'autocast'].includes(ABILITIES[a].target) || a === 'blade_storm') continue; // no gesture, an ordinary attack, a whirl
      assert.ok(GESTURE[a], `${a} has no gesture of its own`);
      const drawn = see(`${a}, before it goes off`, { cast: { id: a, k: 0.6, after: 0 } }, 6);
      const gone = see(`${a}, goes off`, { cast: { id: a, k: 1, after: 0.05 } }, 6);
      assert.ok(moved(drawn, gone) > 8, `${id}, ${a}: nothing happens when it goes off (${moved(drawn, gone).toFixed(1)})`);
    }
    see('is hit', { hurt: { age: 0.06, k: 1, x: 0, z: -1, side: 1 } }, 4);
    see('is stunned', { stun: 1 }, 5);
    see('is dead', { dead: 1 }, 25);
  }
});

test('weapons stop at the ground, steps are as long as the legs, and a dying hero lets go of his weapon without a jump', () => {
  const { models } = readModels();
  const at = { x: 0, y: 0, z: 0, yaw: 0, scale: 1 };
  for (const id of HERO_IDS) {
    const model = models.find((m) => m.id === id);
    const { info } = model;
    const fig = new Figure(model);
    const deep = (what, s) => {
      fig.update({ t: 1.4, ...s }, at);
      const tip = fig.tip([0, 0, 0]);
      if (tip) assert.ok(tip[1] + (info.float ?? 0) > -16, `${id}, ${what}: the weapon is ${(-tip[1]).toFixed(0)} deep in the ground`);
    };
    for (let k = 0; k <= 1; k += 0.1) {
      for (let blow = 0; blow < (fig.stance.blows?.length ?? 2); blow++) for (const phase of ['wind', 'swing']) deep(`blow ${blow}, ${phase} ${k.toFixed(1)}`, { atk: [phase, k], blow });
      for (const a of HEROES[id].abilities) if (GESTURE[a]) deep(a, { cast: { id: a, k: 1, after: k * 0.5 } });
    }
    const walks = (info.rig ?? 'humanoid') === 'humanoid' && !info.ride && !info.ghost;
    assert.ok(walks ? stepOf(model) > 8 && stepOf(model) < 45 : stepOf(model) === 0, `${id}: a step of ${stepOf(model).toFixed(1)}`);
    if (!info.grip) continue;
    // both hands on the weapon in the middle of a blow, then he falls
    const hand = () => fig.joint('handL', [0, 0, 0]);
    for (let i = 0; i < 20; i++) fig.update({ t: i / 60, atk: ['wind', Math.min(1, i / 16)], blow: 0 }, at, 1 / 60);
    let last = hand();
    for (let i = 1; i < 30; i++) {
      fig.update({ t: (20 + i) / 60, dead: i / 90 }, at, 1 / 60);
      const now = hand();
      const far = Math.hypot(...now.map((v, k) => v - last[k]));
      assert.ok(far < 30, `${id}: the left hand jumps by ${far.toFixed(0)} when he dies`);
      last = now;
    }
  }
});

test('a weapon that is pushed into the ground lies down on it, whichever way it points', () => {
  const sk = new Skeleton([{ n: 'root', u: -1, p: [0, 0, 0] }, { n: 'weaponR', u: 0, p: [0, 60, 0] }]);
  const rel = [0, 0, 90];
  for (const [x, y] of [[90, 0], [89.999, 0], [-90, 0], [90.001, 180], [60, 37], [120, 200], [45, 90]]) {
    const [pose, solver, lay] = [new Pose(sk), new Solver(sk), {}];
    for (let i = 0; i < 60; i++) {
      pose.clear();
      pose.add('weaponR', x, y, 0);
      pose.above.push({ bone: 'weaponR', rel, floor: 2, lay, turn: 0.2 });
      solver.solve(pose, { x: 0, y: 0, z: 0, yaw: i * 0.1, scale: 1 });
    }
    const tip = solver.point('weaponR', rel);
    assert.ok(tip.every(Number.isFinite), `${x}, ${y}: the tip is nowhere`);
    assert.ok(tip[1] > 1.5, `${x}, ${y}: the tip is at ${tip[1].toFixed(1)}`);
    assert.ok(Math.abs(Math.hypot(tip[0], tip[1] - 60, tip[2]) - 90) < 0.5, `${x}, ${y}: the weapon has another length now`);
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
  for (const id of new Set(Object.values(ORIGINAL_IMPACTS))) assert.ok(EFFECTS[`wpn:${id}`], `wpn:${id}`);
  for (const id of Object.keys(ORIGINAL_IMPACTS)) assert.ok(shots.includes(id), `nobody shoots ${id}`);

  const zones = all(server, /addZone\(\{\s*type: '(\w+)'/g);
  assert.ok(zones.length >= 6, 'the areas were found in the source');
  assert.deepEqual(missing(zones, PICTURES3.zones), [], 'areas without a 3D picture');
  const flat = read('client/renderer.js', 'client/originals2d.js');
  for (const id of zones) assert.match(flat, new RegExp(`case '${id}'|\\b${id}\\(c, z`), `area ${id} without a flat picture`);

  const played = all(folder('client/'), /\bplay\((?:e, )?'([\w:]+)'/g);
  assert.ok(played.length > 50, 'the sounds were found in the source');
  assert.deepEqual(missing(played, Object.keys(EFFECTS)), [], 'sounds that nobody made');
});
