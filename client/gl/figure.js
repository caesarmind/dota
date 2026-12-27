// Brings figures to life. All movement is computed: walking from the distance covered, attacks from the
// timing the server sends, cloth and hair from speed and wind.
import { Pose, Skeleton, Solver } from './rig.js';

const { sin, cos, max, min, abs, PI } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const outBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

// --- how each kind of fighter stands, runs and strikes (degrees, see rig.js) ----------------------------------

const REST = { chest: [0, 0, 0], spine: [0, 0, 0] };

/**
 * idle, run: arms and weapon while standing and running. wind, hit: end of the backswing and moment of impact.
 * alt: a second strike, used every other time. left: the other hand holds the weapon too (point `grip` of the model).
 */
export const STANCES = {
  twohand: {
    left: 1, wide: 9,
    idle: { armR: [-18, 0, -20], foreR: [-62, 0, 0], weaponR: [16, 34, 0], chest: [3, -12, 0], head: [2, 10, 0] },
    run: { armR: [-4, 0, -26], foreR: [-52, 0, 0], weaponR: [28, 52, 0] },
    wind: { armR: [-158, 10, -24], foreR: [-46, 0, 0], weaponR: [-24, 0, 0], chest: [-10, -36, -6], spine: [-10, -14, 0], hips: [0, -10, 0], head: [6, 34, 0] },
    hit: { armR: [-52, 0, 14], foreR: [-8, 0, 0], weaponR: [44, 0, 0], chest: [22, 32, 4], spine: [20, 14, 0], hips: [8, 12, 0], head: [-18, -26, 0] },
    alt: { wind: { armR: [-70, 0, -74], foreR: [-34, 0, 0], weaponR: [20, 80, 0], chest: [0, -56, 0], spine: [2, -22, 0], head: [0, 58, 0] }, hit: { armR: [-82, 0, 38], foreR: [-12, 0, 0], weaponR: [60, -40, 0], chest: [8, 46, 0], spine: [8, 22, 0], head: [0, -44, 0] } },
  },
  katana: {
    left: 1, wide: 11,
    idle: { armR: [-16, 0, -16], foreR: [-34, 0, 0], weaponR: [62, 22, 0], chest: [4, -20, 0], head: [0, 18, 0] },
    run: { armR: [24, 0, -26], foreR: [-30, 0, 0], weaponR: [128, 16, 0], armL: [20, 0, 24], foreL: [-70, 0, 0] }, runFree: 1,
    wind: { armR: [-146, 0, -14], foreR: [-62, 0, 0], weaponR: [-30, 0, 0], chest: [-8, -30, 0], spine: [-6, -10, 0], head: [4, 28, 0] },
    hit: { armR: [-48, 0, 22], foreR: [-10, 0, 0], weaponR: [58, 0, 0], chest: [20, 34, 0], spine: [16, 14, 0], head: [-14, -28, 0] },
    alt: { wind: { armR: [-62, 0, 44], foreR: [-66, 0, 0], weaponR: [30, -70, 0], chest: [0, 44, 0], spine: [4, 20, 0], head: [0, -40, 0] }, hit: { armR: [-84, 0, -66], foreR: [-8, 0, 0], weaponR: [70, 40, 0], chest: [6, -40, 0], spine: [6, -20, 0], head: [0, 40, 0] } },
  },
  onehand: {
    wide: 7,
    idle: { armR: [-10, 0, -16], foreR: [-52, 0, 0], weaponR: [26, 14, 0], armL: [-6, 0, 16], foreL: [-46, 0, 0] },
    run: { foreR: [-60, 0, 0], weaponR: [30, 20, 0], foreL: [-62, 0, 0] }, swing: 0.7,
    wind: { armR: [-150, 0, -30], foreR: [-58, 0, 0], weaponR: [-10, 0, 0], armL: [-46, 0, 26], foreL: [-60, 0, 0], chest: [-6, -34, 0], spine: [-6, -12, 0], head: [4, 32, 0] },
    hit: { armR: [-50, 0, 22], foreR: [-6, 0, 0], weaponR: [48, 0, 0], armL: [30, 0, 28], foreL: [-50, 0, 0], chest: [18, 34, 0], spine: [16, 14, 0], head: [-14, -30, 0] },
    alt: { wind: { armR: [-64, 0, -84], foreR: [-40, 0, 0], weaponR: [30, 60, 0], chest: [0, -46, 0], spine: [2, -18, 0], head: [0, 48, 0] }, hit: { armR: [-80, 0, 40], foreR: [-10, 0, 0], weaponR: [70, -30, 0], chest: [8, 42, 0], spine: [8, 18, 0], head: [0, -40, 0] } },
  },
  dual: {
    wide: 10,
    idle: { armR: [-24, 0, -24], foreR: [-70, 0, 0], weaponR: [50, 40, 0], armL: [-10, 0, 26], foreL: [-62, 0, 0], weaponL: [56, -30, 0], chest: [10, -14, 0], spine: [8, 0, 0], head: [-12, 12, 0] },
    run: { armR: [40, 0, -30], foreR: [-26, 0, 0], weaponR: [120, 0, 0], armL: [40, 0, 30], foreL: [-26, 0, 0], weaponL: [120, 0, 0] }, swing: 0.25, lean: 14,
    wind: { armR: [-110, 0, -52], foreR: [-66, 0, 0], weaponR: [-10, 0, 0], armL: [-40, 0, 30], foreL: [-70, 0, 0], chest: [0, -42, 0], spine: [4, -14, 0], head: [-6, 44, 0] },
    hit: { armR: [-66, 0, 26], foreR: [-4, 0, 0], weaponR: [66, 0, 0], armL: [36, 0, 32], foreL: [-50, 0, 0], chest: [16, 40, 0], spine: [14, 16, 0], head: [-14, -36, 0] },
    alt: { wind: { armL: [-110, 0, 52], foreL: [-66, 0, 0], weaponL: [-10, 0, 0], armR: [-40, 0, -30], foreR: [-70, 0, 0], chest: [0, 42, 0], spine: [4, 14, 0], head: [-6, -44, 0] }, hit: { armL: [-66, 0, -26], foreL: [-4, 0, 0], weaponL: [66, 0, 0], armR: [36, 0, -32], foreR: [-50, 0, 0], chest: [16, -40, 0], spine: [14, -16, 0], head: [-14, 36, 0] } },
  },
  fists: {
    wide: 12,
    idle: { armR: [-8, 0, -24], foreR: [-40, 0, 0], armL: [-8, 0, 24], foreL: [-40, 0, 0], chest: [10, 0, 0], head: [-8, 0, 0] },
    run: { foreR: [-58, 0, 0], foreL: [-58, 0, 0] }, swing: 1,
    wind: { armR: [-128, 0, -44], foreR: [-62, 0, 0], armL: [-128, 0, 44], foreL: [-62, 0, 0], chest: [-14, 0, 0], spine: [-10, 0, 0], head: [10, 0, 0] },
    hit: { armR: [-46, 0, 10], foreR: [-10, 0, 0], armL: [-46, 0, -10], foreL: [-10, 0, 0], chest: [30, 0, 0], spine: [22, 0, 0], head: [-34, 0, 0] },
    alt: { wind: { armR: [20, 0, -58], foreR: [-90, 0, 0], armL: [-40, 0, 20], foreL: [-70, 0, 0], chest: [2, -48, 0], spine: [2, -16, 0], head: [0, 50, 0] }, hit: { armR: [-92, 0, 18], foreR: [-8, 0, 0], armL: [24, 0, 26], foreL: [-70, 0, 0], chest: [12, 44, 0], spine: [10, 16, 0], head: [-8, -46, 0] } },
  },
  bow: {
    wide: 9,
    idle: { armL: [-26, 0, 20], foreL: [-34, 0, 0], weaponL: [56, 0, 0], armR: [-6, 0, -14], foreR: [-40, 0, 0], chest: [0, -16, 0], head: [0, 14, 0] },
    run: { armL: [-20, 0, 26], foreL: [-50, 0, 0], weaponL: [70, 0, 0], foreR: [-66, 0, 0] }, swing: 0.4,
    wind: { armL: [-88, 0, 12], foreL: [-2, 0, 0], weaponL: [90, 0, 0], armR: [-86, 0, -50], foreR: [-118, 0, 0], chest: [0, -52, 0], spine: [0, -14, 0], hips: [0, -10, 0], head: [0, 66, 0] },
    hit: { armL: [-90, 0, 14], foreL: [-2, 0, 0], weaponL: [92, 0, 0], armR: [-66, 0, -78], foreR: [-96, 0, 0], chest: [-3, -56, 0], spine: [-2, -14, 0], hips: [0, -10, 0], head: [0, 68, 0] },
  },
  rifle: {
    left: 1, wide: 8,
    idle: { armR: [-6, 0, -26], foreR: [-78, 0, 0], weaponR: [52, 24, 0], chest: [4, -22, 0], head: [0, 18, 0] },
    run: { armR: [-4, 0, -26], foreR: [-70, 0, 0], weaponR: [36, 44, 0] },
    wind: { armR: [-38, 0, -44], foreR: [-94, 0, 0], weaponR: [132, 6, 0], chest: [4, -28, 0], spine: [6, -8, 0], head: [6, 30, -10] },
    hit: { armR: [-22, 0, -50], foreR: [-104, 0, 0], weaponR: [118, 6, 0], chest: [-8, -36, 0], spine: [-8, -10, 0], head: [0, 34, -8] },
  },
  /** A blowpipe: carried across the body, put to the lips to shoot. */
  pipe: {
    left: 1, wide: 7,
    idle: { armR: [-12, 0, -24], foreR: [-74, 0, 0], weaponR: [44, 34, 0], chest: [2, -16, 0], head: [0, 14, 0] },
    run: { armR: [-6, 0, -26], foreR: [-66, 0, 0], weaponR: [34, 46, 0] },
    wind: { armR: [-85, 27, 42], foreR: [-69, 0, 0], weaponR: [133, -8, -7], chest: [2, -26, 0], spine: [2, -8, 0], hips: [0, -6, 0], head: [2, 38, 0] },
    hit: { armR: [-85, 27, 42], foreR: [-69, 0, 0], weaponR: [131, -8, -7], chest: [10, -28, 0], spine: [6, -8, 0], hips: [0, -6, 0], head: [8, 38, 0] },
  },
  /** Boxing: guard up, left and right in turn. */
  brawl: {
    wide: 12,
    idle: { armR: [-30, 0, -20], foreR: [-86, 0, 0], armL: [-44, 0, 18], foreL: [-78, 0, 0], chest: [12, -14, 0], spine: [6, 0, 0], head: [-12, 12, 0] },
    run: { armR: [-8, 0, -24], foreR: [-66, 0, 0], armL: [-8, 0, 24], foreL: [-66, 0, 0] }, swing: 0.9, lean: 15,
    wind: { armR: [28, 0, -44], foreR: [-116, 0, 0], armL: [-62, 0, 16], foreL: [-84, 0, 0], chest: [6, -48, 0], spine: [4, -16, 0], hips: [0, -10, 0], head: [-6, 56, 0] },
    hit: { armR: [-94, 0, 14], foreR: [-6, 0, 0], armL: [-14, 0, 26], foreL: [-104, 0, 0], chest: [20, 42, 0], spine: [14, 18, 0], hips: [4, 12, 0], head: [-22, -52, 0] },
    alt: { wind: { armL: [28, 0, 44], foreL: [-116, 0, 0], armR: [-62, 0, -16], foreR: [-84, 0, 0], chest: [6, 48, 0], spine: [4, 16, 0], hips: [0, 10, 0], head: [-6, -56, 0] }, hit: { armL: [-94, 0, -14], foreL: [-6, 0, 0], armR: [-14, 0, -26], foreR: [-104, 0, 0], chest: [20, -42, 0], spine: [14, -18, 0], hips: [4, -12, 0], head: [-22, 52, 0] } },
  },
  /** Rings, thrown from the hip like a discus, with either hand. */
  toss: {
    wide: 6,
    idle: { armR: [-24, 0, -30], foreR: [-76, 0, 0], weaponR: [36, 0, 0], armL: [-24, 0, 30], foreL: [-76, 0, 0], weaponL: [36, 0, 0] },
    run: { armR: [34, 0, -36], foreR: [-30, 0, 0], armL: [34, 0, 36], foreL: [-30, 0, 0] }, swing: 0.3, lean: 13,
    wind: { armR: [-46, 0, 44], foreR: [-96, 0, 0], weaponR: [40, 0, 0], armL: [16, 0, 40], foreL: [-40, 0, 0], chest: [6, 44, 0], spine: [6, 14, 0], hips: [0, 8, 0], head: [-4, -48, 0] },
    hit: { armR: [-88, 0, -40], foreR: [-4, 0, 0], weaponR: [86, 0, 0], armL: [24, 0, 30], foreL: [-70, 0, 0], chest: [8, -38, 0], spine: [6, -12, 0], hips: [0, -8, 0], head: [-6, 42, 0] },
    alt: { wind: { armL: [-46, 0, -44], foreL: [-96, 0, 0], weaponL: [40, 0, 0], armR: [16, 0, -40], foreR: [-40, 0, 0], chest: [6, -44, 0], spine: [6, -14, 0], hips: [0, -8, 0], head: [-4, 48, 0] }, hit: { armL: [-88, 0, 40], foreL: [-4, 0, 0], weaponL: [86, 0, 0], armR: [24, 0, -30], foreR: [-70, 0, 0], chest: [8, 38, 0], spine: [6, 12, 0], hips: [0, 8, 0], head: [-6, -42, 0] } },
  },
  staff: {
    wide: 5,
    idle: { armR: [-26, 0, -22], foreR: [-58, 0, 0], weaponR: [-4, 0, 0], armL: [-4, 0, 14], foreL: [-34, 0, 0] },
    run: { armR: [-10, 0, -24], foreR: [-64, 0, 0], weaponR: [24, 10, 0], foreL: [-54, 0, 0] }, swing: 0.5,
    wind: { armR: [-60, 0, -52], foreR: [-86, 0, 0], weaponR: [10, 0, 0], armL: [-34, 0, 20], foreL: [-60, 0, 0], chest: [-6, -30, 0], spine: [-6, -8, 0], head: [0, 28, 0] },
    hit: { armR: [-98, 0, 6], foreR: [-8, 0, 0], weaponR: [44, 0, 0], armL: [20, 0, 24], foreL: [-40, 0, 0], chest: [12, 28, 0], spine: [10, 10, 0], head: [-8, -26, 0] },
  },
  magic: {
    wide: 6,
    idle: { armR: [-22, 0, -24], foreR: [-64, 0, 0], handR: [-10, 0, 0], armL: [-22, 0, 24], foreL: [-64, 0, 0], handL: [-10, 0, 0] },
    run: { armR: [30, 0, -34], foreR: [-34, 0, 0], armL: [30, 0, 34], foreL: [-34, 0, 0] }, swing: 0.3,
    wind: { armR: [-40, 0, -60], foreR: [-104, 0, 0], armL: [-60, 0, 14], foreL: [-40, 0, 0], chest: [-6, -38, 0], spine: [-4, -10, 0], head: [2, 38, 0] },
    hit: { armR: [-96, 0, 6], foreR: [-4, 0, 0], armL: [10, 0, 34], foreL: [-60, 0, 0], chest: [10, 34, 0], spine: [8, 12, 0], head: [-6, -34, 0] },
    alt: { wind: { armL: [-40, 0, 60], foreL: [-104, 0, 0], armR: [-60, 0, -14], foreR: [-40, 0, 0], chest: [-6, 38, 0], spine: [-4, 10, 0], head: [2, -38, 0] }, hit: { armL: [-96, 0, -6], foreL: [-4, 0, 0], armR: [10, 0, -34], foreR: [-60, 0, 0], chest: [10, -34, 0], spine: [8, -12, 0], head: [-6, 34, 0] } },
  },
};

