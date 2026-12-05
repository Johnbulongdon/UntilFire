/**
 * A buddy's Bean look (new look, Dec 2026): their own colour and one
 * accessory, picked from their name so it is the same on every device and
 * needs nothing stored. Presentation only: it reads the name already shown.
 */
export type BeanAccessory = "cap" | "glasses" | "scarf";

const COLOURS = [
  { body: "#E0884A", glow: "#FFE08A", wing: "#FFD2B0" }, // orange
  { body: "#3F7CE0", glow: "#9FE6FF", wing: "#BFD8FF" }, // blue
  { body: "#D9558F", glow: "#FFD1E6", wing: "#FFC2DD" }, // pink
  { body: "#2FAE7F", glow: "#D6FF9F", wing: "#B9F3D8" }, // green
] as const;
const ACCESSORIES: BeanAccessory[] = ["cap", "glasses", "scarf"];

export function buddyLook(name: string): { body: string; glow: string; wing: string; accessory: BeanAccessory } {
  let h = 0;
  for (const ch of name.trim().toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { ...COLOURS[h % COLOURS.length], accessory: ACCESSORIES[(h >>> 3) % ACCESSORIES.length] };
}
