// Spells of the ten heroes of shared/originals.js in three dimensions. The flat pictures are in originals2d.js.
// Same rules as magic.js, which puts these tables next to its own: x and z lie on the ground, y is the height.
import { hash2 } from '/shared/util.js';
import { linear } from './gl/mat.js';
import { D, P, R } from './gl/sparks.js';
import { EMBER, FIRE, TAU, clamp, count, lerp, lightning, out3, put, rnd } from './magickit.js';

const { sin, cos, PI, min, max, hypot, atan2, random, sqrt } = Math;

const STEW = [0.34, 0.13, 0.02];
const WAX = [1, 0.8, 0.5];
const VIOLET = [1.05, 0.5, 1.9];
const TEAL = [0.35, 1.7, 1.35];
const BLUE = [0.7, 1.7, 3];
const GOLD = [2.2, 1.5, 0.4];
const MOON = [1.3, 1.8, 3];
const PINK = [2.2, 0.35, 1.2];
const LIME = [0.75, 1.5, 0.14];
const INK = [0.05, 0.035, 0.11];
const FOAM = [0.75, 1, 1.1];

const spot = (r) => { const a = random() * TAU; const d = sqrt(random()) * r; return [cos(a) * d, sin(a) * d]; };
const play = (e, name, x, z) => e.g.sound.play(name, { px: x, py: z });

// --- what flies -----------------------------------------------------------------------------------------------

const drops = (c, n, r = 4) => (e, at, _, often) => { for (let i = often(n); i > 0; i--) e.bit(at[0] + rnd(-5, 5), at[1] + rnd(-5, 5), at[2] + rnd(-5, 5), { kind: P.flake, c, r: r * rnd(0.6, 1.3), vy: rnd(-40, 30), life: 0.5, g: 500, add: 0.1 }); };
const fuse = (e, at, _, often) => {
  for (let i = often(70); i > 0; i--) e.bit(...at, { kind: P.spark, stretch: 4, c: [3, 1.9, 0.6], r: 2.6, vx: rnd(-150, 150), vy: rnd(-60, 170), vz: rnd(-150, 150), life: 0.3, g: 380 });
  if (often(24)) e.bit(...at, { kind: P.smoke, c: [0.3, 0.27, 0.25], a: 0.4, r: 8, life: 0.7, grow: 20, add: 0 });
};

export const ORIGINAL_SHOTS3 = {
  ember: { c: '#ff8226', r: 9, trail: 'fire', k: 2.4, light: 150 },
  spore: { c: '#b083ff', r: 10, trail: 'glow', k: 2, light: 140 },
  spark: { c: '#7fdcff', r: 8, trail: 'bolt', k: 2.6, light: 180 },
  thorn: { c: '#d8f0a0', model: 'fx_thorn', size: 0.95, roll: 9, trail: 'air' },
  hoop: { c: '#ffd46a', model: 'fx_ring', size: 0.95, roll: 21, trail: 'glow', k: 1.4, light: 120 },
  cracker: { c: '#ffb040', model: 'fx_rocket', size: 1.35, roll: 12, trail: fuse, k: 2.4, light: 190 },
  treacle: { c: '#e0902a', model: 'fx_jar', size: 1.05, arc: 130, spin: 8, trail: drops([0.62, 0.24, 0.02], 34, 5), k: 1.2 },
  wax: { c: '#ffcf80', r: 15, trail: 'fire', k: 2.2, light: 210 },
  brine: { c: '#6fd0f0', r: 13, trail: drops([0.6, 0.95, 1.15], 90, 6), k: 1.3, light: 120 },
  bigthorn: { c: '#ff5ab8', model: 'fx_thorn', size: 2.1, roll: 16, trail: drops([1.7, 0.2, 0.9], 60, 4), k: 2, light: 190 },
  poisondart: { c: '#b4f03a', model: 'fx_thorn', size: 1, roll: 9, trail: drops([0.6, 1.2, 0.08], 40, 3.4), k: 1.4, light: 90 },
};

// --- areas that stay --------------------------------------------------------------------------------------------

export const ORIGINAL_ZONES3 = {
  cauldron(e, s, z, left, age, now, dt) {
    const y = e.ground(z.x, z.y);
    const k = clamp(age / (age + max(0.001, left)));
    const fall = clamp(age / 0.24);
    if (fall >= 1 && !z.landed) {
      z.landed = 1;
      e.dust(z.x, z.y, 14, 50, 240);
      e.wave(z.x, z.y, 150, [1.4, 0.9, 0.4], 0.35);
      e.g.shake(4);
    }
    const c = mixHeat(k);
    s.mark(D.area, z.x, z.y, z.radius, c, 0.65 + 0.35 * k, { t: k, add: 0.6 });
    const w = fall < 1 ? 0 : sin(now * (26 + k * 40)) * (0.02 + k * 0.07);
    const swell = 1 + k * k * 0.22;
    s.thing('fx_cauldron', put(z.x, y + 16 + 560 * (1 - fall) ** 2, z.y, 0.5, w, w * 0.8, 1.15 * swell, 1.15 / swell ** 0.5), [1 + k * 0.7, 1 - k * 0.2, 1 - k * 0.35], 1 + k * 2);
    s.lamp(z.x, z.y, z.radius * (0.7 + k * 0.7), [2.2, 0.9, 0.2], 0.4 + k * 1.1);
    if (fall < 1) return;
    for (let i = count(dt * (14 + k * 60)); i > 0; i--) e.bit(z.x + rnd(-34, 34), y + 98, z.y + rnd(-34, 34), { kind: P.smoke, c: [0.75, 0.72, 0.68], a: 0.35, r: rnd(12, 24), vy: rnd(90, 230) * (0.6 + k), vx: rnd(-24, 24), vz: rnd(-24, 24), life: 0.9, grow: 40, add: 0.1 });
    for (let i = count(dt * (8 + k * 50)); i > 0; i--) e.bit(z.x + rnd(-30, 30), y + 96, z.y + rnd(-30, 30), { kind: P.flake, c: [2.2, 0.9, 0.16], r: rnd(3, 6), vx: rnd(-90, 90), vz: rnd(-90, 90), vy: rnd(120, 300), g: 620, life: 0.8, add: 0.5 });
  },
  ink(e, s, z, left, age, now, dt) {
    const a = min(1, age * 5 + 0.2) * clamp(left / 0.5);
    s.mark(D.scorch, z.x, z.y, z.radius * 1.12, [0.02, 0.014, 0.05], a * 0.8, { seed: (z.id * 0.13) % 1, add: 0 });
    s.mark(D.fumes, z.x, z.y, z.radius, [0.045, 0.03, 0.11], a, { add: 0 });
    s.mark(D.ring, z.x, z.y, z.radius, [0.4, 0.3, 1.1], a * 0.8, { x: 30, y: 3, z: 0.04, add: 0.6 });
    for (let i = count(dt * 62 * (age < 0.4 ? 4 : 1)); i > 0; i--) {
      const [px, pz] = spot(z.radius * 0.94);
      const y = e.ground(z.x + px, z.y + pz);
      e.bit(z.x + px, y + rnd(10, 80), z.y + pz, { kind: P.smoke, c: random() < 0.25 ? [0.1, 0.06, 0.24] : INK, a: 0.75, r: rnd(36, 64), vx: -pz * 0.28, vz: px * 0.28, vy: rnd(4, 26), life: rnd(0.9, 1.6), drag: 0.5, grow: 16, spin: 0.6, add: 0 });
    }
    if (random() < dt * 9) { const [px, pz] = spot(z.radius * 0.8); e.bit(z.x + px, e.ground(z.x + px, z.y + pz) + 50, z.y + pz, { kind: P.star, c: [0.7, 0.5, 1.9], r: 7, vy: 30, life: 0.7 }); }
  },
  nettles(e, s, z, left, age, now, dt) {
    const up = clamp(left / 0.5);
    s.mark(D.area, z.x, z.y, z.radius, [0.35, 0.95, 0.12], 0.6 * up, { add: 0.35 });
    const n = 25;
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + z.id;
      const d = sqrt((i + 0.6) / n) * z.radius * 0.94;
      const [x, y2] = [z.x + cos(a) * d, z.y + sin(a) * d];
      const g = out3(clamp((age - d / 1500) / 0.3)) * up;
      if (g <= 0.01) continue;
      const h = 0.9 + hash2(i, z.id, 3) * 0.55;
      const sway = (hash2(i, z.id, 4) - 0.5) * 0.3;
      s.thing('fx_nettle', put(x, e.ground(x, y2) - 4, y2, a * 3, sway, sway, h * (0.5 + g * 0.5), h * g + 0.01), [1, 1, 1], 1.1);
      if (age < 0.35 && random() < dt * 9) e.dust(x, y2, 1, 10, 60, '#6d5a3a');
    }
    if (random() < dt * 12) { const [px, pz] = spot(z.radius * 0.9); e.bit(z.x + px, e.ground(z.x + px, z.y + pz) + rnd(20, 60), z.y + pz, { kind: P.glow, c: random() < 0.4 ? PINK : LIME, a: 0.8, r: rnd(3, 6), vy: rnd(10, 40), life: 1.1, drag: 0.4 }); }
  },
};
const mixHeat = (k) => [2.1 + k * 0.4, lerp(1, 0.28, k), lerp(0.28, 0.08, k)];