/** Gestures for spells: k runs from 0 to 1. */
const CASTS = {
  /** Throw or push something forward. */
  throw: (p, k) => {
    const w = smooth(clamp(k / 0.55));
    const h = smooth(clamp((k - 0.55) / 0.2));
    p.toward({ armL: [-30, 0, 66], foreL: [-96, 0, 0], chest: [-6, 40, 0], spine: [-6, 12, 0], head: [0, -38, 0] }, w * (1 - h));
    p.toward({ armL: [-96, 0, -4], foreL: [-4, 0, 0], handL: [-30, 0, 0], chest: [12, -34, 0], spine: [10, -12, 0], head: [-8, 32, 0] }, h);
  },
  raise: (p, k) => {
    const w = smooth(clamp(k / 0.5));
    p.toward({ armL: [-142, 0, 30], foreL: [-28, 0, 0], armR: [-142, 0, -30], foreR: [-28, 0, 0], chest: [-12, 0, 0], spine: [-8, 0, 0], head: [-16, 0, 0] }, w);
    p.shift('hips', 0, 4 * w, 0);
  },
  slam: (p, k) => {
    const w = smooth(clamp(k / 0.5));
    const h = outBack(clamp((k - 0.5) / 0.25));
    const u = k < 0.5 ? w : 0;
    p.toward({ armL: [-160, 0, 20], foreL: [-40, 0, 0], armR: [-160, 0, -20], foreR: [-40, 0, 0], weaponR: [-20, 0, 0], chest: [-16, 0, 0], spine: [-12, 0, 0] }, u);
    p.shift('hips', 0, 14 * u, 0);
    if (k >= 0.5) {
      p.toward({ armL: [-40, 0, 4], foreL: [-6, 0, 0], armR: [-40, 0, -4], foreR: [-6, 0, 0], weaponR: [-22, 0, 0], chest: [36, 0, 0], spine: [28, 0, 0], head: [-30, 0, 0], legL: [-58, 0, 12], legR: [-58, 0, -12], shinL: [84, 0, 0], shinR: [84, 0, 0], footL: [-26, 0, 0], footR: [-26, 0, 0] }, clamp(h, 0, 1.1));
      p.shift('hips', 0, -17 * h, 0);
    }
  },
  shout: (p, k) => {
    const w = smooth(clamp(k / 0.35));
    const q = sin(k * 60) * 1.5 * w;
    p.toward({ armL: [26, 0, 54], foreL: [-66, 0, 0], armR: [26, 0, -54], foreR: [-66, 0, 0], chest: [-16, q, 0], spine: [-10, 0, 0], head: [-14, q, 0], jaw: [26, 0, 0] }, w);
  },
  point: (p, k) => {
    const w = smooth(clamp(k / 0.5));
    p.toward({ armR: [-94, 0, 2], foreR: [-2, 0, 0], armL: [16, 0, 30], foreL: [-50, 0, 0], chest: [4, 34, 0], spine: [4, 12, 0], head: [-2, -36, 0] }, w);
  },
  /** The same with the left hand. */
  claw: (p, k) => {
    const w = smooth(clamp(k / 0.5));
    p.toward({ armL: [-94, 0, -2], foreL: [-2, 0, 0], armR: [6, 0, -26], chest: [4, -34, 0], spine: [4, -12, 0], head: [-2, 36, 0] }, w);
  },
  /** Lean back, then spit something out. */
  spit: (p, k) => {
    const w = smooth(clamp(k / 0.55));
    const h = outBack(clamp((k - 0.55) / 0.3));
    p.toward({ chest: [-20, 0, 0], spine: [-14, 0, 0], head: [-26, 0, 0], armL: [30, 0, 40], foreL: [-60, 0, 0], armR: [30, 0, -40], foreR: [-60, 0, 0] }, w * (1 - clamp(h)));
    p.toward({ chest: [28, 0, 0], spine: [20, 0, 0], head: [-30, 0, 0], jaw: [34, 0, 0], armL: [44, 0, 34], armR: [44, 0, -34] }, clamp(h, 0, 1.1));
  },
  /** Once around with the arms stretched out. */
  spin: (p, k) => {
    p.toward({ armL: [-78, 0, 66], foreL: [-6, 0, 0], armR: [-78, 0, -66], foreR: [-6, 0, 0], chest: [14, 0, 0], spine: [10, 0, 0], head: [-16, 0, 0] }, smooth(clamp(k / 0.25)));
    p.add('root', 0, -38 * smooth(clamp(k / 0.25)) + 398 * smooth(clamp((k - 0.25) / 0.75)), 0);
  },
  weave: (p, k, t) => {
    const w = smooth(clamp(k / 0.3));
    p.toward({ armL: [-104 + sin(t * 5) * 10, 0, 34 + cos(t * 5) * 16], foreL: [-44, 0, 0], armR: [-104 + cos(t * 5) * 10, 0, -34 - sin(t * 5) * 16], foreR: [-44, 0, 0], chest: [-6, sin(t * 2.4) * 8, 0], head: [-12, 0, 0] }, w);
    p.shift('root', 0, w * (9 + sin(t * 2.6) * 4), 0);
    p.toward({ legL: [6, 0, 5], legR: [14, 0, -5], shinL: [16, 0, 0], shinR: [34, 0, 0], footL: [34, 0, 0], footR: [40, 0, 0] }, w);
  },
};
/** Which gesture goes with which ability; everything else uses 'raise'. */
export const GESTURE = {
  warlords_taunt: 'shout', blood_hunger: 'point', headsman: 'strike', chain_hook: 'throw', devour: 'bite', storm_hammer: 'throw', war_cry: 'shout', gods_might: 'shout', fissure: 'slam', titan_grip: 'shout',
  echo_slam: 'slam', healing_totem: 'throw', omnislash: 'strike', grapeshot: 'aim', assassinate: 'aim', shadow_dagger: 'throw', phantom_strike: 'strike', gust: 'throw', multishot: 'aim', frost_nova: 'raise', frostbite: 'point',
  blizzard: 'weave', flame_wave: 'throw', pillar_of_flame: 'raise', soulfire_bolt: 'point', bone_spikes: 'slam', hex: 'point', mana_leech: 'claw', finger_of_doom: 'claw', purifying_light: 'raise', dawn_shield: 'point', guardian_angel: 'raise',
  buried_pot: 'throw', sticky_stew: 'strike', boil_over: 'shout', dinner_is_served: 'raise', spore_ring: 'raise', dormancy: 'raise', back_to_the_soil: 'point', firecracker: 'throw', treacle: 'throw', pep_pie: 'claw', skipping_spark: 'strike', sky_needle: 'raise', whole_sky: 'raise',
  hot_wax: 'throw', brine_jet: 'spit', claw_sweep: 'spin', undertow: 'slam', ink_cloud: 'throw', tongue_snatch: 'spit', nettle_patch: 'raise', deep_thorn: 'aim', ground_pound: 'slam', frenzy: 'shout', too_angry: 'shout', lucent_beam: 'point', curtain_call: 'raise',
};

