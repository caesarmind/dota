// Entry point: wires network, state, renderer and interface together and runs the frame loop.
import { HEROES } from '/shared/heroes.js';
import { TEAM_NAMES, WORLD } from '/shared/constants.js';
import { fmtTime } from '/shared/util.js';
import { ITEMS } from '/shared/items.js';
import { Sound } from './audio.js';
import { $, el, text } from './dom.js';
import { iconSvg } from './draw.js';
import { Hud, PLAYER_COLORS } from './hud.js';
import { Input } from './input.js';
import { LAYOUTS, layoutOf, letter } from './keys.js';
import { Lobby } from './lobby.js';
import { Net } from './net.js';
import { Renderer } from './renderer.js';
import { heroPortrait, usePortraits } from './sprites.js';
import { GameState } from './state.js';
import { Terrain } from './terrain.js';
import { setupTooltips } from './tooltip.js';

const DEFAULTS = {
  name: '', keys: 'wasd', quickCast: false, lockCamera: false, edgePan: true, panSpeed: 1, autoAttack: true, autoBuy: false, autoSkill: false, autoCourier: true,
  lastHit: true, rightDeny: true, shake: true, volume: 0.5, music: 0.6, effects: 0.7, voices: 0.7, announcer: true, talk: true, picture: 'auto', botLevel: 'normal',
};
const STORE = 'lancients.settings';
const VERSION = 2; // since 2 the camera is free; before that everybody had "follow my hero" saved without choosing it
const NAMES = ['Wanderer', 'Challenger', 'Farmer', 'Roamer', 'Ganker', 'Pathfinder', 'Watcher', 'Rookie'];
/** How the battlefield can be drawn. */
const PICTURES = { auto: 'Automatic', high: '3D, all details', medium: '3D, medium', low: '3D, fast', flat: 'Flat map', quick: 'Flat map, fast' };
/** Settings the server has to know about, and their names there. */
const SERVER_OPTIONS = { autoAttack: 'attack', autoBuy: 'buy', autoSkill: 'skill', autoCourier: 'courier' };

function loadSettings() {
  let saved = {};
  try {
    saved = { ...JSON.parse(localStorage.getItem(STORE) ?? '{}') };
    if ((saved.version ?? 1) < 2) delete saved.lockCamera;
  } catch {
    // start with defaults
  }
  const out = { ...DEFAULTS, ...saved, version: VERSION };
  if (!out.name) out.name = `${NAMES[Math.floor(Math.random() * NAMES.length)]} ${Math.floor(Math.random() * 90 + 10)}`;
  return out;
}

class Game {
  constructor() {
    this.settings = loadSettings();
    this.heroes = HEROES;
    this.state = null;
    this.markers = [];
    this.paused = false;
    this.fps = 0;
    this.views = {}; // the flat and the 3D view, as soon as they are needed
    this.renderer = null;
  }

  /** Prepare the picture, then everything that depends on it. */
  async start() {
    const fill = $('#loading .bar i');
    this.sound = new Sound(this); // makes its sounds while the map is being built
    await this.chooseView((k) => { fill.style.width = `${Math.round(k * 100)}%`; });
    await document.fonts.ready;
    this.net = new Net(() => this.settings.name, this.handlers());
    this.input = new Input(this);
    this.hud = new Hud(this);
    this.lobby = new Lobby(this);
    setupTooltips();
    addEventListener('beforeunload', (e) => {
      if (this.state && !this.state.ended && this.state.you >= 0) e.preventDefault();
    });
    addEventListener('keydown', () => this.sound.unlock());
    addEventListener('pointerdown', () => this.sound.unlock());
    $('#loading').hidden = true;
    this.run();
  }

  /** Switch to the view the settings ask for, one change after the other. */
  chooseView(progress = () => {}) {
    this.changing = (this.changing ?? Promise.resolve()).then(() => this.changeView(progress));
    return this.changing;
  }

