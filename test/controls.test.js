// The player's own keys, and what the client makes of keys, mouse buttons and the wheel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { ACTIONS, LAYOUTS, allowed, cleanBinds, isChanged, keyFor, keysOf, label, panKeys, rebind, resetBinds } from '../client/keys.js';
import { ABILITIES, HEROES } from '../shared/heroes.js';

// browsers ask the server for /shared/...
register(`data:text/javascript,export const resolve = (s, c, next) => next(s.startsWith('/shared/') ? '${new URL('../', import.meta.url)}' + s.slice(1) : s, c);`);

const change = (settings, ...a) => {
  const { binds, lost } = rebind(settings, ...a);
  settings.binds = binds;
  return lost;
};

test('both layouts have a key for every action and use none twice', () => {
  for (const [id, l] of Object.entries(LAYOUTS)) {
    assert.deepEqual(Object.keys(l.keys).sort(), ACTIONS.map((a) => a.id).sort(), id);
    const all = Object.values(l.keys).flat();
    assert.equal(new Set(all).size, all.length, `${id} uses a key twice`);
    assert.ok(all.every(allowed));
  }
  assert.deepEqual([0, 1, 2, 3].map((i) => keyFor({ keys: 'wasd' }, `ability${i}`)), ['Q', 'E', 'F', 'R']);
  assert.deepEqual([0, 1, 2, 3].map((i) => keyFor({ keys: 'classic' }, `ability${i}`)), ['Q', 'W', 'E', 'R']);
  assert.deepEqual(panKeys({ keys: 'wasd' }), [['W', 'A', 'S', 'D'], ['↑', '←', '↓', '→']]);
});

test('a mouse button can be added to a skill or replace its key', () => {
  const s = { keys: 'wasd', binds: {} };
  assert.equal(change(s, 'ability0', 1, 'Mouse4'), null);
  assert.deepEqual(keysOf(s).of.ability0, ['KeyQ', 'Mouse4']);
  change(s, 'ability0', 0, 'Mouse3');
  assert.deepEqual([keysOf(s).action.Mouse3, keysOf(s).action.Mouse4, keysOf(s).action.KeyQ], ['ability0', 'ability0', undefined]);
  assert.equal(keyFor(s, 'ability0', label), 'M4');
});

test('a key does one thing only; keys of the layout come back when they are free again', () => {
  const s = { keys: 'wasd', binds: {} };
  assert.equal(change(s, 'ability1', 0, 'KeyW'), 'Up');
  assert.deepEqual(keysOf(s).of.up, [null, 'ArrowUp']);
  assert.equal(change(s, 'ability2', 0, 'KeyW'), 'Ability 2');
  assert.deepEqual(keysOf(s).of.ability1, [null, null]);
  assert.equal(keyFor(s, 'ability1'), '');
  change(s, 'ability2', 0, 'KeyF');
  change(s, 'ability1', 0, 'KeyE');
  assert.deepEqual(keysOf(s).of.up, ['KeyW', 'ArrowUp']);
  assert.equal(isChanged(s), false);
  change(s, 'pause', 0, 'F9'); // from its own second field
  assert.deepEqual(keysOf(s).of.pause, ['F9', null]);
});

test('each layout keeps its own changes, and a reset leaves the other one alone', () => {
  const s = { keys: 'wasd', binds: {} };
  change(s, 'ability3', 0, 'Mouse3');
  s.keys = 'classic';
  assert.equal(keyFor(s, 'ability3'), 'R');
  change(s, 'ability3', 0, 'Mouse4');
  s.binds = resetBinds(s);
  assert.equal(keyFor(s, 'ability3'), 'R');
  s.keys = 'wasd';
  assert.equal(keysOf(s).action.Mouse3, 'ability3');
});

test('saved keys survive storage; nonsense in them does not', () => {
  const s = { keys: 'wasd', binds: {} };
  change(s, 'ability0', 0, 'Mouse3');
  assert.deepEqual(keysOf({ keys: 'wasd', binds: cleanBinds(JSON.parse(JSON.stringify(s.binds))) }).of, keysOf(s).of);
  const binds = cleanBinds({ wasd: { ability0: ['Mouse3', 'Mouse0', 'KeyJ'], ability1: ['Mouse3'], nothing: ['KeyJ'], stop: 'KeyJ', hold: [7, {}] }, other: {} });
  assert.deepEqual(binds, { wasd: { ability0: ['Mouse3', null], ability1: [null, null], hold: [null, null] }, classic: {} });
  for (const junk of [undefined, null, 5, 'x', []]) assert.deepEqual(cleanBinds(junk), { wasd: {}, classic: {} });
  for (const code of ['Escape', 'ShiftLeft', 'ControlRight', 'AltLeft', 'Mouse0', 'Mouse2', '', undefined]) assert.equal(allowed(code), false, code);
});

const aimed = (h) => h.abilities.findIndex((a) => /^(point|dir)$/.test(ABILITIES[a].target)); // a skill that goes to a place

