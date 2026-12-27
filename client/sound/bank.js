// The recordings of the game. A bank is one file, client/sound/<name>.bank, with many MP3s and a list of them in front.
// All banks are made by tools/build-sounds.js.
//   4 bytes 'LANS', 4 bytes length of the list, the list as JSON, then the MP3s
//   list: { rate, click: [at, size], clips: { name: [at, size, seconds] }, ... } and whatever else belongs to the bank

const MAGIC = 0x4c414e53;
/** Every bank begins with a click after this many seconds of silence. Where it is heard tells how much silence this browser puts in front of an MP3. */
export const CLICK = 0.1;
/** Loops begin and end with this much of their other end, so that it does not matter where exactly a browser cuts. */
export const OVERLAP = 0.12;

/** Take a file apart. Also used by the tests, which run without a browser. */
export function unpack(buffer) {
  const view = new DataView(buffer);
  if (view.getUint32(0, false) !== MAGIC) throw new Error('not a sound bank');
  const n = view.getUint32(4, true);
  const list = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, n)));
  return { list, mp3: ([at, size]) => buffer.slice(8 + n + at, 8 + n + at + size) };
}

const banks = new Map();
const decoders = new Map();
/** Decodes without an AudioContext of its own, which browsers only allow after the first click. */
const decode = (mp3, rate) => {
  if (!decoders.has(rate)) decoders.set(rate, new OfflineAudioContext(1, 1, rate));
  return decoders.get(rate).decodeAudioData(mp3);
};

/** @param {string} name of the file, @param {number} rate samples per second in memory: less is enough for music in the background */
export function bank(name, rate = 48000) {
  let b = banks.get(name);
  if (!b) banks.set(name, (b = open(name, rate).catch((e) => { console.warn(`Sound ${name}: ${e.message}`); return null; })));
  return b;
}

/** Give the memory of a bank back. */
export const forget = (name) => banks.delete(name);

async function open(name, rate) {
  const res = await fetch(`/client/sound/${name}.bank`);
  if (!res.ok) throw new Error(`${res.status}`);
  const { list, mp3 } = unpack(await res.arrayBuffer());
  const click = (await decode(mp3(list.click), rate)).getChannelData(0);
  let at = 0;
  for (let i = 0; i < click.length; i++) if (Math.abs(click[i]) > Math.abs(click[at])) at = i;
  const skip = Math.max(0, at / rate - CLICK);
  return {
    list,
    has: (key) => key in list.clips,
    /** One recording: { buffer, skip: where it begins in there, seconds: how long it is } */
    async clip(key) {
      const c = list.clips[key];
      return c ? { buffer: await decode(mp3(c), rate), skip, seconds: c[2] } : null;
    },
  };
}