// --- what belongs to a unit: by hero (or kind and type), and by the effect it is under ---------------------------------

/** A point of the sculpted figure (model.info[name] on the bone `bone`), in the world. */
function pointOf(fig, name, bone) {
  const p = fig.model.info[name];
  if (!p) return null;
  fig.extra ??= {};
  fig.extra[name] ??= fig.sk.relative(bone, p);
  return fig.solver.point(bone, fig.extra[name], [0, 0, 0]);
}

const BODY = {
  /** A burning fuse. A pot that waits only smoulders. */
  pot(e, s, u, fig, { often, now, y }) {
    if (u.level < 2) return;
    const p = [u.px + 22, y + 34, u.py + 16];
    s.lamp(u.px, u.py, 200, [2.4, 0.9, 0.2], 0.8 + 0.4 * sin(now * 40));
    s.dot(...p, 17, [3, 1.9, 0.7], 1, P.flare, { seed: (now * 7) % 1 });
    if (often(60)) e.bit(...p, { kind: P.spark, stretch: 4, c: [3, 1.9, 0.6], r: 2.4, vx: rnd(-130, 130), vy: rnd(30, 220), vz: rnd(-130, 130), life: 0.3, g: 420 });
  },
  kettle(e, s, u, fig, { often }) {
    if (!often(9)) return;
    const p = pointOf(fig, 'steam', 'chest');
    if (p) e.bit(...p, { kind: P.smoke, c: [0.8, 0.77, 0.72], a: 0.3, r: rnd(5, 9), vx: rnd(-12, 12), vy: rnd(30, 60), vz: rnd(-12, 12), life: 1, grow: 14, add: 0.05 });
  },
  mycel(e, s, u, fig, { often }) {
    s.mark(D.ring, u.px, u.py, 700, [0.75, 0.45, 1.3], 0.3, { x: 60, y: 2.5, z: 0.02, add: 0.6 });
    if (often(9)) { const [px, pz] = spot(660); const [x, z] = [u.px + px, u.py + pz]; e.bit(x, e.ground(x, z) + 8, z, { kind: P.glow, c: random() < 0.6 ? VIOLET : TEAL, a: 0.7, r: rnd(3, 6), vy: rnd(18, 44), vx: rnd(-10, 10), vz: rnd(-10, 10), life: 1.8, drag: 0.2 }); }
  },
  straw(e, s, u, fig, { often, now }) {
    if (!often(5)) return;
    const a = e.tipOf(u);
    const b = [a[0] + rnd(-34, 34), a[1] + rnd(-30, 26), a[2] + rnd(-34, 34)];
    e.show3(0.1, (q, k) => lightning(q, a, b, BLUE, 1.6, 1 - k, now + a[0]));
  },
  tallow(e, s, u, fig, { often }) {
    if (!often(13)) return;
    const p = fig.joint('hair3', [0, 0, 0]) ?? fig.joint('head', [0, 0, 0]);
    if (random() < 0.5) e.bit(p[0] + rnd(-4, 4), p[1] + 6, p[2] + rnd(-4, 4), { kind: P.flame, turn: 0, c: random() < 0.5 ? EMBER : FIRE, r: rnd(7, 12), vy: rnd(30, 70), life: 0.4 });
    else e.bit(p[0], p[1] + 12, p[2], { kind: P.spark, stretch: 3, c: [3, 1.5, 0.4], r: 2, vx: rnd(-30, 30), vy: rnd(60, 130), vz: rnd(-30, 30), life: 0.7, drag: 0.6 });
  },
  hopscotch(e, s, u, fig, { top, y, now }) {
    if (!u.hasBuff('curtain_call')) return;
    for (let i = 0; i < 3; i++) { // she juggles while the rings come down
      const q = (now * 1.1 + i / 3) % 1;
      const a = u.angle + PI / 2;
      const o = cos(q * TAU) * 42;
      s.thing('fx_ring', put(u.px + cos(a) * o, y + top * 0.72 + sin(q * PI) * 130, u.py + sin(a) * o, now * 5 + i, now * 6, 0, 0.75), [1.2, 1.1, 0.9], 2);
    }
  },
};

