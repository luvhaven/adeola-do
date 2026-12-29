/**
 * Paints the Lagos skyline once, into textures the shader can light.
 *
 * Channels: R = building (its level is the wall tone), G = window or lamp, B = when that light comes on.
 * Lamps sit outside buildings (R = 0) and are told apart by B/G: 1 is a red mast beacon, 0.5 a street lamp.
 */
export const TEX = { w: 4096, h: 768 };

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wall = (tone = 255) => `rgb(${tone},0,255)`;
const BEACON = "rgb(0,255,255)";
const LAMP = "rgb(0,255,128)";

export function paintSkyline(kind: "near" | "far"): HTMLCanvasElement {
  const { w: W, h: H } = TEX;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, W, H);
  const r = rng(kind === "near" ? 41 : 907);
  const between = (a: number, b: number) => a + (b - a) * r();
  const tone = () => Math.round(between(205, 255));

  const windows = (x: number, top: number, w: number, bottom: number, t: number, o: { cw?: number; ch?: number; gap?: number; ribbon?: boolean } = {}) => {
    const cw = o.cw ?? 22;
    const ch = o.ch ?? 27;
    const m = o.gap ?? 10;
    const cols = Math.max(1, Math.floor((w - m * 2) / cw));
    const ox = x + (w - cols * cw) / 2;
    for (let y = top + 14; y < bottom - 12; y += ch) {
      for (let i = 0; i < cols; i++) {
        if (r() < 0.08) continue;
        c.fillStyle = `rgb(${t},255,${Math.round(between(12, 250))})`;
        c.fillRect(Math.round(ox + i * cw + (o.ribbon ? 1 : 5)), Math.round(y), o.ribbon ? cw - 2 : cw - 10, o.ribbon ? 9 : ch - 11);
      }
    }
  };

  const mast = (x: number, y: number, h: number) => {
    c.fillStyle = wall();
    c.fillRect(x - 2, y - h, 4, h);
    c.fillRect(x - 7, y - h * 0.55, 14, 3);
    c.fillRect(x - 5, y - h * 0.75, 10, 3);
    c.fillStyle = BEACON;
    c.beginPath();
    c.arc(x, y - h - 4, 5, 0, 7);
    c.fill();
  };

  // Rooftop water tanks: no Lagos roof goes without one.
  const tank = (x: number, y: number) => {
    c.fillStyle = wall(225);
    c.fillRect(x + 3, y - 12, 3, 12);
    c.fillRect(x + 23, y - 12, 3, 12);
    c.beginPath();
    c.roundRect(x, y - 34, 29, 23, 6);
    c.fill();
    c.fillRect(x + 10, y - 38, 9, 5);
  };

  const slab = (x: number, w: number, h: number) => {
    const t = tone();
    const y = H - h;
    c.fillStyle = wall(t);
    c.fillRect(x, y, w, h);
    c.fillRect(x - 3, y, w + 6, 7);
    windows(x, y, w, H, t, { ribbon: r() < 0.22 });
    if (w > 70 && r() < 0.75) tank(x + between(8, w - 42), y);
    if (w > 120 && r() < 0.5) tank(x + between(8, w - 42), y);
    if (r() < 0.25) mast(x + w * between(0.2, 0.8), y, between(28, 60));
  };

  const stepped = (x: number, w: number, h: number) => {
    const t = tone();
    c.fillStyle = wall(t);
    const y = H - h;
    c.fillRect(x, y + h * 0.16, w, h);
    c.fillRect(x + w * 0.14, y + h * 0.06, w * 0.72, h);
    c.fillRect(x + w * 0.32, y, w * 0.36, h * 0.1);
    windows(x, y + h * 0.16, w, H, t);
    windows(x + w * 0.14, y + h * 0.06, w * 0.72, y + h * 0.165, t);
    mast(x + w / 2, y, h * 0.2);
  };

  const curved = (x: number, w: number, h: number) => {
    const t = tone();
    const y = H - h;
    c.fillStyle = wall(t);
    c.beginPath();
    c.moveTo(x, H);
    c.lineTo(x, y + w * 0.55);
    c.quadraticCurveTo(x + w * 0.1, y, x + w, y);
    c.lineTo(x + w, H);
    c.fill();
    windows(x, y + w * 0.5, w, H, t, { cw: 20, ch: 24 });
  };

  const mosque = (x: number) => {
    c.fillStyle = wall(235);
    c.fillRect(x + 30, H - 96, 150, 96);
    c.beginPath();
    c.arc(x + 105, H - 104, 48, Math.PI, 0);
    c.fill();
    c.fillRect(x + 57, H - 106, 96, 12);
    c.fillRect(x + 103, H - 176, 4, 24);
    for (const mx of [x, x + 188]) {
      c.fillStyle = wall(235);
      c.fillRect(mx, H - 190, 22, 190);
      c.fillRect(mx - 5, H - 150, 32, 7);
      c.beginPath();
      c.moveTo(mx - 1, H - 190);
      c.quadraticCurveTo(mx + 11, H - 206, mx + 11, H - 226);
      c.quadraticCurveTo(mx + 11, H - 206, mx + 23, H - 190);
      c.fill();
      c.fillStyle = `rgb(235,255,${Math.round(between(20, 140))})`;
      c.fillRect(mx + 7, H - 180, 8, 18);
    }
    for (let i = 0; i < 5; i++) {
      c.fillStyle = `rgb(235,255,${Math.round(between(20, 200))})`;
      c.beginPath();
      c.roundRect(x + 44 + i * 26, H - 72, 14, 36, [7, 7, 0, 0]);
      c.fill();
    }
  };

  const crane = (x: number, h: number) => {
    c.fillStyle = wall();
    c.fillRect(x, H - h, 7, h);
    c.fillRect(x - 60, H - h + 14, 250, 6);
    c.fillRect(x - 60, H - h + 14, 28, 22);
    c.strokeStyle = wall();
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x + 3, H - h - 26);
    c.lineTo(x + 186, H - h + 14);
    c.moveTo(x + 3, H - h - 26);
    c.lineTo(x - 56, H - h + 14);
    c.stroke();
    c.fillRect(x + 1, H - h - 28, 5, 40);
    c.fillStyle = BEACON;
    c.beginPath();
    c.arc(x + 3, H - h - 34, 5, 0, 7);
    c.fill();
  };

  const palm = (x: number, h: number) => {
    const lean = between(-16, 16);
    c.strokeStyle = wall(215);
    c.lineCap = "round";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(x, H);
    c.quadraticCurveTo(x, H - h * 0.5, x + lean, H - h);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (1.02 + (i / 7) * 0.96);
      const len = between(30, 42);
      const tx = x + lean + Math.cos(a) * len;
      const ty = H - h + Math.sin(a) * len * 0.62 + 12;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x + lean, H - h);
      c.quadraticCurveTo(x + lean + Math.cos(a) * len * 0.6, H - h + Math.sin(a) * len * 0.9 - 6, tx, ty);
      c.stroke();
    }
  };

  // The Lekki-Ikoyi Link Bridge: one pylon, two fans of cable.
  const bridge = (x0: number, x1: number) => {
    const deck = H - 58;
    const px = x0 + (x1 - x0) * 0.46;
    const top = H - 560;
    c.fillStyle = wall(240);
    c.fillRect(x0, deck, x1 - x0, 12);
    for (let x = x0 + 40; x < x1; x += 110) c.fillRect(x, deck, 11, 60);
    c.beginPath();
    c.moveTo(px - 30, H);
    c.lineTo(px - 7, top);
    c.lineTo(px + 7, top);
    c.lineTo(px + 30, H);
    c.lineTo(px + 17, H);
    c.lineTo(px, top + 150);
    c.lineTo(px - 17, H);
    c.fill();
    c.strokeStyle = wall(240);
    c.lineWidth = 2.6;
    for (let i = 1; i <= 11; i++) {
      const ty = top + 14 + i * 13;
      const reach = 34 + (12 - i) * 33;
      c.beginPath();
      c.moveTo(px, ty);
      c.lineTo(px - reach, deck);
      c.moveTo(px, ty);
      c.lineTo(px + reach, deck);
      c.stroke();
    }
    c.fillStyle = LAMP;
    for (let x = x0 + 24; x < x1 - 10; x += 46) {
      c.beginPath();
      c.arc(x, deck - 13, 4.5, 0, 7);
      c.fill();
    }
    c.fillStyle = BEACON;
    c.beginPath();
    c.arc(px, top - 7, 6, 0, 7);
    c.fill();
  };

  if (kind === "far") {
    let x = 0;
    while (x < W) {
      const w = Math.min(between(52, 150), W - x);
      if (w < 30) break;
      const h = between(110, 300) * (r() < 0.16 ? 1.75 : 1);
      if (r() < 0.12) stepped(x, w, h * 1.2);
      else slab(x, w, h);
      x += w + (r() < 0.3 ? between(4, 26) : 0);
    }
    return cv;
  }

  const B0 = 2700;
  const B1 = 3560;
  let x = 0;
  let k = 0;
  while (x < W - 40) {
    if (x < B0 && x > B0 - 90) x = B1 + 10;
    const limit = x < B0 ? B0 : W;
    const roll = r();
    const w = Math.min(between(76, 176), limit - x);
    if (w < 50) { x = limit === W ? W : B1 + 10; continue; }
    if (k === 6) { mosque(x + 14); x += 240; }
    else if (roll < 0.14) { stepped(x, Math.max(w, 104), between(430, 560)); x += Math.max(w, 104); }
    else if (roll < 0.26) { curved(x, w, between(300, 440)); x += w; }
    else { slab(x, w, between(110, 300) * (r() < 0.2 ? 1.45 : 1)); x += w; }
    x += r() < 0.4 ? between(8, 44) : 2;
    k++;
  }
  bridge(B0 - 60, B1 + 30);
  crane(1180, 400);
  for (let i = 0; i < 26; i++) palm(between(20, B0 - 60), between(58, 112));
  for (let i = 0; i < 6; i++) palm(between(B1 + 20, W - 40), between(58, 112));
  // Shoreline.
  c.fillStyle = wall(230);
  c.fillRect(0, H - 10, W, 10);
  return cv;
}
