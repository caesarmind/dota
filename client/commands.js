// What a player tells the bots of the team, and what they answer: the buttons above the minimap and all texts for it.
// What the bots make of it is decided in server/sim/commands.js.
import { COMMANDS } from '/shared/constants.js';
import { $, cls, el, text } from './dom.js';
import { iconSvg } from './draw.js';
import { keyFor } from './keys.js';
import { tr } from './lang.js';

/** kind -> [icon, name of the button, what it does, what the player says] */
export const CALLS = {
  tower: ['stone-tower', tr`Attack tower`, tr`The bots attack the enemy building closest to you. For another one, point at it`, tr`Attack the tower!`],
  hero: ['human-target', tr`Attack hero`, tr`The bots go after the enemy hero closest to you. For another one, point at him`, tr`Get him!`],
  defend: ['arrows-shield', tr`Defend`, tr`The bots hold the building that is under attack, or the one closest to you. For another one, point at it`, tr`Defend!`],
  retreat: ['run', tr`Retreat`, tr`The bots stop fighting and go back to the closest tower of yours`, tr`Retreat!`],
  gather: ['meeple-group', tr`Gather`, tr`The bots come to you and wait there. For another place, point at it`, tr`Gather here!`],
  follow: ['shadow-follower', tr`Follow me`, tr`The bots go where you go, and attack what you attack`, tr`Follow me!`],
  free: [null, '', '', tr`Do as you think best`],
};

/** What bots answer. */
export const ANSWERS = {
  tower: tr`To the tower!`, hero: tr`After him!`, defend: tr`We will hold it`, retreat: tr`Falling back`, gather: tr`On my way`, follow: tr`Right behind you`,
  low: tr`Too badly hurt, healing first`, few: tr`Too many enemies there. We wait for a better moment`, fort: tr`The tower is fortified. We keep away until it is over`,
  creeps: tr`Without creeps we do little damage. We wait for them`, base: tr`Our base is about to fall, we have to go back`, now: tr`Now we can do it!`, lost: tr`We lost sight of him`,
};

/** The buttons. While `aiming`, they show the numbers that choose them. */
export class CommandBar {
  /** @param g the game object, see main.js */
  constructor(g, root) {
    this.g = g;
    this.root = root;
    this.buttons = COMMANDS.map((kind, i) => {
      const n = { kind, count: el('span.count') };
      // a second click takes the command back
      n.root = el('button.tool', { html: iconSvg(CALLS[kind][0]), onclick: () => g.input.command(this.now === kind ? 'free' : kind) }, n.count, el('span.key', {}, i + 1));
      return n;
    });
    root.replaceChildren(...this.buttons.map((n) => n.root));
    this.setKeys();
  }

  setKeys() {
    const key = keyFor(this.g.settings, 'command');
    this.buttons.forEach(({ kind, root }, i) => { root.title = `${CALLS[kind][1]}${key ? ` (${key}, ${i + 1})` : ''}. ${CALLS[kind][2]}`; });
  }

  update() {
    const { state, input } = this.g;
    const bots = state.players.filter((p) => p.bot && p.team === state.team).length;
    this.root.hidden = state.you < 0 || !bots;
    const [now, followers] = state.global?.cmd || [];
    this.now = now;
    cls(this.root, 'aiming', !!input.targeting?.command);
    for (const n of this.buttons) {
      cls(n.root, 'on', n.kind === now);
      text(n.count, n.kind === now ? `${followers}/${bots}` : '');
    }
  }

  /** Somebody of the team gave a command: a mark on the map, and a line in the chat. */
  given([, pid, kind, x, y]) {
    const { g } = this;
    const who = g.state.players[pid]?.name ?? '';
    if (kind !== 'free' && kind !== 'retreat') g.mark(pid, `${who}: ${CALLS[kind][1]}`, x, y);
    g.sound.play('ping');
    g.hud.chat.add({ pid, team: 1, from: who, text: CALLS[kind][3], quiet: true });
  }

  /** What the bots say to it. */
  answer([, pids, what]) {
    const names = pids.map((id) => this.g.state.players[id]?.name).join(', ');
    this.g.hud.chat.add({ pid: pids[0], team: 1, from: names, text: ANSWERS[what] });
  }
}

export const commandBar = (g) => new CommandBar(g, $('#orders'));