  /** Without a usable graphics card the flat map takes over. */
  async changeView(progress) {
    const picture = this.tooSlow && this.settings.picture === 'auto' ? 'flat' : this.settings.picture;
    const old = this.renderer;
    let r = null;
    if (!(picture in PICTURES) || !/flat|quick/.test(picture)) {
      try {
        if (this.views.solid) this.views.solid.setLevel(picture);
        else {
          const { Renderer3D } = await import('./view3d.js');
          this.views.solid = await Renderer3D.create($('#stage'), $('#view'), { level: picture, progress });
          if (this.views.solid) {
            usePortraits(this.views.solid.portraits(HEROES));
            this.lobby?.setFaces();
            if (this.state) this.hud.setPlayers();
          }
        }
        r = this.views.solid;
      } catch (e) {
        console.error('No 3D view:', e);
        this.views.solid = null;
      }
      if (r?.lost) r = null;
    }
    if (!r) {
      if (!this.views.flat) {
        const terrain = new Terrain();
        this.views.flat = new Renderer($('#view'), terrain);
        await terrain.prepare(progress);
      }
      r = this.views.flat;
      r.quality = picture === 'quick' ? 0.5 : 1;
    }
    if (old && old !== r) {
      Object.assign(r.cam, old.cam);
      r.fogNow.set(old.fogNow);
      r.night = old.night;
    }
    r.resize();
    r.onlost = () => this.lostView();
    r.onslow = () => this.slowView();
    this.renderer = r;
    $('#stage').hidden = !r.is3d;
    if (this.state && old !== r) this.fx = this.makeEffects();
  }

  /** The graphics card gave up: go on with the flat map. */
  async lostView() {
    this.settings.picture = 'flat';
    await this.chooseView();
    this.toast('The 3D picture stopped working on this computer. The flat map takes over.');
  }

  /** Even the simplest 3D picture stutters. */
  async slowView() {
    this.tooSlow = true;
    await this.chooseView();
    this.toast('This computer is slow at 3D, so the game now shows the flat map. Menu > Picture brings 3D back.');
  }

  makeEffects() {
    const g = this;
    return this.renderer.effects({
      get state() { return g.state; },
      get sound() { return g.sound; },
      shake: (a) => this.renderer.shake(a),
      drawCorpse: (c, q) => this.renderer.drawCorpse(c, q),
    });
  }

  // --- network ---------------------------------------------------------------------------------------------

  handlers() {
    return {
      open: () => { $('#offline').hidden = true; },
      close: () => { $('#offline').hidden = false; },
      welcome: (m) => {
        this.lobby.id = m.id;
        if (!this.state) this.lobby.open();
      },
      lobby: (m) => {
        this.lobby.update(m);
        if (!m.playing && this.state && !this.state.ended) this.leaveMatch(); // the server was restarted
      },
      start: (m) => this.enterMatch(m),
      s: (m) => this.state?.apply(m),
      players: (m) => {
        if (!this.state) return;
        this.state.players = m.players;
        this.hud.setPlayers();
      },
      pause: (m) => {
        this.paused = m.on;
        this.pausedBy = m.by;
      },
      chat: (m) => {
        if (this.state) this.hud.chat.add(m);
        else this.lobby.chat(m);
      },
      end: (m) => this.showEnd(m),
      aborted: (m) => {
        this.leaveMatch();
        this.toast(m.text);
      },
    };
  }

  enterMatch(m) {
    const again = this.state && !this.state.ended && this.state.team === m.team && this.state.you === m.you;
    this.state = new GameState(m);
    this.paused = m.paused;
    this.pausedBy = '';
    this.markers = [];
    this.fx = this.makeEffects();
    this.lobby.close();
    $('#end').hidden = true;
    $('#menu').hidden = true;
    this.input.reset();
    this.hud.start();
    if (!again) {
      this.hud.chat.clear();
      this.renderer.fogNow.fill(1);
      const h = this.state.hero;
      if (h) Object.assign(this.renderer.cam, { x: h.x, y: h.y });
      else Object.assign(this.renderer.cam, { x: WORLD / 2, y: WORLD / 2 });
      if (m.you >= 0) {
        this.hud.announce(`Fight for the ${TEAM_NAMES[m.team]}`, `You are ${HEROES[m.players[m.you].hero].name}`, 'big');
        this.sound.play('horn', null, { bus: 'news' });
        const { state } = this;
        setTimeout(() => { if (this.state === state) this.sound.talk(state.hero, 'start'); }, 4600);
      }
      const { panText } = layoutOf(this.settings);
      this.hud.chat.add({ sys: 1, text: `${panText} or the edges of the screen move the camera. ${m.you >= 0 ? 'Space goes back to your hero, Y follows it.' : 'Click a portrait at the top to follow a hero.'}` });
    }
    if (m.you >= 0) for (const k of Object.keys(SERVER_OPTIONS)) this.sendOption(k);
  }

