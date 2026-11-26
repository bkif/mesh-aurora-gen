export type HarmonyMode = "analogous" | "triadic" | "cyberpunk" | "pastel";

export interface MeshStop {
  id: string;
  x: number; // 0..100 (%)
  y: number; // 0..100 (%)
  color: string;
  spread: number; // 35..80 (%)
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lig = Math.max(0, Math.min(100, l)) / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    const color = lig - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function generateMeshStops(seed: number, mode: HarmonyMode): MeshStop[] {
  const rand = mulberry32(seed);
  const baseHue = Math.floor(rand() * 360);

  const hues: number[] = [];
  let sat = 78;
  let lig = 56;

  if (mode === "analogous") {
    hues.push(baseHue, baseHue + 28, baseHue + 56, baseHue - 24);
  } else if (mode === "triadic") {
    hues.push(baseHue, baseHue + 120, baseHue + 240, baseHue + 35);
  } else if (mode === "cyberpunk") {
    hues.push(185, 310, 265, 340);
    sat = 92;
    lig = 54;
  } else {
    hues.push(baseHue, baseHue + 45, baseHue + 180, baseHue + 225);
    sat = 68;
    lig = 74;
  }

  return hues.map((h, idx) => ({
    id: `stop-${idx + 1}`,
    x: Math.round(15 + rand() * 70),
    y: Math.round(15 + rand() * 70),
    color: hslToHex(h + (rand() - 0.5) * 14, sat, lig),
    spread: Math.round(45 + rand() * 25),
  }));
}

export function compileMeshCss(stops: MeshStop[], baseColor = "#090d16"): string {
  const layers = stops.map(
    (s) =>
      `radial-gradient(circle at ${s.x}% ${s.y}%, ${s.color} 0%, transparent ${s.spread}%)`
  );
  return `background-color: ${baseColor};\nbackground-image:\n  ${layers.join(",\n  ")};`;
}