// --- cloth, hair, tails: chains of bones that lag behind -----------------------------------------------------------

/** back: angle at rest, run: added at full speed, wave: flutter. One number per bone. */
const CHAINS = {
  cape: { n: 4, back: [3, 2, 2, 2], run: [34, 12, 8, 6], wave: 4 },
  tail: { n: 5, back: [0, 0, 0, 0, 0], run: [26, 12, 8, 6, 4], wave: 5 },
  hair: { n: 4, back: [0, 0, 0, 0], run: [22, 14, 10, 8], wave: 4 },
  flap: { n: 3, back: [0, 0, 0], run: [-14, -4, 0], wave: 3, front: 1 },
  wingL: { n: 3, back: [0, 0, 0], run: [0, 0, 0], wave: 3 },
  wingR: { n: 3, back: [0, 0, 0], run: [0, 0, 0], wave: 3 },
  earL: { n: 3, back: [0, 0, 0], run: [-34, -16, -10], wave: 3 },
  earR: { n: 3, back: [0, 0, 0], run: [-34, -16, -10], wave: 3 },
};

const skeletons = new Map();
const skeletonOf = (model) => {
  let s = skeletons.get(model.id);
  if (!s) skeletons.set(model.id, (s = new Skeleton(model.bones)));
  return s;
};

