// Keyboard layouts. Codes name physical keys, so they sit in the same place on every keyboard; the letters
// shown on screen are those of an English one.
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }; // in every layout
export const ARROW_KEYS = '← ↑ ↓ →';

export const LAYOUTS = {
  /** The left hand rests on W A S D and moves the camera (the arrow keys do too); everything else is within its reach. */
  wasd: {
    name: 'W A S D camera',
    abilities: ['KeyQ', 'KeyE', 'KeyF', 'KeyR'],
    attack: 'KeyX',
    stop: 'KeyZ',
    pan: { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0], ...ARROWS },
    panKeys: ['W A S D', ARROW_KEYS],
    panText: 'W A S D, the arrow keys',
  },
  /** For people whose fingers know DOTA. */
  classic: {
    name: 'DOTA keys',
    abilities: ['KeyQ', 'KeyW', 'KeyE', 'KeyR'],
    attack: 'KeyA',
    stop: 'KeyS',
    pan: ARROWS,
    panKeys: [ARROW_KEYS],
    panText: 'The arrow keys',
  },
};

export const layoutOf = (settings) => LAYOUTS[settings.keys] ?? LAYOUTS.wasd;
export const letter = (code) => code.replace('Key', '');
