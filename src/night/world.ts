/**
 * Lagos Island as geometry. One unit is about ten metres; the lagoon is y = 0, the city lies toward -z.
 * Everything is built once, in script, into a single vertex buffer. There are no model files.
 */

export const KIND = { plain: 0, windows: 1, ribbon: 2, glass: 3, road: 4, steel: 5, land: 6, bus: 7, wheel: 8, paint: 9, beam: 10, site: 11 } as const;
export const PAINT = { yellow: 0, ink: 1, coral: 2, mint: 3, paper: 4, glass: 5, lamp: 6, tail: 7 } as const;

/** Long viaduct the last bus drives over, and the lane it keeps to. */
export const VIADUCT = { z: 60, y: 1, lane: 60.24, lampEvery: 1.5 } as const;
export const BUS = { scale: 0.62 / 640, length: 0.62 } as const;

export const STRIDE = 28;
export const LIGHT_FLOATS = 12;

type P3 = readonly [number, number, number];
type Skin = { seed?: number; kind?: number; a?: number; b?: number; tone?: number };

export type World = {
  vertices: Uint8Array;
  index: Uint32Array;
  /** Index ranges: [first, count]. */
  city: [number, number];
  bus: [number, number];
  beam: [number, number];
  lights: Float32Array;
};

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Mesh {
  private buf = new ArrayBuffer(STRIDE * 60_000);
  private f = new Float32Array(this.buf);
  private i8 = new Int8Array(this.buf);
  private u8 = new Uint8Array(this.buf);
  private n = 0;
  readonly index: number[] = [];

  private grow() {
    const next = new ArrayBuffer(this.buf.byteLength * 2);
    new Uint8Array(next).set(this.u8);
    this.buf = next;
    this.f = new Float32Array(next);
    this.i8 = new Int8Array(next);
    this.u8 = new Uint8Array(next);
  }

  vertex(p: P3, n: P3, u: number, v: number, s: Skin) {
    if ((this.n + 1) * STRIDE > this.buf.byteLength) this.grow();
    const o = this.n * 7;
    const b = this.n * STRIDE;
    this.f[o] = p[0]; this.f[o + 1] = p[1]; this.f[o + 2] = p[2];
    this.f[o + 3] = u; this.f[o + 4] = v;
    this.i8[b + 20] = n[0] * 127; this.i8[b + 21] = n[1] * 127; this.i8[b + 22] = n[2] * 127; this.i8[b + 23] = (s.tone ?? 0) * 127;
    this.u8[b + 24] = s.seed ?? 0; this.u8[b + 25] = s.kind ?? 0; this.u8[b + 26] = s.a ?? 0; this.u8[b + 27] = s.b ?? 0;
    return this.n++;
  }

  /** Corners run counter-clockwise seen from outside; the normal follows from them. */
  quad(a: P3, b: P3, c: P3, d: P3, u: number, v: number, s: Skin, u0 = 0, v0 = 0) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const g = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    const N: P3 = [n[0] / l, n[1] / l, n[2] / l];
    const i = this.vertex(a, N, u0, v0, s);
    this.vertex(b, N, u0 + u, v0, s);
    this.vertex(c, N, u0 + u, v0 + v, s);
    this.vertex(d, N, u0, v0 + v, s);
    this.index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }

  /** x and z are the centre, y the base. `floor` and `bay` are the size of one window cell. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, s: Skin = {}, floor = 0.34, bay = 0.34) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y + h;
    const cw = Math.max(1, Math.round(w / bay));
    const cd = Math.max(1, Math.round(d / bay));
    const ch = Math.max(1, Math.round(h / floor));
    this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], cw, ch, s);
    this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], cd, ch, s, 40);
    this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], cw, ch, s, 80);
    this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], cd, ch, s, 120);
    const roof = s.kind === KIND.windows || s.kind === KIND.ribbon || s.kind === KIND.glass || s.kind === KIND.site ? { ...s, kind: KIND.plain } : s;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], w, d, roof);
  }

  /** Any outline in plan, extruded upward. */
  prism(pts: [number, number][], y: number, h: number, s: Skin, floor = 0.34, bay = 0.3) {
    let run = 0;
    const ch = Math.max(1, Math.round(h / floor));
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const c = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / bay));
      this.quad([p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]], c, ch, s, run);
      run += c;
    });
    const top: Skin = { ...s, kind: KIND.plain };
    const c = this.vertex([pts.reduce((a, p) => a + p[0], 0) / pts.length, y + h, pts.reduce((a, p) => a + p[1], 0) / pts.length], [0, 1, 0], 0, 0, top);
    const ring = pts.map((p) => this.vertex([p[0], y + h, p[1]], [0, 1, 0], 0, 0, top));
    ring.forEach((v, i) => this.index.push(c, v, ring[(i + 1) % ring.length]));
  }

  /** A square bar between two points: cables, cranes, railings, trunks. */
  bar(p: P3, q: P3, t: number, s: Skin = { kind: KIND.steel }, t2 = t) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    const e: P3 = [d[0] / l, d[1] / l, d[2] / l];
    const ref: P3 = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let a: number[] = [e[1] * ref[2] - e[2] * ref[1], e[2] * ref[0] - e[0] * ref[2], e[0] * ref[1] - e[1] * ref[0]];
    const m = Math.hypot(a[0], a[1], a[2]);
    a = a.map((v) => v / m);
    const b = [e[1] * a[2] - e[2] * a[1], e[2] * a[0] - e[0] * a[2], e[0] * a[1] - e[1] * a[0]];
    const at = (o: P3, i: number, j: number, r: number): P3 => [o[0] + (a[0] * i + b[0] * j) * r, o[1] + (a[1] * i + b[1] * j) * r, o[2] + (a[2] * i + b[2] * j) * r];
    const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let i = 0; i < 4; i++) {
      const [m0, n0] = c[i];
      const [m1, n1] = c[(i + 1) % 4];
      this.quad(at(p, m0, n0, t / 2), at(p, m1, n1, t / 2), at(q, m1, n1, t2 / 2), at(q, m0, n0, t2 / 2), 1, 1, s);
    }
  }

  done() {
    return new Uint8Array(this.buf, 0, this.n * STRIDE);
  }
}

