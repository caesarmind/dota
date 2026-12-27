// Everything one hears. No files are loaded: workers make all sounds from recipes (see sound/), this file decides
// what to play when something happens, mixes it, and follows the match with music and surroundings.
import { K } from '/shared/constants.js';
import { ABILITIES } from '/shared/heroes.js';
import { T, riverDist, tileAt } from '/shared/map.js';
import { EFFECTS, recipe } from './sound/effects.js';
import { LINES } from './sound/lines.js';
import { ORIGINAL_BLOWS, ORIGINAL_IMPACTS } from './sound/originals.js';

const { min, max, hypot, random, floor } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const GAP = 45; // milliseconds before the same sound may play again
const CROWD = 30; // sounds at the same time
const NEAR = 550; // up to this distance from the middle of the picture everything is at full strength

/** How heroes swing, how they bite, what they are made of. */
const HERO = {
  korgath: ['heavy', 'axe', 'flesh'], morg: ['heavy', 'axe', 'flesh'], aldric: ['heavy', 'blade', 'metal'], terrok: ['heavy', 'blunt', 'flesh'], ryuken: ['blade', 'blade', 'flesh'], vesper: ['blade', 'dagger', 'flesh'],
  boltz: [0, 0, 'flesh'], sylara: [0, 0, 'flesh'], elsyn: [0, 0, 'flesh'], ignia: [0, 0, 'flesh'], maleth: [0, 0, 'flesh'], thalia: ['heavy', 'blunt', 'metal'],
  ...ORIGINAL_BLOWS,
};
/** What a missile sounds like when it arrives. */
const IMPACT = {
  bullet: 'bullet', snipe: 'bullet', arrow: 'arrow', frostarrow: 'frost', frost: 'frost', fire: 'fire', shadow: 'shadow', creepbolt: 'spark', boulder: 'boulder', tower: 'tower', fountain: 'frost', dagger: 'dagger', feather: 'claw', hammer: 'storm',
  ...ORIGINAL_IMPACTS,
};
const USE = {
  salve: 'potion', clarity: 'potion', tango: 'tango', ward: 'ward', phase_boots: 'boots', arcane_boots: 'potion', warding_pipe: 'horn', guardian_helm: 'horn', magic_stick: 'potion', wand: 'potion',
};
const materialOf = (e) => {
  if (e.isHero) return HERO[e.type]?.[2] ?? 'flesh';
  if (e.isBuilding || e.kind === K.BOSS || e.type === 'golem') return 'stone';
  if (e.type === 'mine') return 'metal';
  if (e.kind === K.WARD || e.kind === K.SUMMON || e.type === 'siege') return 'wood';
  return e.kind === K.CREEP ? (e.team ? 'bone' : 'wood') : 'flesh';
};

/** Hands work to two or three workers; what is needed first is made first. */
class Maker {
  constructor() {
    this.queue = [];
    this.open = new Map();
    this.n = 0;
    this.crew = Array.from({ length: (navigator.hardwareConcurrency ?? 4) >= 8 ? 3 : 2 }, () => this.hire());
  }

  hire() {
    const m = { busy: false, w: null };
    try {
      m.w = new Worker(new URL('./sound/worker.js', import.meta.url), { type: 'module' });
      m.w.onmessage = ({ data }) => this.done(m, data);
      m.w.onerror = () => { // this browser has no such workers: do it here, between two frames, but without music
        m.w = null;
        m.busy = false;
        if (m.job) this.queue.unshift(m.job);
        this.next();
      };
    } catch {
      m.w = null;
    }
    return m;
  }

  ask(kind, name, arg, urgent) {
    return new Promise((resolve) => {
      this.queue[urgent ? 'unshift' : 'push']({ kind, name, arg, resolve });
      this.next();
    });
  }

  next() {
    for (const m of this.crew) {
      if (m.busy || !this.queue.length) continue;
      const job = this.queue.shift();
      const id = ++this.n;
      m.busy = true;
      m.job = job;
      this.open.set(id, job);
      if (m.w) m.w.postMessage({ id, kind: job.kind, name: job.name, arg: job.arg });
      else setTimeout(async () => {
        const { make } = await import('./sound/make.js');
        this.done(m, { id, ...(/music|place/.test(job.kind) ? null : make(job.kind, job.name, job.arg)) });
      }, 30);
    }
  }

