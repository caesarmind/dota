// Serves the browser client straight from disk.
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon',
};
/** Only these folders are reachable from the network. */
const PUBLIC = ['client', 'shared'];
/** Worth compressing: the models shrink to less than half, which matters over Wi-Fi. */
const PACKED = new Set(['.html', '.js', '.css', '.svg', '.json', '.bin']);
const packed = new Map(); // file -> { etag, body: promise of the compressed file }

function pack(file, etag) {
  let p = packed.get(file);
  if (p?.etag !== etag) {
    p = { etag, body: readFile(file).then((b) => promisify(gzip)(b)) };
    p.body.catch(() => packed.delete(file));
    packed.set(file, p);
  }
  return p.body;
}

export async function serveStatic(req, res) {
  const fail = (code, text) => {
    res.writeHead(code, { 'Content-Type': 'text/plain' });
    res.end(text);
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') return fail(405, 'Method not allowed');
  let path;
  try {
    path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    return fail(400, 'Bad request');
  }
  if (path === '/') path = '/client/index.html';
  if (path === '/favicon.ico') path = '/client/icon.svg';
  const rel = normalize(path).replace(/^[\\/]+/, '');
  if (!PUBLIC.includes(rel.split(sep)[0]) || rel.includes('..') || rel.includes('\0')) return fail(404, 'Not found');
  const file = join(ROOT, rel);
  try {
    const info = await stat(file);
    if (!info.isFile()) return fail(404, 'Not found');
    const etag = `W/"${info.size.toString(36)}-${Math.floor(info.mtimeMs).toString(36)}"`;
    const headers = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: etag, 'X-Content-Type-Options': 'nosniff' };
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      res.end();
      return undefined;
    }
    const small = PACKED.has(extname(file)) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
    if (small) headers['Content-Encoding'] = 'gzip';
    if (PACKED.has(extname(file))) headers.Vary = 'Accept-Encoding';
    const body = await (small ? pack(file, etag) : readFile(file));
    res.writeHead(200, { ...headers, 'Content-Length': body.length });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    return fail(404, 'Not found');
  }
  return undefined;
}