const circle = (x: number, z: number, r: number, n: number, squash = 1): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const t = -((i + 0.5) / n) * Math.PI * 2;
    return [x + Math.cos(t) * r, z + Math.sin(t) * r * squash];
  });

export function buildWorld(): World {
  const m = new Mesh();
  const r = rng(20);
  const between = (a: number, b: number) => a + (b - a) * r();
  const seed = () => Math.floor(r() * 255);
  const lights: number[] = [];
  /** kind: 0 lamp, 1 beacon, 2 traffic, 3 always on */
  const light = (p: P3, c: P3, kind: number, o: { to?: P3; phase?: number; speed?: number } = {}) => {
    const v = o.to ? [o.to[0] - p[0], o.to[1] - p[1], o.to[2] - p[2]] : [0, 0, 0];
    lights.push(p[0], p[1], p[2], v[0], v[1], v[2], o.phase ?? r(), o.speed ?? 0, c[0], c[1], c[2], kind);
  };
  const WARM: P3 = [1, 0.74, 0.52];
  const COOL: P3 = [0.78, 0.92, 1];
  const RED: P3 = [1, 0.2, 0.12];

  const mast = (x: number, y: number, z: number, h: number) => {
    m.bar([x, y, z], [x, y + h, z], 0.09, undefined, 0.03);
    m.bar([x - 0.14, y + h * 0.5, z], [x + 0.14, y + h * 0.5, z], 0.03);
    light([x, y + h + 0.05, z], RED, 1);
  };
  const tank = (x: number, y: number, z: number) => {
    m.box(x, y, z, 0.2, 0.14, 0.2, { kind: KIND.steel });
    m.prism(circle(x, z, 0.14, 7), y + 0.14, 0.22, { kind: KIND.plain, tone: 0.5 });
  };

  // ---------- Ground ----------
  m.box(0, -0.4, -31, 190, 0.52, 62, { kind: KIND.land });
  const GROUND = 0.12;

  // ---------- Towers people would know, or nearly ----------
  const taken: [number, number, number][] = [];
  const claim = (x: number, z: number, rad: number) => taken.push([x, z, rad]);

  const stack = (x: number, z: number, w: number, d: number, tiers: [number, number][], kind: number, floor = 0.34, bay = 0.34) => {
    let y = GROUND;
    const s = { seed: seed(), kind, tone: between(-0.6, 0.8) };
    for (const [h, k] of tiers) {
      m.box(x, y, z, w * k, h, d * k, s, floor, bay);
      y += h;
      m.box(x, y, z, w * k + 0.06, 0.07, d * k + 0.06, { tone: s.tone });
      y += 0.05;
    }
    claim(x, z, Math.max(w, d) * 0.7);
    return y;
  };

  mast(-15, stack(-15, -9, 2.1, 1.7, [[8.6, 1], [1.7, 0.72], [0.8, 0.4]], KIND.windows), -9, 2.6);
  stack(-11.4, -6.5, 1.7, 2, [[6.4, 1], [0.5, 0.7]], KIND.ribbon);
  mast(-20.5, stack(-20.5, -13, 2.4, 2, [[5, 1], [3, 0.78], [1.6, 0.54]], KIND.windows), -13, 1.5);
  stack(-25.5, -8, 2.8, 1.5, [[5.2, 1]], KIND.windows, 0.34, 0.4);
  stack(-8.2, -14, 1.5, 1.5, [[7.2, 1], [0.9, 0.6]], KIND.glass, 0.34, 0.28);
  // A pair of round glass towers.
  for (const [x, z, rad, h] of [[13.6, -8, 1.15, 8.8], [17, -10.5, 1.3, 10.6]] as const) {
    m.prism(circle(x, z, rad, 16), GROUND, h, { seed: seed(), kind: KIND.glass, tone: 0.3 }, 0.34, 0.26);
    m.prism(circle(x, z, rad * 0.62, 12), GROUND + h, 0.45, { kind: KIND.plain });
    claim(x, z, rad * 1.5);
  }
  light([17, 11.3, -10.5], RED, 1);
  mast(22.2, stack(22.2, -8.6, 1.5, 1.8, [[7.4, 1], [2.4, 0.74], [1.2, 0.42]], KIND.glass, 0.34, 0.3), -8.6, 1.6);
  stack(25.6, -6, 2.4, 1.6, [[5.6, 1]], KIND.ribbon);
  stack(28.8, -11, 1.5, 1.5, [[8.2, 1], [0.6, 0.7]], KIND.windows);
  // The slab with the sloping top.
  {
    const s = { seed: seed(), kind: KIND.windows, tone: 0.5 };
    m.box(10.2, GROUND, -5.4, 1.3, 5.4, 1.8, s);
    m.quad([9.55, 5.52, -4.5], [10.85, 5.52, -4.5], [10.85, 6.7, -6.3], [9.55, 6.7, -6.3], 4, 4, { kind: KIND.plain, tone: 0.6 });
    claim(10.2, -5.4, 1.6);
  }
  // Still going up, with its crane.
  {
    m.box(-4.6, GROUND, -9.5, 1.9, 5.1, 1.9, { seed: seed(), kind: KIND.site, tone: 0.2 });
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) m.bar([-4.6 + dx, 5.2, -9.5 + dz], [-4.6 + dx, 5.7, -9.5 + dz], 0.09);
    m.bar([-3.2, GROUND, -9.2], [-3.2, 7.6, -9.2], 0.12);
    m.bar([-5.2, 7.1, -9.2], [0.4, 7.1, -9.2], 0.08);
    m.bar([-3.2, 7.65, -9.2], [-0.2, 7.12, -9.2], 0.03);
    m.bar([-3.2, 7.65, -9.2], [-5.1, 7.12, -9.2], 0.03);
    m.box(-5, 6.75, -9.2, 0.5, 0.35, 0.3, { kind: KIND.steel });
    light([-3.2, 7.75, -9.2], RED, 1);
    light([0.4, 7.18, -9.2], RED, 1);
    claim(-4.6, -9.5, 2);
  }
  // Central mosque: dome and four minarets.
  {
    const [x, z] = [3.4, -5];
    m.box(x, GROUND, z, 2.2, 0.95, 1.8, { seed: 9, kind: KIND.windows, tone: 0.9 }, 0.95, 0.36);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 0.5;
      const b = ((i + 1) / 6) * Math.PI * 0.5;
      const lo = circle(x, z, Math.cos(a) * 0.72, 14);
      const hi = circle(x, z, Math.cos(b) * 0.72 + 0.001, 14);
      lo.forEach((p, j) => {
        const k = (j + 1) % 14;
        m.quad([p[0], 1.07 + Math.sin(a) * 0.78, p[1]], [lo[k][0], 1.07 + Math.sin(a) * 0.78, lo[k][1]], [hi[k][0], 1.07 + Math.sin(b) * 0.78, hi[k][1]], [hi[j][0], 1.07 + Math.sin(b) * 0.78, hi[j][1]], 1, 1, { kind: KIND.plain, tone: 0.9 });
      });
    }
    m.bar([x, 1.8, z], [x, 2.3, z], 0.05);
    for (const [dx, dz] of [[-1.3, 1], [1.3, 1], [-1.3, -1], [1.3, -1]]) {
      m.prism(circle(x + dx, z + dz, 0.13, 8), GROUND, 2.35, { kind: KIND.plain, tone: 0.9 });
      m.prism(circle(x + dx, z + dz, 0.2, 8), 1.8, 0.09, { kind: KIND.plain, tone: 0.7 });
      m.bar([x + dx, 2.45, z + dz], [x + dx, 2.95, z + dz], 0.2, { kind: KIND.plain, tone: 0.9 }, 0.01);
      light([x + dx, 2.1, z + dz], [0.62, 1, 0.86], 0, { phase: 0.1 });
    }
    claim(x, z, 2);
  }

  // ---------- The rest of the city, block by block ----------
  const BX = 6.2;
  const BZ = 5.6;
  const dense = (x: number, z: number) =>
    Math.exp(-((x + 16) ** 2 / 90 + (z + 13) ** 2 / 150)) + 0.95 * Math.exp(-((x - 20) ** 2 / 80 + (z + 12) ** 2 / 130)) + 0.4 * Math.exp(-((x - 52) ** 2 / 160 + (z + 16) ** 2 / 200)) + 0.35 * Math.exp(-((x + 52) ** 2 / 200 + (z + 20) ** 2 / 200));

  for (let bz = 0; bz < 10; bz++) {
    for (let bx = -14; bx <= 14; bx++) {
      const x0 = bx * BX + 0.6;
      const z0 = -1.6 - bz * BZ - (BZ - 1.1);
      const w = BX - 1.2;
      const d = BZ - 1.1;
      const cols = r() < 0.3 ? 2 : 3;
      const rows = 2;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = x0 + ((i + 0.5) / cols) * w;
          const z = z0 + ((j + 0.5) / rows) * d;
          if (r() < 0.06 || taken.some(([tx, tz, tr]) => Math.abs(tx - x) < tr + 0.5 && Math.abs(tz - z) < tr + 0.5)) continue;
          const k = dense(x, z);
          const lw = (w / cols) * between(0.68, 0.94);
          const ld = (d / rows) * between(0.7, 0.94);
          let h = between(0.45, 1.15) + k * between(0.3, 1.8);
          if (r() < k * 0.34) h = 2 + k * between(1.4, 6.2);
          const tall = h > 2.4;
          const roll = r();
          const kind = tall ? (roll < 0.55 ? KIND.windows : roll < 0.78 ? KIND.ribbon : KIND.glass) : KIND.windows;
          const s = { seed: seed(), kind, tone: between(-0.9, 0.9) };
          const bay = kind === KIND.glass ? 0.28 : between(0.3, 0.44);
          m.box(x, GROUND, z, lw, h, ld, s, 0.34, bay);
          if (bz > 5) continue;
          if (tall) {
            m.box(x, GROUND + h, z, lw * 0.5, 0.26, ld * 0.5, { tone: s.tone });
            if (r() < 0.35) mast(x, GROUND + h + 0.26, z, between(0.6, 1.4));
          } else {
            if (r() < 0.7) tank(x + between(-0.25, 0.25) * lw, GROUND + h, z + between(-0.3, 0.1) * ld);
            if (r() < 0.3) m.box(x + lw * 0.22, GROUND + h, z, 0.34, 0.2, 0.3, { tone: 0.3 });
          }
        }
      }
    }
  }
  // Mainland across the water: a low, far line.
  for (let i = 0; i < 150; i++) {
    const h = between(0.8, 2.6) * (r() < 0.12 ? 2.4 : 1);
    m.box(-150 + i * 2 + between(-0.6, 0.6), 0, -112 - between(0, 26), between(1.3, 2.6), h, 2, { seed: seed(), kind: KIND.windows, tone: between(-0.5, 0.5) }, 0.4, 0.5);
  }

  // ---------- Streets ----------
  for (let bx = -14; bx <= 15; bx++) {
    const x = bx * BX;
    for (let z = -2; z > -56; z -= 2.1) light([x + (Math.round(z / 2.1) % 2 ? 0.34 : -0.34), 0.62, z], r() < 0.7 ? WARM : COOL, 0);
    for (let i = 0; i < 5; i++) {
      const up = i % 2 === 0;
      light([x + (up ? 0.2 : -0.2), 0.2, up ? -1 : -56], up ? RED : [1, 0.93, 0.84], 2, { to: [x + (up ? 0.2 : -0.2), 0.2, up ? -56 : -1], speed: between(0.012, 0.022) });
    }
  }
  for (let bz = 0; bz <= 10; bz++) {
    const z = -1.05 - bz * BZ + 0.05;
    for (let x = -86; x < 86; x += 2.6) light([x, 0.62, z + 0.3], r() < 0.7 ? WARM : COOL, 0);
    for (let i = 0; i < 12; i++) {
      const right = i % 2 === 0;
      light([right ? -86 : 86, 0.2, z + (right ? 0.18 : -0.18)], right ? RED : [1, 0.93, 0.84], 2, { to: [right ? 86 : -86, 0.2, z + (right ? 0.18 : -0.18)], speed: between(0.004, 0.009) });
    }
  }

  // ---------- Marina: palms and a sea wall ----------
  m.box(0, 0, -0.1, 190, 0.2, 0.3, { tone: 0.4 });
  const palm = (x: number, z: number, h: number) => {
    const lean = between(-0.16, 0.16);
    const top: P3 = [x + lean, GROUND + h, z];
    m.bar([x, GROUND, z], [x + lean * 0.35, GROUND + h * 0.55, z], 0.065, { kind: KIND.steel }, 0.05);
    m.bar([x + lean * 0.35, GROUND + h * 0.55, z], top, 0.05, { kind: KIND.steel }, 0.04);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + between(0, 0.5);
      const len = between(0.34, 0.5);
      const mid: P3 = [top[0] + Math.cos(a) * len * 0.55, top[1] + 0.1, top[2] + Math.sin(a) * len * 0.55];
      m.bar(top, mid, 0.03, { kind: KIND.steel }, 0.055);
      m.bar(mid, [top[0] + Math.cos(a) * len, top[1] - 0.12, top[2] + Math.sin(a) * len], 0.055, { kind: KIND.steel }, 0.01);
    }
  };
  for (let i = 0; i < 66; i++) palm(between(-44, 70), between(-0.9, -0.45), between(0.6, 1.15));

  // ---------- The cable-stayed bridge ----------
  {
    const z = 7;
    const deck = 0.95;
    const px = 48;
    const top = 9.4;
    m.box(px, deck - 0.12, z, 62, 0.14, 1.1, { kind: KIND.steel, tone: 0.5 });
    for (let x = px - 30; x <= px + 30; x += 3.4) if (Math.abs(x - px) > 13) m.box(x, -0.3, z, 0.34, deck, 0.7, { kind: KIND.steel });
    for (const s of [-1, 1]) {
      m.bar([px, -0.3, z + s * 1.15], [px, deck, z + s * 0.9], 0.5, { kind: KIND.steel, tone: 0.8 }, 0.42);
      m.bar([px, deck, z + s * 0.9], [px, top * 0.72, z], 0.42, { kind: KIND.steel, tone: 0.8 }, 0.34);
      for (let i = 0; i < 12; i++) {
        const y = top - 0.35 - i * 0.24;
        const reach = 13.4 - i * 1.02;
        m.bar([px, y, z], [px + reach, deck, z + s * 0.5], 0.035);
        m.bar([px, y, z], [px - reach, deck, z + s * 0.5], 0.035);
      }
    }
    m.bar([px, top * 0.7, z], [px, top, z], 0.4, { kind: KIND.steel, tone: 0.8 }, 0.24);
    light([px, top + 0.1, z], RED, 1);
    for (let x = px - 31; x < px + 31; x += 1.1) light([x, deck + 0.34, z + 0.5], COOL, 0);
    for (let i = 0; i < 26; i++) {
      const right = i % 2 === 0;
      light([right ? px - 31 : px + 31, deck + 0.1, z + (right ? 0.25 : -0.25)], right ? RED : [1, 0.93, 0.84], 2, { to: [right ? px + 31 : px - 31, deck + 0.1, z + (right ? 0.25 : -0.25)], speed: between(0.02, 0.034) });
    }
  }

  // ---------- Canoes on the lagoon ----------
  for (const [x, z, k] of [[-9, 14, 1], [6.5, 20, -1], [-19, 9, 1], [30, 22, -1]] as const) {
    m.bar([x - 0.42, 0.05, z], [x + 0.42, 0.05, z], 0.11, { kind: KIND.steel });
    m.bar([x + 0.42 * k, 0.05, z], [x + 0.62 * k, 0.15, z], 0.1, { kind: KIND.steel }, 0.02);
    m.bar([x - 0.42 * k, 0.05, z], [x - 0.58 * k, 0.12, z], 0.1, { kind: KIND.steel }, 0.02);
    m.bar([x - 0.2 * k, 0.08, z], [x - 0.2 * k, 0.34, z], 0.08, { kind: KIND.steel }, 0.05);
    m.box(x - 0.2 * k, 0.33, z, 0.07, 0.08, 0.07, { kind: KIND.steel });
    light([x + 0.3 * k, 0.2, z], WARM, 3);
  }

  // ---------- The viaduct ----------
  {
    const { z, y, lampEvery } = VIADUCT;
    m.box(0, y - 0.09, z, 120, 0.09, 1.2, { kind: KIND.road });
    m.box(0, y - 0.19, z, 120, 0.1, 0.86, { kind: KIND.steel, tone: -0.4 });
    for (let x = -57; x < 58; x += 3) m.box(x, -0.4, z, 0.3, y + 0.22, 0.66, { kind: KIND.steel, tone: -0.2 });
    // Far-side parapet and lamp posts.
    m.bar([-40, y + 0.085, z - 0.56], [40, y + 0.085, z - 0.56], 0.02, { kind: KIND.steel, tone: 0.6 });
    m.bar([-40, y + 0.045, z - 0.56], [40, y + 0.045, z - 0.56], 0.012, { kind: KIND.steel, tone: 0.6 });
    for (let x = -24; x < 34; x += 0.25) m.bar([x, y, z - 0.56], [x, y + 0.085, z - 0.56], 0.014, { kind: KIND.steel, tone: 0.6 });
    for (let x = -39; x < 40; x += lampEvery) {
      m.bar([x, y, z - 0.56], [x, y + 0.62, z - 0.56], 0.024, { kind: KIND.steel, tone: 0.4 }, 0.016);
      m.bar([x, y + 0.62, z - 0.56], [x, y + 0.65, z - 0.36], 0.016, { kind: KIND.steel, tone: 0.4 });
      light([x, y + 0.635, z - 0.36], [1, 0.8, 0.62], 0, { phase: 0.1 });
    }
  }
  const cityEnd = m.index.length;

  // ---------- The danfo, modelled at the origin and driven by the shader ----------
  const S = BUS.scale;
  const X = (x: number) => (x - 340) * S;
  const Y = (y: number) => (312 - y) * S;
  const arc = (a: [number, number], c: [number, number], b: [number, number], n = 6): [number, number][] =>
    Array.from({ length: n }, (_, i) => { const t = (i + 1) / n; const k = 1 - t; return [k * k * a[0] + 2 * k * t * c[0] + t * t * b[0], k * k * a[1] + 2 * k * t * c[1] + t * t * b[1]]; });
  const outline: [number, number][] = [
    [34, 262], [34, 92], ...arc([34, 92], [34, 58], [68, 56]), [468, 52], ...arc([468, 52], [494, 52], [510, 72]),
    [572, 150], [618, 162], ...arc([618, 162], [644, 170], [646, 196]), [650, 262],
  ];
  const HALF = 0.105;
  const inset = outline.map(([x, y]): [number, number] => [x + (340 - x) * 0.022, y + (170 - y) * 0.045]);
  for (const side of [1, -1]) {
    const s: Skin = { kind: KIND.bus };
    const n: P3 = [0, 0, side];
    const c = m.vertex([X(320), Y(170), HALF * side], n, 320 / 700, 170 / 330, s);
    const ring = inset.map(([x, y]) => m.vertex([X(x), Y(y), HALF * side], n, x / 700, y / 330, s));
    ring.forEach((v, i) => {
      const w = ring[(i + 1) % ring.length];
      if (side > 0) m.index.push(c, w, v); else m.index.push(c, v, w);
    });
  }
  outline.forEach((p, i) => {
    const j = (i + 1) % outline.length;
    const q = outline[j];
    const windscreen = p[0] >= 508 && q[0] <= 574 && q[1] > p[1];
    const skin: Skin = { kind: KIND.paint, a: windscreen ? PAINT.glass : p[1] === 262 && q[1] === 262 ? PAINT.ink : PAINT.yellow };
    const zi = HALF * 0.84;
    const [pi, qi] = [inset[i], inset[j]];
    m.quad([X(p[0]), Y(p[1]), zi], [X(q[0]), Y(q[1]), zi], [X(q[0]), Y(q[1]), -zi], [X(p[0]), Y(p[1]), -zi], 1, 1, skin);
    const edge: Skin = { kind: KIND.paint, a: PAINT.yellow };
    m.quad([X(pi[0]), Y(pi[1]), HALF], [X(qi[0]), Y(qi[1]), HALF], [X(q[0]), Y(q[1]), zi], [X(p[0]), Y(p[1]), zi], 1, 1, edge);
    m.quad([X(p[0]), Y(p[1]), -zi], [X(q[0]), Y(q[1]), -zi], [X(qi[0]), Y(qi[1]), -HALF], [X(pi[0]), Y(pi[1]), -HALF], 1, 1, edge);
  });
  const crate = (x: number, y: number, w: number, h: number, d: number, z: number, a: number) => m.box(X(x + w / 2), Y(y + h), z, w * S, h * S, d, { kind: KIND.paint, a });
  for (const z of [-0.075, 0.075]) m.bar([X(84), Y(43), z], [X(420), Y(43), z], 0.007, { kind: KIND.paint, a: PAINT.ink });
  for (const x of [96, 172, 248, 324, 400]) m.bar([X(x), Y(43), -0.08], [X(x), Y(43), 0.08], 0.007, { kind: KIND.paint, a: PAINT.ink });
  crate(112, 6, 92, 34, 0.12, 0, PAINT.coral);
  crate(212, 14, 70, 26, 0.1, 0.02, PAINT.mint);
  crate(294, 4, 58, 36, 0.13, -0.01, PAINT.paper);
  crate(362, 20, 44, 20, 0.08, 0.02, PAINT.ink);
  // Bumpers, headlamps, tail lamps.
  m.box(X(652), Y(268), 0, 0.02, 0.02, 0.2, { kind: KIND.paint, a: PAINT.ink });
  m.box(X(32), Y(268), 0, 0.02, 0.02, 0.2, { kind: KIND.paint, a: PAINT.ink });
  for (const z of [-0.068, 0.068]) {
    m.box(X(649), Y(216), z, 0.012, 0.03, 0.034, { kind: KIND.paint, a: PAINT.lamp });
    m.box(X(33), Y(208), z, 0.008, 0.04, 0.022, { kind: KIND.paint, a: PAINT.tail });
  }
  for (const x of [158, 536]) {
    m.box(X(x), Y(306), 0, 0.07, 0.07, 0.17, { kind: KIND.paint, a: PAINT.ink });
    for (const side of [1, -1]) {
      const c = m.vertex([X(x), Y(266), (HALF + 0.004) * side], [0, 0, side], 0, 0, { kind: KIND.wheel });
      const ring = Array.from({ length: 28 }, (_, i) => {
        const t = (i / 28) * Math.PI * 2;
        return m.vertex([X(x) + Math.cos(t) * 46 * S, Y(266) + Math.sin(t) * 46 * S, (HALF + 0.004) * side], [0, 0, side], Math.cos(t), Math.sin(t), { kind: KIND.wheel });
      });
      ring.forEach((v, i) => { const w = ring[(i + 1) % 28]; if (side > 0) m.index.push(c, v, w); else m.index.push(c, w, v); });
    }
  }
  const busEnd = m.index.length;
  // Headlamp light in the air: two crossed fans, drawn additively.
  const bx = X(655);
  const by = Y(200);
  m.quad([bx, by - 0.01, 0.07], [bx + 1.5, by - 0.17, 0.07], [bx + 1.5, by + 0.12, 0.07], [bx, by + 0.01, 0.07], 1, 1, { kind: KIND.beam });
  m.quad([bx, by, 0.09], [bx + 1.5, by - 0.05, 0.34], [bx + 1.5, by - 0.05, -0.3], [bx, by, 0.05], 1, 1, { kind: KIND.beam });
  const beamEnd = m.index.length;

  return {
    vertices: m.done(),
    index: new Uint32Array(m.index),
    city: [0, cityEnd],
    bus: [cityEnd, busEnd - cityEnd],
    beam: [busEnd, beamEnd - busEnd],
    lights: new Float32Array(lights),
  };
}

