// Sculpts all 3D models and writes client/models.bin. Only needed after changing something in tools/sculpt/.
//   node tools/build-models.js             everything, on all processor cores
//   node tools/build-models.js korgath     only the named models, the others are kept
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { MODELS } from './sculpt/index.js';

const FILE = fileURLToPath(new URL('../client/models.bin', import.meta.url));
export const VERTEX = 28; // bytes: 3 x int16 position, padding, normal, colour + shade, surface, bones, weights

/** Baked model -> bytes. */
function pack(m) {
  const n = m.pos.length / 3;
  const size = m.pos.reduce((s, v) => Math.max(s, Math.abs(v)), 1e-3);
  const v = Buffer.alloc(n * VERTEX);
  const u8 = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));
  for (let i = 0; i < n; i++) {
    const o = i * VERTEX;
    for (let k = 0; k < 3; k++) {
      v.writeInt16LE(Math.round((m.pos[i * 3 + k] / size) * 32767), o + k * 2);
      v.writeInt8(Math.max(-127, Math.min(127, Math.round(m.nrm[i * 3 + k] * 127))), o + 8 + k);
    }
    for (let k = 0; k < 4; k++) {
      v[o + 12 + k] = u8(m.col[i * 4 + k]);
      v[o + 16 + k] = k === 3 ? m.prop[i * 4 + 3] : u8(m.prop[i * 4 + k]);
      v[o + 20 + k] = m.bone[i * 4 + k];
      v[o + 24 + k] = u8(m.weight[i * 4 + k]);
    }
  }
  const t = Buffer.from(n > 65535 ? Uint32Array.from(m.tri).buffer : Uint16Array.from(m.tri).buffer);
  return { head: { id: m.id, height: m.height, size, verts: n, count: m.tri.length, wide: n > 65535, bones: m.bones, info: m.info }, v, t };
}

function read() {
  const out = new Map();
  if (!existsSync(FILE)) return out;
  const b = readFileSync(FILE);
  const n = b.readUInt32LE(4);
  const base = 8 + n;
  for (const h of JSON.parse(b.subarray(8, base).toString()).models) {
    const { vAt, tAt, ...head } = h;
    out.set(h.id, { head, v: b.subarray(base + vAt, base + vAt + h.verts * VERTEX), t: b.subarray(base + tAt, base + tAt + h.count * (h.wide ? 4 : 2)) });
  }
  return out;
}

function write(parts) {
  let at = 0;
  const heads = [];
  const chunks = [];
  const put = (b) => {
    const pos = at;
    chunks.push(b);
    at += b.length;
    if (at % 4) {
      chunks.push(Buffer.alloc(4 - (at % 4)));
      at += 4 - (at % 4);
    }
    return pos;
  };
  for (const { head, v, t } of parts) heads.push({ ...head, vAt: put(v), tAt: put(t) });
  let json = JSON.stringify({ models: heads });
  json += ' '.repeat((4 - (Buffer.byteLength(json) % 4)) % 4);
  const h = Buffer.from(json);
  const start = Buffer.alloc(8);
  start.write('LAM1');
  start.writeUInt32LE(h.length, 4);
  const all = Buffer.concat([start, h, ...chunks]);
  writeFileSync(FILE, all);
  return all.length;
}

if (isMainThread) {
  const names = process.argv.slice(2);
  const jobs = names.length ? names : Object.keys(MODELS);
  for (const n of jobs) {
    if (!MODELS[n]) {
      console.error(`Unknown model "${n}". Known: ${Object.keys(MODELS).join(' ')}`);
      process.exit(1);
    }
  }
  const done = names.length ? read() : new Map();
  const began = performance.now();
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism()) }, () => new Promise((resolve, reject) => {
    const w = new Worker(fileURLToPath(import.meta.url));
    const next = () => {
      const id = queue.shift();
      if (id) w.postMessage(id);
      else {
        w.terminate();
        resolve();
      }
    };
    w.on('message', (r) => {
      done.set(r.id, { head: r.head, v: Buffer.from(r.v), t: Buffer.from(r.t) });
      console.log(`${r.id.padEnd(18)} ${String(r.head.count / 3).padStart(6)} triangles ${String(r.head.verts).padStart(6)} vertices ${r.head.bones.length} bones ${(r.ms / 1000).toFixed(1)} s`);
      next();
    });
    w.on('error', reject);
    next();
  })));
  const order = Object.keys(MODELS).filter((k) => done.has(k));
  const bytes = write(order.map((k) => done.get(k)));
  console.log(`${order.length} models, ${(bytes / 1e6).toFixed(2)} MB, ${((performance.now() - began) / 1000).toFixed(1)} s`);
} else {
  parentPort.on('message', (id) => {
    const t0 = performance.now();
    const p = pack(MODELS[id]().bake());
    parentPort.postMessage({ id, head: p.head, v: p.v, t: p.t, ms: performance.now() - t0 });
  });
}
