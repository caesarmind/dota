// Minimal RFC 6455 WebSocket server (text frames, ping/pong, fragmentation). No dependencies, so the
// game starts with nothing but Node installed.
import { createHash } from 'node:crypto';
import { EventEmitter } from 'node:events';

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_MESSAGE = 64 * 1024; // clients only ever send small commands
const MAX_BACKLOG = 4 * 1024 * 1024; // drop clients that cannot keep up
const PING_EVERY = 5000;
const DEAD_AFTER = 11000; // milliseconds without any sign of life (browsers answer pings on their own)

const OP = { CONT: 0, TEXT: 1, BINARY: 2, CLOSE: 8, PING: 9, PONG: 10 };

/** Encode an unmasked server -> client frame. */
export function encodeFrame(opcode, payload) {
  const len = payload.length;
  let head;
  if (len < 126) head = Buffer.from([0x80 | opcode, len]);
  else if (len < 65536) {
    head = Buffer.allocUnsafe(4);
    head[0] = 0x80 | opcode;
    head[1] = 126;
    head.writeUInt16BE(len, 2);
  } else {
    head = Buffer.allocUnsafe(10);
    head[0] = 0x80 | opcode;
    head[1] = 127;
    head.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([head, payload]);
}

export class WsConnection extends EventEmitter {
  constructor(socket) {
    super();
    this.socket = socket;
    this.open = true;
    this.buffer = Buffer.alloc(0);
    this.fragments = [];
    this.fragmentOp = 0;
    this.lastSeen = performance.now();
    socket.setNoDelay(true);
    socket.setTimeout(0);
    socket.on('data', (d) => this.onData(d));
    socket.on('close', () => this.finish());
    socket.on('error', () => this.finish());
  }

  send(text) {
    if (!this.open) return;
    if (this.socket.writableLength > MAX_BACKLOG) {
      this.close(1013, 'too slow');
      return;
    }
    this.socket.write(encodeFrame(OP.TEXT, Buffer.from(text, 'utf8')));
  }

  /** Milliseconds since the peer last sent anything. */
  get silence() { return performance.now() - this.lastSeen; }

  /** Called periodically. A pulled network cable never closes a connection, so check for signs of life. */
  heartbeat() {
    if (!this.open) return;
    if (this.silence > DEAD_AFTER) this.terminate();
    else this.socket.write(encodeFrame(OP.PING, Buffer.alloc(0)));
  }

  /** Give up on the peer without a goodbye. */
  terminate() {
    this.socket.destroy();
    this.finish();
  }

  close(code = 1000, reason = '') {
    if (!this.open) return;
    const body = Buffer.alloc(2 + Buffer.byteLength(reason));
    body.writeUInt16BE(code, 0);
    body.write(reason, 2);
    this.socket.write(encodeFrame(OP.CLOSE, body));
    this.socket.end();
    this.finish();
  }

  finish() {
    if (!this.open) return;
    this.open = false;
    this.emit('close');
  }

  onData(chunk) {
    this.lastSeen = performance.now();
    this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk]) : chunk;
    while (this.open) {
      const b = this.buffer;
      if (b.length < 2) return;
      const fin = (b[0] & 0x80) !== 0;
      const op = b[0] & 0x0f;
      const masked = (b[1] & 0x80) !== 0;
      let len = b[1] & 0x7f;
      let pos = 2;
      if (len === 126) {
        if (b.length < 4) return;
        len = b.readUInt16BE(2);
        pos = 4;
      } else if (len === 127) {
        if (b.length < 10) return;
        const big = b.readBigUInt64BE(2);
        if (big > BigInt(MAX_MESSAGE)) {
          this.close(1009, 'message too big');
          return;
        }
        len = Number(big);
        pos = 10;
      }
      if ((b[0] & 0x70) !== 0 || !masked) {
        this.close(1002, 'protocol error'); // reserved bits set, or an unmasked client frame
        return;
      }
      if (len > MAX_MESSAGE) {
        this.close(1009, 'message too big');
        return;
      }
      if (b.length < pos + 4 + len) return;
      const mask = b.subarray(pos, pos + 4);
      const data = Buffer.from(b.subarray(pos + 4, pos + 4 + len));
      for (let i = 0; i < data.length; i++) data[i] ^= mask[i & 3];
      this.buffer = b.subarray(pos + 4 + len);
      this.onFrame(fin, op, data);
    }
  }

  onFrame(fin, op, data) {
    if (op === OP.PING) {
      this.socket.write(encodeFrame(OP.PONG, data));
      return;
    }
    if (op === OP.PONG) return;
    if (op === OP.CLOSE) {
      this.close(1000);
      return;
    }
    if (op === OP.CONT) {
      if (!this.fragments.length) {
        this.close(1002, 'unexpected continuation');
        return;
      }
      this.fragments.push(data);
    } else {
      this.fragments = [data];
      this.fragmentOp = op;
    }
    if (this.fragments.reduce((s, f) => s + f.length, 0) > MAX_MESSAGE) {
      this.close(1009, 'message too big');
      return;
    }
    if (!fin) return;
    const all = this.fragments.length > 1 ? Buffer.concat(this.fragments) : this.fragments[0];
    this.fragments = [];
    if (this.fragmentOp === OP.TEXT) this.emit('message', all.toString('utf8'));
  }
}

/** Attach to an http.Server; calls onConnection(connection, request) for every client on `path`. */
export function attachWebSocket(server, path, onConnection) {
  const all = new Set();
  server.on('upgrade', (req, socket, head) => {
    const key = req.headers['sec-websocket-key'];
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname !== path || !key || (req.headers.upgrade ?? '').toLowerCase() !== 'websocket') {
      socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
      return;
    }
    const accept = createHash('sha1').update(key + GUID).digest('base64');
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    const conn = new WsConnection(socket);
    all.add(conn);
    conn.on('close', () => all.delete(conn));
    onConnection(conn, req);
    if (head.length) conn.onData(head);
  });
  const timer = setInterval(() => all.forEach((c) => c.heartbeat()), PING_EVERY);
  timer.unref();
  server.on('close', () => clearInterval(timer));
  return all;
}