  done(m, { id, rate, parts }) {
    m.busy = false;
    m.job = null;
    const job = this.open.get(id);
    this.open.delete(id);
    job?.resolve(parts ? Object.fromEntries(Object.entries(parts).map(([k, ch]) => {
      const b = new AudioBuffer({ length: ch[0].length, numberOfChannels: ch.length, sampleRate: rate });
      ch.forEach((d, i) => b.copyToChannel(d, i));
      return [k, b];
    })) : null);
    this.next();
  }
}

export class Sound {
  /** @param {object} g the game: settings, renderer, state, fx */
  constructor(g) {
    this.g = g;
    this.ctx = null;
    this.maker = null;
    this.clips = new Map(); // 'name:variant' -> AudioBuffer, or null while it is being made
    this.last = new Map(); // name -> when it was played, how often lately
    this.live = [];
    this.heat = 0; // how hard heroes fight around you
    this.said = { any: -99, order: -99 };
    this.steps = 0;
    this.tick = 0;
    this.prepare();
  }

  // --- the mixing desk -------------------------------------------------------------------------------------------

  /** Browsers only allow audio after the first click or key press. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    if (this.g.settings.volume <= 0) return;
    try {
      this.ctx = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      return;
    }
    this.prepare();
    const c = this.ctx;
    const gain = (to, v = 1) => { const n = c.createGain(); n.gain.value = v; n.connect(to); return n; };
    const limit = this.limit = new DynamicsCompressorNode(c, { threshold: -9, knee: 8, ratio: 14, attack: 0.003, release: 0.18 });
    limit.connect(c.destination);
    this.master = gain(limit);
    this.bus = { fx: gain(this.master), ui: gain(this.master), voice: gain(this.master), news: gain(this.master) };
    this.quiet = gain(this.master); // music and surroundings make room for announcements
    this.bus.music = gain(this.quiet);
    this.bus.place = gain(this.quiet);
    this.hall = c.createConvolver();
    this.hall.connect(gain(this.bus.fx, 0.55));
    this.newsHall = gain(this.hall, 0.6);
    this.applyVolume();
    this.maker.ask('echo', '', 0, true).then((b) => { if (b) this.hall.buffer = b.all; });
    this.places = new Places(this);
  }

  applyVolume() {
    if (!this.master) {
      this.unlock(); // it was silent until now
      return;
    }
    const { volume, music, effects, voices } = this.g.settings;
    const set = (n, v) => n.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03);
    set(this.master, 2 * volume ** 1.5);
    set(this.bus.fx, 1.15 * (effects / 0.7) ** 1.5);
    set(this.bus.ui, (effects / 0.7) ** 1.5);
    set(this.bus.place, 0.55 * (effects / 0.7) ** 1.5);
    set(this.bus.news, (effects / 0.7) ** 1.5);
    set(this.bus.voice, (voices / 0.7) ** 1.5);
    set(this.bus.music, 0.6 * (music / 0.6) ** 1.5);
  }

  /** Still making the sounds that every match needs. */
  get busy() { return (this.maker?.queue.length ?? 0) > 8; }

  get on() { return this.ctx?.state === 'running' && this.g.settings.volume > 0; }

  /** Music and surroundings step back for a moment. */
  duck(depth, seconds) {
    const t = this.ctx.currentTime;
    const { gain } = this.quiet;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(depth, t, 0.06);
    gain.setTargetAtTime(1, t + seconds, 0.5);
  }

  // --- getting sounds ready ----------------------------------------------------------------------------------------

  /** Start with the first sight of the page, long before the first click allows sound. Whoever plays without sound is spared the work. */
  prepare() {
    if (this.maker || !globalThis.AudioBuffer || this.g.settings.volume <= 0) return;
    this.maker = new Maker();
    globalThis.speechSynthesis?.getVoices(); // browsers look for their voices when asked for the first time
    this.music = new Music(this);
    this.music.load('theme');
    for (const [name, r] of Object.entries(EFFECTS)) for (let i = 0; i < min(2, r.n ?? 1); i++) this.clip(name, i);
    for (const [name, r] of Object.entries(EFFECTS)) for (let i = 2; i < (r.n ?? 1); i++) this.clip(name, i);
  }

