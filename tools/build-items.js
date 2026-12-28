// Paints the pictures of the items in tools/sculpt/items.js and writes client/items/<id>.png. Only needed after changing something there.
//   node tools/build-items.js                all of them, on all processor cores
//   node tools/build-items.js ogre_blade     only the named ones
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { SHAPES } from './sculpt/items.js';
import { paint, png } from './sculpt/paint.js';

const SIZE = 128;

if (isMainThread) {
  const names = process.argv.slice(2);
  for (const n of names) {
    if (!SHAPES[n]) {
      console.error(`Unknown item "${n}". Known: ${Object.keys(SHAPES).join(' ')}`);
      process.exit(1);
    }
  }
  const began = performance.now();
  const queue = names.length ? names : Object.keys(SHAPES);
  const total = queue.length;
  let bytes = 0;
  await Promise.all(Array.from({ length: Math.min(total, availableParallelism()) }, () => new Promise((resolve, reject) => {
    const w = new Worker(fileURLToPath(import.meta.url));
    const next = () => {
      const id = queue.shift();
      if (id) w.postMessage(id);
      else {
        w.terminate();
        resolve();
      }
    };
    w.on('message', ({ id, file }) => {
      writeFileSync(new URL(`../client/items/${id}.png`, import.meta.url), file);
      bytes += file.length;
      next();
    });
    w.on('error', reject);
    next();
  })));
  console.log(`${total} pictures, ${Math.round(bytes / 1024)} KB, ${((performance.now() - began) / 1000).toFixed(1)} s`);
} else {
  const seed = (id) => [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
  parentPort.on('message', (id) => parentPort.postMessage({ id, file: png(paint(SHAPES[id], seed(id), SIZE), SIZE) }));
}