  leaveMatch() {
    this.state = null;
    this.fx = null;
    this.hud.stop();
    $('#end').hidden = true;
    $('#menu').hidden = true;
    this.renderer.cv.style.cursor = '';
    this.input.cursor = '';
    this.lobby.open();
  }

  sendOption(k) { this.net.order('opt', { o: SERVER_OPTIONS[k], v: this.settings[k] ? 1 : 0 }); }

  setSetting(k, v) {
    this.settings[k] = v;
    try {
      localStorage.setItem(STORE, JSON.stringify(this.settings));
    } catch {
      // not persistent in private windows
    }
    if (/^(volume|music|effects|voices)$/.test(k)) this.sound.applyVolume();
    if (k === 'picture') {
      this.tooSlow = false;
      this.chooseView();
    }
    if (k === 'keys') {
      this.hud.setKeys();
      this.lobby.setKeys();
    }
    if (k in SERVER_OPTIONS && this.state?.you >= 0) this.sendOption(k);
  }

  toast(msg) {
    if (this.state) this.hud.toast(msg);
    else this.lobby.chat({ sys: 1, text: msg });
  }

  // --- frame loop ------------------------------------------------------------------------------------------------

  run() {
    let last = performance.now();
    let frames = 0;
    let since = last;
    const frame = (t) => {
      requestAnimationFrame(frame);
      const ms = t - last;
      const dt = Math.min(0.1, ms / 1000);
      last = t;
      frames++;
      if (t - since > 500) {
        this.fps = Math.round((frames * 1000) / (t - since));
        frames = 0;
        since = t;
      }
      if (this.state) this.play(dt, t / 1000, ms > 1500);
      else this.idle(dt, t / 1000);
    };
    requestAnimationFrame(frame);
  }

  play(dt, now, skipped) {
    const { state, fx, hud } = this;
    const due = state.advance();
    const instant = state.instant.splice(0);
    if (!skipped) { // otherwise the tab was in the background, and what happened meanwhile is old news
      for (const ev of due) {
        if (ev[0] === 'ping') this.ping(ev);
        else if (GLOBAL.has(ev[0])) hud.event(ev);
        else {
          this.sound.hear(ev);
          fx.handle(ev);
        }
      }
      for (const ev of instant) hud.privateEvent(ev);
    }
    this.input.update(dt);
    this.sound.update(dt, state.ended ? 'end' : 'match');
    fx.update(this.paused ? 0 : dt);
    hud.livePortrait(now);
    this.renderer.draw(this, dt);
    hud.update(now);
  }

  /** Slow flight over the map behind the lobby. */
  idle(dt, t) {
    const r = this.renderer;
    r.cam.x = WORLD / 2 + Math.sin(t * 0.045) * 2600;
    r.cam.y = WORLD / 2 + Math.sin(t * 0.031 + 1.7) * 2300;
    r.cam.zoom = 0.9;
    this.lobby.frame(t, dt);
    r.updateScale();
    r.drawLandscape(t);
    this.sound.update(dt, 'lobby');
  }

  ping([, pid, x, y]) {
    this.markers.push({ kind: 'ping', x, y, color: PLAYER_COLORS[pid] ?? '#fff', name: this.state.players[pid]?.name ?? '', t: performance.now() / 1000, dur: 2.6 });
    this.sound.play('ping');
  }

  // --- popups --------------------------------------------------------------------------------------------------------

  /** Buttons to choose a keyboard layout. */
  layoutPicker(changed) {
    return el('div.choice', {}, ...Object.entries(LAYOUTS).map(([id, l]) => el(`button${this.settings.keys === id ? '.on' : ''}`, {
      onclick: () => {
        this.setSetting('keys', id);
        changed();
      },
    }, l.name, el('small', {}, `Abilities ${l.abilities.map(letter).join(' ')}`))));
  }