  clip(name, i, urgent) {
    const key = `${name}:${i}`;
    const have = this.clips.get(key);
    if (have !== undefined) return have;
    this.clips.set(key, null);
    this.maker.ask('fx', name, i, urgent).then((b) => { this.clips.set(key, b?.all ?? null); });
    return null;
  }

  // --- playing ---------------------------------------------------------------------------------------------------------

  /** How loud and from which side something is heard: [volume, pan, distance], or null if it is too far away. */
  where(ent, reach = 1) {
    if (!ent) return [1, 0, 0];
    const { cam, view } = this.g.renderer;
    const dx = (ent.px ?? ent.x) - cam.x;
    const d = hypot(dx, (ent.py ?? ent.y) - cam.y);
    const vol = clamp(1 - (d - NEAR) / (1500 * reach)) ** 1.7;
    if (vol < 0.02) return null;
    return [vol, clamp(dx / max(500, (view.x1 - view.x0) * 0.62), -0.85, 0.85), d];
  }

  /**
   * @param {string} name see sound/effects.js
   * @param ent anything with px/py; without it the sound belongs to the interface
   * @param {{ gain?: number, delay?: number, rate?: number, bus?: string }} o
   */
  play(name, ent, { gain = 1, delay = 0, rate = 1, bus = ent ? 'fx' : 'ui' } = {}) {
    if (!this.on) return;
    const kind = name.slice(0, name.indexOf(':'));
    const id = EFFECTS[name] ? name : kind === 'cast' ? 'cast' : kind === 'item' ? 'item' : kind === 'shot' ? 'shot:frost' : recipe(name) ? name : null;
    if (!id) return;
    const r = recipe(id);
    const now = performance.now();
    const h = this.last.get(id) ?? { t: -999, n: 0, i: floor(random() * 9) };
    if (now + delay * 1000 - h.t < (r.gap ?? GAP)) return;
    const at = this.where(ent, r.reach);
    if (!at) return;
    h.n = max(0, h.n - (now - h.t) / 160) + 1; // many of the same: each a little softer
    h.t = now + delay * 1000;
    h.i = (h.i + 1 + floor(random() * max(1, (r.n ?? 1) - 1))) % (r.n ?? 1);
    this.last.set(id, h);
    const vol = at[0] * gain * 0.82 ** (h.n - 1);
    const go = (buffer) => this.start(buffer, { vol, pan: at[1], far: at[2], wet: r.wet ?? 0.12, bus, delay, rate: rate * (0.95 + random() * 0.1) });
    const b = this.clip(id, h.i, true);
    if (b) go(b);
    else setTimeout(() => { const late = this.clips.get(`${id}:${h.i}`); if (late) go(late); }, 90); // made just now
  }

  /** Send a buffer through the desk. */
  start(buffer, { vol = 1, pan = 0, far = 0, wet = 0.12, bus = 'fx', delay = 0, rate = 1 }) {
    const c = this.ctx;
    const t = c.currentTime + 0.004 + delay;
    this.live = this.live.filter((q) => q.end > t);
    if (this.live.length >= CROWD) {
      const weak = this.live.reduce((a, b) => (b.vol < a.vol ? b : a));
      if (weak.vol >= vol) return null;
      weak.src.stop();
      this.live.splice(this.live.indexOf(weak), 1);
    }
    const src = new AudioBufferSourceNode(c, { buffer, playbackRate: rate });
    const out = c.createGain();
    out.gain.value = vol;
    let node = src;
    if (far > 900) { // air swallows the high tones
      const f = new BiquadFilterNode(c, { type: 'lowpass', frequency: max(900, 15000 * Math.exp(-(far - 900) / 900)), Q: 0.4 });
      node = node.connect(f);
    }
    node.connect(out);
    if (pan) out.connect(new StereoPannerNode(c, { pan })).connect(this.bus[bus]);
    else out.connect(this.bus[bus]);
    if (wet && this.hall.buffer) {
      const send = c.createGain();
      send.gain.value = wet * (0.7 + min(1, far / 1600));
      out.connect(send).connect(bus === 'fx' ? this.hall : this.newsHall);
    }
    src.start(t);
    const q = { src, out, vol, end: t + buffer.duration / rate };
    this.live.push(q);
    return q;
  }

