// The control settings: which key, mouse button or turn of the wheel does what.
import { $, el, text } from './dom.js';
import { ACTIONS, KEYS_EACH, allowed, isChanged, keysOf, longLabel, rebind, resetBinds } from './keys.js';
import { tr } from './lang.js';

const COLUMNS = [['Abilities', 'Orders'], ['Items', 'Shop and team'], ['Camera']];
const HINT = tr`Click a field, then press a key or a mouse button, or turn the wheel. Right-click a field to empty it.`;

export class Controls {
  /** @param g the game: { settings, setSetting, layoutPicker, toggle, slider } */
  constructor(g) {
    this.g = g;
    this.root = $('#controls');
    this.waiting = null; // the field that gets the next key: { action, slot, btn }
    this.note = el('p.note', { role: 'status' });
    this.root.onmousedown = (e) => { if (e.target === this.root) this.close(); };
    // before anybody else: the key that is being chosen must not do anything
    const on = (type, fn) => addEventListener(type, (e) => { if (this.isOpen) fn(e); }, { capture: true, passive: false });
    on('keydown', (e) => this.keyDown(e));
    on('wheel', (e) => { if (this.waiting) this.take((e.deltaY || e.deltaX) < 0 ? 'WheelUp' : 'WheelDown', e); });
    on('mousedown', (e) => {
      if (!this.waiting) return;
      if (e.button === 0 || e.button === 2) this.cancel(); // and the click does what it always does
      else this.take(`Mouse${e.button}`, e);
    });
    // the side buttons must not make the browser leave the page
    for (const type of ['mousedown', 'mouseup', 'auxclick']) on(type, (e) => { if (e.button !== 0 && e.button !== 2) e.preventDefault(); });
  }

  get isOpen() { return !this.root.hidden; }

  open() {
    this.root.hidden = false;
    this.say(HINT);
    this.render();
  }

  close() {
    if (!this.isOpen) return;
    this.cancel();
    this.root.hidden = true;
    this.g.refreshPopups(); // they name keys
  }

  say(msg, kind = '') {
    text(this.note, msg);
    this.note.className = `note ${kind}`;
  }

  render() {
    const { g } = this;
    const keys = keysOf(g.settings);
    const groups = (name) => el('section', {}, el('h4', {}, tr(name)), ...ACTIONS.filter((a) => a.group === name).map((a) => el(
      'div.bind', {}, el('span', {}, a.name), ...Array.from({ length: KEYS_EACH }, (_, i) => this.field(a, i, keys.of[a.id])),
    )));
    const extra = [
      el('section', {}, g.toggle('quickCast', tr`Quick cast`, tr`Abilities fire at the cursor without a second click`)),
      null,
      el('section', {}, g.slider('panSpeed', tr`Camera speed`, 0.4, 2), g.toggle('edgePan', tr`Move the camera at the screen edges`), g.toggle('lockCamera', tr`Camera follows my hero`)),
    ];
    this.root.replaceChildren(el('div.box.wide', {},
      el('div.helphead', {}, el('h2', {}, tr`Change keys`), g.layoutPicker(() => {
        this.cancel();
        this.say(HINT);
        this.render();
      })),
      this.note,
      el('div.binds', {}, ...COLUMNS.map((names, i) => el('div', {}, ...names.map(groups), extra[i]))),
      el('div.buttons', {},
        el('small.credits', {}, tr`The left mouse button always selects, the right one always moves and attacks. Shift, Alt and Esc keep their meaning, too.`),
        el('button', {
          disabled: !isChanged(g.settings),
          onclick: () => {
            g.setSetting('binds', resetBinds(g.settings));
            this.say(tr`All keys are back to normal.`);
            this.render();
          },
        }, tr`Reset keys`),
        el('button.main', { onclick: () => this.close() }, tr`Done`))));
  }

  field(action, slot, codes) {
    const code = codes[slot];
    const none = !codes.some(Boolean) && slot === 0;
    const btn = el(`button.field${code ? '' : none ? '.none' : '.free'}`, {
      onclick: () => this.wait({ action, slot, btn }),
      oncontextmenu: (e) => {
        e.preventDefault();
        if (code) this.assign(action, slot, null);
      },
      onkeydown: (e) => { if (code && (e.code === 'Delete' || e.code === 'Backspace')) this.assign(action, slot, null); },
    }, code ? longLabel(code) : none ? tr`No key` : '+');
    btn.ariaLabel = `${action.name}, ${slot ? tr`second key` : tr`first key`}: ${code ? longLabel(code) : tr`none`}`;
    btn.dataset.field = `${action.id}:${slot}`;
    return btn;
  }

  wait(w) {
    this.waiting = { ...w, was: w.btn.textContent };
    w.btn.classList.add('waiting');
    w.btn.textContent = tr`Press…`;
    this.say(tr`Press a key or a mouse button for “${w.action.name}”. Esc cancels.`, 'ask');
  }

  /** Stop waiting. The field stays where it is, so that a click can go on to another one. */
  cancel() {
    const w = this.waiting;
    if (!w) return;
    this.waiting = null;
    w.btn.classList.remove('waiting');
    w.btn.textContent = w.was;
    this.say(HINT);
  }

  keyDown(e) {
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (this.waiting) this.cancel();
      else this.close();
    } else if (this.waiting) this.take(e.code, e);
  }

  /** The player has pressed something for the field that waits. */
  take(code, e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    const { action, slot } = this.waiting;
    if (!allowed(code)) {
      this.say(tr`This key is needed by the game or the browser. Press another one, or Esc to cancel.`, 'bad');
      return;
    }
    this.cancel();
    this.assign(action, slot, code);
  }

  assign(action, slot, code) {
    const { g } = this;
    const { binds, lost } = rebind(g.settings, action.id, slot, code);
    g.setSetting('binds', binds);
    if (!code) this.say(tr`Removed a key from “${action.name}”.`);
    else this.say([tr`${longLabel(code)} is now “${action.name}”.`, lost && tr`It was taken from “${lost}”.`].filter(Boolean).join(' '), lost ? 'bad' : 'good');
    this.render();
    $(`[data-field="${action.id}:${slot}"]`, this.root).focus();
  }
}
