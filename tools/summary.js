// Combines the output of several tools/simulate.js runs (see tools/batch.sh).
import { readdirSync, readFileSync } from 'node:fs';
import { TEAM_NAMES } from '../shared/constants.js';

const dir = process.argv[2];
const text = readdirSync(dir).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
const games = [...text.matchAll(/^#(\d+) winner (\S+) (\S+) score (\d+)-(\d+) worst tick ([\d.]+)ms/gm)];
const toSec = (t) => t.split(':').reduce((m, s) => m * 60 + Number(s), 0);
const times = games.map((g) => toSec(g[3])).sort((a, b) => a - b);
const f = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const q = (p) => f(times[Math.min(times.length - 1, Math.floor(times.length * p))]);
const count = (w) => games.filter((g) => g[2] === w).length;
console.log(`${games.length} games: ${TEAM_NAMES[0]} ${count(TEAM_NAMES[0])} - ${count(TEAM_NAMES[1])} ${TEAM_NAMES[1]}, unfinished ${count('-')}`);
console.log(`length: min ${q(0)}, 25% ${q(0.25)}, median ${q(0.5)}, 75% ${q(0.75)}, max ${q(1)}; kills per game ${(games.reduce((s, g) => s + Number(g[4]) + Number(g[5]), 0) / games.length).toFixed(0)}; worst tick ${Math.max(...games.map((g) => Number(g[6])))}ms`);
const errors = [...text.matchAll(/^\w*Error: .*$/gm)].map((m) => m[0]);
if (errors.length) console.log('ERRORS:', [...new Set(errors)].join('\n'), text.match(/Error: [^]*?\n\n/)?.[0]);
const heroes = {};
for (const m of text.matchAll(/^(\w+)\s+games (\d+)\s+win\s+(\d+)%\s+K\/D\/A ([\d.]+)\/([\d.]+)\/([\d.]+)\s+GPM (\d+)\s+LH (\d+)\s+hero dmg (\d+)\s+bld dmg (\d+)/gm)) {
  const n = Number(m[2]);
  const h = (heroes[m[1]] ??= { n: 0, v: Array(8).fill(0) });
  h.n += n;
  [3, 4, 5, 6, 7, 8, 9, 10].forEach((i, k) => { h.v[k] += Number(m[i]) * n; });
}
const rows = Object.entries(heroes).map(([id, h]) => [id, h.n, ...h.v.map((v) => v / h.n)]).sort((a, b) => b[2] - a[2]);
console.log('hero       games  win%   K     D     A     GPM   LH    heroDmg  bldDmg');
for (const [id, n, win, k, d, a, gpm, lh, hd, bd] of rows) {
  console.log(`${id.padEnd(10)} ${String(n).padEnd(6)} ${win.toFixed(0).padEnd(6)} ${k.toFixed(1).padEnd(5)} ${d.toFixed(1).padEnd(5)} ${a.toFixed(1).padEnd(5)} ${gpm.toFixed(0).padEnd(5)} ${lh.toFixed(0).padEnd(5)} ${hd.toFixed(0).padEnd(8)} ${bd.toFixed(0)}`);
}