  // --- what happens on the battlefield --------------------------------------------------------------------------------------

  /** Called with every event, before the picture changes. */
  hear(ev) {
    if (!this.on) return;
    const { state, fx } = this.g;
    const unit = (id) => state.ents.get(id) ?? state.left.get(id);
    switch (ev[0]) {
      case 'a': this.swing(unit(ev[1]), unit(ev[2]), ev[3] / 1000); break;
      case 'c': {
        const u = unit(ev[1]);
        if (u && ev[3] >= 900) this.play('aim', u);
        if (u && ABILITIES[ev[2]]?.ult) this.talk(u, 'ult');
        break;
      }
      case 'k': {
        const u = unit(ev[1]);
        if (!u) break;
        this.play(`cast:${ev[2]}`, u);
        break;
      }
      case 'iu': this.play(`item:${USE[ev[2]] ?? ev[2]}`, unit(ev[1])); break;
      case 'p': this.play(`shot:${ev[2]}`, unit(ev[3]) ?? { px: ev[6], py: ev[7] }); break;
      case 'l': this.play(`line:${ev[2]}`, { px: ev[3], py: ev[4] }); break;
      case 'pe': {
        const p = fx.projectiles.get(ev[1]);
        const w = p && IMPACT[p.sprite];
        if (w) this.play(`wpn:${w}`, unit(p.target) ?? { px: p.x, py: p.y });
        break;
      }
      case 'd': this.hit(ev, unit); break;
      case 'x': this.death(unit(ev[1])); break;
      case 'lv': if (unit(ev[1])?.pid === state.you) this.play('level'); break;
      case 'rune': this.play('rune', unit(ev[1])); break;
      case 'fx': {
        const u = ev[4]?.u ? unit(ev[4].u) : null;
        if (ev[1] === 'aegis') this.play('aegis', { px: ev[2], py: ev[3] });
        else if (ev[1] === 'respawn') {
          this.play('respawn', { px: ev[2], py: ev[3] }, { gain: u?.pid === state.you ? 1 : 0.4 });
          if (u?.pid === state.you) setTimeout(() => this.talk(u, 'respawn'), 900);
        }
        break;
      }
      default:
    }
  }

  /** Somebody raises a weapon. The blow lands after `point` seconds. */
  swing(u, t, point) {
    if (!u || u.isBuilding) return;
    if (u.isHero) {
      const how = HERO[u.type]?.[0];
      if (how) this.play(`swing:${how}`, u, { delay: max(0, point - 0.13) });
      return;
    }
    if (/ranged|siege/.test(u.type) || !t || hypot(u.px - t.px, u.py - t.py) > 260) return; // its missile will be heard
    const big = u.kind === K.BOSS;
    if (this.last.get('swing:small')?.n > 4) return; // a big wave needs no more
    this.play(big ? 'swing:heavy' : 'swing:small', u, { delay: max(0, point - 0.08), gain: big ? 1.4 : 1 });
    if (!t.isHero) { // blows against heroes are reported on their own
      this.play(big ? 'wpn:blunt' : u.kind === K.CREEP && !u.team ? 'wpn:blade' : 'wpn:claw', t, { delay: point, gain: big ? 1.2 : 0.3 });
      this.play(`mat:${materialOf(t)}`, t, { delay: point + 0.005, gain: 0.5 });
    }
  }

  hit([, id, amount, type, crit, src], unit) {
    const { state } = this.g;
    const t = unit(id);
    if (!t) return;
    const s = src ? unit(src) : null;
    if (t.isBuilding && t.team === state.team && s?.isHero) this.alarm(t);
    if (t.isHero && s?.isHero) {
      const p = this.where(t);
      if (p) this.heat = min(2.2, this.heat + (0.16 + (amount / t.maxHp) * 1.6) * p[0]);
    }
    if (t.pid === state.you && amount > t.maxHp * 0.14) this.talk(t, '<huh>', { chance: 0.5, gain: 0.7 });
    if (type !== 0) return;
    const loud = 0.75 + min(0.5, amount / 240);
    const wpn = s?.isHero ? HERO[s.type]?.[1] : null;
    if (wpn && hypot(s.px - t.px, s.py - t.py) < 330) this.play(`wpn:${wpn}`, t, { gain: loud });
    else if (!s && t.isHero) this.play('wpn:claw', t, { gain: 0.6 });
    this.play(`mat:${materialOf(t)}`, t, { gain: loud, delay: 0.004 });
    if (crit) this.play('crit', t);
  }

