// The item shop. Hover an item for details, click to keep it selected, right-click or double-click to buy.
import { FOUNTAINS } from '/shared/map.js';
import { HEROES } from '/shared/heroes.js';
import { SHOP_RADIUS } from '/shared/constants.js';
import { BUILDS_INTO, ITEMS, ITEM_CATEGORIES, missingFor } from '/shared/items.js';
import { $, cls, el, html, text } from './dom.js';
import { iconSvg } from './draw.js';
import { inBrackets } from './keys.js';
import { tr } from './lang.js';
import { itemBody } from './tooltip.js';

const tile = (d, size = '') => `<span class="tile ${size}" style="--c:${d.color}">${iconSvg(d.icon)}</span>`;
/** Is `id` part of the finished item `big`? */
const contains = (big, id) => big === id || (ITEMS[big].from ?? []).some((c) => contains(c, id));

export class Shop {
  constructor(g, root) {
    this.g = g;
    this.root = root;
    this.selected = null;
    this.hovered = null;
    this.pinned = null; // item the player is saving for; otherwise the recommended build decides
    this.tiles = [];
    this.gold = el('b');
    this.where = el('span.where');
    this.search = el('input', { type: 'search', placeholder: tr`Search items`, ariaLabel: tr`Search items`, oninput: () => this.filter() });
    this.search.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') this.search.blur();
      if (e.key === 'Enter') {
        const hit = this.tiles.find((t) => t.cat && !t.root.hidden);
        if (hit) this.select(hit.id);
      }
    };
    this.closeBtn = el('button.x', { onclick: () => this.close() }, '×');
    this.detail = el('div.detail');
    this.build = el('div.build');
    this.grid = el('div.grid');
    root.append(
      el('header', {}, el('h3', {}, tr`Shop`), this.search, this.where, el('span.purse', { html: iconSvg('two-coins') }, this.gold), this.closeBtn),
      this.detail, this.build, this.grid,
    );
    for (const [cat, label] of ITEM_CATEGORIES) {
      const list = Object.values(ITEMS).filter((i) => i.cat === cat).sort((a, b) => a.cost - b.cost);
      this.grid.append(el('section', {}, el('h4', {}, tr(label)), el('div.tiles', {}, ...list.map((i) => this.item(i.id, true)))));
    }
  }

  setKeys() { this.closeBtn.title = tr`Close` + inBrackets(this.g.settings, 'shop'); }

  item(id, cat = false) {
    const d = ITEMS[id];
    const price = el('small', {}, d.cost);
    const root = el('button.item', { html: tile(d), ariaLabel: d.name }, price);
    root.onclick = () => this.select(id);
    root.ondblclick = () => this.buy(id);
    root.oncontextmenu = (e) => {
      e.preventDefault();
      this.select(id);
      this.buy(id);
    };
    root.onmouseenter = () => {
      this.hovered = id;
      this.drawDetail();
    };
    root.onmouseleave = () => {
      if (this.hovered === id) this.hovered = null;
      this.drawDetail();
    };
    const t = { id, root, price, cat };
    this.tiles.push(t);
    return root;
  }

  start(heroId) {
    this.hero = HEROES[heroId];
    this.pinned = null;
    this.selected = null;
    this.tiles = this.tiles.filter((t) => t.cat);
    this.build.replaceChildren(
      el('h4', {}, tr`First items`), el('div.tiles', {}, ...this.hero.start.map((id) => this.item(id))),
      el('h4', {}, tr`Plan for ${this.hero.name}`), el('div.tiles', {}, ...this.hero.build.map((id) => this.item(id))),
    );
    this.key = '';
    this.search.value = '';
    this.filter();
  }

  get isOpen() { return !this.root.hidden; }
  toggle() { (this.isOpen ? this.close() : this.open()); }
  open() {
    if (this.g.state.you < 0) return;
    this.root.hidden = false;
    this.key = '';
    if (!this.selected) this.selected = this.next()?.id ?? this.hero.build[0];
    this.update();
    this.drawDetail();
    this.g.sound.play('click');
  }

  close() {
    this.root.hidden = true;
    this.hovered = null;
    if (document.activeElement === this.search) this.search.blur();
  }

  select(id) {
    this.selected = id;
    this.drawDetail();
  }

  filter() {
    const q = this.search.value.trim().toLowerCase();
    for (const t of this.tiles) if (t.cat) t.root.hidden = !!q && !`${ITEMS[t.id].name} ${tr(ITEMS[t.id].desc ?? '')}`.toLowerCase().includes(q);
    for (const s of this.grid.children) s.hidden = ![...s.querySelectorAll('.item')].some((n) => !n.hidden);
    this.build.hidden = !!q;
  }

  // --- what the player owns -------------------------------------------------------------------------------

  owned() {
    const { me } = this.g.state;
    return [...(me.inv ?? []), ...(me.stash ?? [])].filter((i) => i && !i[4]).map((i) => i[0]);
  }

  cost(id) { return missingFor(id, this.owned()).cost; }

  /** Next item to work towards: { id, cost } */
  next() {
    const own = this.owned();
    if (this.pinned && own.includes(this.pinned)) this.pinned = null;
    const id = this.pinned ?? this.hero.build.find((b) => !own.some((o) => contains(o, b)));
    return id ? { id, cost: this.cost(id) } : null;
  }

  buyNext() {
    const n = this.next();
    if (n) this.buy(n.id);
  }

  /** Buy the item, or if it is too expensive the most valuable missing part. */
  buy(id) {
    const { state, net, hud } = this.g;
    const gold = state.me.gold ?? 0;
    const plan = missingFor(id, this.owned());
    if (gold >= plan.cost) {
      net.order('buy', { id });
      return;
    }
    const part = plan.buy.filter((p) => ITEMS[p].cost <= gold).sort((a, b) => ITEMS[b].cost - ITEMS[a].cost)[0];
    if (part && part !== id) net.order('buy', { id: part });
    else hud.error(tr`Not enough gold: ${plan.cost - gold} missing`);
  }

  // --- drawing -----------------------------------------------------------------------------------------------

  drawDetail() {
    const id = this.hovered ?? this.selected;
    if (!id || !this.isOpen) return;
    const d = ITEMS[id];
    const own = this.owned();
    const plan = missingFor(id, own);
    const gold = this.g.state.me.gold ?? 0;
    const nodes = [];
    const pool = own.slice();
    const part = (c) => {
      const i = pool.indexOf(c);
      if (i >= 0) pool.splice(i, 1);
      const n = el(`button.item${i >= 0 ? '.have' : ''}`, { html: tile(ITEMS[c]), ariaLabel: ITEMS[c].name, onclick: () => this.select(c), oncontextmenu: (e) => {
        e.preventDefault();
        this.buy(c);
      } }, el('small', {}, i >= 0 ? tr`owned` : ITEMS[c].cost));
      n.dataset.tip = `item:${c}`;
      return n;
    };
    if (d.from) nodes.push(el('div.parts', {}, ...d.from.map(part), d.recipe ? el('span.recipe', {}, el('b', {}, tr`Recipe`), el('small', {}, d.recipe)) : null));
    const into = BUILDS_INTO[id];
    if (into) {
      nodes.push(el('div.into', {}, el('small', {}, tr`Builds into`), ...into.map((c) => {
        const n = el('button.mini-item', { html: tile(ITEMS[c]), ariaLabel: ITEMS[c].name, onclick: () => this.select(c) });
        n.dataset.tip = `item:${c}`;
        return n;
      })));
    }
    const pinned = this.pinned === id;
    this.detail.replaceChildren(
      el('div.top', {}, el('span', { html: tile(d, 'big') }), el('div', {}, el('h3', {}, d.name), el('small', {}, plan.cost < d.cost ? tr`${plan.cost} gold missing of ${d.cost}` : tr`${d.cost} gold`)),
        el('div.do', {},
          el(`button.main${gold >= plan.cost ? '' : '.poor'}`, { onclick: () => this.buy(id) }, gold >= plan.cost ? tr`Buy` : tr`Buy part`),
          el('button.pin', { title: tr`Show this item as your next goal`, onclick: () => {
            this.pinned = pinned ? null : id;
            this.drawDetail();
          } }, pinned ? tr`Unpin` : tr`Pin`))),
      el('div.info', { html: itemBody(d) }),
      ...nodes,
    );
  }

  update() {
    const { state } = this.g;
    if (!this.isOpen || !state.me.inv) return;
    const gold = state.me.gold ?? 0;
    text(this.gold, gold);
    const h = state.hero;
    const f = FOUNTAINS[state.team];
    const near = !h || Math.hypot(h.px - f.x, h.py - f.y) < SHOP_RADIUS;
    text(this.where, near ? tr`Items go straight to you` : tr`Items go to your stash, send the courier` + inBrackets(this.g.settings, 'courier'));
    cls(this.where, 'far', !near);
    const own = this.owned().join();
    const key = `${own}|${Math.floor(gold / 10)}`;
    if (key === this.key) return;
    const ownChanged = !this.key?.startsWith(`${own}|`);
    this.key = key;
    const nx = this.next()?.id;
    for (const t of this.tiles) {
      const c = this.cost(t.id);
      text(t.price, c);
      cls(t.root, 'ok', gold >= c);
      if (!t.cat) {
        cls(t.root, 'have', this.owned().some((o) => contains(o, t.id)));
        cls(t.root, 'upnext', t.id === nx);
      }
    }
    if (ownChanged || !this.hovered) this.drawDetail();
  }

  /** The "next item" button above the gold. */
  updateNext(box) {
    const n = this.next();
    box.hidden = !n;
    if (!n) return;
    const d = ITEMS[n.id];
    const gold = this.g.state.me.gold ?? 0;
    const ready = gold >= n.cost;
    html(box, `${tile(d)}<span><small>${this.pinned ? tr`Goal` : tr`Next item`}</small><b></b></span><em></em><u></u>`);
    text($('b', box), d.name);
    text($('em', box), ready ? tr`Buy` : n.cost - gold);
    $('u', box).style.width = `${Math.min(100, (gold / Math.max(1, n.cost)) * 100)}%`;
    cls(box, 'ready', ready);
    const tip = `item:${n.id}:${ready ? tr`Click to buy` : tr`Click to buy the parts you can afford`}`;
    if (box.dataset.tip !== tip) box.dataset.tip = tip;
  }
}
