// Small things with a job: wards, the healing totem, runes, thrown weapons.
import { around, links } from './anatomy.js';
import { blade, block, place, shard, slab, strand, turned } from './geo.js';
import { Model } from './model.js';
import { smoothOutline } from './sdf.js';

const { sin, cos, PI } = Math;
const MATS = {
  wood: ['#7d5433', { pat: 'wood' }], dark: ['#33262a', { pat: 'wood' }], stone: ['#8f8c84', { pat: 'stone' }], gold: ['#eab43c', { pat: 'metal', rough: 0.26, metal: 0.94 }], steel: ['#d5dde6', { pat: 'metal', rough: 0.18, metal: 0.95 }], iron: ['#5a5a66', { pat: 'metal', rough: 0.4, metal: 0.9 }], team: ['#ffffff', { pat: 'team' }], white: ['#f4efe2', { rough: 0.2 }], pupil: ['#1c1420', { rough: 0.1 }], rope: ['#c9ab74', { pat: 'cloth' }], paper: ['#f1e8cf', { pat: 'cloth' }],
};
function thing(id, height, extra, info, build) {
  const m = new Model(id, { height, dark: 0.78, light: 1.05 });
  m.materials({ ...MATS, ...extra });
  m.bone('root', null, [0, 0, 0]).bone('gem', 'root', [0, height * 0.6, 0]).bone('gem2', 'root', [0, height * 0.6, 0]);
  Object.assign(m.info, { rig: 'prop', bob: 3, turn: 40, top: height }, info);
  build(m);
  return m;
}
export const ward = () => thing('ward', 78, { iris: ['#5ae0b0', { glow: 0.8 }] }, { bob: 2.4, turn: 0, top: 88 }, (m) => {
  m.geo({ mat: 'dark', bone: 'root' }, ...around(3, (a) => strand([[sin(a) * 17, -2, cos(a) * 17], [sin(a) * 6, 14, cos(a) * 6], [sin(a + 1.2) * 4, 38, cos(a + 1.2) * 4], [sin(a + 2) * 9, 56, cos(a + 2) * 9], [sin(a + 2.3) * 13, 78, cos(a + 2.3) * 13]], [4, 4, 3, 2.4, 0.3], { sides: 6, n: 14 })));
  m.geo({ mat: 'rope', bone: 'root' }, turned([5, 33, 6.4, 31, 6.4, 25, 5, 23], 9));
  m.geo({ mat: 'team', bone: 'root' }, ...around(3, (a) => blade([[sin(a) * 6, 30, cos(a) * 6], [sin(a) * 10, 22, cos(a) * 10], [sin(a) * 11, 10, cos(a) * 11]], [2.6, 3.4, 0.4], 0.9, { up: [sin(a), 0, cos(a)], n: 3 })));
  m.geo({ mat: 'white', bone: 'gem' }, place(turned([0, 10, 6, 8, 9.6, 3, 9.6, -3, 6, -8, 0, -10], 14, { crease: 80 }), { at: [0, 62, 0] }));
  m.geo({ mat: 'iris', bone: 'gem' }, place(turned([0, 1.6, 5, 0.8, 6, -1], 12), { at: [0, 62, 9], rot: [90, 0, 0] }));
  m.geo({ mat: 'pupil', bone: 'gem' }, place(turned([0, 1, 1.6, 0.4, 1.8, -0.4], 8), { at: [0, 62, 10.6], rot: [90, 0, 0], s: [1, 1, 2.6] }));
});
export const totem = () => thing('totem', 96, { flame: ['#8affa0', { pat: 'spirit', glow: 0.75 }], core: ['#d6ffd0', { glow: 1 }] }, { bob: 5, turn: 20, light: [120, 255, 150], lightY: 56, float: 16 }, (m) => {
  const y = 58;
  m.geo({ mat: 'stone', bone: 'gem' }, turned([0, y + 38, 3, y + 33, 6, y + 28, 24, y + 19, 27, y + 13, 23, y + 13, 14, y + 14], 6, { crease: 20 }), turned([13, y - 10, 17, y - 13, 15, y - 20, 7, y - 25, 9, y - 33, 0, y - 42], 6, { crease: 20 }), ...around(6, (a) => strand([[sin(a) * 12, y + 14, cos(a) * 12], [sin(a) * 13, y - 11, cos(a) * 13]], [2, 2], { sides: 4, n: 2 }), PI / 6, PI / 6 + PI * 2));
  m.geo({ mat: 'core', bone: 'gem' }, place(turned([0, 9, 5, 4, 6.4, -2, 4, -8, 0, -9], 9, { crease: 70 }), { at: [0, y, 0] }));
  m.geo({ mat: 'flame', bone: 'gem' }, ...around(6, (a) => blade([[sin(a) * 3, y - 8, cos(a) * 3], [sin(a) * 9, y, cos(a) * 9], [sin(a + 0.7) * 3, y + 14, cos(a + 0.7) * 3]], [3, 4, 0.2], 2, { up: [sin(a), 0, cos(a)], n: 4 })));
  m.geo({ mat: 'rope', bone: 'gem' }, turned([27, y + 12, 29, y + 10, 27, y + 8], 18));
  m.geo({ mat: 'paper', bone: 'gem2' }, ...around(6, (a) => blade([[sin(a) * 27, y + 9, cos(a) * 27], [sin(a) * 29, y - 2, cos(a) * 29], [sin(a) * 28, y - 14, cos(a) * 28]], [3, 3.2, 2.6], 0.5, { up: [sin(a), 0, cos(a)], n: 3 })));
  m.geo({ mat: 'team', bone: 'gem' }, turned([17.4, y - 12, 18.4, y - 14, 16.6, y - 17], 6, { crease: 20 }));
});

