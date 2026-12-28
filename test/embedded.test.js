// The ready-to-run program (cmd/lancients) runs the lobby, the match and the rules without Node. `go test ./...` checks the
// program itself; these tests notice without Go when the JavaScript would no longer work in there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('ready-to-run program: its JavaScript uses nothing that only Node has', () => {
  const files = new Map(); // url -> code without comments
  const visit = (url) => {
    if (files.has(url.pathname)) return;
    const code = readFileSync(url, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    files.set(url.pathname, code);
    for (const [, from] of code.matchAll(/^(?:import|export)\b[^;]*?from '([^']+)';/gm)) {
      assert.match(from, /^\./, `${url.pathname} imports ${from}`);
      visit(new URL(from, url));
    }
  };
  visit(new URL('../server/embedded.js', import.meta.url));
  assert.ok(files.size > 20, 'finds the imports');
  const missing = ['Buffer', 'process', 'global', 'require', 'console', 'setInterval', 'setImmediate', 'queueMicrotask', 'structuredClone', 'fetch', 'URL', 'TextEncoder', 'TextDecoder', 'Intl', 'atob'];
  for (const [file, code] of files) {
    const used = code.match(new RegExp(`(?<![\\w.$'"])(?:${missing.join('|')})(?=[.(\\[])`));
    assert.equal(used, null, `${file} uses ${used?.[0]}, but provide() in cmd/lancients/game.go does not have it`);
  }
});

test('ready-to-run program: a player gets from the first hello into a match', async () => {
  const sent = [];
  const waiting = new Map();
  const { setTimeout: later, clearTimeout: never } = globalThis;
  globalThis.host = { urls: ['http://192.0.2.1:8080'], log() {}, silence: () => 0, drop() {}, send: (id, text) => sent.push([id, JSON.parse(text)]) };
  // the clock of the match only moves when we say so
  globalThis.setTimeout = (fn) => { waiting.set(waiting.size, fn); return waiting.size - 1; };
  globalThis.clearTimeout = (id) => waiting.delete(id);
  try {
    const game = await import('../server/embedded.js');
    const last = (id, t) => sent.findLast(([to, m]) => to === id && m.t === t)?.[1];
    game.opened(7);
    game.received(7, '{"t":"hello","name":"Ann"}');
    assert.equal(last(7, 'welcome').name, 'Ann');
    assert.match(last(7, 'welcome').token, /^[0-9a-f]{24}$/);
    assert.deepEqual(last(7, 'lobby').urls, ['http://192.0.2.1:8080']);
    game.received(7, 'nonsense');
    game.received(7, '{"t":"sit","team":0,"slot":0}');
    game.received(7, '{"t":"start"}');
    assert.equal(last(7, 'start').you, 0);
    await new Promise((r) => { later(r, 50); });
    for (const fn of [...waiting.values()]) fn();
    assert.ok(last(7, 's').T > last(7, 'start').T, 'the match runs');
    game.received(7, '{"t":"abort"}');
    assert.equal(last(7, 'lobby').playing, false);
    game.closed(7);
    game.received(7, '{"t":"hello"}'); // too late, must not hurt
  } finally {
    globalThis.setTimeout = later;
    globalThis.clearTimeout = never;
    delete globalThis.host;
  }
});
