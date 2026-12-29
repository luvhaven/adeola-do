import { looks } from "./looks";
import type { Lab } from "./color";
import { VIADUCT } from "./world";

/**
 * Scene numbers. Sun and moon are placed on the picture itself: lengths in viewport heights,
 * x from the centre, y from the bottom. The camera is placed in the city, in units of ten metres.
 */
export type Nums = {
  clock: number; // minutes since midnight, past 24:00 it keeps counting
  horizon: number; // where the horizon sits in the picture
  camX: number; camY: number; camZ: number;
  yaw: number; pitch: number; fov: number; // degrees
  follow: number; // 1 while the camera rides beside the bus
  sunX: number; sunY: number; sunR: number;
  moonX: number; moonY: number; moonR: number;
  stars: number;
  power: number; // share of the lights that are on
  drill: number; // how far the power drill, not the clock, controls the lights
  fog: number; mist: number;
  glow: number;
};

export type Key = { id: string; at: number; look: Lab[]; n: Nums; tall?: Partial<Nums> };

const hm = (h: number, m = 0) => h * 60 + m;

const base: Nums = {
  clock: 0, horizon: 0.2, camX: 0, camY: 1.6, camZ: 38, yaw: 0, pitch: 0, fov: 37, follow: 0,
  sunX: 0, sunY: -0.6, sunR: 0.3, moonX: 0.6, moonY: 0.8, moonR: 0.05,
  stars: 1, power: 0.7, drill: 0, fog: 0.011, mist: 0.25, glow: 1,
};
const key = (id: string, at: number, look: keyof typeof looks, n: Partial<Nums>, tall?: Partial<Nums>): Key => ({ id, at, look: looks[look], n: { ...base, ...n }, tall });

const beside = { camZ: VIADUCT.z + 1.95, camY: 1.36, horizon: 0.36, fog: 0.008, mist: 0.3 };
const besideTall = { camZ: VIADUCT.z + 2.9, camY: 1.5, horizon: 0.34 };

/**
 * `at` is progress through a section: 0 when its top reaches the top of the viewport, 1 when its bottom
 * reaches the bottom. Below 0 and above 1 count in viewport heights before and after.
 * `tall` overrides apply on portrait screens.
 */