/** Runes: a crystal in the colour of its power with its sign floating around it. */
const rune = (id, color, sign) => () => thing(id, 90, { gem: [color, { pat: 'crystal', glow: 0.5 }], lit: [color, { glow: 0.9 }] }, { bob: 6, turn: 70, light: [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)), lightY: 40 }, (m) => {
  m.geo({ mat: 'gem', bone: 'gem' }, place(shard(34, 13, { sides: 6, seed: 3 }), { at: [0, 44, 0] }), place(shard(26, 13, { sides: 6, seed: 3 }), { at: [0, 44, 0], rot: [180, 0, 0] }));
  m.geo({ mat: 'gold', bone: 'gem2' }, place(turned([25, 1.6, 27, 0, 25, -1.6, 23.4, 0, 25, 1.6], 28), { at: [0, 46, 0], rot: [14, 0, 0] }));
  m.geo({ mat: 'lit', bone: 'gem2' }, ...around(3, (a) => place(slab(sign, 1, { edge: 0.5 }), { at: [sin(a) * 26, 46 + cos(a) * -6, cos(a) * 26], rot: [0, a * 57.3, 0] })));
  m.geo({ mat: 'stone', bone: 'root' }, ...around(5, (a, i) => place(turned([0, 9, 6, 6, 8, 0], 5, { crease: 10 }), { at: [sin(a) * 25, 0, cos(a) * 25], rot: [0, i * 50, 0], s: 0.7 + (i % 3) * 0.2 })));
});
export const rune_haste = rune('rune_haste', '#ff4a3a', [-7, -6, 1, 0, -7, 6, -1, 6, 8, 0, -1, -6]);
export const rune_dd = rune('rune_dd', '#4a8aff', [-2, -9, 2, -9, 2, 3, 6, 3, 0, 10, -6, 3, -2, 3]);
export const rune_regen = rune('rune_regen', '#4ae06a', [-2.4, -8, 2.4, -8, 2.4, -2.4, 8, -2.4, 8, 2.4, 2.4, 2.4, 2.4, 8, -2.4, 8, -2.4, 2.4, -8, 2.4, -8, -2.4, -2.4, -2.4]);
export const rune_invis = rune('rune_invis', '#b07aff', smoothOutline([-9, 0, 0, 6, 9, 0, 0, -6], 4));
export const rune_arcane = rune('rune_arcane', '#ff6ad0', around(8, (a, i) => { const r = i % 2 ? 3.4 : 9; return [sin(a) * r, cos(a) * r]; }).flat());
export const rune_bounty = () => thing('rune_bounty', 80, { gem: ['#ffd34a', { pat: 'crystal', glow: 0.4 }], coin: ['#ffc63a', { pat: 'metal', rough: 0.25, metal: 0.9, glow: 0.22 }], cloth: ['#8a4a2c', { pat: 'leather' }] }, { bob: 4, turn: 50, light: [255, 200, 80], lightY: 40 }, (m) => {
  m.geo({ mat: 'cloth', bone: 'root' }, turned([9, 38, 13, 36, 9, 32, 18, 24, 23, 12, 20, 2, 12, 0], 12, { crease: 60, wave: (a, v) => 1 + sin(a * 6) * 0.05 * v }));
  m.geo({ mat: 'rope', bone: 'root' }, turned([10, 34, 12, 32.6, 10, 31], 12));
  const coin = (at, rot) => place(turned([0, 1.4, 5.6, 1.4, 6.6, 0.8, 6.6, -0.8, 5.6, -1.4, 0, -1.4], 11, { crease: 30 }), { at, rot });
  m.geo({ mat: 'coin', bone: 'root' }, ...[[18, 1.6, 20, 0, 0], [27, 1.6, 9, 4, 0], [-22, 1.6, 18, 0, 0], [-27, 1.6, 4, 0, 5], [22, 4.4, 15, 10, 20], [3, 1.6, 30, 0, 0], [-8, 38, 2, 30, 20], [4, 40, -3, 50, 0], [1, 40, 5, 12, 40]].map(([x, y, z, a, b]) => coin([x, y, z], [a, 0, b])));
  m.geo({ mat: 'gem', bone: 'gem' }, coin([0, 64, 0], [90, 0, 0]), place(turned([0, 9, 7, 0, 0, -9], 6, { crease: 10 }), { at: [0, 64, 0] }));
  m.geo({ mat: 'coin', bone: 'gem2' }, ...around(5, (a) => coin([sin(a) * 23, 58, cos(a) * 23], [90, a * 57.3, 0])));
});

