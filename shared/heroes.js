// Hero and ability data. Pure data: the server implements the behaviour (server/sim/abilities.js),
// the browser uses the same numbers for tooltips, range indicators and icons.
//
// Per-level values are arrays, e.g. cd: [18, 16, 14, 12]. In descriptions, {key} is replaced by the
// value of that key (looked up on the ability itself, then in `v`).
//
// target: none      - cast immediately around the caster
//         unit      - needs a unit (`on`: 'enemy' | 'ally' | 'any')
//         point     - ground targeted area (uses `radius`)
//         dir       - skill-shot in a direction (uses `range` and `width`)
//         passive | toggle | autocast

export const ABILITIES = {
  // --- Axe ----------------------------------------------------------------------------------
  warlords_taunt: {
    name: "Berserker's Call", icon: 'shouting', color: '#c8452f', target: 'none', castPoint: 0.3,
    cd: [18, 16, 14, 12], mana: [80, 90, 100, 110], radius: 320,
    v: { duration: [1.8, 2.2, 2.6, 3.0], armor: [10, 15, 20, 25] },
    desc: 'Forces every enemy within {radius} to attack Axe for {duration}s, while he gains +{armor} armor. Pierces spell immunity.',
  },
  blood_hunger: {
    name: 'Battle Hunger', icon: 'bleeding-wound', color: '#a3202c', target: 'unit', on: 'enemy', castPoint: 0.3, dmg: 'magic',
    cd: [18, 14, 10, 6], mana: [50, 60, 70, 80], range: 650,
    v: { dps: [16, 23, 30, 37], slow: [8, 10, 12, 14], duration: 10 },
    desc: 'Curses an enemy, dealing {dps} damage per second and slowing it by {slow}% for {duration}s.',
  },
  whirling_axe: {
    name: 'Counter Helix', icon: 'spinning-blades', color: '#c97a2b', target: 'passive', dmg: 'physical', radius: 285,
    v: { chance: 20, damage: [75, 110, 145, 180] },
    desc: 'Each time Axe is attacked he has a {chance}% chance to spin, dealing {damage} damage to all nearby enemies.',
  },
  headsman: {
    name: 'Culling Blade', icon: 'guillotine', color: '#e0342f', target: 'unit', on: 'enemy', ult: true, castPoint: 0.3, dmg: 'magic', pierce: true,
    cd: [75, 65, 55], mana: [60, 120, 180], range: 170,
    v: { threshold: [250, 350, 450], damage: [150, 250, 300], haste: 30 },
    desc: 'Instantly executes an enemy hero below {threshold} health; otherwise deals {damage} damage. An execution resets the cooldown and hastes nearby allies by {haste}% for 6s.',
  },

  // --- Pudge --------------------------------------------------------------------------------
  chain_hook: {
    name: 'Meat Hook', icon: 'meat-hook', color: '#8a5a3c', target: 'dir', castPoint: 0.3, dmg: 'pure', pierce: true,
    cd: [17, 15, 13, 11], mana: [90, 100, 110, 120], range: [900, 1000, 1100, 1200], width: 100, speed: 1450,
    v: { damage: [120, 190, 260, 330] },
    desc: 'Launches a hook that drags the first unit it hits back to Pudge. Enemies take {damage} pure damage.',
  },
  rot_cloud: {
    name: 'Rot', icon: 'poison-gas', color: '#6f8f2f', target: 'toggle', dmg: 'magic', radius: 260,
    cd: 0.5, mana: 0,
    v: { dps: [35, 62, 89, 116], slow: [14, 20, 26, 32] },
    desc: 'Toggle: surrounds Pudge with toxic gas that deals {dps} damage per second and slows enemies by {slow}%. Pudge is hurt by it too (it cannot kill him).',
  },
  thick_hide: {
    name: 'Flesh Heap', icon: 'muscle-up', color: '#a4574a', target: 'passive', radius: 900,
    v: { mr: [8, 12, 16, 20], str: [1.4, 1.8, 2.2, 2.6] },
    desc: '+{mr}% magic resistance. Permanently gains {str} strength for every enemy hero that dies nearby or by his hand.',
  },
  devour: {
    name: 'Dismember', icon: 'gluttonous-smile', color: '#b3262a', target: 'unit', on: 'enemy', ult: true, channel: 3, castPoint: 0.3, dmg: 'magic', pierce: true,
    cd: [30, 26, 22], mana: [100, 130, 170], range: 170,
    v: { dps: [95, 140, 185], strMul: 0.5 },
    desc: 'Channel: chews on an enemy for up to 3s, disabling it. Deals {dps} (+50% of strength) damage per second and heals Pudge for the same amount.',
  },

  // --- Sven ---------------------------------------------------------------------------------
  storm_hammer: {
    name: 'Storm Hammer', icon: 'thor-hammer', color: '#3f7fd6', target: 'unit', on: 'enemy', castPoint: 0.3, dmg: 'magic',
    cd: [18, 16, 14, 12], mana: [110, 120, 130, 140], range: 600, radius: 255, speed: 1000,
    v: { damage: [80, 160, 240, 320], stun: [1.2, 1.5, 1.8, 2.1] },
    desc: 'Hurls a magical gauntlet that deals {damage} damage and stuns all enemies around the target for {stun}s.',
  },
  great_cleave: {
    name: 'Great Cleave', icon: 'sword-slice', color: '#d6b13f', target: 'passive', dmg: 'physical', radius: 340,
    v: { cleave: [30, 45, 60, 75] },
    desc: "Sven's attacks hit all enemies in front of him for {cleave}% of his attack damage.",
  },
  war_cry: {
    name: 'Warcry', icon: 'rally-the-troops', color: '#d69a3f', target: 'none', castPoint: 0,
    cd: [32, 28, 24, 20], mana: [30, 40, 50, 60], radius: 750,
    v: { armor: [5, 8, 11, 14], ms: [8, 10, 12, 14], duration: 8 },
    desc: 'Allied heroes nearby gain +{armor} armor and +{ms}% movement speed for {duration}s.',
  },
  gods_might: {
    name: "God's Strength", icon: 'biceps', color: '#e2483a', target: 'none', ult: true, castPoint: 0.3,
    cd: [95, 85, 75], mana: [100, 150, 200],
    v: { dmgPct: [90, 130, 170], duration: 25 },
    desc: "Sven's base damage is increased by {dmgPct}% for {duration}s.",
  },

  // --- Earthshaker --------------------------------------------------------------------------
  fissure: {
    name: 'Fissure', icon: 'earth-crack', color: '#9a6a3a', target: 'dir', castPoint: 0.55, dmg: 'magic',
    cd: [21, 19, 17, 15], mana: [120, 130, 140, 150], range: 1200, width: 190,
    v: { damage: [110, 170, 230, 290], stun: [1.2, 1.4, 1.6, 1.8], wall: 6.5 },
    desc: 'Splits the earth, dealing {damage} damage and stunning for {stun}s. The ridge blocks all movement for {wall}s.',
  },
  titan_grip: {
    name: 'Enchant Totem', icon: 'stone-crafting', color: '#c98f45', target: 'none', castPoint: 0.45,
    cd: 6, mana: [35, 40, 45, 50],
    v: { dmgPct: [100, 170, 240, 310], bonusRange: 75, duration: 14 },
    desc: "Empowers the next attack with +{dmgPct}% base damage and extra reach.",
  },
  aftershock: {
    name: 'Aftershock', icon: 'quake-stomp', color: '#b8803a', target: 'passive', dmg: 'magic', radius: 330,
    v: { damage: [70, 105, 140, 175], stun: [0.5, 0.8, 1.1, 1.4] },
    desc: 'Every spell Earthshaker casts shakes the ground around him, dealing {damage} damage and stunning for {stun}s.',
  },
  echo_slam: {
    name: 'Echo Slam', icon: 'cracked-disc', color: '#e08a35', target: 'none', ult: true, castPoint: 0.05, dmg: 'magic',
    cd: [110, 95, 80], mana: [145, 205, 265], radius: 600,
    v: { damage: [170, 240, 310], echo: [40, 60, 80] },
    desc: 'Deals {damage} damage to all enemies nearby, plus {echo} for every other enemy caught in it (doubled for heroes).',
  },

  // --- Juggernaut ---------------------------------------------------------------------------
  blade_storm: {
    name: 'Blade Fury', icon: 'spinning-sword', color: '#e07a2f', target: 'none', castPoint: 0, dmg: 'magic',
    cd: [36, 30, 24, 18], mana: [120, 110, 100, 90], radius: 265,
    v: { dps: [85, 112, 140, 168], duration: 4.5 },
    desc: 'Juggernaut spins for {duration}s, becoming spell immune and dealing {dps} damage per second around him. He cannot attack meanwhile.',
  },
  healing_totem: {
    name: 'Healing Ward', icon: 'totem', color: '#4bb06a', target: 'none', castPoint: 0.25,
    cd: [50, 45, 40, 35], mana: [120, 125, 130, 135], radius: 450,
    v: { heal: [2, 3, 4, 5], duration: 18 },
    desc: 'Summons a totem that follows Juggernaut and heals nearby allies for {heal}% of their maximum health per second. Lasts {duration}s; enemies can destroy it.',
  },
  blade_dance: {
    name: 'Blade Dance', icon: 'dervish-swords', color: '#d9a13b', target: 'passive',
    v: { chance: [20, 25, 30, 35], crit: 180 },
    desc: 'Attacks have a {chance}% chance to deal {crit}% damage.',
  },
  omnislash: {
    name: 'Omnislash', icon: 'sword-array', color: '#e04a2f', target: 'unit', on: 'enemy', ult: true, castPoint: 0.3, dmg: 'physical', pierce: true,
    cd: [110, 100, 90], mana: [200, 250, 300], range: 400, radius: 425,
    v: { slashes: [8, 10, 12], bonus: [25, 40, 55] },
    desc: 'Leaps between nearby enemies, striking {slashes} times with +{bonus} bonus damage per strike. Juggernaut is invulnerable during the assault.',
  },

  // --- Sniper -------------------------------------------------------------------------------
  grapeshot: {
    name: 'Shrapnel', icon: 'bullets', color: '#c77f2d', target: 'point', castPoint: 0.3, dmg: 'magic',
    cd: [20, 18, 16, 14], mana: [80, 90, 100, 110], range: 1200, radius: 400,
    v: { dps: [18, 30, 42, 54], slow: [14, 20, 26, 32], duration: 8 },
    desc: 'Showers an area with shrapnel for {duration}s, dealing {dps} damage per second and slowing by {slow}%. Reveals the area.',
  },
  headshot: {
    name: 'Headshot', icon: 'headshot', color: '#b5493a', target: 'passive', dmg: 'physical',
    v: { chance: 30, damage: [12, 26, 40, 54], slow: 50 },
    desc: '{chance}% chance on attack to deal {damage} extra damage and slow the target by {slow}% for 0.5s.',
  },
  eagle_eye: {
    name: 'Take Aim', icon: 'eagle-head', color: '#5d8fc9', target: 'passive',
    v: { range: [50, 100, 150, 200] },
    desc: 'Increases attack range by {range}.',
  },
  assassinate: {
    name: 'Assassinate', icon: 'crosshair', color: '#d9342f', target: 'unit', on: 'enemy', ult: true, castPoint: 1.8, dmg: 'magic',
    cd: [32, 26, 20], mana: [175, 250, 325], range: [1800, 2200, 2600], speed: 2600,
    v: { damage: [280, 420, 560] },
    desc: 'After aiming for 1.8s, fires a devastating shot at long range for {damage} damage and a brief stun.',
  },

  // --- Phantom Assassin ---------------------------------------------------------------------
  shadow_dagger: {
    name: 'Stifling Dagger', icon: 'thrown-daggers', color: '#5a6fc0', target: 'unit', on: 'enemy', castPoint: 0.3, dmg: 'physical',
    cd: 6, mana: 30, range: [650, 750, 850, 950], speed: 1300,
    v: { base: 55, pct: [35, 50, 65, 80], slow: 50, duration: [1.75, 2.5, 3.25, 4] },
    desc: 'Throws a dagger that deals {base} + {pct}% attack damage and slows by {slow}% for {duration}s. Can critically strike.',
  },
  phantom_strike: {
    name: 'Phantom Strike', icon: 'teleport', color: '#6a4fb5', target: 'unit', on: 'any', castPoint: 0.25,
    cd: [11, 9, 7, 5], mana: 45, range: [700, 800, 900, 1000],
    v: { as: [100, 140, 180, 220], duration: 3 },
    desc: 'Blinks next to a unit, friend or foe. Gains +{as} attack speed for {duration}s.',
  },
  blur: {
    name: 'Blur', icon: 'invisible', color: '#4a4a8f', target: 'passive',
    v: { evasion: [20, 30, 40, 50] },
    desc: 'Enemy attacks have a {evasion}% chance to miss Phantom Assassin.',
  },
  deaths_kiss: {
    name: 'Coup de Grace', icon: 'diving-dagger', color: '#c22a4d', target: 'passive', ult: true,
    v: { chance: 15, crit: [250, 350, 450] },
    desc: 'Attacks have a {chance}% chance to deal {crit}% damage.',
  },

  // --- Drow Ranger --------------------------------------------------------------------------
  frost_arrows: {
    name: 'Frost Arrows', icon: 'frozen-arrow', color: '#4aa3d9', target: 'autocast', dmg: 'physical',
    cd: 0, mana: [9, 10, 11, 12],
    v: { damage: [10, 16, 22, 28], slow: [12, 21, 30, 39], duration: 1.5 },
    desc: 'Toggle: each attack uses mana to deal {damage} bonus damage and slow the target by {slow}% for {duration}s.',
  },
  gust: {
    name: 'Gust', icon: 'wind-slap', color: '#7fb6c9', target: 'dir', castPoint: 0.25,
    cd: [19, 17, 15, 13], mana: [70, 80, 90, 100], range: 900, width: 260, speed: 2000,
    v: { silence: [3, 3.75, 4.5, 5.25], knock: [150, 220, 290, 360] },
    desc: 'A wave of wind that knocks enemies back up to {knock} and silences them for {silence}s.',
  },
  multishot: {
    name: 'Multishot', icon: 'arrow-cluster', color: '#5fc0b0', target: 'dir', castPoint: 0.3, dmg: 'physical',
    cd: [26, 23, 20, 17], mana: [50, 60, 70, 80], range: 950, width: 120, cone: 55,
    v: { pct: [80, 105, 130, 155] },
    desc: 'Looses a volley of arrows in a cone, hitting every enemy for {pct}% attack damage and slowing them by 40% for 1.5s.',
  },
  marksmanship: {
    name: 'Marksmanship', icon: 'archery-target', color: '#3fbf8a', target: 'passive', ult: true, radius: 325,
    v: { agi: [18, 29, 40] },
    desc: 'Grants +{agi} agility while no enemy hero is within {radius}.',
  },

  // --- Crystal Maiden -----------------------------------------------------------------------
  frost_nova: {
    name: 'Crystal Nova', icon: 'snowflake-2', color: '#5ab8f0', target: 'point', castPoint: 0.3, dmg: 'magic',
    cd: [11, 10, 9, 8], mana: [110, 125, 140, 155], range: 700, radius: 400,
    v: { damage: [110, 160, 210, 260], slow: [25, 32, 39, 46], duration: [4, 4.5, 5, 5.5] },
    desc: 'A burst of frost deals {damage} damage and slows movement and attacks by {slow}% for {duration}s.',
  },
  frostbite: {
    name: 'Frostbite', icon: 'frozen-block', color: '#3f8fe0', target: 'unit', on: 'enemy', castPoint: 0.3, dmg: 'magic',
    cd: [10, 9, 8, 7], mana: [120, 130, 140, 150], range: 575,
    v: { root: [1.6, 2.1, 2.6, 3.1], damage: [140, 200, 260, 320] },
    desc: 'Encases an enemy in ice, preventing it from moving or attacking for {root}s and dealing {damage} damage over that time. Lasts twice as long on creeps.',
  },
  arcane_aura: {
    name: 'Arcane Aura', icon: 'aura', color: '#7f7ff0', target: 'passive',
    v: { self: [1.5, 2.5, 3.5, 4.5], allies: [0.8, 1.2, 1.6, 2] },
    desc: 'Grants mana regeneration to Crystal Maiden (+{self}) and to all allied heroes on the map (+{allies}).',
  },
  blizzard: {
    name: 'Freezing Field', icon: 'snowing', color: '#a8dcff', target: 'none', ult: true, channel: 7, castPoint: 0.3, dmg: 'magic',
    cd: [100, 90, 80], mana: [200, 350, 500], radius: 780,
    v: { damage: [100, 160, 220], slow: 40, armor: 15 },
    desc: 'Channel up to 7s: icy explosions rain down around Crystal Maiden, each dealing {damage} damage in a small area. Slows enemies by {slow}% and grants her +{armor} armor.',
  },

  // --- Lina ---------------------------------------------------------------------------------
  flame_wave: {
    name: 'Dragon Slave', icon: 'fire-wave', color: '#ef6a2a', target: 'dir', castPoint: 0.35, dmg: 'magic',
    cd: [9, 8.5, 8, 7.5], mana: [100, 115, 130, 145], range: 950, width: 200, speed: 1300,
    v: { damage: [85, 155, 225, 295] },
    desc: 'Breathes a wave of fire that burns every enemy in its path for {damage} damage.',
  },
  pillar_of_flame: {
    name: 'Light Strike Array', icon: 'fire-ray', color: '#f0902a', target: 'point', castPoint: 0.35, dmg: 'magic',
    cd: [14, 12, 10, 8], mana: [100, 110, 120, 130], range: 650, radius: 250,
    v: { delay: 0.5, damage: [80, 130, 180, 230], stun: [1.4, 1.7, 2.0, 2.3] },
    desc: 'After {delay}s a column of flame erupts, dealing {damage} damage and stunning for {stun}s.',
  },
  fiery_soul: {
    name: 'Fiery Soul', icon: 'burning-passion', color: '#e24a2a', target: 'passive',
    v: { as: [35, 50, 65, 80], ms: [5, 6, 7, 8], stacks: 3, duration: 12 },
    desc: 'Each spell cast grants +{as} attack speed and +{ms}% movement speed for {duration}s. Stacks {stacks} times.',
  },
  soulfire_bolt: {
    name: 'Laguna Blade', icon: 'lightning-flame', color: '#ff4a2a', target: 'unit', on: 'enemy', ult: true, castPoint: 0.4, dmg: 'magic',
    cd: [65, 55, 45], mana: [280, 400, 520], range: 650,
    v: { damage: [450, 625, 800] },
    desc: 'Strikes a single enemy with a bolt of pure fire for {damage} damage.',
  },

  // --- Lion ---------------------------------------------------------------------------------
  bone_spikes: {
    name: 'Earth Spike', icon: 'ground-sprout', color: '#a36fd1', target: 'dir', castPoint: 0.3, dmg: 'magic',
    cd: [12, 11, 10, 9], mana: [100, 115, 130, 145], range: 800, width: 150, speed: 1600,
    v: { damage: [90, 150, 210, 270], stun: [1.4, 1.7, 2.0, 2.3] },
    desc: 'Spikes burst from the ground in a line, dealing {damage} damage and stunning for {stun}s.',
  },
  hex: {
    name: 'Hex', icon: 'frog', color: '#64b04a', target: 'unit', on: 'enemy', castPoint: 0.05,
    cd: [26, 21, 16, 11], mana: [100, 125, 150, 175], range: 575,
    v: { duration: [1.8, 2.3, 2.8, 3.3] },
    desc: 'Turns an enemy into a harmless toad for {duration}s. It can only crawl.',
  },
  mana_leech: {
    name: 'Mana Drain', icon: 'drink-me', color: '#4f7fe0', target: 'unit', on: 'enemy', channel: 5, castPoint: 0.25, dmg: 'magic',
    cd: [14, 11, 8, 5], mana: 10, range: 750,
    v: { drain: [20, 45, 70, 110], dps: [15, 30, 45, 60], slow: [15, 20, 25, 30] },
    desc: 'Channel up to 5s: drains {drain} mana per second to Lion, dealing {dps} damage per second and slowing by {slow}%.',
  },
  finger_of_doom: {
    name: 'Finger of Death', icon: 'pointing', color: '#e0302f', target: 'unit', on: 'enemy', ult: true, castPoint: 0.3, dmg: 'magic',
    cd: [90, 65, 40], mana: [200, 340, 480], range: 850,
    v: { damage: [600, 775, 950], perKill: 35 },
    desc: 'Rips at a single enemy for {damage} damage. Every hero killed by it permanently adds {perKill} damage.',
  },

  // --- Omniknight ---------------------------------------------------------------------------
  purifying_light: {
    name: 'Purification', icon: 'healing', color: '#f0d060', target: 'unit', on: 'ally', castPoint: 0.25, dmg: 'magic',
    cd: [12, 11, 10, 9], mana: [85, 100, 115, 130], range: 650, radius: 275,
    v: { heal: [95, 155, 215, 275] },
    desc: 'Instantly heals an ally for {heal} and deals the same amount as damage to enemies around it.',
  },
  dawn_shield: {
    name: 'Repel', icon: 'shield-reflect', color: '#e8b94a', target: 'unit', on: 'ally', castPoint: 0.2,
    cd: [16, 14, 12, 10], mana: [90, 100, 110, 120], range: 600,
    v: { absorb: [120, 180, 240, 300], mr: 30, duration: 10 },
    desc: 'Removes debuffs from an ally and shields it, absorbing {absorb} damage and granting +{mr}% magic resistance for {duration}s.',
  },
  weary_halo: {
    name: 'Degen Aura', icon: 'ringed-beam', color: '#c9a25a', target: 'passive', radius: 400,
    v: { slow: [10, 16, 22, 28], as: [10, 20, 30, 40] },
    desc: 'Enemies near Omniknight move {slow}% slower and lose {as} attack speed.',
  },
  guardian_angel: {
    name: 'Guardian Angel', icon: 'angel-wings', color: '#ffe27a', target: 'none', ult: true, castPoint: 0.25,
    cd: [140, 125, 110], mana: [150, 200, 250], radius: 900,
    v: { regen: [18, 30, 42], duration: [4.5, 5.5, 6.5] },
    desc: 'Allied heroes nearby become immune to physical damage and regenerate {regen} health per second for {duration}s.',
  },
};