const BUFF = {
  sticky_stew(e, s, u, b, { y, often }) {
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + u.id;
      s.ribbon([[u.px + cos(a) * 48, y + 2, u.py + sin(a) * 48], [u.px + cos(a) * 34, y + 10, u.py + sin(a) * 34], [u.px + cos(a + 0.2) * 20, y + 42, u.py + sin(a + 0.2) * 20]], (q) => 9 - q * 6, [0.62, 0.27, 0.05], 0.95, R.solid);
    }
    if (often(7)) e.bit(u.px + rnd(-34, 34), y + 8, u.py + rnd(-34, 34), { kind: P.ring, c: [0.7, 0.32, 0.06], r: rnd(5, 9), vy: 24, life: 0.6, add: 0.1 });
  },
  dormancy(e, s, u, b, { y, often }) {
    s.mark(D.ring, u.px, u.py, 600, [0.3, 1.1, 0.95], 0.5, { x: 50, y: 3, z: -0.03, add: 0.6 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + u.id;
      const r = 52 + hash2(i, u.id, 1) * 22;
      const [x, z] = [u.px + cos(a) * r, u.py + sin(a) * r];
      s.thing('fx_shroom', put(x, e.ground(x, z) - 2, z, a * 2, 0, 0, 0.5 + hash2(i, u.id, 2) * 0.35), [1, 1, 1], 1.5);
    }
    s.lamp(u.px, u.py, 260, [0.25, 0.9, 0.75], 1);
    if (often(12)) { const [px, pz] = spot(80); e.bit(u.px + px, y + 6, u.py + pz, { kind: P.glow, c: TEAL, r: rnd(3, 7), vy: rnd(30, 70), life: 1.3, drag: 0.4 }); }
  },
  'hot_wax:burn': (e, s, u, b, { y, top, often }) => {
    s.lamp(u.px, u.py, 170, [1.6, 0.75, 0.2], 0.7);
    if (often(15)) e.flame(u.px + rnd(-18, 18), u.py + rnd(-18, 18), y + rnd(10, top * 0.8), 10);
    if (often(9)) e.bit(u.px + rnd(-16, 16), y + rnd(20, 60), u.py + rnd(-16, 16), { kind: P.flake, c: WAX, r: rnd(3, 5), g: 260, life: 0.7, add: 0 });
  },
  treacle(e, s, u, b, { y, top, often }) {
    if (often(10)) e.bit(u.px + rnd(-20, 20), y + rnd(20, top * 0.8), u.py + rnd(-20, 20), { kind: P.flake, c: [0.8, 0.32, 0.03], r: rnd(3, 6), g: 240, life: 0.8, add: 0.1 });
    if (often(5)) e.flame(u.px + rnd(-16, 16), u.py + rnd(-16, 16), y + rnd(10, 50), 8);
  },
  ink_cloud(e, s, u, b, { y, top, often }) { if (often(9)) e.bit(u.px + rnd(-14, 14), y + top * 0.85, u.py + rnd(-14, 14), { kind: P.smoke, c: INK, a: 0.7, r: rnd(12, 20), vy: 16, life: 0.7, grow: 12, add: 0 }); },
  poison_darts(e, s, u, b, { y, top, often }) {
    if (often(3 + 3 * b.stacks)) e.bit(u.px + rnd(-20, 20), y + rnd(10, top * 0.8), u.py + rnd(-20, 20), { kind: random() < 0.5 ? P.ring : P.glow, c: LIME, a: 0.85, r: rnd(3, 6 + b.stacks * 0.5), vy: rnd(20, 50), life: 0.8, drag: 0.6 });
  },
  deep_thorn(e, s, u, b, { mid, often }) {
    s.thing('fx_thorn', put(mid[0] + 6, mid[1] + 16, mid[2] - 8, 2.2 + u.id, 0.7, 0, 1.7), [1, 1, 1], 2);
    s.lamp(u.px, u.py, 190, PINK, 0.6);
    if (often(14)) e.bit(mid[0] + rnd(-14, 14), mid[1] + rnd(-10, 26), mid[2] + rnd(-14, 14), { kind: P.flake, c: [1.5, 0.12, 0.7], r: rnd(2, 5), g: 340, vy: 30, life: 0.7, add: 0.3 });
  },
  thornskin(e, s, u, b, { mid, often }) { if (often(5)) e.bit(mid[0] + rnd(-20, 20), mid[1] + rnd(-24, 24), mid[2] + rnd(-20, 20), { kind: P.leaf, c: [0.3, 0.7, 0.1], r: 4, vy: 40, g: 160, spin: 5, life: 0.7, add: 0 }); },
  frenzy(e, s, u, b, { y, top, often, now }) {
    s.lamp(u.px, u.py, 220, [1.8, 0.35, 0.12], 0.7 + 0.3 * sin(now * 14));
    if (often(26)) e.bit(u.px + rnd(-26, 26), y + rnd(20, top), u.py + rnd(-26, 26), { kind: P.spark, stretch: 6, c: [2.8, 0.5, 0.2], r: 3, vy: rnd(60, 180), life: 0.35 });
  },
  too_angry(e, s, u, b, { y, top, often, now }) {
    s.mark(D.ring, u.px, u.py, 62, [2.2, 0.3, 0.1], 0.8, { x: 9, y: 3.5, z: 0.5, add: 0.7 });
    s.lamp(u.px, u.py, 280, [2.2, 0.35, 0.12], 0.9 + 0.2 * sin(now * 9));
    if (often(20)) for (const o of [1, -1]) e.bit(u.px - sin(u.angle) * 12 * o, y + top * 0.92, u.py + cos(u.angle) * 12 * o, { kind: P.smoke, c: [0.95, 0.9, 0.88], a: 0.5, r: 8, vx: -sin(u.angle) * 70 * o, vz: cos(u.angle) * 70 * o, vy: 60, life: 0.6, grow: 26, add: 0.1 });
  },
  curtain_call(e, s, u) {
    s.mark(D.ring, u.px, u.py, 675, [0.6, 0.9, 1.9], 0.6, { x: 64, y: 3.5, z: 0.06, add: 0.6 });
    s.lamp(u.px, u.py, 420, MOON, 1);
  },
  pep_pie(e, s, u, b, { y, top, often }) { if (often(4)) e.bit(u.px + rnd(-20, 20), y + rnd(10, top), u.py + rnd(-20, 20), { kind: P.star, c: random() < 0.5 ? [2, 0.9, 1.2] : [2, 1.6, 0.6], r: rnd(4, 8), vy: 46, life: 0.7 }); },
  brine_jet(e, s, u, b, { y, top, often }) { if (often(9)) e.bit(u.px + rnd(-20, 20), y + rnd(20, top * 0.8), u.py + rnd(-20, 20), { kind: P.flake, c: [0.5, 0.85, 1.05], r: rnd(2, 4), g: 420, life: 0.6, add: 0.2 }); },
  bright_flare(e, s, u, b, { y, top, now }) { s.dot(u.px, y + top + 6, u.py, 20 + 4 * sin(now * 16), [2.4, 2, 1], 0.9, P.flare, { seed: 0.3, turn: now * 2 }); },
};

export const AURAS3 = { body: BODY, buff: BUFF };

/** What an effect does to the colour of a body: tint and light around the edges, each [r, g, b, how much]. */
export const BUFF_LOOK = {
  dormancy: { tint: [0.5, 1.25, 1.1, 0.4], rim: [0.3, 1.5, 1.25, 0.7] }, sticky_stew: { tint: [0.75, 0.36, 0.1, 0.34] }, treacle: { tint: [1.1, 0.55, 0.1, 0.32] }, ink_cloud: { tint: [0.14, 0.09, 0.34, 0.6] },
  'hot_wax:burn': { tint: [1.25, 0.95, 0.6, 0.34] }, hot_wax: { tint: [1.2, 1, 0.7, 0.62] }, poison_darts: { tint: [0.6, 1.2, 0.2, 0.26] }, deep_thorn: { tint: [1.3, 0.35, 0.85, 0.3] }, brine_jet: { tint: [0.45, 0.8, 1.05, 0.3] },
  frenzy: { rim: [2, 0.35, 0.12, 0.7] }, too_angry: { rim: [2.6, 0.3, 0.08, 1.1], tint: [1.5, 0.4, 0.25, 0.22] },
};

