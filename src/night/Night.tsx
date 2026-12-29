import { useEffect, useRef } from "react";
import { rgb } from "./color";
import { live, onFrame, reducedMotion } from "./engine";
import { SLOT } from "./looks";
import { frag, vert } from "./shader";
import { paintSkyline, TEX } from "./skyline";

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
  return program;
}

function upload(gl: WebGL2RenderingContext, unit: number, src: HTMLCanvasElement) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

/** True when an opaque section covers the whole viewport, so the scene can rest. */
function covered() {
  for (const el of document.querySelectorAll(".sheet")) {
    const r = el.getBoundingClientRect();
    if (r.top <= 0 && r.bottom >= innerHeight) return true;
  }
  return false;
}

/** The sky, the city and the lagoon, fixed behind the page. */
export default function Night() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = ref.current!;
    const still = reducedMotion();
    let gl: WebGL2RenderingContext | null = null;
    let u: Record<string, WebGLUniformLocation | null> = {};
    let scale = 1;
    let slow = 0;
    let lastDraw = 0;
    let signature = "";
    let torch = 0;
    let rise = still ? 1 : 0;
    const ptr = { x: 0, y: 0.5 };
    const flat = new Float32Array(SLOT.count * 3);

    const boot = () => {
      gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
      if (!gl) return;
      try {
        const program = compile(gl);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, "p");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        upload(gl, 0, paintSkyline("near"));
        upload(gl, 1, paintSkyline("far"));
        u = Object.fromEntries(["uRes", "uT", "uH", "uZoom", "uPan", "uStars", "uPower", "uFlicker", "uTorch", "uLod", "uFull", "uC", "uSun", "uMoon", "uPtr", "uNear", "uFar"].map((k) => [k, gl!.getUniformLocation(program, k)]));
        gl.uniform1i(u.uNear, 0);
        gl.uniform1i(u.uFar, 1);
        signature = "";
        canvas.dataset.on = "";
      } catch (e) {
        // The CSS sky behind the canvas carries on without it.
        console.warn("Night scene unavailable:", e);
        gl = null;
      }
    };

    const lost = (e: Event) => { e.preventDefault(); gl = null; delete canvas.dataset.on; };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", boot);
    // Let the headline and portrait paint before the skyline is drawn.
    let wait = requestAnimationFrame(() => { wait = requestAnimationFrame(boot); });
    root.dataset.live = "";

    const off = onFrame(({ n, colors, vw, vh, t, dt, daylight }) => {
      const tone = daylight ? "day" : "night";
      if (root.dataset.sky !== tone) root.dataset.sky = tone;
      if (covered()) return;

      // Without WebGL the same palette paints a plain gradient.
      if (!gl) {
        const css = colors.slice(0, 5).map((c) => `rgb(${rgb(c).map((v) => Math.round(v * 255)).join(" ")})`).join(",");
        canvas.style.background = `linear-gradient(${css})`;
        return;
      }

      const dpr = Math.min(devicePixelRatio || 1, 1.75) * scale;
      const w = Math.round(vw * dpr);
      const h = Math.round(vh * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        signature = "";
      }

      const wantTorch = live.pointer.seen && n.drill > 0.5 ? 1 - live.drillPower : 0;
      torch += (wantTorch - torch) * Math.min(1, dt * 6);
      ptr.x += ((live.pointer.x - vw / 2) / vh - ptr.x) * Math.min(1, dt * 10);
      ptr.y += (1 - live.pointer.y / vh - ptr.y) * Math.min(1, dt * 10);

      // Idle water does not need 60 frames a second; motion does.
      if (rise < 1) {
        // First arrival: the sun opens behind the portrait.
        rise = Math.min(1, rise + dt / 1.5);
        const k = 1 - 2 ** (-10 * rise);
        n.sunR *= k;
        n.sunY -= (1 - k) * 0.12;
      }
      const now = Object.values(n).map((v) => v.toFixed(4)).join() + torch.toFixed(2) + ptr.x.toFixed(3) + ptr.y.toFixed(3) + live.flicker.toFixed(2);
      const moved = now !== signature;
      if (!moved && (still || t - lastDraw < 1 / 31)) return;
      if (moved && signature) {
        slow = dt > 0.03 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24 && scale > 0.5) { scale *= 0.8; slow = 0; }
      }
      signature = now;
      lastDraw = t;

      colors.forEach((c, i) => flat.set(rgb(c), i * 3));
      gl.uniform2f(u.uRes, w, h);
      gl.uniform1f(u.uT, still ? 12 : t);
      gl.uniform1f(u.uH, n.horizon);
      gl.uniform1f(u.uZoom, n.zoom);
      gl.uniform1f(u.uPan, n.pan);
      gl.uniform1f(u.uStars, n.stars);
      gl.uniform1f(u.uPower, n.power);
      gl.uniform1f(u.uFlicker, still ? 0 : live.flicker);
      gl.uniform1f(u.uTorch, torch);
      gl.uniform1f(u.uLod, Math.log2(TEX.h / (0.42 * n.zoom * h)));
      gl.uniform1f(u.uFull, n.full);
      gl.uniform3fv(u.uC, flat);
      gl.uniform3f(u.uSun, n.sunX, n.sunY, n.sunR);
      gl.uniform3f(u.uMoon, n.moonX, n.moonY, n.moonR);
      gl.uniform2f(u.uPtr, ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      live.pointer.x = e.clientX;
      live.pointer.y = e.clientY;
      live.pointer.seen = true;
    };
    addEventListener("pointermove", move, { passive: true });

    return () => {
      off();
      cancelAnimationFrame(wait);
      removeEventListener("pointermove", move);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", boot);
    };
  }, []);

  return <canvas ref={ref} className="night" aria-hidden="true" />;
}
