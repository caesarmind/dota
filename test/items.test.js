import test from 'node:test';
import assert from 'node:assert/strict';
import { F, K } from '../shared/constants.js';
import { ITEMS, missingFor } from '../shared/items.js';
import { HEROES } from '../shared/heroes.js';
import { dealDamage } from '../server/sim/combat.js';
import { buy, buyback, deliver, sell, sendCourier } from '../server/sim/economy.js';
import { publicItem } from '../server/sim/ability.js';
import { PrivateView } from '../server/view.js';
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

test('Power Treads start on the main attribute and switch when used', () => {
  const w = arena(['boltz']); // agility
  const [u] = w.heroes;
  const before = { str: u.str, agi: u.agi, int: u.int };
  const it = giveItem(w, u, 'power_treads');
  const gains = () => Object.keys(before).filter((q) => Math.round(u[q] - before[q]) === 10);
  for (const attr of ['agi', 'str', 'int', 'agi']) {
    assert.deepEqual(gains(), [attr]);
    assert.equal(publicItem(it, u), `power_treads:${attr}`);
    assert.equal(new PrivateView(u.player).state(w).inv[0][6], attr);
    giveOrder(w, u, { type: 'cast', ab: it });
    run(w, 0.6);
  }
});

test('Wind Laces do not stack, and neither do Ring of Basilius and Arcane Boots', () => {
  const w = arena(['boltz', 'aldric']);
  const [u, ally] = w.heroes;
  const { ms } = u;
  giveItem(w, u, 'wind_lace');
  assert.equal(Math.round(u.ms - ms), 15);
  giveItem(w, u, 'wind_lace');
  assert.equal(Math.round(u.ms - ms), 15);
  const { mpRegen } = ally;
  giveItem(w, u, 'ring_basilius');
  run(w, 1);
  assert.ok(Math.abs(ally.mpRegen - mpRegen - 1) < 0.01, 'the ring helps an ally');
  giveItem(w, u, 'arcane_boots');
  run(w, 1);
  assert.ok(Math.abs(ally.mpRegen - mpRegen - 1) < 0.01, 'only once');
});

test('Tranquil Boots rest until their owner fights', () => {
  const w = arena(['boltz'], ['korgath']);
  const [u, e] = w.heroes;
  const regen = u.hpRegen;
  const it = giveItem(w, u, 'tranquil_boots');
  const rested = u.ms;
  assert.equal(Math.round(u.hpRegen - regen), 14);
  const broken = () => {
    assert.ok(u.ms < rested, 'slower after a fight');
    assert.equal(Math.round(u.hpRegen - regen), 0);
  };
  dealDamage(w, e, u, 10, 'magic');
  run(w, 0.1);
  broken();
  run(w, 12);
  broken();
  run(w, 1.5);
  assert.equal(u.ms, rested);
  assert.equal(Math.round(u.hpRegen - regen), 14);
  giveOrder(w, u, { type: 'attack', t: e });
  run(w, 2);
  broken();
  assert.ok(it.cdEnd > w.time, 'the slot shows how long it takes');
});

test('Boots of Travel 2 take their owner to an allied hero, even a moving one', () => {
  const landing = (id) => {
    const w = arena(['aldric', 'boltz']);
    const [u, ally] = w.heroes;
    giveItem(w, u, id);
    [u.x, u.y] = [800, 9200];
    giveOrder(w, u, { type: 'cast', ab: u.tp, x: ally.x, y: ally.y });
    giveOrder(w, ally, { type: 'move', x: ally.x + 700, y: ally.y - 700 });
    const start = [ally.x, ally.y];
    run(w, 4);
    assert.ok(Math.hypot(ally.x - start[0], ally.y - start[1]) > 300, 'the ally moved');
    return Math.hypot(u.x - ally.x, u.y - ally.y);
  };
  assert.ok(landing('travel_boots') > 600, 'level 1 only reaches buildings and creeps');
  assert.ok(landing('travel_boots_2') < 450);
});

test('Boots of Travel 2 do not follow an ally who dies and buys back', () => {
  const w = arena(['aldric', 'boltz']);
  const [u, ally] = w.heroes;
  giveItem(w, u, 'travel_boots_2');
  [u.x, u.y] = [800, 9200];
  const { x, y } = ally;
  ally.player.gold = 9999;
  giveOrder(w, u, { type: 'cast', ab: u.tp, x, y });
  run(w, 1);
  assert.ok(u.channel);
  w.kill(ally, null);
  run(w, 0.5);
  assert.ok(buyback(w, ally.player) !== false && !ally.dead);
  assert.ok(Math.hypot(ally.x - x, ally.y - y) > 3000, 'the ally is back at the fountain');
  run(w, 3);
  assert.ok(Math.hypot(u.x - x, u.y - y) < 500);
});

test('Boots of Travel 2 notice a death even if the ally buys back at once', () => {
  for (let wait = 30; wait < 34; wait++) {
    const w = arena(['aldric', 'boltz']);
    const [u, ally] = w.heroes;
    giveItem(w, u, 'travel_boots_2');
    [u.x, u.y] = [800, 9200];
    const { x, y } = ally;
    ally.player.gold = 9999;
    giveOrder(w, u, { type: 'cast', ab: u.tp, x, y });
    run(w, wait / 30);
    w.kill(ally, null);
    assert.ok(buyback(w, ally.player));
    run(w, 3.2);
    assert.ok(Math.hypot(u.x - x, u.y - y) < 500);
  }
});

