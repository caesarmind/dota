// Tooltips. Any element with data-tip="kind:id[:level]" gets one on hover.
import { buffInfo } from '/shared/buffs.js';
import { TP_CHANNEL, TP_COOLDOWN } from '/shared/constants.js';
import { ABILITIES, ATTRIBUTE_BONUS, HEROES, requiredHeroLevel } from '/shared/heroes.js';
import { BUILDS_INTO, ITEMS, PROP_LABELS } from '/shared/items.js';
import { iconSvg } from './draw.js';
import { esc } from './dom.js';
import { keyFor } from './keys.js';

let settings = {}; // of the player: some tips name keys

const TARGET = { none: 'No target', unit: 'Unit target', point: 'Ground target', dir: 'Direction', passive: 'Passive', toggle: 'Toggle', autocast: 'Toggle, modifies attacks' };
const ON = { enemy: 'enemies', ally: 'allies', any: 'allies and enemies', enemyOrSelf: 'enemies or yourself' };
const DMG = { physical: ['Physical', '#e8907a'], magic: ['Magical', '#7ac0f0'], pure: ['Pure', '#f0c860'] };
export const ATTR = { str: ['Strength', '#e0644a'], agi: ['Agility', '#5fc06a'], int: ['Intelligence', '#5f9ae8'] };

const badge = (icon, color, big = '') => `<span class="tile ${big}" style="--c:${color}">${iconSvg(icon)}</span>`;

/** "80 / 160 / 240" with the current level highlighted. */
function levels(v, level) {
  if (!Array.isArray(v)) return `<b>${v}</b>`;
  return v.map((x, i) => (i + 1 === level ? `<b>${x}</b>` : `<i>${x}</i>`)).join('<s>/</s>');
}

/** Fill {placeholders} of a description from the data object. */
export function describe(d, level) {
  return esc(d.desc ?? '').replace(/\{(\w+)\}/g, (m, k) => {
    const v = d[k] ?? d.v?.[k] ?? d.active?.[k];
    return v === undefined ? m : levels(v, level);
  });
}

function abilityTip(id, level) {
  if (id === 'tp') {
    const key = keyFor(settings, 'tp');
    return `<header>${badge('magic-portal', '#ffd76a')}<div><h4>Town Portal</h4><small>Ground target</small></div></header>
      <p>Channel for <b>${TP_CHANNEL}</b>s to teleport next to an allied building near the chosen spot. Click the minimap or the ground. ${key ? `Press <kbd>${esc(key)}</kbd>` : 'Click this button'} twice to go home.</p>
      <dl><dt>Cooldown</dt><dd><b>${TP_COOLDOWN}</b>s</dd><dt>Mana</dt><dd><b>50</b></dd></dl>`;
  }
  if (id === 'attributes') {
    return `<header>${badge('upgrade', '#d8b36a')}<div><h4>Attributes</h4><small>Level ${level} of 10</small></div></header><p>Each point adds <b>+${ATTRIBUTE_BONUS}</b> strength, agility and intelligence. Put a point here when your abilities cannot be improved.</p>`;
  }
  const d = ABILITIES[id];
  const kind = [d.ult ? 'Ultimate' : '', d.channel ? 'Channelled' : '', TARGET[d.target], d.on ? ON[d.on] : ''].filter(Boolean).join(' · ');
  const row = (label, v, unit = '') => (v ? `<dt>${label}</dt><dd>${levels(v, level)}${unit}</dd>` : '');
  const dmg = d.dmg ? `<dt>Damage type</dt><dd style="color:${DMG[d.dmg][1]}">${DMG[d.dmg][0]}</dd>` : '';
  const max = d.ult ? 3 : 4;
  const next = level < max ? `<footer>${level ? 'Next level' : 'Learn'} at hero level ${requiredHeroLevel(id, level + 1)}</footer>` : '';
  return `<header>${badge(d.icon, d.color)}<div><h4>${esc(d.name)}</h4><small>${kind}</small></div><em>${level ? `Level ${level}` : 'Not learned'}</em></header>
    <p>${describe(d, level)}</p>
    <dl>${dmg}${d.dmg && d.pierce ? '<dt>Spell immunity</dt><dd>Pierces</dd>' : ''}${row('Range', d.range)}${row('Radius', d.radius)}${d.charges ? `${row('Charges', d.charges)}${row('New charge every', d.restore, 's')}` : row('Cooldown', d.cd, 's')}${row('Mana', d.mana)}</dl>${next}`;
}

