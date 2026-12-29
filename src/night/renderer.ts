import { backdropFrag, backdropVert, cityFrag, cityVert, downFrag, finishFrag, lightFrag, lightVert, upFrag } from "./shaders";
import { SLOT } from "./looks";
import type { Nums } from "./timeline";
import { buildWorld, LIGHT_FLOATS, paintBus, STRIDE, VIADUCT } from "./world";

export type Shot = {
  n: Nums;
  palette: Float32Array;
  t: number;
  /** Where the bus is on the viaduct, and how far its wheels have turned. */
  busX: number; roll: number; sway: number;
  /** The torch follows the pointer: viewport heights from the bottom left. */
  torch: number; ptrX: number; ptrY: number;
  flicker: number; wave: number;
};

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { fb: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number };

const LEVELS = 5;

/** Vertical field of view, lens shift for the horizon, yaw and pitch, folded into one matrix. */
export function camera(n: Nums, aspect: number) {
  const f = 1 / Math.tan((n.fov * Math.PI) / 360);
  const p = (n.pitch * Math.PI) / 180;
  const y = (n.yaw * Math.PI) / 180;
  // Pitch moves the horizon by itself; the lens makes up the difference so the picture stays as composed.
  const shift = 1 - 2 * (n.horizon - 0.5 * f * Math.tan(p));
  const [cy, sy, cp, sp] = [Math.cos(y), Math.sin(y), Math.cos(p), Math.sin(p)];
  // Rows of the view rotation: right, up, back.
  const right = [cy, 0, sy];
  const back = [-sy * cp, sp, cy * cp];
  const up = [sy * sp, cp, -cy * sp];
  const e = [n.camX, n.camY, n.camZ];
  const dot = (v: number[]) => v[0] * e[0] + v[1] * e[1] + v[2] * e[2];
  const near = 0.4;
  const far = 260;
  const [sx, C, D] = [f / aspect, (far + near) / (near - far), (2 * far * near) / (near - far)];
  const m = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    m[i * 4] = sx * right[i];
    m[i * 4 + 1] = f * up[i] + shift * back[i];
    m[i * 4 + 2] = C * back[i];
    m[i * 4 + 3] = -back[i];
  }
  m[12] = -sx * dot(right);
  m[13] = -f * dot(up) - shift * dot(back);
  m[14] = -C * dot(back) + D;
  m[15] = dot(back);
  const ray = new Float32Array([...right, ...up, ...back]);
  return { m, ray, lens: [sx, f] as const, shift, f };
}

export class Renderer {
  private gl: WebGL2RenderingContext;
  private progs: Record<"back" | "city" | "light" | "down" | "up" | "finish", Prog>;
  private quad: WebGLVertexArrayObject;
  private mesh: WebGLVertexArrayObject;
  private points: WebGLVertexArrayObject;
  private lightCount: number;
  private parts: { city: [number, number]; bus: [number, number]; beam: [number, number] };
  private busTex: WebGLTexture;
  private w = 0;
  private h = 0;
  private samples: number;
  private msaa?: { fb: WebGLFramebuffer; color: WebGLRenderbuffer; depth: WebGLRenderbuffer };
  private scene?: Target;
  private mirror?: Target & { depth: WebGLRenderbuffer };
  private chain: Target[] = [];

  constructor(gl: WebGL2RenderingContext) {
    this.gl = gl;
    this.progs = {
      back: this.program(backdropVert, backdropFrag),
      city: this.program(cityVert, cityFrag),
      light: this.program(lightVert, lightFrag),
      down: this.program(backdropVert, downFrag),
      up: this.program(backdropVert, upFrag),
      finish: this.program(backdropVert, finishFrag),
    };
    this.samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

    this.quad = gl.createVertexArray();
    gl.bindVertexArray(this.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const world = buildWorld();
    this.parts = world;
    this.mesh = gl.createVertexArray();
    gl.bindVertexArray(this.mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, world.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, world.index, gl.STATIC_DRAW);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, STRIDE, 12);
    gl.vertexAttribPointer(2, 4, gl.BYTE, true, STRIDE, 20);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, STRIDE, 24);