/** Every hero has this fifth "ability": +2 to all attributes per level. */
export const ATTRIBUTE_BONUS = 2;
export const MAX_ATTR_LEVEL = 10;

const H = (o) => o;

export const HEROES = {
  korgath: H({
    name: 'Axe', title: 'Mogul Khan', roles: ['Tank', 'Initiator'], attr: 'str', melee: true, complexity: 1,
    str: [25, 2.8], agi: [20, 1.7], int: [18, 1.6], dmg: [27, 31], armor: 0, ms: 315, range: 150, bat: 1.7, atkPoint: 0.4,
    abilities: ['warlords_taunt', 'blood_hunger', 'whirling_axe', 'headsman'],
    skill: 'EQEWEREQQQRWWWR',
    start: ['tango', 'gauntlets', 'quelling', 'ring_prot'],
    build: ['boots', 'bulwark', 'phase_boots', 'blink', 'thorn_mail', 'spellbreaker', 'cuirass', 'titan_heart'],
    blurb: 'Jumps into the enemy team, forces everyone to hit him and spins them to death.',
    look: { body: '#b3372b', trim: '#8b9099', skin: '#c8402f', hair: '#1c1412', weapon: 'axe', size: 1.12, mane: 0.75, eyes: '#ffe2a0' },
  }),
  morg: H({
    name: 'Pudge', title: 'the Butcher', roles: ['Tank', 'Ganker'], attr: 'str', melee: true, complexity: 2,
    str: [25, 3.0], agi: [14, 1.4], int: [16, 1.5], dmg: [26, 32], armor: 2, ms: 285, range: 150, bat: 1.7, atkPoint: 0.5,
    abilities: ['chain_hook', 'rot_cloud', 'thick_hide', 'devour'],
    skill: 'WQWQWRWQQERREEE',
    start: ['tango', 'gauntlets', 'gauntlets', 'ring_regen'],
    build: ['boots', 'bracer', 'wand', 'arcane_boots', 'hood', 'force_staff', 'thorn_mail', 'titan_heart', 'frostguard'],
    blurb: 'Drags unlucky heroes out of position with his hook and eats them alive.',
    look: { body: '#c2a886', trim: '#b89c7c', skin: '#c9ae8c', hair: '#b8a084', weapon: 'cleaver', hook: true, size: 1.28, belly: true },
  }),
  aldric: H({
    name: 'Sven', title: 'the Rogue Knight', roles: ['Carry', 'Stunner'], attr: 'str', melee: true, complexity: 1,
    str: [22, 3.0], agi: [21, 2.0], int: [16, 1.3], dmg: [35, 38], armor: 1, ms: 320, range: 150, bat: 1.7, atkPoint: 0.4,
    abilities: ['storm_hammer', 'great_cleave', 'war_cry', 'gods_might'],
    skill: 'QWEWQRWWQQREEER',
    start: ['tango', 'gauntlets', 'quelling', 'ring_prot'],
    build: ['boots', 'bracer', 'power_treads', 'blood_banner', 'ogre_blade', 'spellbreaker', 'executioner', 'skullcracker', 'cuirass'],
    blurb: 'A straightforward knight: stun the target, activate the ultimate, cleave everyone.',
    look: { body: '#3f5f8c', trim: '#7d8796', skin: '#66717f', hair: '#66717f', weapon: 'greatsword', size: 1.14, horns: true, eyes: '#8fe8ff' },
  }),
  terrok: H({
    name: 'Earthshaker', title: 'Raigor Stonehoof', roles: ['Initiator', 'Support'], attr: 'str', melee: true, complexity: 3,
    str: [23, 3.4], agi: [12, 1.4], int: [18, 1.8], dmg: [28, 36], armor: 3, ms: 315, range: 150, bat: 1.7, atkPoint: 0.45,
    abilities: ['fissure', 'titan_grip', 'aftershock', 'echo_slam'],
    skill: 'QEQWQRQEEERWWWR',
    start: ['tango', 'clarity', 'gauntlets', 'branch', 'branch'],
    build: ['boots', 'wand', 'arcane_boots', 'blink', 'force_staff', 'spellbreaker', 'archmage_scepter', 'frostguard'],
    blurb: 'Blocks escape routes with a wall of earth and punishes grouped enemies with Echo Slam.',
    look: { body: '#6b4a35', trim: '#7a5136', skin: '#94694a', hair: '#33211a', weapon: 'totem', size: 1.22, horns: true, mane: 0.6, eyes: '#ffc54a' },
  }),
  ryuken: H({
    name: 'Juggernaut', title: 'Yurnero', roles: ['Carry', 'Duelist'], attr: 'agi', melee: true, complexity: 1,
    str: [21, 2.4], agi: [27, 2.8], int: [14, 1.4], dmg: [25, 28], armor: 2, ms: 305, range: 150, bat: 1.45, atkPoint: 0.33,
    abilities: ['blade_storm', 'healing_totem', 'blade_dance', 'omnislash'],
    skill: 'QEQEQRQEEWRWWWR',
    start: ['tango', 'slippers', 'quelling', 'ring_prot'],
    build: ['boots', 'wraith_band', 'phase_boots', 'fury_axe', 'swift_blade', 'skullcracker', 'windrider', 'executioner'],
    blurb: 'Spins through fights untouchable by magic, then cuts everyone down with Omnislash.',
    look: { body: '#b4714a', trim: '#b02a1c', skin: '#b4714a', hair: '#6b2412', weapon: 'katana', size: 1.02, mask: '#f1ebdc', mane: 1 },
  }),
  boltz: H({
    name: 'Sniper', title: 'Kardel Sharpeye', roles: ['Carry', 'Nuker'], attr: 'agi', melee: false, complexity: 1,
    str: [19, 1.9], agi: [24, 2.4], int: [15, 2.4], dmg: [13, 19], armor: 0, ms: 285, range: 550, bat: 1.75, atkPoint: 0.17, proj: 'bullet', projSpeed: 2600,
    abilities: ['grapeshot', 'headshot', 'eagle_eye', 'assassinate'],
    skill: 'WEWQWRWEEERQQQR',
    start: ['tango', 'slippers', 'circlet', 'branch'],
    build: ['boots', 'wraith_band', 'power_treads', 'storm_edge', 'swift_blade', 'executioner', 'thunderlord', 'windrider'],
    blurb: 'Outranges everyone and picks off fleeing enemies from half a screen away.',
    look: { body: '#5d6b38', trim: '#7a4c2a', skin: '#dba27c', hair: '#a34d1e', weapon: 'rifle', size: 0.86, hat: '#7a4c2a', beard: '#b4551f', cape: '#8f7444' },
  }),
  vesper: H({
    name: 'Phantom Assassin', title: 'Mortred', roles: ['Carry', 'Escape'], attr: 'agi', melee: true, complexity: 1,
    str: [22, 2.5], agi: [24, 3.2], int: [15, 1.2], dmg: [25, 28], armor: 3, ms: 310, range: 150, bat: 1.65, atkPoint: 0.3,
    abilities: ['shadow_dagger', 'phantom_strike', 'blur', 'deaths_kiss'],
    skill: 'QWQEQRQWWWREEER',
    start: ['tango', 'slippers', 'quelling', 'branch'],
    build: ['boots', 'wraith_band', 'power_treads', 'fury_axe', 'corruptor', 'spellbreaker', 'executioner', 'vampire_blade'],
    blurb: 'Blinks onto a victim and hopes for a gigantic critical strike.',
    look: { body: '#24384a', trim: '#4aa3ad', skin: '#1d4f5c', weapon: 'daggers', size: 0.98, hood: '#2f8390', cape: '#17404d', eyes: '#8ffcf0' },
  }),
  sylara: H({
    name: 'Drow Ranger', title: 'Traxex', roles: ['Carry', 'Ranged'], attr: 'agi', melee: false, complexity: 1,
    str: [17, 1.9], agi: [22, 2.65], int: [15, 1.4], dmg: [26, 32], armor: 0, ms: 295, range: 600, bat: 1.7, atkPoint: 0.4, proj: 'arrow', projSpeed: 1400,
    abilities: ['frost_arrows', 'gust', 'multishot', 'marksmanship'],
    skill: 'QEQWQRQEEERWWWR',
    start: ['tango', 'slippers', 'circlet', 'branch'],
    build: ['boots', 'wraith_band', 'power_treads', 'swift_blade', 'shadow_blade', 'eye_of_winter', 'executioner', 'windrider'],
    blurb: 'Slows with every arrow and silences spellcasters. Keep enemies at a distance.',
    look: { body: '#2b4590', trim: '#c4d0e0', skin: '#9aa7d2', weapon: 'bow', size: 0.96, hood: '#21387a', cape: '#1b2c66', beard: '#eef1f8', eyes: '#d8f4ff' },
  }),
  elsyn: H({
    name: 'Crystal Maiden', title: 'Rylai', roles: ['Support', 'Disabler'], attr: 'int', melee: false, complexity: 1,
    str: [18, 2.1], agi: [16, 1.6], int: [18, 3.2], dmg: [30, 36], armor: 1, ms: 290, range: 600, bat: 1.7, atkPoint: 0.45, proj: 'frost', projSpeed: 950,
    abilities: ['frost_nova', 'frostbite', 'arcane_aura', 'blizzard'],
    skill: 'EQWWWRWQQQREEER',
    start: ['tango', 'clarity', 'clarity', 'mantle', 'branch', 'branch', 'ward'],
    build: ['boots', 'wand', 'arcane_boots', 'force_staff', 'guardian_helm', 'spellbreaker', 'archmage_scepter', 'hex_scythe'],
    blurb: "Freezes enemies in place, keeps the team's mana flowing and brings the blizzard.",
    look: { body: '#a8d4f4', trim: '#f3f6fa', skin: '#efc3a2', hair: '#e9bf55', weapon: 'staff', orb: '#9fe0ff', size: 0.94, mane: 0.8, cape: '#2a6cc4' },
  }),
  ignia: H({
    name: 'Lina', title: 'the Slayer', roles: ['Nuker', 'Disabler'], attr: 'int', melee: false, complexity: 2,
    str: [20, 2.2], agi: [20, 1.6], int: [27, 3.6], dmg: [17, 29], armor: 0, ms: 295, range: 650, bat: 1.7, atkPoint: 0.5, proj: 'fire', projSpeed: 1000,
    abilities: ['flame_wave', 'pillar_of_flame', 'fiery_soul', 'soulfire_bolt'],
    skill: 'QEQWQRQWWWREEER',
    start: ['tango', 'mantle', 'circlet', 'branch'],
    build: ['boots', 'null_talisman', 'cyclone_scepter', 'travel_boots', 'aether_lens', 'sages_focus', 'archmage_scepter', 'hex_scythe', 'core_of_echoes'],
    blurb: 'Glass cannon. Stun with the pillar, follow with the wave, finish with the bolt.',
    look: { body: '#b3201f', trim: '#efb041', skin: '#e0a47c', hair: '#e8541a', weapon: 'flame', size: 0.95, mane: 1.35 },
  }),
  maleth: H({
    name: 'Lion', title: 'the Demon Witch', roles: ['Disabler', 'Nuker'], attr: 'int', melee: false, complexity: 2,
    str: [21, 2.6], agi: [15, 1.5], int: [20, 3.4], dmg: [31, 37], armor: 2, ms: 300, range: 600, bat: 1.7, atkPoint: 0.43, proj: 'shadow', projSpeed: 1000,
    abilities: ['bone_spikes', 'hex', 'mana_leech', 'finger_of_doom'],
    skill: 'QEQWQRQWWWREEER',
    start: ['tango', 'clarity', 'mantle', 'branch', 'branch', 'ward'],
    build: ['boots', 'wand', 'arcane_boots', 'blink', 'aether_lens', 'force_staff', 'archmage_scepter', 'frostguard'],
    blurb: 'Two disables and a finger that deletes people. Everyone hates playing against him.',
    look: { body: '#5b4032', trim: '#8a664a', skin: '#7f87b6', hair: '#c08a42', weapon: 'staff', orb: '#ff8a3a', claw: '#b5301a', size: 1.02, horns: true, beard: '#d9ac62', eyes: '#ffa030' },
  }),
  thalia: H({
    name: 'Omniknight', title: 'Purist Thunderwrath', roles: ['Support', 'Healer'], attr: 'str', melee: true, complexity: 1,
    str: [22, 2.8], agi: [15, 1.7], int: [17, 2.0], dmg: [29, 37], armor: 3, ms: 305, range: 150, bat: 1.7, atkPoint: 0.43,
    abilities: ['purifying_light', 'dawn_shield', 'weary_halo', 'guardian_angel'],
    skill: 'QWQEQRQWWWREEER',
    start: ['tango', 'clarity', 'clarity', 'gauntlets', 'branch', 'branch', 'ward'],
    build: ['boots', 'wand', 'arcane_boots', 'guardian_helm', 'force_staff', 'warding_pipe', 'frostguard', 'titan_heart'],
    blurb: 'Heals, shields and, at the right moment, makes the whole team immune to attacks.',
    look: { body: '#a9b4c4', trim: '#e3ac3e', skin: '#e2ab84', hair: '#c3cddb', weapon: 'hammer', size: 1.08, cape: '#2d57b4', beard: '#f1efe9' },
  }),
};

export const HERO_IDS = Object.keys(HEROES);
for (const id of HERO_IDS) HEROES[id].id = id;
for (const id of Object.keys(ABILITIES)) ABILITIES[id].id = id;

export const abilityMaxLevel = (id) => (ABILITIES[id].ult ? 3 : 4);

/** Hero level needed to put a point into `nextLevel` of an ability. */
export function requiredHeroLevel(id, nextLevel) {
  return ABILITIES[id].ult ? nextLevel * 6 : nextLevel * 2 - 1;
}