/** Where the heroes stand in the lobby. */
export const pedestal = () => thing('pedestal', 20, { slab: ['#6f6a66', { pat: 'stone' }], glow: ['#ffc452', { glow: 0.7 }] }, { bob: 0, turn: 0 }, (m) => {
  m.geo({ mat: 'slab', bone: 'root' }, turned([0, 0, 58, 0, 60, -2, 60, -9, 66, -10, 68, -12, 68, -21, 76, -22, 78, -24, 78, -36, 0, -36], 48, { crease: 30 }));
  m.geo({ mat: 'gold', bone: 'root' }, turned([57, 0.4, 59.4, 0.6, 61, -1, 61, -3], 48), turned([67.4, -14, 69.2, -15, 69.2, -18, 67.4, -19], 48));
  m.geo({ mat: 'glow', bone: 'root' }, turned([47, 0.3, 48, 0.7, 50, 0.7, 51, 0.3], 48), ...around(8, (a) => place(slab([-3, -5, 3, -5, 5, 0, 0, 6, -5, 0], 0.8, { edge: 0.3 }), { at: [sin(a) * 78.4, -29, cos(a) * 78.4], rot: [0, a * 57.3, 0] })));
});

// --- thrown weapons, pointing along +z -------------------------------------------------------------------------------------------

