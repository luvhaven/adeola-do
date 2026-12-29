import { lab, type Lab } from "./color";

/**
 * Every colour the scene needs at one moment of the night.
 * Order matters: the shaders read them by index (see SLOT).
 */
type Look = { sun: string; moon: string; shade: string; light: string; water: string; cloud: string; glass: string };
const look = (sky: [string, string, string, string, string], rest: Look): Lab[] =>
  [...sky, rest.sun, rest.moon, rest.shade, rest.light, rest.water, rest.cloud, rest.glass].map(lab);

export const SLOT = { sky: 0, sun: 5, moon: 6, shade: 7, light: 8, water: 9, cloud: 10, glass: 11, count: 12 } as const;

export const looks = {
  // Harmattan dusk: clear blue overhead, rose in the dust, a coral sun.
  dusk: look(["#86B7D6", "#B4CFE0", "#EBD3D4", "#FFBBA6", "#FF9C80"], { sun: "#FF3F1F", moon: "#EEF3F1", shade: "#8E83A6", light: "#D9A3A6", water: "#8FA6C2", cloud: "#FFE9E2", glass: "#7E7396" }),
  // The ten minutes after the sun has gone.
  ember: look(["#0E2F40", "#2F4A60", "#80566A", "#DE5F4C", "#FF8A66"], { sun: "#F0381C", moon: "#EEF3F1", shade: "#1A2F3D", light: "#5B4456", water: "#2B3646", cloud: "#B9606A", glass: "#1D3543" }),
  night: look(["#030D14", "#061822", "#0A2733", "#103C49", "#1D5660"], { sun: "#F0381C", moon: "#EEF3F1", shade: "#061820", light: "#123540", water: "#04141B", cloud: "#143D49", glass: "#0B2A35" }),
  // Power cut.
  dark: look(["#02070B", "#040C12", "#07151D", "#0C212B", "#15323D"], { sun: "#F0381C", moon: "#C9D4D3", shade: "#040C11", light: "#1A3541", water: "#030A0E", cloud: "#0D2630", glass: "#081820" }),
  // First light.
  first: look(["#0C2E3C", "#33596B", "#8B8797", "#E59F98", "#FFC1AC"], { sun: "#FF7A56", moon: "#EEF3F1", shade: "#27414F", light: "#76798A", water: "#3E5866", cloud: "#D49A9A", glass: "#2B4957" }),
  morning: look(["#A9D0DE", "#C6DDE2", "#E8E4E3", "#FCD9CC", "#FFC5B1"], { sun: "#FF6F4B", moon: "#FFFFFF", shade: "#7FA9B8", light: "#C9D2D6", water: "#8FBBCB", cloud: "#FFF6F1", glass: "#86AEBC" }),
};
