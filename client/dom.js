// Tiny DOM helpers. All text goes through textContent, so player names and chat cannot inject markup.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** el('div.cls#id', { title, onclick, dataset }, ...children) */
export function el(spec, props = {}, ...children) {
  const [, tag, id, cls] = /^([a-z0-9]+)(?:#([\w-]+))?((?:\.[\w-]+)*)$/i.exec(spec);
  const n = document.createElement(tag);
  if (id) n.id = id;
  if (cls) n.className = cls.slice(1).replaceAll('.', ' ');
  for (const [k, v] of Object.entries(props)) {
    if (k === 'html') n.innerHTML = v; // trusted markup only (icons)
    else if (k === 'style') Object.assign(n.style, v);
    else if (k === 'vars') for (const [a, b] of Object.entries(v)) n.style.setProperty(a, b);
    else if (k === 'dataset') Object.assign(n.dataset, v);
    else if (k in n) n[k] = v;
    else n.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) n.append(c);
  return n;
}

/** Writing to the DOM only when something changed keeps the HUD cheap. */
export function text(n, v) {
  const s = String(v);
  if (n.__t !== s) {
    n.__t = s;
    n.textContent = s;
  }
}
export function html(n, v) {
  if (n.__h !== v) {
    n.__h = v;
    n.innerHTML = v;
  }
}
export function css(n, k, v) {
  const key = `__s${k}`;
  if (n[key] !== v) {
    n[key] = v;
    if (k.startsWith('--')) n.style.setProperty(k, v);
    else n.style[k] = v;
  }
}
export function cls(n, name, on) {
  const key = `__c${name}`;
  if (n[key] !== !!on) {
    n[key] = !!on;
    n.classList.toggle(name, !!on);
  }
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Copies text. Guests open the game by IP address over plain http, where browsers offer no clipboard API. */
export async function copy(str) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(str);
      return true;
    }
  } catch { /* not permitted: try the old way */ }
  const box = el('textarea', { value: str, style: { position: 'fixed', opacity: 0 } });
  document.body.append(box);
  box.select();
  const ok = document.execCommand('copy');
  box.remove();
  return ok;
}
