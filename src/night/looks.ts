import { lab, type Lab } from "./color";

/**
 * Every colour the scene needs at one moment of the night.
 * Order matters: the shader reads them by index (see SLOT).
 */
const look = (sky: [string, string, string, string, string], rest: { sun: string; moon: string; near: string; far: string; water: string; cloud: string; unlit: string }): Lab[] =>
  [...sky, rest.sun, rest.moon, rest.near, rest.far, rest.water, rest.cloud, rest.unlit].map(lab);

export const SLOT = { sky: 0, sun: 5, moon: 6, near: 7, far: 8, water: 9, cloud: 10, unlit: 11, count: 12 } as const;

export const looks = {
  // Danfo yellow and a vermilion sun.
  dusk: look(["#FBA51A", "#FFB01C", "#FFB823", "#FFC134", "#FFCB4B"], { sun: "#F2431B", moon: "#FFF1D0", near: "#F4951C", far: "#FBA51F", water: "#F4931B", cloud: "#FFC94A", unlit: "#F89D1F" }),
  // The ten minutes after the sun has gone.
  ember: look(["#123F3A", "#4B4A34", "#B5502B", "#EF5A22", "#FF9A2B"], { sun: "#E93A14", moon: "#FFF1D0", near: "#0D312C", far: "#7A3A25", water: "#6B3420", cloud: "#D9572A", unlit: "#17443D" }),
  night: look(["#041311", "#061D1A", "#092925", "#0D3732", "#14504A"], { sun: "#E93A14", moon: "#FFF1D0", near: "#04110F", far: "#0B302B", water: "#051A17", cloud: "#0F3A35", unlit: "#0D2B27" }),
  // Power cut.
  dark: look(["#020807", "#030B0A", "#040F0D", "#051412", "#081C19"], { sun: "#E93A14", moon: "#D9CDAF", near: "#010504", far: "#050F0D", water: "#020908", cloud: "#061512", unlit: "#04100E" }),
  // First light.
  first: look(["#0B2F2C", "#2C5751", "#8D7E76", "#E59A84", "#FFC09A"], { sun: "#FFC21A", moon: "#FFF1D0", near: "#0B2B27", far: "#4B5F58", water: "#5A6A62", cloud: "#C98F80", unlit: "#1B423C" }),
  morning: look(["#BFE4DA", "#D3E8D6", "#EDE6CB", "#FFDDBA", "#FFC7A6"], { sun: "#FFC21A", moon: "#FFFFFF", near: "#418276", far: "#8FBDAF", water: "#A3D1C5", cloud: "#FFF3DC", unlit: "#4A8579" }),
};
