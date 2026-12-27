// WebSocket connection with automatic reconnect. The token identifies this player across reloads.
const KEY = 'lancients.token';
const SILENCE = 4000; // milliseconds without an answer before we dial again

const load = () => {
  try {
    return sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};
const save = (t) => {
  try {
    sessionStorage.setItem(KEY, t);
    localStorage.setItem(KEY, t);
  } catch {
    // private browsing: reconnecting after a reload will not work, everything else does
  }
};

export class Net {
  /** @param {object} handlers one function per message type, plus open() and close() */
  constructor(name, handlers) {
    this.name = name;
    this.on = handlers;
    this.token = load();
    this.rtt = 0;
    this.load = 0;
    this.connected = false;
    this.waiting = 0; // when we sent the oldest unanswered request
    this.page = Math.random().toString(36).slice(2); // tells a reconnect apart from a second tab
    this.connect();
    setInterval(() => this.check(), 1000);
  }

  connect() {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    this.ws = new WebSocket(`${proto}://${location.host}/ws`);
    this.ws.onopen = () => {
      this.connected = true;
      this.send({ t: 'hello', name: this.name(), token: this.token, page: this.page });
      this.on.open?.();
    };
    this.ws.onmessage = (e) => {
      this.waiting = 0;
      const m = JSON.parse(e.data);
      if (m.t === 'rtt') {
        this.rtt = Math.round(performance.now() - m.n);
        this.load = m.load;
        return;
      }
      if (m.t === 'welcome') {
        this.token = m.token;
        save(m.token);
      }
      this.on[m.t]?.(m);
    };
    this.ws.onclose = () => this.lost();
  }

  lost() {
    this.ws.onclose = this.ws.onmessage = null;
    if (this.connected) this.on.close?.();
    this.connected = false;
    this.waiting = 0;
    setTimeout(() => this.connect(), 1000);
  }

  /** Measure the round trip, and notice when a connection has died without being closed (Wi-Fi gone, cable pulled). */
  check() {
    if (!this.connected) return;
    const now = performance.now();
    if (this.waiting && now - this.waiting > SILENCE) {
      this.ws.close();
      this.lost();
      return;
    }
    this.waiting ||= now;
    this.send({ t: 'rtt', n: Math.round(now) });
  }

  send(o) {
    if (this.ws.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(o));
  }

  /** In-game order. */
  order(k, data) { this.send({ t: 'o', k, ...data }); }
}