  /** Enemy heroes attack one of your buildings. Said again after half a minute at the earliest. */
  alarm(b) {
    const now = performance.now() / 1000;
    if (now - (this.said[`b${b.id}`] ?? -99) < 30 || now - (this.said.alarm ?? -99) < 9) return;
    this.said[`b${b.id}`] = this.said.alarm = now;
    this.play('warning', null, { bus: 'news' });
    this.g.hud.underAttack(b);
  }

  death(u) {
    if (!u) return;
    if (u.isHero) {
      this.play('death', u);
      this.talk(u, u.pid === this.g.state.you ? 'death' : '<groan>', { chance: 1, force: true });
    } else if (u.isBuilding) this.play(u.kind === K.ANCIENT ? 'bigcollapse' : 'collapse', u);
    else if (u.kind === K.BOSS) this.play('death:beast', u);
    else if (u.kind === K.WARD || u.kind === K.SUMMON) this.play(`mat:${materialOf(u)}`, u);
    else this.play(u.kind === K.CREEP ? `creepdeath:${u.team ? 'ember' : 'wood'}` : 'creepdeath', u);
  }

  // --- words -------------------------------------------------------------------------------------------------------------------

  /**
   * A hero speaks: own voice, and a bubble above the head.
   * @param {string} what a kind of line (see sound/lines.js) or a cry such as '<groan>'
   */
  talk(u, what, { chance = 1, force = false, gain = 1 } = {}) {
    if (!this.on || !u?.isHero || !this.g.settings.talk || random() > chance) return;
    const now = performance.now() / 1000;
    const mine = u.pid === this.g.state?.you;
    if (!force && now - this.said.any < (mine ? 2.2 : 5)) return;
    const at = this.where(mine ? null : u, 1.1);
    if (!at) return;
    const cry = what[0] === '<';
    const list = cry ? [what] : LINES[u.type]?.[what];
    if (!list) return;
    const text = list[(this.said[u.type + what] = ((this.said[u.type + what] ?? floor(random() * 9)) + 1) % list.length)];
    this.said.any = now;
    this.voice(u.type, text).then((b) => {
      if (!b || performance.now() / 1000 - now > 0.6) return;
      this.start(b, { vol: at[0] * gain * (mine ? 1 : 0.8), pan: at[1], far: at[2], wet: 0.1, bus: 'voice' });
      if (!cry) this.g.fx?.speech(u.id, text, max(1.7, b.duration + 0.9));
    });
  }

  /** In the lobby: the hero you look at introduces itself. */
  greet(hero) {
    if (!this.on || !this.g.settings.talk) return;
    const list = LINES[hero]?.start;
    if (!list) return;
    const text = list[floor(random() * list.length)];
    this.hello?.src.stop();
    this.greeting = text;
    this.voice(hero, text).then((b) => { if (b && this.greeting === text) this.hello = this.start(b, { vol: 0.9, wet: 0.2, bus: 'voice', delay: 0.12 }); });
  }

  voice(hero, text) {
    const key = `line:${hero}:${text}`;
    if (this.clips.has(key)) return Promise.resolve(this.clips.get(key));
    return this.maker.ask('line', hero, text, true).then((b) => { this.clips.set(key, b?.all ?? null); return b?.all; });
  }

  /** You send your hero somewhere. Now and then it has something to say about that. */
  order(kind) {
    this.play('order');
    const h = this.g.state?.hero;
    const now = performance.now() / 1000;
    if (!h || now - this.said.order < 11) return;
    this.said.order = now;
    this.talk(h, kind === 'attack' ? 'attack' : 'order', { chance: 0.75 });
  }