export class Figure {
  constructor(model) {
    this.model = model;
    this.sk = skeletonOf(model);
    this.pose = new Pose(this.sk);
    this.solver = new Solver(this.sk);
    this.stance = STANCES[model.info.stance] ?? STANCES.onehand;
    this.swayX = 0; // how strongly cloth is blown back, follows speed with a delay
    this.swayY = 0;
    this.chains = Object.entries(CHAINS).filter(([k]) => this.sk.index[`${k}1`] !== undefined);
    this.gripAt = model.info.grip ? this.sk.relative('weaponR', model.info.grip) : null;
    this.tipAt = model.info.tip ? this.sk.relative(model.info.tipBone ?? 'weaponR', model.info.tip) : null;
  }

  /**
   * @param {object} s what the figure is doing: { t, walk, move, atk: [phase, k] | null, alt, cast: { k, id } | null, stun, dead, turn }
   * @param {object} at place in the world, see Solver.solve
   */
  update(s, at, dt = 0) {
    const p = this.pose;
    p.clear();
    const k = 1 - Math.exp(-dt * 7);
    this.swayX += ((s.move ?? 0) - this.swayX) * (dt ? k : 1);
    this.swayY += (clamp(s.turn ?? 0, -1, 1) - this.swayY) * (dt ? k : 1);
    (RIGS[this.model.info.rig] ?? RIGS.humanoid)(this, p, s);
    this.sway(p, s);
    const { info } = this.model;
    for (const side of ['L', 'R']) {
      const i = this.sk.index[`arm${side}`];
      if (i === undefined) break;
      const [x, y, z] = [p.a[i * 3], p.a[i * 3 + 1], p.a[i * 3 + 2]];
      p.add(`pad${side}`, x * 0.3, y * 0.3, (z - (side === 'L' ? 20 : -20)) * 0.34);
    }
    if (info.arrow) p.size('arrow', s.atk?.[0] === 'wind' || s.cast ? 1 : 0.001);
    this.solver.solve(p, at);
  }

