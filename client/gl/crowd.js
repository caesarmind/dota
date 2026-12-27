// Draws all moving figures and buildings: one call per model, however many of them there are.
import { Stream } from './core.js';
import { FRAME } from './shaders.js';
import { MAX_BONES } from './rig.js';

const ROWS = 384;
const FLOATS = 16;

/** Figures behind trees and buildings shine through as flat shapes in the colour of their side. */
export const GHOST_FS = `
${FRAME}
in vec3 vP;
in vec3 vN;
flat in vec4 vRim;
out vec4 o;
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(uEye.xyz - vP)));
  o = vec4(vRim.rgb * (0.16 + 0.55 * f * f), 0.42);
}`;

export class Crowd {
  constructor(glx, models) {
    this.glx = glx;
    this.models = models;
    this.bones = glx.texture(MAX_BONES * 3, ROWS, { format: 'RGBA32F', linear: false });
    this.matrices = new Float32Array(MAX_BONES * 12 * ROWS);
    this.stream = new Stream(glx, FLOATS, ROWS);
    this.vaos = new Map();
    this.list = [];
    this.batches = [];
  }

  begin() { this.list.length = 0; }

  /**
   * @param {object} fig a Figure after update()
   * @param {{ group?: number, flash?: number, alpha?: number, tint?: number[], rim?: number[], team?: number[], glow?: number, seed?: number }} o
   *   group: bit that tells when to draw it; tint and rim: [r, g, b, amount]; team: colour of banners and cloth
   */
  add(fig, { group = 1, flash = 0, alpha = 1, tint = NONE, rim = NONE, team = WHITE, glow = 1, seed = 0 } = {}) {
    const row = this.list.length;
    if (row >= ROWS) return;
    fig.solver.write(this.matrices, row * MAX_BONES * 12);
    this.list.push({ model: fig.model, group, row, flash, alpha, tint, rim, team, glow, seed });
  }

  end() {
    const { list, stream, glx } = this;
    if (!list.length) {
      this.batches.length = 0;
      return;
    }
    const n = list.length;
    list.sort((a, b) => a.group - b.group || (a.model.id < b.model.id ? -1 : a.model.id > b.model.id ? 1 : 0));
    stream.n = 0;
    this.batches.length = 0;
    let last = null;
    for (const e of list) {
      const o = stream.next();
      const d = stream.data;
      d[o] = e.row;
      d[o + 1] = e.flash;
      d[o + 2] = e.alpha;
      d[o + 3] = e.seed;
      d.set(e.tint, o + 4);
      d.set(e.rim, o + 8);
      d[o + 12] = e.team[0];
      d[o + 13] = e.team[1];
      d[o + 14] = e.team[2];
      d[o + 15] = e.glow;
      if (last && last.model === e.model && last.group === e.group) last.n++;
      else this.batches.push((last = { model: e.model, group: e.group, from: stream.n - 1, n: 1 }));
    }
    stream.upload();
    glx.update(this.bones, this.matrices, 0, 0, MAX_BONES * 3, n);
  }

  /** Draw the figures whose group is in the mask. */
  draw(prog, mask, uniforms) {
    const { glx } = this;
    const { gl } = glx;
    glx.bind(4, this.bones);
    glx.use(prog, { uBones: 4, ...uniforms });
    for (const b of this.batches) {
      if (!(b.group & mask)) continue;
      let vao = this.vaos.get(b.model.id);
      if (!vao) {
        vao = this.models.vao(b.model, { buffer: this.stream.buffer, stride: FLOATS * 4, divisor: 1, attrs: ATTRS.map(([l, o]) => [l, 4, 'FLOAT', o]) });
        this.vaos.set(b.model.id, vao);
      }
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.stream.buffer);
      for (const [l, o] of ATTRS) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, FLOATS * 4, b.from * FLOATS * 4 + o);
      if (b.model.info.leaves !== undefined) gl.disable(gl.CULL_FACE);
      else gl.enable(gl.CULL_FACE);
      glx.set(prog, { uSize: b.model.size });
      gl.drawElementsInstanced(gl.TRIANGLES, b.model.count, b.model.type, 0, b.n);
    }
    gl.enable(gl.CULL_FACE);
  }
}
const NONE = [0, 0, 0, 0];
const WHITE = [1, 1, 1];
const ATTRS = [[8, 0], [9, 16], [10, 32], [11, 48]];