  showMenu(on) {
    const box = $('#menu');
    box.hidden = !on;
    if (!on) return;
    const s = this.settings;
    const toggle = (key, label, note) => {
      const input = el('input', { type: 'checkbox', checked: s[key], onchange: () => this.setSetting(key, input.checked) });
      return el('label.opt', {}, input, el('span', {}, label, note ? el('small', {}, note) : null));
    };
    const slider = (key, label, min, max) => {
      const input = el('input', { type: 'range', min, max, step: 0.05, value: s[key], oninput: () => this.setSetting(key, Number(input.value)) });
      return el('label.opt', {}, el('span', {}, label), input);
    };
    const picture = el('select', { onchange: () => this.setSetting('picture', picture.value) }, ...Object.entries(PICTURES).map(([v, l]) => el('option', { value: v, selected: s.picture === v }, l)));
    const close = () => { box.hidden = true; };
    box.replaceChildren(el('div.box', {},
      el('h2', {}, 'Menu'),
      el('div.opts', {},
        el('section', {}, el('h4', {}, 'Camera and keys'),
          this.layoutPicker(() => this.showMenu(true)),
          slider('panSpeed', 'Camera speed', 0.4, 2),
          toggle('edgePan', 'Move the camera at the screen edges'),
          toggle('lockCamera', 'Camera follows my hero', 'Key Y')),
        el('section', {}, el('h4', {}, 'Fighting'),
          toggle('quickCast', 'Quick cast', 'Abilities fire at the cursor without a second click'),
          toggle('autoAttack', 'Attack automatically when idle'),
          toggle('rightDeny', 'Right-click denies weak allied creeps')),
        el('section', {}, el('h4', {}, 'Assistance'),
          toggle('autoBuy', 'Buy recommended items for me'),
          toggle('autoSkill', 'Learn abilities for me'),
          toggle('autoCourier', 'Send the courier automatically'),
          toggle('lastHit', 'Highlight creeps I can last-hit')),
        el('section', {}, el('h4', {}, 'Sound and picture'),
          slider('volume', 'Volume', 0, 1),
          slider('music', 'Music', 0, 1),
          slider('effects', 'Effects', 0, 1),
          slider('voices', 'Voices', 0, 1),
          toggle('announcer', 'Spoken announcements'),
          toggle('talk', 'Heroes talk'),
          toggle('shake', 'Camera shake'),
          el('label.opt', {}, el('span', {}, 'Picture'), picture))),
      el('div.buttons', {},
        el('button', { onclick: () => this.showHelp() }, 'Controls'),
        this.state && this.lobby.isHost ? el('button.danger', { onclick: () => { if (confirm('End the match for everyone?')) this.net.send({ t: 'abort' }); } }, 'End match') : null,
        el('button.main', { onclick: close }, this.state ? 'Continue' : 'Close'))));
    box.onmousedown = (e) => { if (e.target === box) close(); };
  }

  showHelp() {
    const box = $('#help');
    const l = layoutOf(this.settings);
    const ab = l.abilities.map(letter);
    const keys = (list) => el('dl', {}, ...list.flatMap(([k, v]) => [el('dt', {}, ...k.split(' ').map((q) => (q === '+' || q === 'to' ? ` ${q} ` : el('kbd', {}, q.replace('_', ' '))))), el('dd', {}, v)]));
    const close = () => { box.hidden = true; };
    box.replaceChildren(el('div.box.wide', {},
      el('div.helphead', {}, el('h2', {}, 'How to play'), this.layoutPicker(() => this.showHelp())),
      el('p.goal', {}, 'Destroy the enemy Ancient. Creeps walk down three lanes; towers shoot whoever comes close, so let your creeps go first. The last hit on a creep gives you gold, being near gives experience. Spend the gold in the shop, and learn an ability whenever you gain a level.'),
      el('div.cols', {},
        el('section', {}, el('h4', {}, 'Moving and fighting'), keys([
          ['Right-click', 'Move, or attack an enemy'], [`${letter(l.attack)} + click`, 'Walk there and attack everything on the way'], [letter(l.stop), 'Stop'], ['H', 'Hold position'],
          ['Shift + click', 'Queue the order'], ['Alt + click', 'Ping the map, bots come to help']])),
        el('section', {}, el('h4', {}, 'Camera'), keys([
          ...l.panKeys.map((k, i) => [k, i ? 'The same, use whichever you like' : 'Move over the map (or screen edges, minimap)']), ['Space', 'Back to your hero. Hold to stay with it'], ['Y', 'Always follow your hero, or stop following'],
          ['Wheel', 'Zoom. Press it and drag to pull the map']])),
        el('section', {}, el('h4', {}, 'Abilities and items'), keys([
          [ab.join(' '), 'Abilities, then click the target'], [`Shift + ${ab[0]}`, 'Learn or improve an ability (or click +)'], [`${ab[0]} ${ab[0]}`, 'Twice: cast on yourself, if possible'],
          ['1 to 6', 'Use the items in your slots'], ['T', 'Town Portal: teleport to an allied building; twice = home']])),
        el('section', {}, el('h4', {}, 'Shop and team'), keys([
          ['B', 'Shop. Right-click an item to buy it'], ['C', 'Send the courier with your stash'], ['G', 'Fortify all buildings'], ['Tab', 'Scoreboard'],
          ['Enter', 'Team chat (Shift + Enter: everyone)'], ['P', 'Pause'], ['Esc', 'Cancel, menu']]))),
      el('div.buttons', {}, el('small.credits', {}, 'Icons by Lorc, Delapouite and contributors, game-icons.net, CC BY 3.0'), el('button.main', { onclick: close }, 'Got it'))));
    box.hidden = false;
    box.onmousedown = (e) => { if (e.target === box) close(); };
  }