// --- one entry per effect of the server ----------------------------------------------------------------------------------

/** Follow a unit for a while: draw(sparks, k, now, unit). */
const follow = (e, id, dur, draw) => e.show3(dur, (s, k, now) => { const u = e.unit(id); if (u) draw(s, k, now, u); });
/** Something flies in an arc from one point to another. */
const arc = (a, b, h, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 4 * h * k * (1 - k), lerp(a[2], b[2], k)];

export const ORIGINAL_FX3 = {
  leap(e, x, z, p) {
    e.dust(x, z, 7, 20, 130);
    e.wave(x, z, 80, [0.9, 0.8, 0.6], 0.3, 0.6);
    setTimeout(() => { e.dust(p.x, p.y, 9, 24, 160); e.wave(p.x, p.y, 100, [0.9, 0.8, 0.6], 0.35, 0.7); }, p.d * 1000);
    play(e, 'leap', x, z);
  },
  bury(e, x, z) {
    e.dust(x, z, 8, 16, 90, '#7a5d40');
    e.chips(x, e.ground(x, z) + 10, z, 9, 230, '#6a4f34', 4);
    play(e, 'dig', x, z);
  },
  fuse(e, x, z, p) {
    e.show3(p.d, (s, k) => s.mark(D.area, x, z, p.r, mixHeat(k), 0.6 + 0.4 * k, { t: k, add: 0.6 }));
    play(e, 'fuse', x, z);
  },
  potblast(e, x, z, p) {
    const y = e.ground(x, z);
    const big = p.big ?? 0;
    const q = big === 2 ? 1.7 : big ? 0.9 : 1;
    e.flash(x, y + 50, z, p.r * 0.85, [3.4, 1.9, 0.7], 0.3);
    e.wave(x, z, p.r, [2.8, 1, 0.25], 0.5, 1, 0.14);
    e.light(x, z, p.r * 3, [3.2, 1.4, 0.4], 0.6);
    e.show3(4.5, (s, k) => s.mark(D.scorch, x, z, p.r * 0.62, [0.02, 0.012, 0.01], 0.9 * min(1, (1 - k) * 2.4), { seed: (x * 0.017) % 1, add: 0 }));
    if (big !== 1) e.show3(0.5, (s, k) => s.ribbon([[x, y - 10, z], [x, y + 260 * q, z], [x, y + 460 * q, z]], (u) => p.r * 0.3 * (1 - k * 0.6) * (1 - u * 0.4), [2.8, 1, 0.22], (u) => (1 - u) * (1 - k), R.stream));
    for (let i = 0; i < 34 * q; i++) {
      const [px, pz] = spot(p.r * 0.7);
      const d = 1 - hypot(px, pz) / p.r;
      e.bit(x + px * 0.5, y + rnd(5, 40), z + pz * 0.5, { kind: P.flame, turn: 0, c: random() < 0.4 ? EMBER : FIRE, r: rnd(18, 46) * (0.6 + d), vx: px * 1.5, vz: pz * 1.5, vy: rnd(90, 460) * (0.4 + d), life: rnd(0.35, 0.85), drag: 1.9 });
    }
    for (let i = 0; i < 12 * q; i++) { const [px, pz] = spot(p.r * 0.5); e.bit(x + px, y + rnd(30, 90), z + pz, { kind: P.smoke, c: big === 1 ? [0.6, 0.57, 0.54] : [0.13, 0.1, 0.09], a: 0.55, r: rnd(30, 60), vx: px, vz: pz, vy: rnd(60, 170), life: rnd(1, 1.9), drag: 1, grow: 40, add: 0 }); }
    if (big !== 1) e.chips(x, y + 30, z, 14 * q, 520, '#c8743a', 6);
    e.chips(x, y + 10, z, 10 * q, 420, '#5d452f', 6);
    e.embers(x, y + 30, z, 26 * q, 620);
    e.g.shake(big === 2 ? 14 : 7);
    play(e, big === 2 ? 'bigblast' : 'potblast', x, z);
  },
  lob(e, x, z, p) {
    const u = e.unit(p.u);
    const a = u ? e.tipOf(u) : [x, e.ground(x, z) + 70, z];
    const b = [p.x, e.ground(p.x, p.y) + 6, p.y];
    const ink = p.k === 'ink';
    const c = ink ? [0.18, 0.1, 0.42] : [0.75, 0.3, 0.05];
    e.show3(p.d, (s, k) => {
      const at = arc(a, b, ink ? 50 : 170, k);
      s.dot(...at, ink ? 26 : 23, c, 1, P.flake, { add: 0 });
      s.dot(...at, 42, ink ? [0.4, 0.25, 1.1] : [1.5, 0.7, 0.14], 0.4, P.glow);
      s.ribbon(Array.from({ length: 6 }, (_, i) => arc(a, b, ink ? 50 : 170, max(0, k - i * 0.045))), (q) => 16 * (1 - q), c, (q) => (1 - q) * 0.8, R.beam);
      if (random() < 0.5) e.bit(...at, { kind: P.flake, c, r: 4, g: 500, life: 0.5, add: 0 });
    });
  },
  stew(e, x, z, p) {
    const y = e.ground(x, z);
    e.show3(p.d + 0.7, (s, k) => {
      const a = min(1, (1 - k) * 4);
      s.mark(D.splat, x, z, p.r * 1.15, STEW, a, { seed: (x * 0.031) % 1, add: 0 });
      s.mark(D.splat, x, z, p.r * 0.72, [0.6, 0.27, 0.05], a * 0.85, { seed: (z * 0.027) % 1, add: 0, turn: 1 });
      s.mark(D.ring, x, z, p.r, [1.3, 0.6, 0.12], a * 0.5, { y: 3, add: 0.5 });
      if (random() < 0.35) { const [px, pz] = spot(p.r * 0.75); e.bit(x + px, y + 4, z + pz, { kind: P.ring, c: [1, 0.5, 0.1], a: 0.8, r: rnd(4, 9), vy: 14, life: 0.5, add: 0.1 }); }
    });
    e.spray(x, y + 12, z, 42, p.r * 1.7, { kind: P.flake, c: [0.6, 0.25, 0.04], r: 7, life: 0.6, g: 700, add: 0 }, 1);
    e.light(x, z, p.r * 1.4, [1.6, 0.7, 0.15], 0.35);
    play(e, 'splat', x, z);
  },
  boil(e, x, z, p) {
    const y = e.ground(x, z);
    e.flash(x, y + 40, z, 150, [3, 1.7, 0.7], 0.2);
    for (let i = 0; i < 16; i++) { const a = random() * TAU; e.bit(x, y + 14, z, { kind: P.smoke, c: [0.85, 0.82, 0.78], a: 0.6, r: rnd(18, 34), vx: cos(a) * rnd(60, 240), vz: sin(a) * rnd(60, 240), vy: rnd(10, 90), life: rnd(0.7, 1.3), drag: 2.2, grow: 40, add: 0.05 }); }
    follow(e, p.u, 0.7, (s, k, now, u) => {
      if (!u.hop) return;
      const at = e.unitMid(u, 0.35);
      for (let i = 0; i < 3; i++) e.bit(at[0] + rnd(-9, 9), at[1] - 6, at[2] + rnd(-9, 9), { kind: P.flame, turn: 0, c: random() < 0.4 ? EMBER : FIRE, r: rnd(12, 22), vy: -rnd(120, 260), life: 0.35 });
      e.bit(...at, { kind: P.smoke, c: [0.8, 0.77, 0.72], a: 0.5, r: 16, vy: -40, life: 0.9, grow: 40, add: 0 });
      s.lamp(u.px, u.py, 300, [2.4, 1, 0.3], 1);
    });
    play(e, 'boil', x, z);
  },
  spores(e, x, z, p) {
    const y = e.ground(x, z);
    e.wave(x, z, p.r, [1, 0.5, 1.9], p.r / 1000, 1, 0.2);
    e.wave(x, z, p.r * 0.94, [0.3, 1.5, 1.2], p.r / 900, 0.9, 0.1);
    e.light(x, z, p.r * 1.5, [0.9, 0.5, 1.7], 0.6);
    for (let i = 0; i < 70; i++) { const a = random() * TAU; const v = p.r * rnd(1.3, 2.6); e.bit(x + cos(a) * 26, y + rnd(6, 50), z + sin(a) * 26, { kind: random() < 0.35 ? P.smoke : P.glow, c: random() < 0.5 ? VIOLET : TEAL, a: 0.7, r: rnd(4, 10), vx: cos(a) * v, vz: sin(a) * v, vy: rnd(0, 60), life: rnd(0.6, 1), drag: 2.3, grow: 8, add: 0.6 }); }
    const caps = Array.from({ length: 13 }, (_, i) => { const a = i * 0.483 + rnd(-0.2, 0.2); const r = p.r * rnd(0.45, 0.95); return [x + cos(a) * r, z + sin(a) * r, r / 1000, rnd(0.5, 1), a]; });
    e.show3(1.5, (s, k) => { for (const [px, pz, d, h, a] of caps) { const g = out3(clamp((k * 1.5 - d) / 0.18)) * clamp((1 - k) * 5); if (g > 0.02) s.thing('fx_shroom', put(px, e.ground(px, pz) - 2, pz, a, 0, 0, h * g + 0.01), [1, 1, 1], 1.6); } });
    play(e, 'spores', x, z);
  },
  dormant(e, x, z) {
    e.wave(x, z, 200, [0.3, 1.3, 1.1], 0.6);
    e.spray(x, e.ground(x, z) + 50, z, 24, 170, { kind: P.glow, c: TEAL, r: 6, life: 1.2, drag: 1.2 });
    play(e, 'dormant', x, z);
  },
  roots(e, x, z, p) {
    follow(e, p.u, p.d, (s, k, now, u) => {
      const y = e.ground(u.px, u.py);
      const g = out3(min(1, k * 3));
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + p.u;
        s.ribbon(Array.from({ length: 8 }, (_, j) => { const q = (j / 7) * g; return [u.px + cos(a + q * 3) * 46 * (1 - q * 0.5), y - 4 + q * 92, u.py + sin(a + q * 3) * 46 * (1 - q * 0.5)]; }), (q) => 9 * (1 - q * 0.8), [0.3, 0.17, 0.1], 1, R.solid);
      }
      s.mark(D.cracks, u.px, u.py, 120, [1.3, 0.25, 1.6], 0.9, { x: 9, y: 0.4 + k * 0.6, t: g, seed: 0.4 });
      s.lamp(u.px, u.py, 240, [1.1, 0.25, 1.4], 0.5 + k);
      if (random() < 0.4) { const [px, pz] = spot(60); e.bit(u.px + px, y + 4, u.py + pz, { kind: P.glow, c: [1.3, 0.3, 1.7], r: rnd(4, 8), vy: rnd(30, 90), life: 0.8, drag: 0.4 }); }
    });
    e.dust(x, z, 8, 30, 120, '#5d4a38');
    play(e, 'roots', x, z);
  },
  grave(e, x, z) {
    const y = e.ground(x, z);
    e.flash(x, y + 40, z, 170, [2.2, 0.5, 2.6], 0.3);
    e.wave(x, z, 230, [1.7, 0.35, 2.2], 0.6);
    e.light(x, z, 460, [1.7, 0.4, 2.2], 0.6);
    const n = 9;
    e.show3(1.1, (s, k) => {
      const g = k < 0.2 ? out3(k / 0.2) : 1 - ((k - 0.2) / 0.8) ** 2;
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const r = 52 * (1 - 0.6 * min(1, k * 4)); s.thing('fx_spike', put(x + cos(a) * r, y - 70 * (1 - g), z + sin(a) * r, a, -0.5 * sin(a), 0.5 * cos(a), 0.62, 0.9 * g + 0.02), [0.55, 0.36, 0.5]); }
      s.mark(D.cracks, x, z, 170, [1.8, 0.35, 2.3], min(1, (1 - k) * 2), { x: 11, y: 1 - k, t: 1, seed: 0.4 });
    });
    for (let i = 0; i < 26; i++) { const a = random() * TAU; const r = rnd(80, 150); e.bit(x + cos(a) * r, y + rnd(30, 150), z + sin(a) * r, { kind: P.glow, c: [1.4, 0.4, 1.9], r: rnd(5, 11), vx: -cos(a) * r * 2, vz: -sin(a) * r * 2, vy: -rnd(60, 160), life: 0.6, drag: 0.3 }); }
    e.dust(x, z, 14, 40, 170, '#5d4a38');
    play(e, 'grave', x, z);
  },
  crackle(e, x, z, p) {
    const y = e.ground(x, z);
    const colors = [[3, 0.6, 0.25], [3, 2, 0.5], [0.5, 2.6, 0.7], [0.6, 1.3, 3], [2.6, 0.6, 2.4]];
    for (let i = 0; i < 9; i++) setTimeout(() => {
      const [px, pz] = spot(p.r * 0.6);
      const c = colors[Math.floor(random() * colors.length)];
      const at = [x + px, y + rnd(26, 110), z + pz];
      e.flash(...at, rnd(38, 74), c, 0.14);
      e.light(at[0], at[2], 190, c, 0.14);
      e.spray(...at, 9, 270, { kind: P.spark, stretch: 5, c, r: 3, life: 0.42, g: 320 });
    }, i * 52);
    e.wave(x, z, p.r, [2.6, 1.2, 0.4], 0.4);
    for (let i = 0; i < 5; i++) e.puff(x + rnd(-40, 40), z + rnd(-40, 40), y + 40, { c: '#b8aca0', r: 22, vh: 50, a: 0.4 });
    play(e, 'crackers', x, z);
  },
  treacle(e, x, z, p) {
    const y = e.ground(x, z);
    e.show3(2.6, (s, k) => { const a = min(1, (1 - k) * 2.5); s.mark(D.splat, x, z, p.r * 1.1, [0.62, 0.24, 0.02], a, { seed: (x * 0.023) % 1, add: 0.05 }); s.mark(D.splat, x, z, p.r * 0.6, [1.2, 0.55, 0.06], a * 0.8, { seed: (z * 0.021) % 1, add: 0.1, turn: 2 }); });
    e.wave(x, z, p.r, [2, 1, 0.2], 0.45);
    e.spray(x, y + 20, z, 36, p.r * 1.9, { kind: P.flake, c: [0.95, 0.4, 0.03], r: 7, life: 0.6, g: 700, add: 0.15 }, 1);
    e.chips(x, y + 20, z, 9, 330, '#b06a3a', 5);
    for (let i = 0; i < 7; i++) { const [px, pz] = spot(p.r * 0.7); e.flame(x + px, z + pz, y + 10, 15); }
    e.light(x, z, p.r * 2, [2, 0.9, 0.2], 0.5);
    play(e, 'treacle', x, z);
  },
  pie(e, x, z, p) {
    const [a, b] = [e.unit(p.a), e.unit(p.u)];
    if (!b) return;
    const own = p.a === p.u;
    const from = a ? e.unitMid(a, own ? 1.6 : 0.75) : [x, e.ground(x, z) + 90, z];
    e.show3(0.34, (s, k, now) => { const u = e.unit(p.u) ?? b; const at = arc(from, e.unitMid(u, 0.85), own ? 0 : 110, k); s.thing('fx_pie', put(...at, now * 7, now * 5, 0, 1.5 - k * 0.4), [1, 1, 1], 1.2); });
    setTimeout(() => {
      const u = e.unit(p.u) ?? b;
      const m = e.unitMid(u, 0.8);
      e.spray(...m, 16, 170, { kind: P.flake, c: [0.85, 0.5, 0.18], r: 4, life: 0.5, g: 500, add: 0 }, 0.8);
      e.spray(...m, 14, 200, { kind: P.star, c: [2.2, 1.2, 1.1], r: 9, life: 0.8 });
      e.wave(u.px, u.py, 110, [2, 1.3, 0.6], 0.45);
      play(e, 'munch', u.px, u.py);
    }, 340);
  },
  lucky(e, x, z, p) {
    follow(e, p.u, 1.3, (s, k, now, u) => {
      const top = e.unitMid(u, 1)[1] + 74; // above name and health
      for (let i = 0; i < p.n; i++) {
        const o = (i - (p.n - 1) / 2) * 44;
        const h = 60 * Math.abs(sin(min(1, k * 1.6) * PI * 2)) * (1 - min(1, k * 1.6));
        const spin = (1 - min(1, k * 1.6)) * 14;
        s.thing('fx_die', put(u.px + o, top + 14 + h, u.py, spin * 0.8 + 0.4, spin + 0.5, spin * 0.6, 1.15 * min(1, (1 - k) * 5)), [1, 1, 1], 1.3);
      }
      s.lamp(u.px, u.py, 260, GOLD, 1 - k);
    });
    const u = e.unit(p.u);
    if (u) e.text(u.px, u.py, `x${p.n}`, ['', '', '#ffd24a', '#ff9a3a', '#ff5ad0'][p.n] ?? '#ffd24a', 30 + p.n * 4, { life: 1.4, pop: 1, high: 215 });
    e.wave(x, z, 150, GOLD, 0.6);
    play(e, 'dice', x, z);
  },
  spark(e, x, z, p) {
    e.show3(0.34, (s, k, now) => {
      const [a, b] = [e.unit(p.a), e.unit(p.b)];
      const to = b ? e.unitMid(b, 0.55) : [x, e.ground(x, z) + 60, z];
      const from = a ? (a.type === 'straw' ? e.tipOf(a) : e.unitMid(a, 0.55)) : to;
      lightning(s, from, to, BLUE, 6 * (1 - k) + 1, 1 - k, now + p.b);
      s.dot(...to, 80 * (1 - k * 0.4), BLUE, (1 - k) * 0.9, P.flare, { seed: (now * 5) % 1 });
      s.lamp(to[0], to[2], 300, BLUE, 1 - k);
    });
    const b = e.unit(p.b);
    if (b) e.embers(...e.unitMid(b, 0.55), 8, 300, '#8fdcff');
    play(e, 'spark', x, z);
  },
  needle(e, x, z, p) {
    const y = e.ground(x, z);
    const q = p.big ? 1.6 : 1;
    const top = [x + rnd(-80, 80), y + 1100, z - rnd(60, 200)];
    e.show3(0.42, (s, k, now) => {
      const u = e.unit(p.u);
      const to = u ? [u.px, y + 10, u.py] : [x, y + 10, z];
      lightning(s, top, to, BLUE, 10 * q * (1 - k) + 1, 1 - k * k, now);
      s.dot(to[0], to[1] + 26, to[2], 150 * q * (1 - k * 0.4), BLUE, (1 - k) * 1.1, P.flare, { seed: (now * 6) % 1 });
      s.lamp(to[0], to[2], 520 * q, [1.4, 2.4, 3.6], (1 - k) * 1.5);
    });
    e.wave(x, z, 130 * q, BLUE, 0.4);
    e.spray(x, y + 20, z, 24 * q, 430, { kind: P.spark, stretch: 6, c: [1.2, 2.2, 3.4], r: 4, life: 0.5, g: 300 }, 0.9);
    e.show3(3, (s, k) => s.mark(D.scorch, x, z, 60 * q, [0.02, 0.016, 0.02], 0.85 * min(1, (1 - k) * 2.4), { seed: (x * 0.013) % 1, add: 0 }));
    e.g.shake(p.big ? 7 : 3);
    play(e, p.big ? 'thunder' : 'needle', x, z);
  },
  static(e, x, z, p) {
    follow(e, p.u, 0.28, (s, k, now, u) => {
      const m = e.unitMid(u, 0.5);
      for (let i = 0; i < 2; i++) { const a = (i + Math.floor(now * 14)) * 2.4; lightning(s, [m[0] + cos(a) * 44, m[1] + 40, m[2] + sin(a) * 44], [m[0] - cos(a) * 40, m[1] - 40, m[2] - sin(a) * 40], [0.6, 1.7, 2.6], 3.4, 1 - k, now + i); }
      s.lamp(u.px, u.py, 170, [0.5, 1.4, 2.2], 1 - k);
    });
  },
  skycall(e, x, z, p) {
    const u = e.unit(p.u);
    const a = u ? e.tipOf(u) : [x, e.ground(x, z) + 160, z];
    e.show3(0.6, (s, k, now) => {
      lightning(s, a, [a[0] + 30, a[1] + 1000, a[2] - 120], BLUE, 13 * (1 - k) + 1, 1 - k, now);
      lightning(s, a, [a[0] - 160, a[1] + 800, a[2] - 60], BLUE, 6 * (1 - k) + 1, 1 - k, now + 3);
      s.dot(...a, 190 * (1 - k * 0.3), [1.4, 2.4, 3.4], 1 - k, P.flare, { seed: (now * 4) % 1 });
      s.lamp(x, z, 900, [1.2, 2.2, 3.4], (1 - k) * 1.4);
    });
    e.wave(x, z, 320, BLUE, 0.7);
    e.g.shake(6);
    play(e, 'skycall', x, z);
  },
  waxhit(e, x, z) {
    const y = e.ground(x, z);
    e.spray(x, y + 60, z, 26, 330, { kind: P.flake, c: WAX, r: 6, life: 0.6, g: 700, add: 0 }, 0.9);
    e.embers(x, y + 60, z, 14, 330);
    for (let i = 0; i < 7; i++) e.flame(x + rnd(-26, 26), z + rnd(-26, 26), y + rnd(10, 70), 18);
    e.show3(3, (s, k) => s.mark(D.splat, x, z, 74, [0.85, 0.7, 0.42], min(1, (1 - k) * 3), { seed: (x * 0.019) % 1, add: 0 }));
    e.wave(x, z, 120, [2.4, 1.5, 0.5], 0.4);
    e.light(x, z, 300, [2.4, 1.3, 0.4], 0.4);
    play(e, 'waxhit', x, z);
  },
  flare(e, x, z, p) {
    const u = e.unit(p.u);
    const h = u?.fig?.joint('hair2', [0, 0, 0]) ?? (u ? e.unitMid(u, 1.1) : [x, e.ground(x, z) + 150, z]);
    e.flash(...h, 230, [3, 2.2, 1], 0.32);
    e.light(h[0], h[2], 520, [3, 2.1, 0.9], 0.45);
    e.show3(0.4, (s, k) => s.ribbon([h, [h[0], h[1] + 170 * (1 - k), h[2]]], 30 * (1 - k), [3, 1.5, 0.4], (q) => (1 - q) * (1 - k), R.stream));
    for (let i = 0; i < 12; i++) e.bit(h[0] + rnd(-10, 10), h[1], h[2] + rnd(-10, 10), { kind: P.flame, turn: 0, c: random() < 0.5 ? EMBER : FIRE, r: rnd(14, 26), vx: rnd(-90, 90), vy: rnd(60, 200), vz: rnd(-90, 90), life: 0.45 });
    play(e, 'flare', x, z);
  },
  relight(e, x, z, p) {
    const y = e.ground(x, z);
    e.wave(x, z, p.r, [1.9, 0.8, 0.2], 0.9, 1, 0.1);
    e.show3(p.d, (s, k, now) => {
      s.mark(D.splat, x, z, 100, [0.85, 0.7, 0.42], min(1, k * 9), { seed: 0.31, add: 0 });
      s.mark(D.ring, x, z, p.r, [1.7, 0.8, 0.25], 0.5, { x: 48, y: 3, z: 0.05, add: 0.6 });
      s.mark(D.arc, x, z, 80, [2.4, 1.3, 0.4], 1, { t: k, add: 0.7 });
      const h = 18 + k * k * 70;
      s.dot(x, y + 14 + h * 0.5, z, h * (0.9 + 0.1 * sin(now * 22)), [2.6, 1.3, 0.4], 0.9, P.glow);
      s.lamp(x, z, 220 + k * 420, [2.6, 1.3, 0.4], 0.5 + k + 0.1 * sin(now * 19));
      if (random() < 0.3 + k) e.bit(x + rnd(-6, 6), y + 16, z + rnd(-6, 6), { kind: P.flame, turn: 0, c: random() < 0.5 ? EMBER : FIRE, r: 9 + k * 26, vy: 40 + k * 150, life: 0.45 });
    });
    setTimeout(() => {
      e.flash(x, y + 90, z, 330, [3, 2, 0.8], 0.4);
      e.wave(x, z, 260, [2.8, 1.5, 0.4], 0.6);
      e.light(x, z, 800, [3, 1.8, 0.6], 0.8);
      e.embers(x, y + 30, z, 40, 560);
      for (let i = 0; i < 30; i++) e.bit(x + rnd(-24, 24), y + rnd(0, 60), z + rnd(-24, 24), { kind: P.flame, turn: 0, c: random() < 0.4 ? EMBER : FIRE, r: rnd(18, 44), vy: rnd(160, 520), life: rnd(0.4, 0.9), drag: 1.2 });
      play(e, 'flare', x, z);
    }, p.d * 1000 - 60);
    play(e, 'relight', x, z);
  },
  splash(e, x, z, p) {
    const y = e.ground(x, z);
    water(e, x, y + 40, z, 40, 330);
    e.wave(x, z, p.r, [0.7, 1.3, 1.6], 0.45);
    e.light(x, z, 240, [0.4, 1, 1.4], 0.3);
    e.show3(2, (s, k) => s.mark(D.splat, x, z, 80, [0.1, 0.17, 0.2], min(1, (1 - k) * 2) * 0.6, { seed: (x * 0.029) % 1, add: 0.1 }));
    play(e, 'splash', x, z);
  },
  shake(e, x, z, p) {
    const u = e.unit(p.u);
    const m = u ? e.unitMid(u, 0.6) : [x, e.ground(x, z) + 80, z];
    water(e, ...m, 34, 380);
    e.chips(...m, 10, 340, '#ece5d3', 4);
    e.wave(x, z, 150, [0.9, 1.4, 1.5], 0.4);
    e.flash(...m, 150, [1.3, 1.7, 1.8], 0.22);
    play(e, 'rattle', x, z);
  },
  sweep(e, x, z, p) {
    follow(e, p.u, 0.32, (s, k, now, u) => {
      const y = e.ground(u.px, u.py);
      const a0 = u.angle + k * 7.4;
      for (const [h, r, w] of [[62, 0.86, 30], [44, 0.66, 20]]) s.ribbon(Array.from({ length: 18 }, (_, j) => { const a = a0 - (17 - j) * 0.2; return [u.px + cos(a) * p.r * r, y + h, u.py + sin(a) * p.r * r]; }), (q) => w * q, [2.2, 0.9, 0.45], (q) => q * (1 - k * 0.7), R.trail);
    });
    e.wave(x, z, p.r, [1.8, 0.8, 0.4], 0.35, 0.8);
    e.dust(x, z, 12, p.r * 0.8, 150);
    play(e, 'sweep', x, z);
  },
  tide(e, x, z, p) {
    const y = e.ground(x, z);
    const n = 30;
    e.show3(0.95, (s, k) => {
      // it comes in from outside, breaks over the crab and runs out again
      const f = k < 0.5 ? 1 - out3(k / 0.5) * 0.86 : 0.14 + out3((k - 0.5) / 0.5) * 0.86;
      const h = k < 0.5 ? 50 + 110 * (k / 0.5) : 120 * (1 - (k - 0.5) / 0.5);
      for (const [o, w, c, a] of [[1, 1, [0.12, 0.42, 0.55], 0.75], [0.96, 0.55, [0.35, 0.8, 0.95], 0.8], [0.93, 0.22, [1.2, 1.5, 1.6], 0.9]]) {
        s.ribbon(Array.from({ length: n + 1 }, (_, j) => { const q = (j / n) * TAU; const r = p.r * f * o * (1 + 0.03 * sin(q * 7 + k * 20)); const [px, pz] = [x + cos(q) * r, z + sin(q) * r]; return [px, e.ground(px, pz) + h * (0.5 + 0.5 * (1 - o) * 9), pz]; }), h * 0.55 * w, c, a * min(1, (1 - k) * 3), R.beam);
      }
      s.mark(D.wave, x, z, p.r, [0.5, 1.2, 1.5], 0.9 * (1 - k), { t: f, x: 0.3, add: 0.3 });
      s.mark(D.fumes, x, z, p.r * max(0.2, f), [0.12, 0.34, 0.42], 0.8 * (1 - k), { add: 0.1 });
      s.lamp(x, z, p.r * 1.3, [0.3, 0.9, 1.2], 1 - k);
      for (let i = 0; i < 5; i++) { const q = random() * TAU; const r = p.r * f; const v = k < 0.5 ? -900 : 700; const [px, pz] = [x + cos(q) * r, z + sin(q) * r]; e.bit(px, e.ground(px, pz) + rnd(10, h), pz, { kind: P.flake, c: FOAM, a: 0.8, r: rnd(3, 8), vx: cos(q) * v, vz: sin(q) * v, vy: rnd(60, 260), g: 600, life: 0.5, add: 0.25 }); }
    });
    setTimeout(() => {
      water(e, x, y + 30, z, 80, 620);
      e.show3(0.5, (s, k) => s.ribbon([[x, y, z], [x, y + 340 * out3(k), z]], 90 * (1 - k), [0.7, 1.4, 1.7], (q) => (1 - q) * (1 - k), R.stream));
      e.wave(x, z, p.r * 0.7, [0.8, 1.6, 1.9], 0.6);
      e.light(x, z, p.r * 1.4, [0.5, 1.4, 1.8], 0.5);
      e.g.shake(12);
      play(e, 'splash', x, z);
    }, 440);
    e.g.shake(5);
    play(e, 'tide', x, z);
  },
  tongue(e, x, z, p) {
    e.show3(p.d + 0.16, (s, k) => {
      const [a, b] = [e.unit(p.a), e.unit(p.b)];
      if (!a || !b) return;
      const from = a.fig?.joint('head', [0, 0, 0]) ?? e.unitMid(a, 0.8);
      const to = e.unitMid(b, 0.6);
      const g = min(1, k * 6);
      const pts = Array.from({ length: 9 }, (_, i) => { const q = (i / 8) * g; return [lerp(from[0], to[0], q), lerp(from[1], to[1], q) - sin(q * PI) * 14 * (1 - k), lerp(from[2], to[2], q)]; });
      s.ribbon(pts, 7, [0.95, 0.16, 0.26], 1, R.solid);
      s.dot(...pts.at(-1), 15, [0.95, 0.16, 0.26], 1, P.flake, { add: 0 });
    });
    e.dust(x, z, 5, 16, 100);
    play(e, 'tongue', x, z);
  },
  backstab(e, x, z, p) {
    const u = e.unit(p.u);
    const m = u ? e.unitMid(u, 0.55) : [x, e.ground(x, z) + 60, z];
    const a = e.unit(p.a);
    const w = a ? atan2(z - a.py, x - a.px) + PI / 2 : 0;
    e.show3(0.24, (s, k) => { for (const t of [1, -1]) s.ribbon([[m[0] - cos(w) * 62, m[1] - 44 * t, m[2] - sin(w) * 62], m, [m[0] + cos(w) * 62, m[1] + 44 * t, m[2] + sin(w) * 62]], (q) => 13 * sin(q * PI) * (1 - k), [1.6, 2.6, 0.8], 1 - k); });
    e.flash(...m, 84, [1.6, 2.4, 0.9], 0.16);
    play(e, 'stab', x, z);
  },
  fadeout(e, x, z) {
    const y = e.ground(x, z);
    const c = [[2, 0.6, 0.3], [2, 1.6, 0.3], [0.5, 1.9, 0.5], [0.3, 1.3, 2], [1.3, 0.5, 2]];
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; e.bit(x + cos(a) * 24, y + (i / 30) * 100, z + sin(a) * 24, { kind: P.star, c: c[i % 5], r: rnd(4, 8), vy: 24, life: 0.7, drag: 0.6 }); }
    play(e, 'fade', x, z);
  },
  thornhit(e, x, z, p) {
    const u = e.unit(p.u);
    const m = u ? e.unitMid(u, 0.55) : [x, e.ground(x, z) + 60, z];
    e.flash(...m, 150, [2.8, 0.6, 1.8], 0.25);
    e.wave(x, z, 150, PINK, 0.45);
    e.light(x, z, 300, PINK, 0.4);
    e.spray(...m, 22, 330, { kind: P.flake, c: [1.6, 0.15, 0.8], r: 4, life: 0.5, g: 500, add: 0.3 });
    e.spray(...m, 12, 240, { kind: P.leaf, c: [0.3, 0.75, 0.12], r: 6, life: 0.8, g: 260, spin: 7, add: 0 });
    play(e, 'thornhit', x, z);
  },
  eclipse(e, x, z, p) {
    follow(e, p.u, 1.2, (s, k, now, u) => {
      // the dark moon stands above her, with a bright edge
      const y = e.ground(u.px, u.py) + 330;
      const a = min(1, k * 5) * min(1, (1 - k) * 3);
      s.dot(u.px, y, u.py, 210, MOON, a * 0.9, P.glow);
      s.dot(u.px, y, u.py, 96, [2.2, 2.8, 4], a, P.ring);
      s.mark(D.circle, u.px, u.py, 190, MOON, a * 0.8, { x: 1.4, add: 0.55 });
      s.lamp(u.px, u.py, 620, MOON, a * 1.2);
    });
    e.wave(x, z, p.r, MOON, 0.8, 1, 0.1);
    play(e, 'eclipse', x, z);
  },
  moonbeam(e, x, z, p) {
    follow(e, p.u, 0.42, (s, k, now, u) => {
      const y = e.ground(u.px, u.py);
      const a = (1 - k) ** 1.4;
      const top = [u.px + 40, y + 1000, u.py - 130];
      s.ribbon([top, [u.px, y + 4, u.py]], 74 * (1 - k * 0.6), MOON, 0.7 * a, R.stream);
      s.ribbon([top, [u.px, y + 4, u.py]], 26 * (1 - k * 0.6), [3, 3.3, 3.8], a, R.stream);
      s.dot(u.px, y + 40, u.py, 130, MOON, a, P.flare, { seed: 0.4 });
      s.lamp(u.px, u.py, 420, MOON, a * 1.4);
    });
    e.wave(x, z, 130, MOON, 0.4);
    e.spray(x, e.ground(x, z) + 30, z, 16, 300, { kind: P.star, c: MOON, r: 8, life: 0.6 });
    play(e, 'moonbeam', x, z);
  },
};

/** Drops and foam in all directions. */
function water(e, x, y, z, n, v) {
  e.spray(x, y, z, n, v, { kind: P.flake, c: [0.55, 0.85, 1], a: 0.8, r: 5, life: 0.6, g: 800, add: 0.25 }, 1.1);
  e.spray(x, y, z, Math.round(n / 4), v * 0.5, { kind: P.smoke, c: linear('#cfe6ee'), a: 0.4, r: 18, life: 0.7, grow: 30, add: 0.1 }, 0.8);
}
