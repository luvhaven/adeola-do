import { clamp, lerp, mixLab, smooth, type Lab } from "./color";
import { looks } from "./looks";
import { keys, type Nums } from "./timeline";

export type Frame = {
  n: Nums;
  colors: Lab[];
  /** Smoothed scroll position, in px. */
  y: number;
  vw: number;
  vh: number;
  /** Seconds since start, and since the last frame. */
  t: number;
  dt: number;
  /** Dark words or light ones: flips where both can still be read on the sky behind the headline. */
  daylight: boolean;
  /** 0 to 1 through a section, unclamped below 0 and above 1. */
  progress: (id: string) => number;
  /** Where a section starts, in px from the top of the page. */
  top: (id: string) => number;
};

/** Things the visitor controls, read by the scene every frame. */
export const live = {
  drillPower: 0,
  drillClock: 0,
  flicker: 0,
  /** How far the bus route scrolls sideways, in px. */
  route: 0,
  pointer: { x: 0, y: -1, seen: false },
};

type Listener = (f: Frame) => void;
type Box = { top: number; height: number };

const listeners = new Set<Listener>();
const boxes = new Map<string, Box>();
let stops: { y: number; i: number }[] = [];
let raf = 0;
let vw = 1;
let vh = 1;
let y = -1;
let t0 = 0;
let last = 0;
let observer: ResizeObserver | null = null;

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function measure() {
  vw = document.documentElement.clientWidth;
  vh = innerHeight;
  const seen = new Set(keys.map((k) => k.id));
  for (const id of seen) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    boxes.set(id, { top: r.top + scrollY, height: r.height });
  }
  stops = keys
    .map((k, i) => ({ y: at(k.id, k.at), i }))
    .sort((a, b) => a.y - b.y);
}

function at(id: string, p: number) {
  const b = boxes.get(id);
  if (!b) return 0;
  const run = Math.max(b.height - vh, 1);
  if (p < 0) return b.top + p * vh;
  if (p > 1) return b.top + run + (p - 1) * vh;
  return b.top + p * run;
}

function progress(id: string) {
  const b = boxes.get(id);
  return b ? (y - b.top) / Math.max(b.height - vh, 1) : 0;
}

const top = (id: string) => boxes.get(id)?.top ?? 0;

function sample(): { n: Nums; colors: Lab[] } {
  let hi = stops.findIndex((s) => s.y > y);
  if (hi === -1) hi = stops.length - 1;
  const lo = Math.max(0, hi - 1);
  const a = keys[stops[lo].i];
  const b = keys[stops[hi].i];
  const span = stops[hi].y - stops[lo].y;
  const t = span > 0 ? smooth(clamp((y - stops[lo].y) / span)) : 1;
  const tall = vw / vh < 0.8;
  const na = tall ? { ...a.n, ...a.tall } : a.n;
  const nb = tall ? { ...b.n, ...b.tall } : b.n;
  const n = {} as Nums;
  for (const k of Object.keys(na) as (keyof Nums)[]) n[k] = lerp(na[k], nb[k], t);
  n.power = lerp(n.power, live.drillPower, n.drill);
  n.clock += live.drillClock * n.drill;
  // When the drill brings the power back, the whole evening comes back with it.
  const back = live.drillPower * n.drill;
  n.glow += back * 0.35;
  return { n, colors: a.look.map((c, i) => mixLab(mixLab(c, b.look[i], t), looks.night[i], back)) };
}

function tick(now: number) {
  raf = requestAnimationFrame(tick);
  if (!stops.length || !vw || !vh) return;
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  // Native scrolling stays native; only the scene eases toward it.
  const target = scrollY;
  y = y < 0 || reducedMotion() ? target : y + (target - y) * (1 - Math.exp(-dt * 9));
  if (Math.abs(target - y) < 0.1) y = target;
  const { n, colors } = sample();
  const f: Frame = { n, colors, y, vw, vh, t: (now - t0) / 1000, dt, daylight: colors[1][0] > 0.55, progress, top };
  listeners.forEach((l) => l(f));
}

export function onFrame(l: Listener) {
  listeners.add(l);
  if (listeners.size === 1) {
    t0 = last = performance.now();
    y = -1;
    measure();
    observer = new ResizeObserver(measure);
    observer.observe(document.body);
    addEventListener("resize", measure);
    raf = requestAnimationFrame(tick);
  }
  return () => {
    listeners.delete(l);
    if (listeners.size) return;
    cancelAnimationFrame(raf);
    observer?.disconnect();
    removeEventListener("resize", measure);
  };
}

export const clockText = (minutes: number) => {
  const m = Math.floor(minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
