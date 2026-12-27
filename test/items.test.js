import test from 'node:test';
import assert from 'node:assert/strict';
import { F, K } from '../shared/constants.js';
import { ITEMS, missingFor } from '../shared/items.js';
import { HEROES } from '../shared/heroes.js';
import { buy, deliver, sell, sendCourier } from '../server/sim/economy.js';
import { arena, giveItem, giveOrder, run } from './helpers.js';

const home = (w, h) => {
  h.x = 800;
  h.y = 9200;
  w.vision.update(w);
};

test('every active item can be used', () => {
  for (const it of Object.values(ITEMS)) {
    if (!it.active) continue;
    const w = arena(['boltz', 'thalia'], ['korgath', 'elsyn']);
    const [u, ally, e] = w.heroes;
    u.hp *= 0.5;
    u.mana *= 0.5;
    const item = giveItem(w, u, it.id);
    if (it.stick) item.charges = 10;
    const { on, target } = it.active;
    const t = on === 'ally' ? ally : e;
    giveOrder(w, u, { type: 'cast', ab: item, ...(target === 'unit' ? { t } : { x: 5000, y: 5100 }) });
    run(w, 1);
    assert.ok(item.cdEnd > 100, `${it.name} went on cooldown`);
    run(w, 15);
    for (const h of w.heroes) assert.ok(Number.isFinite(h.x + h.y + h.hp + h.mana), `${it.name} left finite state`);
  }
});

test('all hero builds are purchasable piece by piece and end up assembled', () => {
  for (const def of Object.values(HEROES)) {
    const w = arena([def.id]);
    const p = w.players[0];
    home(w, p.hero);
    for (const id of def.build.slice(0, 6)) {
      p.gold = 0;
      // drip-feed gold: buy whatever component is affordable, as a player would
      for (let guard = 0; guard < 400 && !p.items.some((i) => i?.id === id); guard++) {
        p.gold += 500;
        const plan = missingFor(id, p.items.filter(Boolean).map((i) => i.id));
        if (p.gold >= plan.cost) assert.equal(buy(w, p, id), null, `${def.id}: buying ${id}`);
        else {
          const part = plan.buy.find((c) => ITEMS[c].cost <= p.gold);
          if (part && p.items.includes(null)) buy(w, p, part);
        }
      }
      assert.ok(p.items.some((i) => i?.id === id), `${def.id} assembled ${id}`);
    }
    assert.ok(p.items.filter(Boolean).length <= 6);
  }
});

test('items without a recipe cost combine automatically', () => {
  const w = arena(['boltz']);
  const p = w.players[0];
  home(w, p.hero);
  p.gold = 5000;
  for (const id of ['boots', 'haste_gloves', 'belt']) assert.equal(buy(w, p, id), null);
  assert.deepEqual(p.items.filter(Boolean).map((i) => i.id), ['power_treads']);
  assert.equal(p.gold, 5000 - ITEMS.power_treads.cost);
});

test('away from base, items wait in the stash and the courier brings them', () => {
  const w = arena(['boltz']);
  const p = w.players[0];
  p.gold = 3000;
  giveItem(w, p.hero, 'circlet');
  giveItem(w, p.hero, 'slippers');
  assert.equal(buy(w, p, 'wraith_band'), null);
  assert.equal(p.stash.length, 1);
  assert.equal(p.items.filter(Boolean).length, 2, 'components stay usable until delivery');
  assert.ok(sell(w, p, 'inv', 0), 'reserved components cannot be sold');
  assert.ok(sendCourier(w, p) || p.courier);
  run(w, 20);
  assert.deepEqual(p.items.filter(Boolean).map((i) => i.id), ['wraith_band']);
  assert.equal(p.stash.length, 0);
});

