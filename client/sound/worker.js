// Makes the sounds beside the game, so that nothing stutters. Asked with { id, kind, name, arg }, answers with
// { id, rate, parts: { all: [Float32Array, ...] } }.
import { make } from './make.js';

onmessage = ({ data }) => {
  let out = null;
  try {
    out = make(data.kind, data.name, data.arg);
  } catch (e) {
    console.error(`Sound ${data.kind} ${data.name}:`, e);
  }
  postMessage({ id: data.id, ...out }, out ? Object.values(out.parts).flat().map((a) => a.buffer) : []);
};
