// Loads client/models.bin (made by tools/build-models.js) and keeps the meshes on the graphics card.

const VERTEX = 28;
const LAYOUT = [
  [0, 3, 'SHORT', 0, 'norm'], [1, 3, 'BYTE', 8, 'norm'], [2, 4, 'UNSIGNED_BYTE', 12, 'norm'],
  [3, 4, 'UNSIGNED_BYTE', 16, 'norm'], [4, 4, 'UNSIGNED_BYTE', 20, 'int'], [5, 4, 'UNSIGNED_BYTE', 24, 'norm'],
];

export class Models {
  static async load(glx, url = '/client/models.bin') {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    const buf = await res.arrayBuffer();
    const view = new DataView(buf);
    if (view.getUint32(0, false) !== 0x4c414d31) throw new Error('models.bin has an unknown format');
    const n = view.getUint32(4, true);
    const { models } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n)));
    const out = new Models(glx);
    for (const m of models) {
      const vertices = glx.buffer(new Uint8Array(buf, 8 + n + m.vAt, m.verts * VERTEX));
      glx.gl.bindVertexArray(null);
      const index = glx.buffer(new Uint8Array(buf, 8 + n + m.tAt, m.count * (m.wide ? 4 : 2)), 'STATIC_DRAW', 'ELEMENT_ARRAY_BUFFER');
      out.map.set(m.id, { ...m, vertices, index, type: m.wide ? glx.gl.UNSIGNED_INT : glx.gl.UNSIGNED_SHORT });
    }
    return out;
  }

  constructor(glx) {
    this.glx = glx;
    this.map = new Map();
  }

  get(id) { return this.map.get(id); }

  /** Vertex array of a model together with per-instance data. */
  vao(model, instances) { return this.glx.vao([{ buffer: model.vertices, stride: VERTEX, attrs: LAYOUT }, instances], model.index); }

  draw(model, vao, count) {
    const { gl } = this.glx;
    gl.bindVertexArray(vao);
    gl.drawElementsInstanced(gl.TRIANGLES, model.count, model.type, 0, count);
  }
}
