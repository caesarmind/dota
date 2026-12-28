import assert from 'node:assert/strict';
import { test } from 'node:test';
import { K } from '../shared/constants.js';
import { validTarget } from '../server/sim/orders.js';
import { View } from '../server/view.js';
import { arena, cast, events, giveItem, giveOrder, run } from './helpers.js';

const pick = (w, u, type) => {
  w.addRune(type, [u.x + 30, u.y]);
  run(w, 0.3);
};
const copies = (w) => w.units.filter((u) => u.illusion && !u.dead);

test('Water rune restores health and mana, and gives a Bottle 2 charges', () => {
  const w = arena(['boltz']);
  const [u] = w.heroes;
  u.hp = u.maxHp - 400;
  u.mana = 10;
  const { hp } = u;
  pick(w, u, 'water');
  assert.ok(u.hp >= hp + 130 && u.hp < hp + 160 && u.mana >= 90 && u.mana < 105);
  const it = giveItem(w, u, 'bottle');
  it.charges = 0;
  pick(w, u, 'water');
  assert.deepEqual([it.rune, it.charges], ['water', 2]);
});

test('Shield rune absorbs half of the maximum health', () => {
  const w = arena(['boltz'], ['elsyn']);
  const [u, e] = w.heroes;
  pick(w, u, 'shield');
  const b = u.buff('rune_shield');
  assert.equal(b.shield, Math.round(u.maxHp / 2));
  const { hp } = u;
  cast(w, e, 0, { x: u.x, y: u.y });
  run(w, 0.8);
  assert.ok(u.hp >= hp && (u.buff('rune_shield')?.shield ?? 0) < Math.round(u.maxHp / 2));
});

test('Illusion rune: two copies that fight weakly, break easily and vanish', () => {
  const w = arena(['korgath'], ['boltz']);
  const [u, e] = w.heroes;
  giveItem(w, u, 'reaver');
  pick(w, u, 'illusion');
  const [a, b] = copies(w);
  assert.ok(a && b && copies(w).length === 2);
  assert.equal(a.maxHp, u.maxHp);
  assert.equal(Math.round(a.avgDamage), Math.round(u.avgDamage));
  assert.ok(validTarget(w, e, e.abilities[3], a), 'spells can be aimed at them');
  // the enemy cannot tell them apart, the own team can
  const head = (team, x) => new View(w, team).head(x);
  assert.deepEqual(head(1, a).slice(1), head(1, u).slice(1));
  assert.equal(head(0, a)[8], 1);
  assert.equal(head(0, u)[8], 0);
  // they hit for about a third
  Object.assign(u, { x: e.x - 900 });
  const { hp } = e;
  giveOrder(w, u, { type: 'hold' });
  [a.x, a.y] = [e.x - 60, e.y];
  [b.x, b.y] = [e.x + 60, e.y];
  w.events.length = 0;
  run(w, 3);
  assert.ok(e.hp < hp, 'they attack on their own');
  const blow = events(w, 'd').find((q) => q.d[1] === e.id && q.d[3] === 0)?.d[2];
  if (blow) assert.ok(blow < u.avgDamage * 0.45);
  // they die without a reward, and time ends them
  const { kills } = e.player.stats;
  w.kill(a, e);
  assert.equal(e.player.stats.kills, kills);
  run(w, 76);
  assert.equal(copies(w).length, 0);
  assert.ok(!u.dead && w.units.includes(u));
});

test('the river has water at 2:00 and 4:00 and power runes from 6:00', () => {
  const w = arena(['boltz']);
  const kinds = (t) => {
    w.runes = [];
    w.time = t;
    w.nextPower = t;
    w.spawnRunes();
    return w.runes.filter((r) => r.kind === K.RUNE).map((r) => r.type);
  };
  assert.deepEqual(kinds(120), ['water', 'water']);
  assert.deepEqual(kinds(240), ['water', 'water']);
  const later = kinds(360);
  assert.ok(later.length === 1 && later[0] !== 'water');
});