const thrown = (id, build) => () => thing(id, 40, { ice: ['#a6ecff', { pat: 'crystal', glow: 0.5 }], bolt: ['#8fd6ff', { glow: 0.9 }], violet: ['#c48aff', { glow: 0.8 }], feather: ['#4a3a78', { pat: 'feather' }], pale: ['#f0ead8', { pat: 'feather' }], bone: ['#e4d8ba', { pat: 'bone' }] }, { bob: 0, turn: 0 }, build);
export const fx_hammer = thrown('fx_hammer', (m) => {
  m.geo({ mat: 'steel', bone: 'root' }, place(block([9, 9, 15], 2.4), { at: [0, 0, 0], rot: [0, 90, 0] }));
  m.geo({ mat: 'gold', bone: 'root' }, ...[-11, 11].map((x) => place(block([1.8, 10, 10], 1), { at: [x, 0, 0] })), strand([[0, -8, 0], [0, -13, 0]], [3.4, 3], { sides: 8, n: 2 }));
  m.geo({ mat: 'wood', bone: 'root' }, strand([[0, -12, 0], [0, -40, 0]], [2, 2.2], { sides: 7, n: 2 }));
  m.geo({ mat: 'bolt', bone: 'root' }, ...[1, -1].map((s) => place(slab([-3, 6, 3, 2, 0, 0, 4, -6, -3, -1, 0, 1], 0.8), { at: [0, 0, s * 9.4], rot: [0, 0, 0] })));
});
export const fx_dagger = thrown('fx_dagger', (m) => {
  m.geo({ mat: 'steel', bone: 'root', color: (u) => (u < 0.5 ? 'violet' : 'steel') }, place(slab(smoothOutline([-3, 0, -4.6, 10, 0, 30, 4.6, 10, 3, 0], 3), 1.1, { edge: 2 }), { rot: [90, 0, 0] }));
  m.geo({ mat: 'gold', bone: 'root' }, strand([[-7, 0, -1], [0, 0, 0], [7, 0, -1]], [1.2, 1.9, 1.2], { sides: 6, n: 3 }));
  m.geo({ mat: 'dark', bone: 'root' }, strand([[0, 0, -1], [0, 0, -12]], [1.5, 1.7], { sides: 6, n: 2 }));
});
export const fx_arrow = thrown('fx_arrow', (m) => {
  m.geo({ mat: 'wood', bone: 'root' }, strand([[0, 0, -26], [0, 0, 16]], [0.9, 0.9], { sides: 5, n: 2 }));
  m.geo({ mat: 'ice', bone: 'root' }, blade([[0, 0, 14], [0, 0, 20], [0, 0, 31]], [1.4, 3.8, 0.1], 2.4, { up: [0, 1, 0], n: 3 }));
  m.geo({ mat: 'pale', bone: 'root' }, ...[[0, 1, 0], [0.87, -0.5, 0], [-0.87, -0.5, 0]].map((o) => blade([[o[0], o[1], -14], [o[0] * 4, o[1] * 4, -21], [o[0] * 3.4, o[1] * 3.4, -28]], [0.6, 2.6, 0.4], 0.5, { up: [-o[1], o[0], 0.01], n: 3 })));
});
export const fx_feather = thrown('fx_feather', (m) => m.geo({ mat: 'feather', bone: 'root', color: (u, v) => (v > 0.75 ? 'violet' : 'feather') }, blade([[0, 0, -16], [0, 2, 2], [0, 0, 24]], [2, 5.4, 0.2], 1.2, { up: [0, 1, 0], n: 6 })));
export const fx_hook = thrown('fx_hook', (m) => {
  m.geo({ mat: 'iron', bone: 'root' }, strand([[0, 0, -10], [0, 0, 10], [0, 8, 24], [0, 20, 22], [0, 22, 8]], [2.6, 3, 3.4, 2.8, 0.2], { sides: 7, n: 14 }), strand([[0, 0, 8], [0, -9, 24], [0, -20, 21], [0, -21, 8]], [3, 3, 2.4, 0.2], { sides: 7, n: 12 }), place(turned([5, 2, 7, 0, 5, -2, 3, 0, 5, 2], 10), { at: [0, 0, -15], rot: [0, 0, 90] }));
  m.geo({ mat: 'steel', bone: 'root' }, blade([[0, 20, 22], [0, 24, 12], [0, 22, 2]], [2, 3, 0.1], 1.4, { up: [1, 0, 0], n: 3 }));
});
export const fx_link = thrown('fx_link', (m) => links(m, { mat: 'iron', bone: 'root', points: [[0, 0, -15], [0, 0, 15]], r: 4.4, wire: 1.7, n: 3 }));