    this.lightCount = world.lights.length / LIGHT_FLOATS;
    this.points = gl.createVertexArray();
    gl.bindVertexArray(this.points);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, world.lights, gl.STATIC_DRAW);
    const s = LIGHT_FLOATS * 4;
    [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([size, off], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, s, off);
    });
    gl.bindVertexArray(null);

    this.busTex = gl.createTexture();
    this.repaintBus();
  }

  /** The slogan needs its typeface, which may arrive after the first frame. */
  repaintBus() {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.busTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintBus());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  private program(vs: string, fs: string): Prog {
    const gl = this.gl;
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    return { p, u: {} };
  }

  /** Drivers compile on their own threads; asking for the result too early would stall the page. */
  async ready(stale: () => boolean) {
    const gl = this.gl;
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    const all = Object.values(this.progs);
    while (ext && !stale() && !gl.isContextLost() && !all.every(({ p }) => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) await new Promise((r) => setTimeout(r, 24));
    if (stale()) return;
    for (const { p, u } of all) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p)?.map((s) => gl.getShaderInfoLog(s)).join("\n") || gl.getProgramInfoLog(p) || "link");
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < count; i++) {
        const name = gl.getActiveUniform(p, i)!.name;
        u[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
      }
    }
  }

  private target(w: number, h: number): Target {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fb, tex, w, h };
  }

  resize(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    const gl = this.gl;
    this.w = w;
    this.h = h;
    for (const t of [this.scene, this.mirror, ...this.chain]) if (t) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); }
    if (this.mirror) gl.deleteRenderbuffer(this.mirror.depth);
    if (this.msaa) { gl.deleteFramebuffer(this.msaa.fb); gl.deleteRenderbuffer(this.msaa.color); gl.deleteRenderbuffer(this.msaa.depth); }

    this.scene = this.target(w, h);
    const [color, depth] = [gl.createRenderbuffer(), gl.createRenderbuffer()];
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, gl.RGBA8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    this.msaa = { fb, color, depth };

    const m = this.target(Math.max(2, w >> 1), Math.max(2, h >> 1));
    const md = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, md);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, m.w, m.h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, md);
    this.mirror = { ...m, depth: md };

    this.chain = [];
    for (let i = 1; i <= LEVELS; i++) this.chain.push(this.target(Math.max(2, w >> i), Math.max(2, h >> i)));
  }

  draw(s: Shot) {
    const gl = this.gl;
    const { n } = s;
    const { w, h } = this;
    if (!this.scene || !this.mirror || !this.msaa) return;
    const cam = camera(n, w / h);
    const busAt = [s.busX, VIADUCT.y + s.sway, VIADUCT.lane];
    const onRoad = n.follow > 0.01;

    const common = (p: Prog, rw: number, rh: number) => {
      gl.useProgram(p.p);
      gl.uniform2f(p.u.uRes, rw, rh);
      gl.uniform1f(p.u.uT, s.t);
      gl.uniform1f(p.u.uH, n.horizon);
      gl.uniform1f(p.u.uStars, n.stars);
      gl.uniform1f(p.u.uPower, n.power);
      gl.uniform1f(p.u.uDrill, n.drill);
      gl.uniform1f(p.u.uWave, s.wave);
      gl.uniform1f(p.u.uFlicker, s.flicker);
      gl.uniform3fv(p.u.uC, s.palette);
      gl.uniform3f(p.u.uSun, n.sunX, n.sunY, n.sunR);
      gl.uniform3f(p.u.uMoon, n.moonX, n.moonY, n.moonR);
      gl.uniform3f(p.u.uCam, n.camX, n.camY, n.camZ);
      gl.uniform1f(p.u.uFog, n.fog);
    };

    const pass = (rw: number, rh: number, mirrored: boolean) => {
      gl.viewport(0, 0, rw, rh);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      const b = this.progs.back;
      common(b, rw, rh);
      gl.uniform1f(b.u.uMirror, mirrored ? 1 : 0);
      gl.uniformMatrix3fv(b.u.uRay, false, cam.ray);
      gl.uniform2f(b.u.uLens, cam.lens[0], cam.lens[1]);
      gl.uniform1f(b.u.uShift, cam.shift);
      gl.uniform1i(b.u.uRefl, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, mirrored ? null : this.mirror!.tex);
      gl.bindVertexArray(this.quad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.CULL_FACE);
      gl.frontFace(mirrored ? gl.CW : gl.CCW);
      const c = this.progs.city;
      common(c, rw, rh);
      gl.uniformMatrix4fv(c.u.uVP, false, cam.m);
      gl.uniform1f(c.u.uFlip, mirrored ? 1 : 0);
      // Light comes from wherever the sun is; at night, a cool key from the left.
      const day = Math.min(1, Math.max(0, n.sunY + 0.3) * 2);
      const kx = -0.62 * (1 - day) + (n.sunX * 1.4 + 0.45) * day;
      const kl = Math.hypot(kx, 0.5, 0.45);
      gl.uniform3f(c.u.uKey, kx / kl, 0.5 / kl, 0.45 / kl);
      gl.uniform1f(c.u.uMist, n.mist);
      gl.uniform1f(c.u.uTorch, mirrored ? 0 : s.torch);
      gl.uniform2f(c.u.uPtr, s.ptrX, s.ptrY);
      gl.uniform1f(c.u.uRoll, s.roll);
      gl.uniform1f(c.u.uLit, Math.min(1, n.stars + n.drill));
      gl.uniform1i(c.u.uBusTex, 1);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.busTex);
      gl.bindVertexArray(this.mesh);
      const part = ([first, count]: [number, number]) => gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4);
      // The road is lit by the bus, but only the bus moves.
      gl.uniform1f(c.u.uBusX, onRoad ? s.busX : -999);
      gl.uniform3f(c.u.uShove, 0, 0, 0);
      part(this.parts.city);
      if (onRoad) {
        gl.uniform3f(c.u.uShove, busAt[0], busAt[1], busAt[2]);
        gl.disable(gl.CULL_FACE);
        part(this.parts.bus);
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      if (onRoad) part(this.parts.beam);
      const l = this.progs.light;
      common(l, rw, rh);
      gl.uniformMatrix4fv(l.u.uVP, false, cam.m);
      gl.uniform1f(l.u.uFlip, mirrored ? 1 : 0);
      gl.uniform1f(l.u.uPx, 0.5 * cam.f * rh);
      gl.bindVertexArray(this.points);
      gl.drawArrays(gl.POINTS, 0, this.lightCount);
      gl.depthMask(true);
    };

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mirror.fb);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, this.mirror.w, Math.max(1, Math.ceil((n.horizon + 0.01) * this.mirror.h)));
    pass(this.mirror.w, this.mirror.h, true);
    gl.disable(gl.SCISSOR_TEST);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.msaa.fb);
    pass(w, h, false);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.msaa.fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.scene.fb);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    // Bloom: shrink what glows, then add it back on the way up.
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.quad);
    gl.activeTexture(gl.TEXTURE0);
    const d = this.progs.down;
    gl.useProgram(d.p);
    gl.uniform1i(d.u.uTex, 0);
    let src: Target = this.scene;
    this.chain.forEach((t, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
      gl.viewport(0, 0, t.w, t.h);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform2f(d.u.uStep, 0.5 / t.w, 0.5 / t.h);
      gl.uniform1f(d.u.uFirst, i === 0 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      src = t;
    });
    const up = this.progs.up;
    gl.useProgram(up.p);
    gl.uniform1i(up.u.uTex, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = LEVELS - 1; i > 0; i--) {
      const to = this.chain[i - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
      gl.viewport(0, 0, to.w, to.h);
      gl.bindTexture(gl.TEXTURE_2D, this.chain[i].tex);
      gl.uniform2f(up.u.uStep, 1 / to.w, 1 / to.h);
      gl.uniform1f(up.u.uGain, 0.78);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    const e = this.progs.finish;
    gl.useProgram(e.p);
    gl.uniform1i(e.u.uTex, 0);
    gl.uniform1i(e.u.uBloom, 1);
    gl.uniform2f(e.u.uRes, w, h);
    gl.uniform1f(e.u.uT, s.t);
    gl.uniform1f(e.u.uGlow, n.glow);
    gl.uniform1f(e.u.uDim, Math.min(1, n.stars));
    gl.bindTexture(gl.TEXTURE_2D, this.scene.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.chain[0].tex);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

export const PALETTE_SIZE = SLOT.count * 3;
