import { useEffect, useRef } from "react";
import { clamp, lerp, rgb, smooth } from "./color";
import { live, onFrame, reducedMotion } from "./engine";
import { SLOT } from "./looks";
import { PALETTE_SIZE, Renderer } from "./renderer";
import { VIADUCT } from "./world";

/** True when an opaque section covers the whole viewport, so the scene can rest. */
function covered() {
  for (const el of document.querySelectorAll(".sheet")) {
    const r = el.getBoundingClientRect();
    if (r.top <= 0 && r.bottom >= innerHeight) return true;
  }
  return false;
}

const WHEEL = 0.0446;
const START = -7;

/** The sky, the city and the lagoon, fixed behind the page. */
export default function Night() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = ref.current!;
    const still = reducedMotion();
    let gl: WebGL2RenderingContext | null = null;
    let scene: Renderer | null = null;
    let scale = 1;
    let slow = 0;
    let prev = 1;
    let best = 1;
    let era = 0;
    let lastDraw = 0;
    let signature = "";
    let torch = 0;
    let rise = still ? 1 : 0;
    let gone = false;
    let flat = false;
    const ptr = { x: 0.5, y: 0.5 };
    const palette = new Float32Array(PALETTE_SIZE);

    const boot = async () => {
      if (gone) return;
      const mine = ++era;
      const stale = () => gone || era !== mine;
      gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
      if (!gl) { flat = true; return; }
      try {
        const next = new Renderer(gl);
        await next.ready(stale);
        if (stale()) return;
        scene = next;
        signature = "";
        root.dataset.scene = "";
        document.fonts.load('45px "Danfo"').then(() => { scene?.repaintBus(); signature = ""; }, () => {});
      } catch (e) {
        if (stale()) return;
        // The canvas stays hidden, and the CSS sky behind it carries on alone.
        console.warn("Night scene unavailable:", e);
        scene = null;
      }
    };

    const lost = (e: Event) => { e.preventDefault(); era++; scene = null; delete canvas.dataset.on; delete root.dataset.scene; };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", boot);
    // Let the headline and portrait paint before the city is built.
    let wait = requestAnimationFrame(() => { wait = requestAnimationFrame(boot); });
    root.dataset.live = "";

    const off = onFrame(({ n, colors, y, vw, vh, t, dt, daylight, progress, top }) => {
      // The display's own pace, which may be capped at 30 a second to save power.
      best = Math.min(best, Math.max(dt, prev));
      prev = dt;
      const tone = daylight ? "day" : "night";
      if (root.dataset.sky !== tone) root.dataset.sky = tone;
      if (covered()) return;

      // Without WebGL the same palette paints a plain gradient.
      if (!scene) {
        if (!flat) return;
        canvas.dataset.on = "";
        const css = colors.slice(0, 5).map((c) => `rgb(${rgb(c).map((v) => Math.round(v * 255)).join(" ")})`).join(",");
        const hex = (i: number) => `rgb(${rgb(colors[i]).map((v) => Math.round(v * 255)).join(" ")})`;
        const disc = (x: number, y: number, r: number, c: string) => `radial-gradient(circle ${(r * vh).toFixed(1)}px at ${(vw / 2 + x * vh).toFixed(1)}px ${((1 - y) * vh).toFixed(1)}px, ${c} calc(100% - 1px), transparent)`;
        const shore = ((1 - n.horizon) * 100).toFixed(2);
        const water = `linear-gradient(transparent ${shore}%, ${hex(SLOT.water)} ${shore}%)`;
        canvas.style.background = [water, disc(n.sunX, n.sunY, n.sunR, hex(SLOT.sun)), disc(n.moonX, n.moonY, n.moonR, hex(SLOT.moon)), `linear-gradient(${css})`].join(",");
        return;
      }

      const cap = Math.min(1.5, Math.sqrt(2_600_000 / (vw * vh)));
      const dpr = Math.min(devicePixelRatio || 1, cap) * scale;
      const w = Math.round(vw * dpr);
      const h = Math.round(vh * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        signature = "";
      }

      const k = 1 - Math.exp(-dt * 5);
      const wantTorch = live.pointer.seen && n.drill > 0.5 ? 1 - live.drillPower : 0;
      torch += (wantTorch - torch) * k;
      const at = live.pointer.seen ? live.pointer : { x: vw / 2, y: vh / 2 };
      ptr.x += (at.x / vw - ptr.x) * k;
      ptr.y += (1 - at.y / vh - ptr.y) * k;

      if (rise < 1) {
        // First arrival: the sun opens behind the portrait and the camera settles.
        rise = Math.min(1, rise + dt / 2.2);
        const e = 1 - 2 ** (-9 * rise);
        n.sunR *= lerp(0.72, 1, e);
        n.sunY -= (1 - e) * 0.16;
        n.camZ += (1 - e) * 7;
      }

      // A little of the room moves with the visitor's head.
      const free = still ? 0 : 1 - n.follow;
      n.camX += (ptr.x - 0.5) * 1.5 * free;
      n.camY += (ptr.y - 0.5) * 0.35 * free;

      // Beside the bus, page and camera travel together.
      const pxAt = (z: number) => (0.5 * vh) / Math.tan((n.fov * Math.PI) / 360) / Math.max(n.camZ - z, 0.5);
      const ride = START + (clamp(progress("release")) * live.route) / ((0.5 * vh) / Math.tan((n.fov * Math.PI) / 360) / (vw / vh < 0.8 ? 3.46 : 2.51));
      // The bus pulls in once the headline has cleared the road, headlights first.
      const late = smooth(clamp((top("release") - y) / (0.3 * vh)));
      const busX = ride - (vw * (vw / vh < 0.8 ? 0.09 : 0.27)) / pxAt(VIADUCT.lane) - late * (still ? 0 : 1.6);
      n.camX = lerp(n.camX, ride, n.follow);

      // Idle water does not need 60 frames a second; motion does.
      const now = Object.values(n).map((v) => v.toFixed(4)).join() + torch.toFixed(2) + (torch > 0.01 ? ptr.x.toFixed(3) + ptr.y.toFixed(3) : "") + live.flicker.toFixed(2) + live.drillPower.toFixed(3);
      const moved = now !== signature;
      if (!moved && (still || t - lastDraw < 1 / 31)) return;
      if (moved && signature) {
        slow = dt > Math.max(0.028, best * 1.5) ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 20 && scale > 0.5) { scale *= 0.82; slow = 0; }
      }
      signature = now;
      lastDraw = t;
      canvas.dataset.on = "";

      colors.forEach((c, i) => palette.set(rgb(c), i * 3));
      scene.resize(w, h);
      scene.draw({
        n, palette, t: still ? 12 : t,
        busX, roll: -busX / WHEEL, sway: still ? 0 : Math.sin(t * 19) * 0.0009,
        torch, ptrX: (ptr.x * vw) / vh, ptrY: ptr.y,
        flicker: still ? 0 : live.flicker, wave: live.drillPower * 130,
      });
    });

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      live.pointer.x = e.clientX;
      live.pointer.y = e.clientY;
      live.pointer.seen = true;
    };
    addEventListener("pointermove", move, { passive: true });

    return () => {
      gone = true;
      off();
      cancelAnimationFrame(wait);
      removeEventListener("pointermove", move);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", boot);
    };
  }, []);

  return <canvas ref={ref} className="night" aria-hidden="true" />;
}