// --- what the ten new heroes leave lying around ----------------------------------------------------------------------------------

const KITCHEN = { copper: ['#c8743a', { pat: 'metal', rough: 0.3, metal: 0.9 }], bright: ['#eaa565', { pat: 'metal', rough: 0.24, metal: 0.92 }], soil: ['#5d452f', { pat: 'stone' }], crumb: ['#7a5d40', { pat: 'stone' }], fuse: ['#e6d3a8', { pat: 'cloth' }], ember: ['#ff7a1e', { glow: 0.8 }], black: ['#3a3d45', { pat: 'metal', rough: 0.5, metal: 0.8 }], stew: ['#ff9a2a', { glow: 0.85 }] };
/** The mine of the Techies: a powder pot in a heap of fresh earth. */
export const pot = () => thing('pot', 60, KITCHEN, { bob: 0, turn: 0, top: 56 }, (m) => {
  m.geo({ mat: 'soil', bone: 'root', color: (u, v) => ((Math.floor(u * 9) + Math.floor(v * 4)) % 3 ? 'soil' : 'crumb') }, turned([0, 9, 14, 8.6, 22, 7, 31, 3, 36, 0], 18, { crease: 18, wave: (a, v) => 1 + sin(a * 5) * 0.07 + sin(a * 3 + v * 4) * 0.06 }));
  m.geo({ mat: 'crumb', bone: 'root' }, ...around(9, (a, i) => place(turned([0, 4, 3, 2.6, 4, 0], 5, { crease: 10 }), { at: [sin(a) * (30 + (i % 3) * 4), 0, cos(a) * (30 + (i % 3) * 4)], rot: [0, i * 40, 0], s: 0.7 + (i % 4) * 0.25 })));
  m.geo({ mat: 'copper', bone: 'root', color: (u, v) => (v < 0.18 ? 'bright' : 'copper') }, turned([14.6, 34, 16.6, 33, 16.4, 31, 14, 29, 18, 23, 19.6, 16, 18.6, 9, 14, 3], 20, { crease: 50 }));
  m.geo({ mat: 'copper', bone: 'root' }, place(turned([0, 9, 2.4, 8.4, 3, 6.6, 2, 5.2, 8, 4, 14, 1, 15.6, -1, 0, -1], 18, { crease: 40 }), { at: [0, 34, 0], rot: [7, 0, 5] }));
  m.geo({ mat: 'black', bone: 'root' }, ...[1, -1].map((s) => strand([[s * 15, 28, 0], [s * 24, 29, 0], [s * 24, 21, 0], [s * 18, 20, 0]], [1.5, 1.5], { sides: 6, n: 8 })));
  m.geo({ mat: 'team', bone: 'root' }, turned([18.2, 24, 20.4, 22.6, 20.8, 19, 19.2, 18], 20), blade([[13, 20, 14], [17, 13, 19], [15, 6, 22]], [2.6, 3.6, 1], 1, { up: [0.5, 0, 1], n: 4 }));
  m.geo({ mat: 'fuse', bone: 'root' }, strand([[4, 34, 6], [8, 42, 10], [15, 43, 12], [18, 37, 14], [22, 34, 16]], [1.1, 1.1], { sides: 5, n: 10 }));
  m.geo({ mat: 'ember', bone: 'root' }, place(turned([0, 1, 0.8, 0.6, 1, 0, 0.6, -0.8, 0, -1], 7, { crease: 80 }), { at: [22, 34, 16], s: 1.7 }));
});