  sway(p, s) {
    const { t } = s;
    for (const [name, c] of this.chains) {
      for (let i = 0; i < c.n; i++) {
        const lift = this.swayX;
        const w = c.wave * (0.4 + lift * 0.9) * (0.6 + i * 0.35);
        const x = c.back[i] * (1 - lift) + c.run[i] * lift + sin(t * (2 + lift * 7) - i * 1.1) * w * 0.6;
        const y = c.front ? 0 : sin(t * (1.4 + lift * 4) - i * 0.9) * w * 0.5 - this.swayY * 16;
        p.add(`${name}${i + 1}`, x + (s.dead ? s.dead * (c.front ? -20 : 10) : 0), y * 0.4, y * 0.6);
      }
    }
  }

  /** Point of the weapon that leaves a trail or fires, in the world. */
  tip(out) { return this.tipAt ? this.solver.point(this.model.info.tipBone ?? 'weaponR', this.tipAt, out) : null; }
  joint(name, out) { return this.solver.point(name, null, out); }
}

// --- figures on two legs --------------------------------------------------------------------------------------------------

function legsRun(p, a, m, amount = 1) {
  for (const [s, f] of [['L', a], ['R', a + PI]]) {
    const q = sin(f);
    p.add(`leg${s}`, (-q * 40 - 10) * m * amount);
    p.add(`shin${s}`, (12 + 78 * max(0, cos(f + 0.3)) ** 1.4) * m * amount);
    p.add(`foot${s}`, (-6 + 26 * max(0, -q)) * m * amount);
  }
}

