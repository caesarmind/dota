// Names and icons for status effects that do not come straight from an ability or item.
import { ABILITIES } from './heroes.js';
import { ITEMS } from './items.js';

export const EXTRA_BUFFS = {
  rune_haste: { name: 'Haste', icon: 'fast-arrow', color: '#ff5a3a', desc: 'Maximum movement speed.' },
  rune_dd: { name: 'Double Damage', icon: 'double-shot', color: '#4a8fff', desc: '+100% attack damage.' },
  rune_regen: { name: 'Regeneration', icon: 'heart-plus', color: '#4ad06a', desc: 'Rapidly restores health and mana.' },
  rune_invis: { name: 'Invisibility', icon: 'invisible-face', color: '#b07aff', desc: 'Invisible until you attack or cast.' },
  rune_arcane: { name: 'Arcane', icon: 'aura', color: '#ff6ad0', desc: '30% less cooldown, +12% spell damage.' },
  rune_shield: { name: 'Shield', icon: 'ice-shield', color: '#6ad8ff', desc: 'Absorbs damage worth half of your maximum health.' },
  aegis: { name: 'Aegis of the Immortal', icon: 'rosa-shield', color: '#ffd04a', desc: 'You return to life where you die.' },
  glyph: { name: 'Fortification', icon: 'shield-echoes', color: '#8ad0ff', desc: 'Invulnerable.' },
  behemoth_slam: { name: 'Slam', icon: 'quake-stomp', color: '#c08a50', desc: 'Slowed.' },
};

export const RUNES = {
  haste: { name: 'Haste', color: '#ff5a3a', icon: 'fast-arrow' },
  dd: { name: 'Double Damage', color: '#4a8fff', icon: 'double-shot' },
  regen: { name: 'Regeneration', color: '#4ad06a', icon: 'heart-plus' },
  invis: { name: 'Invisibility', color: '#b07aff', icon: 'invisible-face' },
  arcane: { name: 'Arcane', color: '#ff6ad0', icon: 'aura' },
  illusion: { name: 'Illusion', color: '#fff04a', icon: 'person' },
  shield: { name: 'Shield', color: '#6ad8ff', icon: 'ice-shield' },
  water: { name: 'Water', color: '#c4ecff', icon: 'water-drop' },
  bounty: { name: 'Bounty', color: '#ffc83a', icon: 'two-coins' },
};

/** Look up display data for a buff id such as "frost_nova" or "rot_cloud:slow". */
export function buffInfo(id) {
  const base = id.split(':')[0];
  return EXTRA_BUFFS[base] ?? ABILITIES[base] ?? ITEMS[base] ?? { name: base, icon: 'aura', color: '#888' };
}