/** The input of a player whose hero has learned everything. Events go through the same listeners as in a browser. */
async function player(settings) {
  const on = {};
  const own = Object.values(HEROES).find((h) => aimed(h) >= 0);
  const listen = (type, fn) => (on[type] ??= []).push(fn);
  Object.assign(globalThis, { innerWidth: 1600, innerHeight: 900, addEventListener: listen, document: { addEventListener() {}, activeElement: null } });
  const { Input } = await import('../client/input.js');
  const log = [];
  const canvas = { addEventListener: listen, tagName: 'CANVAS' };
  const hero = { id: 7, px: 0, py: 0, radius: 24, mana: 999, team: 0, isHero: true, has: () => false };
  const g = {
    settings: { keys: 'wasd', binds: {}, ...settings }, heroes: HEROES, markers: [], controls: { isOpen: false },
    state: { you: 0, team: 0, T: 1e6, hero, ents: new Map(), players: [{ hero: own.id }], me: { ab: Array.from({ length: 4 }, () => [1, 0, 0, 0, 0, 3]), pts: 0, inv: [] } },
    renderer: { cv: canvas, toWorld: () => ({ x: 500, y: 300 }), pick: () => null, cam: { x: 0, y: 0 }, scale: 1, slant: 1 },
    hud: { error: (t) => log.push(`error ${t}`), scoreboard: (v) => log.push(`board ${v}`), chat: { open: () => log.push('chat') }, shop: { toggle: () => log.push('shop') }, closeTop: () => false, menu: () => log.push('menu') },
    sound: { unlock() {}, order() {} },
    net: { order: (k, o) => log.push([k, o.s ?? o.x]), send: (m) => log.push(m.t) },
  };
  const input = new Input(g);
  const fire = (type, e = {}) => {
    const ev = { target: canvas, preventDefault() { this.prevented = true; }, clientX: 5, clientY: 5, ...e };
    for (const fn of on[type]) fn(ev);
    return ev;
  };
  fire('mousemove');
  return { g, input, fire, log, spot: aimed(own) };
}

test('a side button aims a skill, and casts it at once with quick cast', async () => {
  const p = await player({});
  assert.ok(p.spot >= 0);
  const skill = `ability${p.spot}`;
  change(p.g.settings, skill, 1, 'Mouse3');
  const e = p.fire('mousedown', { button: 3 });
  assert.ok(e.prevented, 'or the browser goes back a page');
  assert.equal(p.input.targeting.slot.s, p.spot);
  assert.ok(p.fire('mouseup', { button: 3 }).prevented);
  p.fire('mousedown', { button: 0 });
  assert.deepEqual(p.log, [['cast', p.spot]]);
  p.g.settings.quickCast = true;
  p.fire('mousedown', { button: 3 });
  assert.deepEqual(p.log, [['cast', p.spot], ['cast', p.spot]]);
});

test('one turn of the wheel casts once; without a skill on it the wheel zooms', async () => {
  const p = await player({ quickCast: true });
  p.fire('wheel', { deltaY: -100 });
  assert.ok(p.input.zoom > 1);
  const { zoom } = p.input;
  change(p.g.settings, `ability${p.spot}`, 0, 'WheelUp');
  for (let i = 0; i < 5; i++) p.fire('wheel', { deltaY: -100 });
  assert.equal(p.log.length, 1);
  assert.equal(p.input.zoom, zoom);
  p.fire('wheel', { deltaY: 100 });
  assert.ok(p.input.zoom < zoom);
  await new Promise((r) => { setTimeout(r, 300); });
  p.fire('wheel', { deltaY: -100 });
  assert.equal(p.log.length, 2);
  assert.equal(p.input.keys.size, 0);
});

test('the middle button pulls the map until it gets another job', async () => {
  const p = await player({});
  p.fire('mousedown', { button: 1 });
  assert.ok(p.input.drag);
  p.fire('mouseup', { button: 1 });
  assert.ok(!p.input.drag);
  change(p.g.settings, 'shop', 1, 'Mouse1');
  p.fire('mousedown', { button: 1 });
  assert.ok(!p.input.drag);
  assert.deepEqual(p.log, ['shop']);
});

test('keys that are held down: camera and scoreboard', async () => {
  const p = await player({});
  const body = { tagName: 'BODY' };
  p.fire('keydown', { code: 'KeyW', target: body });
  p.fire('keydown', { code: 'ArrowUp', target: body });
  p.fire('keyup', { code: 'KeyW', target: body });
  assert.ok(p.input.holding('up'));
  p.fire('keydown', { code: 'Tab', target: body });
  p.fire('keyup', { code: 'ArrowUp', target: body });
  assert.ok(!p.input.holding('up'));
  assert.deepEqual(p.log, ['board true']);
  p.fire('keyup', { code: 'Tab', target: body });
  assert.deepEqual(p.log, ['board true', 'board false']);
});

test('nothing happens in the game while keys are being changed or somebody types', async () => {
  const p = await player({ quickCast: true });
  p.fire('keydown', { code: 'KeyB', target: { tagName: 'INPUT', type: 'text' } });
  p.fire('keydown', { code: 'KeyB', ctrlKey: true });
  p.g.controls.isOpen = true;
  p.fire('keydown', { code: 'KeyB' });
  p.fire('keydown', { code: 'Escape' });
  assert.deepEqual(p.log, []);
  p.g.controls.isOpen = false;
  p.fire('keydown', { code: 'KeyB' });
  assert.deepEqual(p.log, ['shop']);
});