export function propLines(d) {
  return Object.entries(d.props ?? {}).filter(([k]) => PROP_LABELS[k]).map(([k, v]) => {
    const [name, unit] = PROP_LABELS[k];
    return `<li><b>${v > 0 ? '+' : ''}${v}${unit}</b> ${name}</li>`;
  }).join('');
}

export function itemBody(d) {
  const a = d.active;
  const meta = a ? `<dl>${a.cd > 1 ? `<dt>Cooldown</dt><dd><b>${a.cd}</b>s</dd>` : ''}${a.mana ? `<dt>Mana</dt><dd><b>${a.mana}</b></dd>` : ''}${a.range ? `<dt>Range</dt><dd><b>${a.range}</b></dd>` : ''}</dl>` : '';
  return `<ul class="props">${propLines(d)}</ul>${d.desc ? `<p>${describe(d, 1)}</p>` : ''}${meta}`;
}

function itemTip(id, extra) {
  const d = ITEMS[id];
  if (!d) return '';
  const into = BUILDS_INTO[id];
  return `<header>${badge(d.icon, d.color)}<div><h4>${esc(d.name)}</h4><small class="gold">${iconSvg('two-coins')} ${d.cost}</small></div></header>
    ${itemBody(d)}${into && !extra ? `<footer>Builds into: ${into.map((i) => ITEMS[i].name).join(', ')}</footer>` : ''}${extra ? `<footer>${extra}</footer>` : ''}`;
}

function buffTip(id) {
  const d = buffInfo(id);
  return `<header>${badge(d.icon, d.color)}<div><h4>${esc(d.name)}</h4></div></header>${d.desc ? `<p>${describe(d, 0)}</p>` : ''}`;
}

function heroTip(id) {
  const h = HEROES[id];
  return `<header><div><h4>${h.name}</h4><small>${h.title} · ${h.roles.join(', ')}</small></div></header><p>${esc(h.blurb)}</p>
    <ul class="props">${h.abilities.map((a) => `<li class="tab">${badge(ABILITIES[a].icon, ABILITIES[a].color, 'small')}<span><b>${esc(ABILITIES[a].name)}</b></span></li>`).join('')}</ul>`;
}

export function tipHtml(tip) {
  const [kind, id, arg] = tip.split(':');
  if (kind === 'ability') return abilityTip(id, Number(arg ?? 0));
  if (kind === 'item') return itemTip(id, arg);
  if (kind === 'buff') return buffTip(id);
  if (kind === 'hero') return heroTip(id);
  return `<p>${esc(tip.slice(kind.length + 1))}</p>`;
}

/** Install the hover handler for the whole page. */
export function setupTooltips(s) {
  settings = s;
  const box = document.createElement('div');
  box.id = 'tip';
  document.body.append(box);
  let cur = null;
  let shown = '';
  const place = () => {
    const r = cur.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    let x = r.left + r.width / 2 - b.width / 2;
    let y = r.top - b.height - 10;
    if (cur.closest('[data-tipside=left]')) {
      x = r.left - b.width - 12;
      y = r.top + r.height / 2 - b.height / 2;
    } else if (y < 8) y = r.bottom + 10;
    box.style.left = `${Math.max(8, Math.min(innerWidth - b.width - 8, x))}px`;
    box.style.top = `${Math.max(8, Math.min(innerHeight - b.height - 8, y))}px`;
  };
  const refresh = () => {
    if (cur && (!cur.isConnected || !cur.dataset.tip)) cur = null;
    if (!cur) {
      box.classList.remove('on');
      shown = '';
      return;
    }
    if (cur.dataset.tip !== shown) {
      shown = cur.dataset.tip;
      box.innerHTML = tipHtml(shown);
      box.classList.add('on');
      place();
    }
  };
  document.addEventListener('mouseover', (e) => {
    cur = e.target.closest?.('[data-tip]') ?? null;
    shown = '';
    refresh();
  });
  setInterval(refresh, 200); // content changes while hovering (level up, item sold...)
}