/** The side of the bus: colour on the left half, what glows on the right half. */
export function paintBus(): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = 2800;
  cv.height = 660;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, cv.width, cv.height);
  c.scale(2, 2);
  const ink = "#0a1d22";
  const draw = (glow: boolean) => {
    const fill = (colour: string, lit: string) => { c.fillStyle = glow ? lit : colour; };
    fill("#ffb41f", "#000");
    c.fillRect(0, 0, 700, 330);
    fill("#ffcf5e", "#000");
    c.fillRect(0, 48, 700, 16);
    fill(ink, "#000");
    c.fillRect(0, 214, 700, 11);
    c.fillRect(0, 232, 700, 11);
    fill("#e59a10", "#000");
    c.fillRect(0, 248, 700, 20);
    const pane = (x: number, w: number) => {
      const g = c.createLinearGradient(0, 84, 0, 150);
      g.addColorStop(0, "#fff3e2");
      g.addColorStop(1, "#ffc894");
      c.fillStyle = glow ? "#d8d8d8" : g;
      c.beginPath();
      c.roundRect(x, 84, w, 66, 9);
      c.fill();
    };
    pane(60, 106); pane(178, 112); pane(302, 112);
    c.fillStyle = glow ? "#b8b8b8" : "#ffe9cf";
    c.beginPath();
    c.moveTo(430, 84); c.lineTo(482, 84); c.quadraticCurveTo(491, 84, 496, 91); c.lineTo(540, 150); c.lineTo(430, 150);
    c.fill();
    // Passengers and driver.
    c.fillStyle = glow ? "#000" : ink;
    [96, 142, 212, 262, 330, 378].forEach((x, i) => {
      c.beginPath();
      c.arc(x, 116 + (i % 3) * 3, 12 - (i % 2), 0, 7);
      c.fill();
      c.beginPath();
      c.moveTo(x - 21, 150); c.quadraticCurveTo(x - 18, 130, x, 130); c.quadraticCurveTo(x + 18, 130, x + 21, 150);
      c.fill();
    });
    c.beginPath(); c.arc(462, 112, 12, 0, 7); c.fill();
    c.beginPath(); c.moveTo(440, 150); c.quadraticCurveTo(442, 128, 464, 128); c.quadraticCurveTo(478, 128, 483, 140); c.lineTo(499, 144); c.lineTo(499, 150); c.fill();
    c.strokeStyle = glow ? "#000" : ink;
    c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.moveTo(505, 128); c.lineTo(495, 150); c.stroke();
    c.lineWidth = 3;
    c.globalAlpha = 0.55;
    for (const x of [296, 422]) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 262); c.stroke(); }
    c.globalAlpha = 1;
    if (!glow) {
      c.fillStyle = ink;
      c.font = '45px "Danfo"';
      c.textBaseline = "alphabetic";
      const text = "No condition is permanent";
      c.save();
      c.translate(46, 203);
      c.scale(556 / c.measureText(text).width, 1);
      c.fillText(text, 0, 0);
      c.restore();
    }
  };
  draw(false);
  c.translate(700, 0);
  c.beginPath();
  c.rect(0, 0, 700, 330);
  c.clip();
  draw(true);
  return cv;
}
