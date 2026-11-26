export interface BlobOptions {
  seed: number;
  points?: number;
  radius?: number;
  variance?: number;
  cx?: number;
  cy?: number;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateBlobPath(options: BlobOptions): string {
  const {
    seed,
    points = 8,
    radius = 120,
    variance = 0.28,
    cx = 200,
    cy = 200,
  } = options;

  const rand = seededRand(seed + 97);
  const coords: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const r = radius * (1 + (rand() * 2 - 1) * variance);
    coords.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }

  const n = coords.length;
  const commands: string[] = [];

  for (let i = 0; i < n; i++) {
    const p0 = coords[(i - 1 + n) % n];
    const p1 = coords[i];
    const p2 = coords[(i + 1) % n];
    const p3 = coords[(i + 2) % n];

    if (i === 0) {
      commands.push(`M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`);
    }

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    commands.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
    );
  }

  commands.push("Z");
  return commands.join(" ");
}
