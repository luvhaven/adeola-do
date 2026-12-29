import { looks } from "./looks";
import type { Lab } from "./color";

/** Scene numbers. Lengths are in viewport heights; x is measured from the centre, y from the bottom. */
export type Nums = {
  clock: number; // minutes since midnight, past 24:00 it keeps counting
  horizon: number;
  zoom: number;
  pan: number;
  sunX: number; sunY: number; sunR: number;
  moonX: number; moonY: number; moonR: number;
  full: number; // 0 crescent, 1 full moon
  stars: number;
  power: number; // share of windows lit
  drill: number; // how far the power drill, not the clock, controls the lights
};

export type Key = { id: string; at: number; look: Lab[]; n: Nums; tall?: Partial<Nums> };

const hm = (h: number, m = 0) => h * 60 + m;

const base: Nums = { clock: 0, horizon: 0.16, zoom: 0.8, pan: 0, sunX: 0, sunY: -0.5, sunR: 0.38, moonX: 0.6, moonY: 0.8, moonR: 0.06, full: 0, stars: 1, power: 0.7, drill: 0 };
const key = (id: string, at: number, look: keyof typeof looks, n: Partial<Nums>, tall?: Partial<Nums>): Key => ({ id, at, look: looks[look], n: { ...base, ...n }, tall });

/**
 * `at` is progress through a section: 0 when its top reaches the top of the viewport, 1 when its bottom
 * reaches the bottom. Below 0 and above 1 count in viewport heights before and after.
 * `tall` overrides apply on portrait screens.
 */
export const keys: Key[] = [
  key("top", 0, "dusk", { clock: hm(18, 42), sunY: 0.57, stars: 0, power: 0.02, moonX: 0, moonY: -0.4 }, { sunY: 0.55, sunR: 0.225, horizon: 0.2, zoom: 0.6 }),
  key("top", 0.16, "dusk", { clock: hm(18, 51), sunY: 0.5, stars: 0, power: 0.05, moonX: 0, moonY: -0.3 }, { sunY: 0.5, sunR: 0.225, horizon: 0.2, zoom: 0.6 }),
  key("top", 0.42, "ember", { clock: hm(19, 9), sunY: 0.12, sunR: 0.42, stars: 0.1, power: 0.35, moonX: 0, moonY: 0.3, moonR: 0.19, full: 1 }, { sunY: 0.12, sunR: 0.27, horizon: 0.2, zoom: 0.66, moonR: 0.14, moonY: 0.26 }),
  key("top", 0.64, "night", { clock: hm(19, 34), sunY: -0.45, sunR: 0.42, power: 0.72, moonX: 0, moonY: 0.735, moonR: 0.165, full: 1, zoom: 0.9 }, { moonY: 0.56, moonR: 0.142, sunR: 0.27, zoom: 0.74 }),
  key("top", 0.86, "night", { clock: hm(19, 42), sunY: -0.5, sunR: 0.42, power: 0.72, moonX: 0, moonY: 0.735, moonR: 0.165, full: 1, zoom: 0.9 }, { moonY: 0.56, moonR: 0.142, sunR: 0.27, zoom: 0.74 }),
  key("city", 0, "night", { clock: hm(19, 48), horizon: 0.09, zoom: 0.98, power: 0.62, moonX: 0.34, moonY: 0.5, moonR: 0.075 }, { moonX: 0.17, moonY: 0.905, moonR: 0.024, zoom: 0.72 }),
  key("city", 1, "night", { clock: hm(20, 24), horizon: 0.08, zoom: 1, pan: 0.12, power: 0.95, moonX: 0.42, moonY: 0.52, moonR: 0.075 }, { moonX: 0.17, moonY: 0.905, moonR: 0.024, zoom: 0.74 }),
  key("work", 0, "night", { clock: hm(20, 30), horizon: 0.1, zoom: 1.2, pan: 0.12, power: 0.95 }),
  key("work", 1, "night", { clock: hm(21, 50), horizon: 0.27, zoom: 0.7, pan: 0.3, power: 0.8, moonX: 0.5, moonY: 0.9, moonR: 0.04 }, { moonX: 0.1, moonR: 0.03 }),
  key("release", 0, "night", { clock: hm(22), horizon: 0.27, zoom: 0.7, pan: 0.36, power: 0.8, moonX: 0.5, moonY: 0.88, moonR: 0.04 }, { moonX: 0.1, moonR: 0.03 }),
  key("release", 1, "night", { clock: hm(22, 58), horizon: 0.27, zoom: 0.7, pan: 1.5, power: 0.7, moonX: 0.3, moonY: 0.9, moonR: 0.04 }, { moonX: 0.05, moonR: 0.03 }),
  key("drill", -0.35, "night", { clock: hm(23, 40), horizon: 0.18, zoom: 0.95, pan: 1.6, power: 0.7, moonX: 0.1, moonY: 1.1 }),
  key("drill", 0, "dark", { clock: hm(27, 12), horizon: 0.12, zoom: 0.8, pan: 1.65, power: 0, stars: 1, moonY: 1.3, drill: 1 }, { zoom: 0.8 }),
  key("drill", 1, "dark", { clock: hm(27, 12), horizon: 0.12, zoom: 0.84, pan: 1.75, power: 0, stars: 1, moonY: 1.3, drill: 1 }, { zoom: 0.76 }),
  key("fit", 0, "night", { clock: hm(28, 30), horizon: 0.13, zoom: 1.06, pan: 1.75, power: 0.6, moonY: 1.3 }),
  key("fit", 1, "first", { clock: hm(29, 24), horizon: 0.14, zoom: 0.9, pan: 2, power: 0.5, sunX: 0.36, sunY: -0.2, sunR: 0.2, moonY: 1.3, stars: 0.5 }, { sunX: 0.06, sunR: 0.14 }),
  key("contact", -0.5, "morning", { clock: hm(29, 50), horizon: 0.13, zoom: 0.66, pan: 2.62, power: 0.12, sunX: 0.37, sunY: 0.02, sunR: 0.2, moonY: 1.3, stars: 0 }, { sunX: 0.1, sunY: 0.06, sunR: 0.12, horizon: 0.18, zoom: 0.46 }),
  key("contact", 0.3, "morning", { clock: hm(30, 2), horizon: 0.13, zoom: 0.62, pan: 2.63, power: 0.05, sunX: 0.38, sunY: 0.26, sunR: 0.21, moonY: 1.3, stars: 0 }, { sunX: 0.1, sunY: 0.24, sunR: 0.12, horizon: 0.18, zoom: 0.44 }),
  key("contact", 1, "morning", { clock: hm(30, 30), horizon: 0.13, zoom: 0.6, pan: 2.53, power: 0, sunX: 0.4, sunY: 0.44, sunR: 0.22, moonY: 1.3, stars: 0 }, { sunX: 0.1, sunY: 0.34, sunR: 0.12, horizon: 0.18, zoom: 0.42 }),
];

export const chapters = [
  { id: "top", time: "18:42", name: "Sunset", note: "Who I am and what I run" },
  { id: "city", time: "19:48", name: "Lights on", note: "The platform and who depends on it" },
  { id: "work", time: "20:30", name: "Who’s on tonight", note: "Experience, certifications, education" },
  { id: "release", time: "22:00", name: "The last bus", note: "How a release gets to production" },
  { id: "drill", time: "03:12", name: "Lights out", note: "An incident drill you can play" },
  { id: "fit", time: "04:30", name: "Fit check", note: "Paste a job spec, see what matches" },
  { id: "contact", time: "06:02", name: "Good morning", note: "Email, résumé, time zones" },
];