const small = (id, height, extra, build) => () => thing(id, height, extra, { bob: 0, turn: 0 }, build);
/** The big cauldron of her last course. */
export const fx_cauldron = small('fx_cauldron', 90, KITCHEN, (m) => {
  m.geo({ mat: 'black', bone: 'root' }, turned([40, 74, 47, 72, 48, 67, 42, 63, 50, 50, 54, 36, 50, 20, 38, 8, 22, 1, 0, -1], 30, { crease: 40 }), ...around(3, (a) => strand([[sin(a) * 34, 12, cos(a) * 34], [sin(a) * 44, -4, cos(a) * 44], [sin(a) * 42, -16, cos(a) * 42]], [6, 4.6, 4], { sides: 7, n: 5 })), ...[1, -1].map((s) => place(turned([10, 3, 13, 0, 10, -3, 7, 0, 10, 3], 16), { at: [s * 54, 52, 0], rot: [90, 0, 0] })));
  m.geo({ mat: 'copper', bone: 'root' }, turned([51.6, 45, 55, 43, 56, 38, 54, 34], 30), ...around(12, (a) => place(turned([0, 1, 0.8, 0.6, 1, 0], 7), { at: [sin(a) * 55, 40, cos(a) * 55], rot: [90, a * 57.3, 0], s: 2.6 })));
  m.geo({ mat: 'stew', bone: 'root' }, turned([0, 70, 20, 69, 41, 67], 20), ...around(7, (a, i) => place(turned([0, 1, 0.7, 0.7, 1, 0], 9, { crease: 80 }), { at: [sin(a) * (14 + (i % 3) * 9), 67, cos(a) * (14 + (i % 3) * 9)], s: 5 + (i % 3) * 2 })));
});
/** A throwing ring that rolls along +z. */
export const fx_ring = small('fx_ring', 40, { gold: ['#f2c14a', { pat: 'metal', rough: 0.22, metal: 0.94, glow: 0.12 }], lit: ['#ffe9a6', { pat: 'metal', rough: 0.16, metal: 0.9, glow: 0.4 }], red: ['#d8323f', { pat: 'cloth' }] }, (m) => {
  const ring = turned([17, 2.6, 18.8, 1.8, 19.6, 0, 18.8, -1.8, 17, -2.6, 15.6, 0, 17, 2.6], 30);
  m.geo({ mat: 'gold', bone: 'root', color: (u, v) => (v > 0.2 && v < 0.6 ? 'lit' : 'gold') }, place(ring, { rot: [0, 0, 90] }));
  m.geo({ mat: 'red', bone: 'root' }, ...around(4, (a) => strand([0, 0.13, 0.26].map((q) => [0, sin(a + q) * 17.4, cos(a + q) * 17.4]), [3.1, 3.1], { sides: 8, n: 3 })));
});
export const fx_thorn = small('fx_thorn', 40, { thorn: ['#f0dcae', { pat: 'bone', rough: 0.3 }], barb: ['#e0389a', { pat: 'bone', rough: 0.25, glow: 0.35 }], leaf: ['#5fa040', { pat: 'leaf' }] }, (m) => {
  m.geo({ mat: 'thorn', bone: 'root', color: (u, v) => (v > 0.6 ? 'barb' : 'thorn') }, strand([[0, 0, -16], [0, 0.8, 4], [0, 0, 28]], [1.6, 2.6, 0.1], { sides: 6, n: 8 }));
  m.geo({ mat: 'leaf', bone: 'root' }, ...around(3, (a) => blade([[sin(a) * 1, cos(a) * 1, -10], [sin(a) * 5, cos(a) * 5, -19], [sin(a) * 6, cos(a) * 6, -29]], [0.8, 3, 0.2], 0.6, { up: [cos(a), -sin(a), 0.01], n: 4 })));
});
export const fx_rocket = small('fx_rocket', 40, { red: ['#d8322a', { rough: 0.4 }], band: ['#ffd23a', { rough: 0.3, glow: 0.2 }], spark: ['#ffe08a', { glow: 1 }] }, (m) => {
  m.geo({ mat: 'red', bone: 'root', color: (u, v) => ((v * 4) % 1 < 0.16 ? 'band' : 'red') }, strand([[0, 0, -12], [0, 0, 12]], [5, 5], { sides: 12, n: 24 }));
  m.geo({ mat: 'band', bone: 'root' }, strand([[0, 0, 12], [0, 0, 23]], [6, 0.2], { sides: 12, n: 2 }));
  m.geo({ mat: 'wood', bone: 'root' }, strand([[0, -5, 6], [0, -5, -34]], [0.9, 0.8], { sides: 5, n: 2 }));
  m.geo({ mat: 'spark', bone: 'root' }, place(turned([0, 1, 0.8, 0.6, 1, 0, 0.6, -0.8, 0, -1], 7, { crease: 80 }), { at: [0, 0, -14], s: 2.6 }));
});
export const fx_jar = small('fx_jar', 40, { clay: ['#b06a3a', { pat: 'stone' }], syrup: ['#e08a1c', { rough: 0.08, glow: 0.35 }], cloth: ['#c8423a', { pat: 'cloth' }] }, (m) => {
  m.geo({ mat: 'clay', bone: 'root' }, turned([8, 13, 10, 12, 9, 9, 14, 4, 15.6, -3, 13, -10, 8, -14, 0, -14], 18, { crease: 50 }));
  m.geo({ mat: 'cloth', bone: 'root' }, turned([0, 16, 8, 15.4, 11, 12, 13.6, 9, 12, 9.4], 18, { crease: 40, wave: (a, v) => 1 + sin(a * 7) * 0.1 * v }));
  m.geo({ mat: 'syrup', bone: 'root' }, ...around(5, (a, i) => strand([[sin(a) * 9.6, 8.4, cos(a) * 9.6], [sin(a) * 15.6, 2, cos(a) * 15.6], [sin(a) * 16.4, -4 - (i % 3) * 3, cos(a) * 16.4]], [2.4, 1.8, 2.6], { sides: 7, n: 7 })));
});
export const fx_die = small('fx_die', 30, { ivory: ['#f8f0dc', { pat: 'bone', rough: 0.3, glow: 0.12 }], pip: ['#7a2a8c', { glow: 0.3 }] }, (m) => {
  m.geo({ mat: 'ivory', bone: 'root' }, block([11, 11, 11], 2.4));
  const pip = (at, rot) => place(turned([0, 0.24, 0.7, 0.18, 1, 0, 1, -0.2], 9), { at, rot, s: 2.4 });
  const k = 5.4;
  m.geo({ mat: 'pip', bone: 'root' }, ...[[0, 0], [k, k], [-k, -k], [k, -k], [-k, k]].map(([a, b]) => pip([a, b, 11], [90, 0, 0])), ...[[k, k], [-k, -k]].map(([a, b]) => pip([a, b, -11], [-90, 0, 0])), ...[[0, 0], [k, k], [-k, -k]].map(([a, b]) => pip([11, a, b], [0, 0, -90])), ...[[k, k], [-k, -k], [k, -k], [-k, k]].map(([a, b]) => pip([-11, a, b], [0, 0, 90])), ...[[k, k], [-k, -k], [k, -k], [-k, k], [k, 0], [-k, 0]].map(([a, b]) => pip([a, 11, b], [0, 0, 0])), pip([0, -11, 0], [180, 0, 0]));
});
export const fx_pie = small('fx_pie', 30, { crust: ['#d9a050', { pat: 'cloth' }], jam: ['#b8283a', { rough: 0.15, glow: 0.2 }], cream: ['#fff6e2', {}] }, (m) => {
  const slice = [0, -14, 9.6, 8, 5, 11, 0, 12, -5, 11, -9.6, 8];
  m.geo({ mat: 'crust', bone: 'root' }, place(slab(slice, 2.4, { edge: 0.8 }), { rot: [-90, 0, 0], at: [0, -3, 0] }), strand([[-10, 2, -8], [0, 3.4, -12.4], [10, 2, -8]], [3.4, 3.6, 3.4], { sides: 7, n: 7 }));
  m.geo({ mat: 'jam', bone: 'root' }, place(slab(slice.map((v) => v * 0.9), 1.8, { edge: 0.6 }), { rot: [-90, 0, 0], at: [0, 0.8, 0] }));
  m.geo({ mat: 'cream', bone: 'root' }, place(turned([0, 6, 2, 4, 4, 1.4, 4.4, 0, 0, 0], 9, { crease: 60 }), { at: [0, 2, -3] }));
});
export const fx_shroom = small('fx_shroom', 60, { cap: ['#a95fae', { pat: 'skin', rough: 0.4 }], spot: ['#f6ecd6', {}], stem: ['#eadfc6', { pat: 'skin' }], glow: ['#7ff5dc', { glow: 0.9 }] }, (m) => {
  for (const [x, z, h, r, lean] of [[0, 0, 42, 17, 3], [16, 7, 26, 11, 7], [-14, 9, 20, 9, -7], [4, -14, 17, 8, 2]]) {
    m.geo({ mat: 'stem', bone: 'root' }, strand([[x, -4, z], [x + lean * 0.3, h * 0.5, z], [x + lean, h, z]], [r * 0.34, r * 0.24, r * 0.3], { sides: 7, n: 5 }));
    m.geo({ mat: 'cap', bone: 'root', color: (u, v) => (v > 0.78 ? 'glow' : 'cap') }, place(turned([0, 0.74, 0.42, 0.64, 0.8, 0.3, 1, -0.1, 0.92, -0.26, 0.4, -0.06, 0.2, -0.1].map((v) => v * r), 14, { crease: 55 }), { at: [x + lean, h, z], rot: [0, 0, -lean * 2] }));
    m.geo({ mat: 'spot', bone: 'root' }, ...[[0.3, 0.4], [-0.5, 0.1], [0.1, -0.5]].map(([a, b]) => place(turned([0, 0.4, 0.8, 0.2, 1, -0.4], 7), { at: [x + lean + a * r, h + r * 0.56, z + b * r], s: r * 0.16 })));
  }
});
export const fx_nettle = small('fx_nettle', 70, { leaf: ['#4f8f3a', { pat: 'leaf' }], tip: ['#b8389a', { pat: 'leaf', glow: 0.12 }], stem: ['#3f6a2c', { pat: 'wood' }], thorn: ['#f0dcae', { pat: 'bone' }] }, (m) => {
  for (const [x, z, h, t] of [[0, 0, 64, 0.4], [13, 8, 46, 2.2], [-13, 6, 50, 4.1], [2, -14, 40, 5.3]]) {
    m.geo({ mat: 'stem', bone: 'root' }, strand([[x, -4, z], [x + sin(t) * 4, h * 0.5, z + cos(t) * 4], [x + sin(t) * 9, h, z + cos(t) * 9]], [2, 1.6, 0.6], { sides: 6, n: 6 }));
    for (let i = 0; i < 7; i++) {
      const q = 0.2 + i * 0.12;
      const a = t + i * 2.4;
      const [px, pz] = [x + sin(t) * 9 * q, z + cos(t) * 9 * q];
      const l = 19 * (1.15 - q * 0.6);
      m.geo({ mat: 'leaf', bone: 'root', color: (u, v) => (v > 0.7 ? 'tip' : 'leaf') }, blade([[px, h * q, pz], [px + sin(a) * l * 0.6, h * q + 7, pz + cos(a) * l * 0.6], [px + sin(a) * l, h * q - 1, pz + cos(a) * l]], [1, 5.4, 0.2], 1.4, { up: [0, 1, 0.01], n: 4 }));
      if (i % 2) m.geo({ mat: 'thorn', bone: 'root' }, strand([[px, h * q + 3, pz], [px - sin(a) * 5, h * q + 6, pz - cos(a) * 5]], [1.1, 0.1], { sides: 4, n: 2 }));
    }
  }
});