test('a killed courier leaves the items in the stash', () => {
  const w = arena(['boltz'], ['sylara']);
  const p = w.players[0];
  p.gold = 1000;
  buy(w, p, 'boots');
  sendCourier(w, p);
  run(w, 2);
  const c = p.courier;
  assert.ok(c);
  w.kill(c, w.heroes[1]);
  w.step();
  assert.equal(p.courier, null);
  assert.equal(p.stash.length, 1);
  assert.ok(p.courierAt > w.time + 30);
});

test('selling refunds half, or everything right after buying', () => {
  const w = arena(['boltz']);
  const p = w.players[0];
  home(w, p.hero);
  p.gold = 1000;
  buy(w, p, 'boots');
  sell(w, p, 'inv', 0);
  assert.equal(p.gold, 1000);
  buy(w, p, 'boots');
  run(w, 11);
  const g = p.gold;
  sell(w, p, 'inv', 0);
  assert.equal(p.gold - g, 250);
});

test('boots do not stack, attributes do', () => {
  const w = arena(['boltz']);
  const u = w.heroes[0];
  giveItem(w, u, 'boots');
  const ms = u.ms;
  giveItem(w, u, 'boots');
  assert.equal(u.ms, ms);
  const { agi } = u;
  giveItem(w, u, 'slippers');
  giveItem(w, u, 'slippers');
  assert.equal(Math.round(u.agi - agi), 6);
});

test('blink is blocked shortly after taking hero damage', () => {
  const w = arena(['terrok'], ['elsyn']);
  const [u, e] = w.heroes;
  const it = giveItem(w, u, 'blink');
  giveOrder(w, u, { type: 'cast', ab: it, x: u.x - 900, y: u.y + 900 });
  const x0 = u.x;
  run(w, 0.3);
  assert.ok(Math.hypot(u.x - x0) > 600);
  it.cdEnd = 0;
  Object.assign(u, { x: 4900, y: 5100 });
  giveOrder(w, e, { type: 'cast', ab: e.abilities[0], x: u.x, y: u.y });
  run(w, 0.6);
  giveOrder(w, u, { type: 'cast', ab: it, x: u.x - 900, y: u.y + 900 });
  run(w, 0.3);
  assert.ok(it.cdEnd <= w.time, 'refused');
});

test('Shadow Blade hides from enemies until attacking; wards and towers reveal', () => {
  const w = arena(['vesper'], ['elsyn']);
  const [u, e] = w.heroes;
  const it = giveItem(w, u, 'shadow_blade');
  assert.ok(w.vision.canSee(1, u));
  giveOrder(w, u, { type: 'cast', ab: it });
  run(w, 0.4);
  assert.ok(u.hidden && !w.vision.canSee(1, u) && w.vision.canSee(0, u));
  const ward = giveItem(w, e, 'ward');
  giveOrder(w, e, { type: 'cast', ab: ward, x: e.x, y: e.y });
  run(w, 0.5);
  assert.ok(w.vision.canSee(1, u), 'ward has true sight');
  const hp = e.hp;
  Object.assign(e, { x: u.x + 90, y: u.y });
  giveOrder(w, u, { type: 'attack', t: e });
  run(w, 1);
  assert.ok(!u.hidden && e.hp < hp - 170);
  assert.equal(w.units.filter((q) => q.kind === K.WARD).length, 1);
});

test("Eul's Scepter makes the victim untouchable and Force Staff pushes", () => {
  const w = arena(['elsyn'], ['aldric']);
  const [u, e] = w.heroes;
  giveOrder(w, u, { type: 'cast', ab: giveItem(w, u, 'cyclone_scepter'), t: e });
  run(w, 0.5);
  assert.ok(e.has(F.AIR) && e.invuln);
  run(w, 2.6);
  assert.ok(!e.has(F.AIR));
  u.facing = Math.PI * 0.75;
  const { x, y } = u;
  giveOrder(w, u, { type: 'cast', ab: giveItem(w, u, 'force_staff'), t: u });
  run(w, 0.6);
  assert.ok(Math.hypot(u.x - x, u.y - y) > 350);
});
