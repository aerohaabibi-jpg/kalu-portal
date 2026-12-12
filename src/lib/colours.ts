/** Colour name -> example swatch hex, so unfamiliar names (ivory, emerald…)
 *  always show a small colour example beside them, like button colours. */
const MAP: Record<string, string> = {
  ivory: "#f2ede3", cream: "#efe6d0", white: "#ffffff", "warm white": "#faf6ec",
  sand: "#d9c39a", beige: "#d8c3a5", tan: "#c8a165", khaki: "#a99a6b",
  mustard: "#d9a441", gold: "#c6a36b", "champagne gold": "#c6a36b",
  emerald: "#123d32", "deep emerald": "#123d32", green: "#2e5339", olive: "#6b7a3f",
  black: "#1a1a1a", charcoal: "#33383a", grey: "#8a8f94", gray: "#8a8f94", silver: "#c0c4c8",
  navy: "#1e2a4a", blue: "#2f5aa8", "royal blue": "#2743a6",
  brown: "#6b4a2f", "horn brown": "#8a6742", bronze: "#a9713f", rust: "#b4552d",
  terracotta: "#c1663e", maroon: "#6e1423", burgundy: "#722f37", red: "#b3261e",
  pink: "#e8a7b8", blush: "#eec9c0", purple: "#5b3a8e", lavender: "#b7a6d9",
  yellow: "#e9c94a", orange: "#e07b2a", teal: "#16697a",
};
export function colourHex(name: string): string {
  const key = name.trim().toLowerCase();
  if (MAP[key]) return MAP[key];
  for (const [k, v] of Object.entries(MAP)) if (key.includes(k)) return v;
  return "#b9b3a4";
}
