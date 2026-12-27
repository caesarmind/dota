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