const RIGS = {
  humanoid(fig, p, s) {
    const st = fig.stance;
    const { t } = s;
    const m = smooth(clamp(s.move ?? 0));
    const a = s.walk ?? 0;
    const still = 1 - m;
    const breath = sin(t * 1.9);
    // standing: feet apart, weight shifting slowly
    p.both('leg', -2, 0, st.wide * still);
    p.both('shin', 5 * still);
    p.add('legL', -9 * still);
    p.add('legR', 8 * still);
    p.add('shinR', 6 * still);
    p.add('footR', -6 * still, 14 * still);
    p.add('footL', 3 * still, 10 * still);
    p.shift('hips', sin(t * 0.7) * 0.9 * still, (-1.6 + breath * 0.5) * still, 0);
    // arms at rest, then the stance
    p.both('arm', 0, 0, 9);
    p.both('fore', -16);
    p.toward(st.idle, 1);
    p.add('chest', breath * 1.3 * still, sin(t * 0.7) * 2 * still);
    p.add('head', -breath * still, sin(t * 0.53) * 9 * still * max(0, sin(t * 0.21)), 0);
    p.both('arm', 0, 0, breath * 1.2 * still);
    // running
    if (m > 0.01) {
      const lean = st.lean ?? 9;
      p.toward(REST, m);
      p.toward(st.run, m);
      legsRun(p, a, m, fig.model.info.stride ?? 1);
      const q = sin(a);
      p.shift('hips', 0, (abs(q) * 4.2 - 2.4) * m, 0);
      p.add('hips', 0, -9 * q * m, 3 * cos(a) * m);
      p.add('spine', lean * m, 6 * q * m, -(s.turn ?? 0) * 7 * m);
      p.add('chest', lean * 0.5 * m + abs(cos(a)) * 2.5 * m, 12 * q * m, 0);
      p.add('head', -lean * 1.1 * m, -8 * q * m, 0);
      const w = (st.swing ?? 0) * m;
      p.add('armL', 40 * q * w, 0, 4 * w);
      p.add('armR', -40 * q * w, 0, -4 * w);
      p.add('foreL', (-14 * max(0, -q)) * w);
      p.add('foreR', (-14 * max(0, q)) * w);
    }
    let free = st.runFree ? m : 0; // the second hand lets go of the weapon
    // attack
    if (s.atk) {
      const [phase, k] = s.atk;
      const set = s.alt && st.alt ? st.alt : st;
      const swing = 0.24;
      if (phase === 'wind') p.toward(set.wind, smooth(clamp(k * 1.12)));
      else if (k < swing) {
        p.toward(set.wind, 1);
        p.toward(set.hit, outBack(k / swing));
        p.shift('hips', 0, -3 * (k / swing), 5 * (k / swing));
      } else {
        const r = 1 - smooth((k - swing) / (1 - swing));
        p.toward(set.hit, r);
        p.shift('hips', 0, -3 * r, 5 * r);
      }
      free *= 0.2;
      p.add('legL', -13 * (1 - m) * (phase === 'wind' ? k : 1 - k), 0, 0);
      p.add('legR', 9 * (1 - m) * (phase === 'wind' ? k : 1 - k), 0, 0);
    }
    if (s.cast) {
      const g = GESTURE[s.cast.id] ?? 'raise';
      if (g === 'strike') {
        p.toward(st.wind, smooth(clamp(s.cast.k / 0.7)));
        p.toward(st.hit, smooth(clamp((s.cast.k - 0.7) / 0.25)));
      } else if (g === 'aim') p.toward(st.wind, smooth(clamp(s.cast.k / 0.35)));
      else if (g === 'bite') {
        const b = sin(t * 14);
        p.toward({ spine: [30, 0, 0], chest: [24, b * 5, 0], head: [-14 + b * 16, 0, 0], jaw: [18 - b * 18, 0, 0], armL: [-84, 0, 20], foreL: [-34 + b * 8, 0, 0], armR: [-84, 0, -20], foreR: [-34 - b * 8, 0, 0] }, smooth(clamp(s.cast.k * 3)));
        free = 1;
      } else {
        (CASTS[g] ?? CASTS.raise)(p, s.cast.k, t);
        if (g === 'throw' || g === 'raise' || g === 'weave' || g === 'shout') free = 1;
      }
    }
    if (s.leap) {
      const q = sin(clamp(s.leap) * PI);
      p.toward({ legL: [-70, 0, 12], legR: [-34, 0, -12], shinL: [96, 0, 0], shinR: [78, 0, 0], footL: [24, 0, 0], footR: [30, 0, 0], armL: [-50, 0, 74], armR: [-50, 0, -74], foreL: [-40, 0, 0], foreR: [-40, 0, 0], spine: [14, 0, 0], chest: [8, 0, 0], head: [-18, 0, 0] }, smooth(clamp(q * 1.8)));
      free = 1;
    }
    if (s.stun) {
      const w = sin(t * 5);
      p.toward({ armL: [-6, 0, 12], foreL: [-18, 0, 0], armR: [-6, 0, -12], foreR: [-18, 0, 0], weaponR: [40, 0, 0], chest: [18, 0, w * 6], spine: [12, 0, w * 5], head: [26, w * 14, w * 10] }, s.stun);
      p.shift('hips', w * 2 * s.stun, -4 * s.stun, 0);
      p.add('shinL', 14 * s.stun);
      p.add('shinR', 18 * s.stun);
      p.add('legL', -8 * s.stun);
      p.add('legR', -8 * s.stun);
      free = 1;
    }
    if (s.dead) fall(p, s.dead, fig.model.info.fall ?? 1, fig.model.info.back ?? 0);
    if (st.left && fig.gripAt && !s.dead) p.reach.push({ side: 'L', bone: 'weaponR', rel: fig.gripAt, k: 1 - smooth(clamp(free)) });
  },
};

// --- animals, wagons and other things ---------------------------------------------------------------------------------

/** Backswing 0..1, blow 0..1 and what is left of it afterwards, for figures without a table of poses. */
function strike(s, swing = 0.22) {
  if (!s.atk) return [0, 0];
  const [phase, k] = s.atk;
  if (phase === 'wind') return [smooth(clamp(k * 1.1)), 0];
  if (k < swing) return [1 - outBack(k / swing), clamp(outBack(k / swing), 0, 1.15)];
  return [0, 1 - smooth((k - swing) / (1 - swing))];
}