  showEnd(m) {
    if (!this.state) return;
    this.state.ended = true;
    this.hud.shop.close();
    const mine = this.state.team < 2 ? this.state.team === m.winner : null;
    const box = $('#end');
    const best = [...m.players].sort((a, b) => score(b) - score(a))[0];
    const table = (t) => el(`table.t${t}`, {},
      el('thead', {}, el('tr', {}, el('th.p', {}, `${TEAM_NAMES[t]} · ${m.score[t]}`), ...['Lvl', 'K', 'D', 'A', 'LH/DN', 'Worth', 'Hero dmg', 'Building', 'Healing', 'Items'].map((h) => el('th', {}, h)))),
      el('tbody', {}, ...m.players.filter((p) => p.team === t).map((p) => el(`tr${p.id === this.state.you ? '.me' : ''}`, {},
        el('td.p', {}, el('img', { src: heroPortrait(p.hero, 48), alt: '' }), el('span', {}, el('b', {}, p.name, p === best ? el('span.mvp', { title: 'Most valuable player', html: iconSvg('laurels-trophy') }) : null), el('small', {}, HEROES[p.hero].name))),
        ...[p.level, p.kills, p.deaths, p.assists, `${p.lastHits}/${p.denies}`, short(p.net), short(p.heroDamage), short(p.buildingDamage), short(p.healing)].map((v) => el('td', {}, String(v))),
        el('td.items', {}, ...p.items.filter(Boolean).map((id) => {
          const n = el('span.mini-item', { html: `<span class="tile" style="--c:${ITEMS[id].color}">${iconSvg(ITEMS[id].icon)}</span>` });
          n.dataset.tip = `item:${id}`;
          return n;
        }))))));
    setTimeout(() => {
      if (!this.state?.ended) return;
      box.replaceChildren(el(`div.box.wide.${mine === null ? '' : mine ? 'won' : 'lost'}`.replace(/\.$/, ''), {},
        el('h1', {}, mine === null ? `${TEAM_NAMES[m.winner]} victory` : mine ? 'Victory' : 'Defeat'),
        el('p', {}, `The ${TEAM_NAMES[m.winner]} destroyed the Ancient after ${fmtTime(m.time)}`),
        table(0), table(1),
        el('div.buttons', {}, el('button.main', { onclick: () => this.leaveMatch() }, 'Back to the lobby'))));
      box.hidden = false;
    }, 2600);
  }
}

const GLOBAL = new Set(['kill', 'ann', 'bk', 'boss', 'bb', 'glyph', 'msg', 'siege', 'over']);
const score = (p) => p.kills * 2 + p.assists - p.deaths * 1.2 + p.heroDamage / 3000 + p.buildingDamage / 1500 + p.healing / 1800;
const short = (v) => (v >= 10000 ? `${(v / 1000).toFixed(1)}k` : String(Math.round(v)));

const game = new Game();
globalThis.lancients = game; // handy in the browser console
text($('#loading p'), 'Growing forests');
game.start();