test('Enchanted Mango restores mana at once and is used up', () => {
  const w = arena(['boltz', 'thalia']);
  const [u, ally] = w.heroes;
  const it = giveItem(w, u, 'mango');
  [ally.x, ally.y] = [u.x + 150, u.y];
  ally.mana = 10;
  giveOrder(w, u, { type: 'cast', ab: it, t: ally });
  run(w, 0.5);
  assert.ok(ally.mana >= 110 && ally.mana < 115, `mana ${ally.mana}`);
  assert.ok(!u.player.items.some((i) => i?.id === 'mango'));
});

test('Bottle keeps its slot when empty and is refilled by runes and the fountain', () => {
  const w = arena(['boltz'], ['korgath']);
  const [u, e] = w.heroes;
  const it = giveItem(w, u, 'bottle');
  assert.equal(it.charges, 3);
  const drink = () => giveOrder(w, u, { type: 'cast', ab: it });
  const [hp, mana] = [110 + u.hpRegen * 3, 60 + u.mpRegen * 3]; // with what the hero restores anyway
  u.hp = 100;
  u.mana = 0;
  drink();
  run(w, 3);
  assert.ok(Math.abs(u.hp - 100 - hp) < 4, `health ${u.hp}`);
  assert.ok(Math.abs(u.mana - mana) < 4, `mana ${u.mana}`);
  drink();
  run(w, 0.2);
  assert.ok(u.buff('bottle'));
  dealDamage(w, e, u, 5, 'magic');
  assert.ok(!u.buff('bottle'), 'a hero interrupts it');
  run(w, 1);
  drink();
  run(w, 3);
  assert.equal(it.charges, 0);
  assert.ok(u.player.items.includes(it) && !it.ready(w, u));
  assert.equal(publicItem(it, u), 'bottle:0');
  home(w, u);
  run(w, 1);
  assert.equal(it.charges, 3);
});

test('Bottle keeps a rune until it is used or 90 seconds are over', () => {
  const w = arena(['boltz']);
  const [u] = w.heroes;
  const it = giveItem(w, u, 'bottle');
  const pick = (type) => {
    w.addRune(type, [u.x + 30, u.y]);
    run(w, 0.3);
  };
  it.charges = 0;
  pick('haste');
  assert.ok(!u.buff('rune_haste'));
  assert.deepEqual([it.rune, it.charges, publicItem(it, u)], ['haste', 3, 'bottle:haste']);
  pick('dd');
  assert.ok(u.buff('rune_dd'), 'only one fits inside');
  giveOrder(w, u, { type: 'cast', ab: it });
  run(w, 0.3);
  assert.ok(u.buff('rune_haste'));
  assert.deepEqual([it.rune, it.charges], [null, 3]);
  it.charges = 0;
  const { gold } = u.player;
  pick('bounty');
  assert.ok(u.player.gold < gold + 10);
  assert.deepEqual([it.rune, it.charges], ['bounty', 2]);
  run(w, 1);
  giveOrder(w, u, { type: 'cast', ab: it });
  run(w, 0.3);
  assert.ok(u.player.gold > gold + 30);
  pick('invis');
  run(w, 89);
  assert.equal(it.rune, 'invis');
  run(w, 1.5);
  assert.ok(!it.rune && u.buff('rune_invis'));
});

test('the three Blink upgrades do what Blink does and more, and share its cooldown', () => {
  for (const id of ['overwhelming_blink', 'swift_blink', 'arcane_blink']) {
    const w = arena(['boltz'], ['korgath']);
    const [u, e] = w.heroes;
    const plain = giveItem(w, u, 'blink');
    const it = giveItem(w, u, id);
    const { ms, agi, cdr } = u;
    [e.x, e.y] = [u.x + 1000, u.y];
    w.vision.update(w);
    const { hp } = e;
    const foe = e.ms;
    const x0 = u.x;
    giveOrder(w, u, { type: 'cast', ab: it, x: u.x + 700, y: u.y });
    run(w, 0.2);
    assert.ok(u.x - x0 > 550, `${id} moves`);
    assert.ok(it.cdEnd > w.time && plain.cdEnd === it.cdEnd, 'both cool down');
    if (id === 'overwhelming_blink') assert.ok(e.hp < hp - 100 && e.ms < foe * 0.7);
    else assert.equal(e.hp, hp);
    if (id === 'swift_blink') assert.ok(u.ms > ms * 1.2 && Math.round(u.agi - agi) === 35);
    if (id === 'arcane_blink') assert.equal(Math.round(u.cdr - cdr), 30);
  }
});

test('Sentry Ward reveals what is invisible in a wide circle', () => {
  const w = arena(['vesper'], ['elsyn']);
  const [u, e] = w.heroes;
  [u.x, u.y] = [e.x - 800, e.y];
  giveOrder(w, u, { type: 'cast', ab: giveItem(w, u, 'shadow_blade') });
  run(w, 0.4);
  assert.ok(!w.vision.canSee(1, u));
  giveOrder(w, e, { type: 'cast', ab: giveItem(w, e, 'sentry'), x: e.x, y: e.y });
  run(w, 0.5);
  assert.ok(w.vision.canSee(1, u));
  assert.equal(w.units.find((q) => q.kind === K.WARD).type, 'sentry');
});