RIGS.beast = (fig, p, s) => {
  const { info } = fig.model;
  const heavy = info.heavy ?? 0;
  const { t } = s;
  const m = smooth(clamp(s.move ?? 0));
  const a = s.walk ?? 0;
  const breath = sin(t * (heavy ? 1.4 : 2.3));
  p.add('chest', breath * 1.1, 0, 0);
  p.add('neck', -breath * 1.4 + sin(t * 0.5) * 3 * (1 - m), sin(t * 0.61) * 16 * (1 - m) * max(0, sin(t * 0.27)), 0);
  p.add('neck2', sin(t * 0.8) * 3, sin(t * 0.61) * 8 * (1 - m), 0);
  p.add('jaw', 5 + breath * 3);
  if (m > 0.01) {
    // light animals gallop, heavy ones trot: legs on a diagonal move together
    const gait = heavy ? [['fleg', 'L', 0], ['fleg', 'R', PI], ['leg', 'L', PI + 0.3], ['leg', 'R', 0.3]] : [['fleg', 'L', 0], ['fleg', 'R', 0.55], ['leg', 'L', PI + 0.2], ['leg', 'R', PI + 0.7]];
    for (const [leg, side, o] of gait) {
      const f = a + o;
      const q = sin(f);
      const front = leg === 'fleg';
      const w = heavy ? 24 : 42;
      p.add(`${leg}${side}`, -q * w * m, 0, 0);
      const bend = max(0, cos(f + 0.2)) * (heavy ? 44 : 66) * m;
      p.add(`${front ? 'fshin' : 'shin'}${side}`, front ? bend : bend * 0.6, 0, 0);
      p.add(`${front ? 'ffoot' : 'foot'}${side}`, front ? bend * 0.4 : -bend * 0.5 + 14 * max(0, -q) * m, 0, 0);
    }
    if (heavy) {
      p.shift('hips', 0, abs(sin(a)) * 3 * m, 0);
      p.add('hips', 0, 0, sin(a) * 3 * m);
      p.add('neck', sin(a * 2) * 4 * m, 0, 0);
    } else {
      p.shift('hips', 0, (sin(a + 0.6) * 5 + 2) * m, 0);
      p.add('hips', sin(a) * 8 * m);
      p.add('spine', -sin(a + 0.5) * 13 * m);
      p.add('neck', sin(a + 1) * 9 * m + 8 * m);
    }
    p.add('spine', 0, 0, -(s.turn ?? 0) * 8 * m);
  }
  let [w, h] = strike(s);
  if (s.cast) {
    w = max(w, smooth(clamp(s.cast.k / 0.5)) * (s.cast.k < 0.6 ? 1 : 0));
    h = max(h, s.cast.k >= 0.6 ? 1 - smooth((s.cast.k - 0.6) / 0.4) : 0);
  }
  if (info.swipe && s.alt) {
    p.add('spine', -30 * w + 6 * h, 10 * w, 0);
    p.add('flegR', -70 * w - 20 * h, 0, -26 * w + 30 * h);
    p.add('fshinR', 40 * w - 10 * h);
    p.add('flegL', 20 * w);
    p.add('neck', 14 * w, -10 * w + 16 * h, 0);
  } else {
    const up = heavy ? 1 : 0.7;
    p.add('spine', (-26 * w + 8 * h) * up);
    p.both('fleg', (-34 * w + 6 * h) * up);
    p.both('fshin', 46 * w * up);
    p.add('neck', -16 * w + 26 * h);
    p.add('neck2', -14 * w + 22 * h);
    p.add('head', -4 * w + (info.wings ? -20 * h : 2 * h));
  }
  p.add('jaw', 26 * w + (info.wings ? 26 * h : -4 * h));
  p.shift('hips', 0, 0, (-5 * w + 13 * h) * (heavy ? 1.2 : 1));
  if (info.wings) {
    const f = sin(t * 1.3) * 3;
    p.both('wing', 0, 0, 0);
    for (const [side, x] of [['L', 1], ['R', -1]]) {
      p.add(`wing${side}1`, -10 * w, -30 * w * x, x * (f + 34 * w - 8 * h + 6 * m * sin(a)));
      p.add(`wing${side}2`, 0, x * (-46 * w), x * (-f + 8 * w));
      p.add(`wing${side}3`, 0, x * (-30 * w), 0);
    }
  }
  if (s.stun) {
    p.add('neck', 24 * s.stun, sin(t * 5) * 16 * s.stun, sin(t * 4) * 12 * s.stun);
    p.shift('hips', 0, -4 * s.stun, 0);
  }
  if (s.dead) {
    const d = smooth(clamp(s.dead / 0.45));
    const hgt = fig.model.height;
    p.both('fleg', -24 * d, 0, 0);
    p.both('leg', 20 * d, 0, 0);
    p.both('fshin', 36 * d);
    p.both('shin', 30 * d);
    p.add('neck', 14 * d, 0, -14 * d);
    p.add('root', 0, 0, 84 * d);
    p.shift('root', hgt * 0.2 * d, hgt * 0.13 * d, 0);
  }
};