  /** The announcer: a voice of the operating system on top of drums. Voices from the internet are not used. */
  say(text, { drums = true, wait = 380 } = {}) {
    if (!this.on || !this.g.settings.announcer) return;
    if (drums) this.play('announce', null, { bus: 'news' });
    this.duck(0.35, 2.4);
    const all = globalThis.speechSynthesis?.getVoices().filter((v) => v.localService && /^en/i.test(v.lang)) ?? [];
    const best = all.find((v) => /\b(guy|davis|david|mark|ryan|daniel|george|james|male)\b/i.test(v.name) && !/female/i.test(v.name)) ?? all[0];
    if (!best) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = best;
      u.lang = best.lang;
      u.pitch = 0.3;
      u.rate = 0.88;
      u.volume = min(1, this.g.settings.volume * 1.3 * (this.g.settings.voices / 0.7));
      setTimeout(() => speechSynthesis.speak(u), wait);
    } catch {
      // the picture says it as well
    }
  }

  // --- every frame ----------------------------------------------------------------------------------------------------------------

  /** scene: 'lobby', 'match' or 'end' */
  update(dt, scene) {
    if (!this.on) return;
    this.heat = max(0, this.heat - dt * (0.09 + this.heat * 0.16));
    this.footsteps();
    this.tick += dt;
    if (this.tick < 0.12) return;
    this.music.update(this.tick, scene);
    this.places.update(this.tick, scene);
    this.tick = 0;
  }

  footsteps() {
    const h = this.g.state?.hero;
    if (!h || !h.moveBlend || h.moveBlend < 0.4) return;
    const n = floor(((h.walk ?? 0) * (h.pace ?? 1)) / Math.PI);
    if (n === this.steps) return;
    this.steps = n;
    const tile = tileAt(h.px, h.py);
    this.play(`step:${tile === T.WATER || tile === T.PIT ? 'water' : tile === T.ROAD || tile === T.BASE ? 'stone' : 'grass'}`, h);
  }

  /** The end of a match: victory or defeat. */
  finish(won) { this.music?.finale(won ? 'victory' : 'defeat'); }
}

// --- music ------------------------------------------------------------------------------------------------------------------------------

/** Fades layers of music in and out. All layers of a piece start together and stay in step. */
class Music {
  constructor(s) {
    this.s = s;
    this.pieces = new Map(); // name -> { parts, playing }
    this.calm = 0; // seconds since the last fight
    this.rest = 6; // seconds without music that are left
    this.played = 0;
    this.end = null;
  }

  /** Have a piece ready. */
  load(name) {
    let p = this.pieces.get(name);
    if (!p) {
      this.pieces.set(name, (p = { parts: null, on: null }));
      this.s.maker.ask('music', name, 0, true).then((parts) => { p.parts = parts; });
    }
    return p;
  }

  /** mix: { layer: loudness }, or null to stop. */
  set(name, mix, fade) {
    const p = mix ? this.load(name) : this.pieces.get(name);
    if (!p?.parts) return;
    const c = this.s.ctx;
    const t = c.currentTime;
    if (!mix) {
      if (!p.on) return;
      for (const l of Object.values(p.on)) {
        l.g.gain.setTargetAtTime(0, t, fade / 3);
        l.src.stop(t + fade * 1.6);
      }
      p.on = null;
      return;
    }
    if (!p.on) {
      p.on = {};
      for (const [k, buffer] of Object.entries(p.parts)) {
        const src = new AudioBufferSourceNode(c, { buffer, loop: true });
        const g = c.createGain();
        g.gain.value = 0;
        src.connect(g).connect(this.s.bus.music);
        src.start(t + 0.06);
        p.on[k] = { src, g, want: 0 };
      }
    }
    for (const [k, l] of Object.entries(p.on)) {
      const v = mix[k] ?? 0;
      if (l.want === v) continue;
      l.want = v;
      l.g.gain.setTargetAtTime(v, t, fade / 3);
    }
  }

  forget(...names) {
    for (const n of names) {
      if (this.pieces.get(n)?.on) this.set(n, null, 1.5);
      this.pieces.delete(n);
    }
  }