export const keys: Key[] = [
  key("top", 0, "dusk", { clock: hm(18, 42), sunY: 0.56, sunR: 0.36, stars: 0, power: 0.03, moonX: 0, moonY: -0.5, camZ: 40, fog: 0.024, mist: 0.7, glow: 0.7 }, { sunY: 0.55, sunR: 0.225, horizon: 0.24, camZ: 46 }),
  key("top", 0.16, "dusk", { clock: hm(18, 51), sunY: 0.5, sunR: 0.36, stars: 0, power: 0.07, moonX: 0, moonY: -0.4, camZ: 39, fog: 0.025, mist: 0.7, glow: 0.8 }, { sunY: 0.5, sunR: 0.225, horizon: 0.24, camZ: 45 }),
  key("top", 0.42, "ember", { clock: hm(19, 9), sunY: 0.14, sunR: 0.38, stars: 0.15, power: 0.42, moonX: 0, moonY: -0.3, moonR: 0.165, camZ: 36, fog: 0.015, mist: 0.45 }, { sunY: 0.14, sunR: 0.27, horizon: 0.24, camZ: 42, moonR: 0.142, moonY: -0.3 }),
  key("top", 0.64, "night", { clock: hm(19, 34), sunY: -0.5, sunR: 0.38, power: 0.78, moonX: 0, moonY: 0.735, moonR: 0.165, camZ: 32 }, { moonY: 0.56, moonR: 0.142, sunR: 0.27, horizon: 0.22, camZ: 38 }),
  key("top", 0.86, "night", { clock: hm(19, 42), sunY: -0.5, sunR: 0.38, power: 0.8, moonX: 0, moonY: 0.735, moonR: 0.165, camZ: 30 }, { moonY: 0.56, moonR: 0.142, sunR: 0.27, horizon: 0.2, camZ: 36 }),
  key("city", 0, "night", { clock: hm(19, 48), horizon: 0.12, power: 0.6, moonX: 0.62, moonY: 0.72, moonR: 0.06, camX: 3, camZ: 25, camY: 1.5 }, { moonX: 0.17, moonY: 0.885, moonR: 0.024, horizon: 0.13, camX: 11, camZ: 40 }),
  key("city", 1, "night", { clock: hm(20, 24), horizon: 0.08, power: 1, moonX: 0.68, moonY: 0.76, moonR: 0.06, camX: 7, camZ: 17, camY: 1.9, yaw: 2 }, { moonX: 0.17, moonY: 0.885, moonR: 0.024, horizon: 0.1, camX: 13, camZ: 35 }),
  key("work", 0, "night", { clock: hm(20, 30), horizon: 0.02, power: 1, moonX: 0.6, moonY: 1.1, camX: 7, camZ: 6, camY: 2.6, yaw: -5 }),
  key("work", 1, "night", { clock: hm(21, 50), moonX: 0.5, moonY: 0.86, moonR: 0.045, power: 0.85, follow: 1, ...beside }, { moonX: 0.1, moonR: 0.03, ...besideTall }),
  key("release", 0, "night", { clock: hm(22), moonX: 0.5, moonY: 0.86, moonR: 0.045, power: 0.85, follow: 1, ...beside }, { moonX: 0.1, moonR: 0.03, ...besideTall }),
  key("release", 1, "night", { clock: hm(22, 58), moonX: 0.42, moonY: 0.88, moonR: 0.045, power: 0.78, follow: 1, ...beside }, { moonX: 0.05, moonR: 0.03, ...besideTall }),
  key("drill", -0.35, "night", { clock: hm(23, 40), horizon: 0.42, power: 0.78, camX: 0, camY: 6, camZ: 26, pitch: 10, moonX: 0.2, moonY: 1.2 }),
  key("drill", 0, "dark", { clock: hm(27, 12), horizon: 0.52, power: 0, camX: -1, camY: 7.5, camZ: 19, pitch: 14, moonY: 1.3, drill: 1, fog: 0.012, mist: 0.1 }, { camX: 0, camZ: 24 }),
  key("drill", 1, "dark", { clock: hm(27, 12), horizon: 0.5, power: 0, camX: 3, camY: 7, camZ: 16, pitch: 14, moonY: 1.3, drill: 1, fog: 0.012, mist: 0.1 }, { camX: 2, camZ: 21 }),
  key("fit", 0, "night", { clock: hm(28, 30), horizon: 0.3, power: 0.6, camX: 6, camY: 4, camZ: 14, pitch: 4, moonY: 1.3 }),
  key("fit", 1, "first", { clock: hm(29, 24), horizon: 0.2, power: 0.45, camX: 40, camY: 2, camZ: 44, sunX: 0.36, sunY: -0.3, sunR: 0.16, moonY: 1.3, stars: 0.4, fog: 0.018, mist: 0.6 }, { sunX: 0.06, sunR: 0.12, camX: 45, camZ: 52 }),
  key("contact", -0.5, "morning", { clock: hm(29, 50), horizon: 0.19, power: 0.1, camX: 40, camY: 1.9, camZ: 43, sunX: 0.37, sunY: 0.0, sunR: 0.15, moonY: 1.3, stars: 0, fog: 0.023, mist: 0.95, glow: 0.7 }, { sunX: 0.1, sunY: 0.1, sunR: 0.11, horizon: 0.22, camX: 45, camZ: 56 }),
  key("contact", 0.3, "morning", { clock: hm(30, 2), horizon: 0.19, power: 0.04, camX: 40, camY: 1.9, camZ: 41, sunX: 0.38, sunY: 0.27, sunR: 0.155, moonY: 1.3, stars: 0, fog: 0.022, mist: 0.9, glow: 0.7 }, { sunX: 0.1, sunY: 0.28, sunR: 0.11, horizon: 0.22, camX: 45, camZ: 54 }),
  key("contact", 1, "morning", { clock: hm(30, 30), horizon: 0.19, power: 0, camX: 41, camY: 2.1, camZ: 38, sunX: 0.4, sunY: 0.47, sunR: 0.16, moonY: 1.3, stars: 0, fog: 0.02, mist: 0.8, glow: 0.7 }, { sunX: 0.1, sunY: 0.38, sunR: 0.11, horizon: 0.22, camX: 46, camZ: 50 }),
];

/** `band` is the hour's own sky, for the menu. */
export const chapters = [
  { id: "top", time: "18:42", name: "Sunset", note: "Who I am and what I run", band: ["#86b7d6", "#ffa78c"], day: true },
  { id: "city", time: "19:48", name: "Lights on", note: "The platform and who depends on it", band: ["#14384a", "#8a4f5e"], day: false },
  { id: "work", time: "20:30", name: "Who’s on tonight", note: "Experience, certifications, education", band: ["#0b2a37", "#27626d"], day: false },
  { id: "release", time: "22:00", name: "The last bus", note: "How a release gets to production", band: ["#071c26", "#164452"], day: false },
  { id: "drill", time: "03:12", name: "Lights out", note: "An incident drill you can play", band: ["#02070b", "#0c212b"], day: false },
  { id: "fit", time: "04:30", name: "Fit check", note: "Paste a job spec, see what matches", band: ["#0a2430", "#3d6072"], day: false },
  { id: "contact", time: "06:02", name: "Good morning", note: "Email, résumé, time zones", band: ["#a9d0de", "#ffc5b1"], day: true },
];