RIGS.bird = (fig, p, s) => {
  const { t } = s;
  const m = smooth(clamp(s.move ?? 0));
  const speed = 8 + m * 4;
  const f = t * speed;
  const [w, h] = strike(s);
  const glide = fig.model.id === 'courier' ? max(0, sin(t * 0.8)) * m * 0.7 : 0;
  const beat = 1 - glide;
  for (const [side, x] of [['L', 1], ['R', -1]]) {
    p.add(`wing${side}1`, 0, x * (-16 * m + 24 * h), x * (6 + sin(f) * 32 * beat + 30 * w - 24 * h));
    p.add(`wing${side}2`, 0, x * (-10 * m), x * (sin(f - 0.8) * 28 * beat - 6 + 10 * w));
    p.add(`wing${side}3`, 0, x * (-8 * m), x * (sin(f - 1.5) * 24 * beat + 4));
    p.add(`leg${side}`, 34 * m - 60 * h - 12 * w);
    p.add(`shin${side}`, 20 * m - 20 * h);
  }
  p.shift('hips', 0, -sin(f) * 4 * beat + sin(t * 1.1) * 3, -8 * w + 18 * h);
  p.add('hips', 14 * m - 24 * w + 18 * h, 0, -(s.turn ?? 0) * 22);
  p.add('neck', -10 * m + 16 * w - 16 * h, sin(t * 0.7) * 10 * (1 - m));
  p.add('head', -4 * m);
  p.add('jaw', 24 * w);
  p.add('tail1', sin(t * 2) * 5 - 8 * m);
  if (s.stun) p.add('hips', 0, 0, sin(t * 6) * 16 * s.stun);
  if (s.dead) {
    const d = clamp(s.dead / 0.4);
    p.shift('root', 0, -(p.sk.bind[p.sk.index.hips][1] - 10) * d * d, 0);
    p.add('hips', 40 * d, 120 * d, 60 * d);
    p.both('wing', 0, 0, 0);
    for (const [side, x] of [['L', 1], ['R', -1]]) p.add(`wing${side}1`, 0, 0, x * 40 * d);
  }
};

RIGS.toad = (fig, p, s) => {
  const { t } = s;
  const m = smooth(clamp(s.move ?? 0));
  const k = sin(s.walk ?? 0);
  const up = max(0, k);
  p.shift('root', 0, up * 15 * m, 0);
  p.add('hips', (-20 * up + 6) * m);
  p.both('leg', (44 * up - 8) * m);
  p.add('head', sin(t * 2.4) * 2 + 10 * up * m, sin(t * 0.9) * 8 * (1 - m));
  p.size('head', 1 + max(0, sin(t * 2.4)) * 0.03);
};

RIGS.wagon = (fig, p, s) => {
  const a = (s.walk ?? 0) * (180 / PI) * 1.4;
  const m = clamp(s.move ?? 0);
  for (const w of ['FL', 'FR', 'BL', 'BR']) p.add(`wheel${w}`, a);
  p.add('body', sin((s.walk ?? 0) * 2.1) * 1.6 * m, 0, sin((s.walk ?? 0) * 1.3) * 1.8 * m);
  const [phase, k] = s.atk ?? ['', 0];
  if (phase === 'wind') p.add('lever', -14 * smooth(k));
  if (phase === 'swing') {
    const q = k < 0.16 ? k / 0.16 : 1 - smooth((k - 0.16) / 0.84);
    p.add('lever', -14 * (1 - q) * (k < 0.16 ? 1 : 0) + 104 * q);
    p.add('body', k < 0.3 ? sin(k * 40) * 5 * (1 - k / 0.3) : 0);
    if (k > 0.1 && k < 0.8) p.size('load', 0.001);
  }
  if (s.dead) {
    const d = smooth(clamp(s.dead / 0.4));
    p.add('body', 10 * d, 0, 24 * d);
    p.shift('body', 0, -12 * d, 0);
    p.add('lever', 40 * d, 0, 30 * d);
    p.add('wheelFL', 0, 0, 80 * d);
    p.shift('wheelFL', 12 * d, -11 * d, 0);
    p.add('wheelBR', 0, 0, -84 * d);
    p.shift('wheelBR', -10 * d, -12 * d, 0);
  }
};

/** Buildings, runes, wards: a part that floats and turns. info: { bob, turn } */
RIGS.prop = (fig, p, s) => {
  const { info } = fig.model;
  p.shift('gem', 0, sin(s.t * 1.6) * (info.bob ?? 0), 0);
  p.add('gem', 0, s.t * (info.turn ?? 0), 0);
  p.add('gem2', 0, -s.t * (info.turn ?? 0) * 0.6, 0);
  p.shift('gem2', 0, sin(s.t * 1.6 + 1) * (info.bob ?? 0) * 0.5, 0);
  if (s.atk?.[0] === 'swing') p.size('gem', 1 + 0.3 * max(0, 1 - s.atk[1] * 3));
};

/** Knees give way, the body tips over backwards. d: 0..1, back: how much thicker than a hero he is behind */
function fall(p, d, side, back) {
  const a = smooth(clamp(d / 0.35));
  const b = clamp((d - 0.22) / 0.4);
  const f = b * b;
  p.toward({ legL: [-60, 0, 14], legR: [-46, 0, -16], shinL: [96, 0, 0], shinR: [92, 0, 0], spine: [16, 0, 0], chest: [14, 0, 0], head: [30, 0, 0], armL: [10, 0, 34], armR: [8, 0, -34], foreL: [-30, 0, 0], foreR: [-30, 0, 0] }, a * (1 - f));
  p.toward({ legL: [-8, 0, 16], legR: [-24, 0, -10], shinL: [14, 0, 0], shinR: [46, 0, 0], footL: [30, 0, 0], footR: [30, 0, 0], spine: [-4, 8, 0], chest: [-6, 8, 0], head: [-10, 34, 0], armL: [-20, 0, 78], armR: [-28, 0, -64], foreL: [-20, 0, 0], foreR: [-40, 0, 0], weaponR: [40, 0, 0] }, f);
  p.shift('root', 0, -34 * a * (1 - f) * 0.6 + (9 + back) * f, -26 * f);
  p.add('root', -86 * f, 0, 6 * side * f);
}
