// Things that stand around by the thousand: trees, rocks, grass, lamps. They never move, so their places are sorted
// into squares once, and only the squares in view are handed to the graphics card.

const CELL = 400;
const FROM = -2000;
const SIDE = 35;
const FLOATS = 16; // 3 rows of a matrix, tint + glow

export class Scatter {
  constructor(glx, models) {
    this.glx = glx;
    this.models = models;
    this.types = new Map(); // model id -> { model, list, starts, all, buffer, vao, n }
    this.range = '';
  }

  /**
   * @param {{ yaw?: number, s?: number, sy?: number, tilt?: number, roll?: number, tint?: number[], glow?: number }} o
   */
  add(id, x, y, z, { yaw = 0, s = 1, sy = s, tilt = 0, roll = 0, tint = [1, 1, 1], glow = 1 } = {}) {
    let t = this.types.get(id);
    if (!t) {
      const model = this.models.get(id);
      if (!model) return;
      this.types.set(id, (t = { id, model, list: [] }));
    }
    const [c, k] = [Math.cos(yaw), Math.sin(yaw)];
    const [ct, st, cr, sr] = [Math.cos(tilt), Math.sin(tilt), Math.cos(roll), Math.sin(roll)];
    // yaw, then tilt around x, then roll around z
    const m = [c * cr + k * st * sr, -c * sr + k * st * cr, k * ct, ct * sr, ct * cr, -st, -k * cr + c * st * sr, k * sr + c * st * cr, c * ct];
    t.list.push({ cell: cellOf(x, z), v: [m[0] * s, m[1] * sy, m[2] * s, x, m[3] * s, m[4] * sy, m[5] * s, y, m[6] * s, m[7] * sy, m[8] * s, z, ...tint.map((v) => v * 0.86), glow] });
  }

  /** Sort everything; nothing can be added afterwards. */
  seal() {
    for (const t of this.types.values()) {
      t.list.sort((a, b) => a.cell - b.cell);
      t.all = new Float32Array(t.list.length * FLOATS);
      t.starts = new Uint32Array(SIDE * SIDE + 1);
      t.list.forEach((e, i) => {
        t.all.set(e.v, i * FLOATS);
        t.starts[e.cell + 1]++;
      });
      for (let i = 0; i < SIDE * SIDE; i++) t.starts[i + 1] += t.starts[i];
      t.total = t.list.length;
      t.list = null;
      t.n = 0;
      t.now = new Float32Array(0);
      const { info } = t.model;
      t.leafy = info.leaves !== undefined;
      t.tree = info.leaves > 0;
      t.small = info.top < 50;
      t.buffer = this.glx.gl.createBuffer();
      t.vao = this.models.vao(t.model, { buffer: t.buffer, stride: FLOATS * 4, divisor: 1, attrs: [[8, 4, 'FLOAT', 0], [9, 4, 'FLOAT', 16], [10, 4, 'FLOAT', 32], [11, 4, 'FLOAT', 48]] });
    }
  }

  /** Choose what is in view: { x0, x1, z0, z1 } */
  look(view) {
    const f = (v) => Math.min(SIDE - 1, Math.max(0, Math.floor((v - FROM) / CELL)));
    const [i0, i1, j0, j1] = [f(view.x0), f(view.x1), f(view.z0), f(view.z1)];
    const key = `${i0},${i1},${j0},${j1}`;
    if (key === this.range) return;
    this.range = key;
    const { gl } = this.glx;
    for (const t of this.types.values()) {
      let n = 0;
      for (let j = j0; j <= j1; j++) n += t.starts[j * SIDE + i1 + 1] - t.starts[j * SIDE + i0];
      if (t.now.length < n * FLOATS) t.now = new Float32Array(Math.ceil(n * 1.4) * FLOATS);
      let at = 0;
      for (let j = j0; j <= j1; j++) {
        const [a, b] = [t.starts[j * SIDE + i0], t.starts[j * SIDE + i1 + 1]];
        if (b > a) t.now.set(t.all.subarray(a * FLOATS, b * FLOATS), at);
        at += (b - a) * FLOATS;
      }
      t.n = n;
      if (!n) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, t.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, t.now, gl.DYNAMIC_DRAW, 0, n * FLOATS);
    }
  }

  /**
   * @param {(t: object) => object | null} choose which program draws a type; null leaves it out
   * @param {number} leaves share of the leaves to draw
   */
  draw(choose, leaves = 1) {
    const { gl } = this.glx;
    let last = null;
    for (const t of this.types.values()) {
      if (!t.n) continue;
      const p = choose(t);
      if (!p) continue;
      if (p !== last) {
        this.glx.use(p);
        last = p;
      }
      if (t.leafy) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      this.glx.set(p, { uSize: t.model.size });
      gl.bindVertexArray(t.vao);
      const count = t.tree ? t.model.info.leaves + Math.floor(((t.model.count - t.model.info.leaves) * leaves) / 3) * 3 : t.model.count;
      gl.drawElementsInstanced(gl.TRIANGLES, count, t.model.type, 0, t.n);
    }
    gl.enable(gl.CULL_FACE);
  }
}

function cellOf(x, z) {
  const f = (v) => Math.min(SIDE - 1, Math.max(0, Math.floor((v - FROM) / CELL)));
  return f(z) * SIDE + f(x);
}