  finale(name) {
    this.end = name;
    for (const n of ['day', 'night', 'battle']) this.set(n, null, 0.8);
    const p = this.load(name);
    const go = () => {
      if (this.end !== name) return;
      if (!p.parts) { setTimeout(go, 60); return; }
      const src = new AudioBufferSourceNode(this.s.ctx, { buffer: p.parts.all });
      src.connect(this.s.bus.music);
      src.start();
    };
    go();
  }

  update(dt, scene) {
    if (scene === 'lobby') {
      this.end = null;
      this.rest = 5;
      this.calm = 0;
      this.set('theme', { all: 1 }, 2.5);
      for (const n of ['day', 'night', 'battle']) this.set(n, null, 1.5);
      return;
    }
    if (this.pieces.has('theme')) {
      this.set('theme', null, 2.5);
      this.forget('theme', 'victory', 'defeat');
      this.load('battle');
    }
    if (this.end) return;
    const { heat } = this.s;
    const fighting = this.pieces.get('battle')?.on;
    this.calm = heat > 0.5 ? 0 : this.calm + dt;
    if (heat > 0.5 || (fighting && this.calm < 7)) {
      if (!fighting) for (const n of ['day', 'night']) this.set(n, null, 1.2);
      this.set('battle', { drive: 0.75, power: heat > 0.8 ? clamp((heat - 0.5) * 0.9, 0.3, 0.8) : 0 }, 1.1);
      this.rest = 14;
      this.played = 0;
      return;
    }
    if (fighting) this.set('battle', null, 5);
    // calm: music comes and goes, so that it stays welcome
    if (this.rest > 0) {
      this.rest -= dt;
      return;
    }
    const now = this.s.g.state?.global?.day === 0 ? 'night' : 'day';
    this.set(now === 'day' ? 'night' : 'day', null, 4);
    this.set(now, { base: 1, tune: this.played % 100 < 50 ? 1 : 0 }, 4);
    if (this.pieces.get(now)?.on) this.played += dt;
    if (this.played > 150) {
      this.set(now, null, 7);
      this.played = 0;
      this.rest = 45 + random() * 25;
    }
  }
}

// --- surroundings ---------------------------------------------------------------------------------------------------------------------------

/** What the land under the camera sounds like: wind, river, crickets, the drone of Dusk, and single calls. */
class Places {
  constructor(s) {
    this.s = s;
    this.loops = new Map();
    this.next = 2;
    for (const n of ['forest', 'river', 'night', 'dusk']) {
      s.maker.ask('place', n, 0).then((b) => {
        if (!b) return;
        const src = new AudioBufferSourceNode(s.ctx, { buffer: b.all, loop: true });
        const g = s.ctx.createGain();
        g.gain.value = 0;
        src.connect(g).connect(s.bus.place);
        src.start();
        this.loops.set(n, g);
      });
    }
  }

  update(dt, scene) {
    const { renderer } = this.s.g;
    const { x, y } = renderer.cam;
    const dawn = clamp((y - x) / 1500 + 0.5); // Dawn lies in the south-west
    const dark = clamp(renderer.night ?? 0);
    const k = scene === 'lobby' ? 0.55 : scene === 'end' ? 0.3 : 1;
    const river = clamp(1 - (riverDist(x, y) - 260) / 950) ** 1.6;
    const want = { forest: dawn * (1 - dark * 0.45) * 0.9 + 0.1, river, night: dawn * dark, dusk: (1 - dawn) * (0.8 + 0.4 * dark) };
    for (const [n, g] of this.loops) g.gain.setTargetAtTime(want[n] * k, this.s.ctx.currentTime, 0.4);
    this.next -= dt;
    if (this.next > 0) return;
    this.next = 2 + random() * (dark > 0.5 ? 8 : 5);
    const name = random() < dawn ? (dark > 0.5 ? (river > 0.4 && random() < 0.6 ? 'frog' : 'owl') : 'day') : dark > 0.5 ? 'whisper' : 'crow';
    const side = random() < 0.5 ? -1 : 1;
    this.s.play(`bird:${name}`, { px: x + side * (300 + random() * 700), py: y - 200 - random() * 500 }, { gain: k * (0.4 + random() * 0.6), bus: 'place' });
  }
}
