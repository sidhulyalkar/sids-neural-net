import { STRIP } from './composition';

export const LED_REPRESENTATION = 'instanced' as const;

/**
 * Bulb samples along the observed strip path.
 * This count is a render budget. It is not a physical pixel count.
 */
export const LED_SAMPLE_NOTE = 'path samples; pixel count unknown';

function roundMm(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** Back-wall run, then the turn down the right corner. Bulb centers, meters. */
export function fullPerimeterPath(): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  for (let x = STRIP.x0; x <= STRIP.x1 + 1e-6; x += STRIP.spacing) {
    points.push([roundMm(x), STRIP.y, STRIP.backZ]);
  }
  for (let z = STRIP.backZ + STRIP.spacing; z <= STRIP.z1 + 1e-6; z += STRIP.spacing) {
    points.push([STRIP.x1, STRIP.y, roundMm(z)]);
  }
  return points;
}

export function perimeterAnchor(): [number, number, number] {
  return fullPerimeterPath()[0];
}

export function buildPerimeterLedSamples(sampleBudget: number): Array<[number, number, number]> {
  const full = fullPerimeterPath();
  if (sampleBudget >= full.length) return full.map((point) => [point[0], point[1], point[2]]);
  const count = Math.max(2, Math.floor(sampleBudget));
  const samples: Array<[number, number, number]> = [];
  for (let index = 0; index < count; index += 1) {
    const source = Math.round((index / (count - 1)) * (full.length - 1));
    const point = full[source];
    samples.push([point[0], point[1], point[2]]);
  }
  return samples;
}

export function ledSamplesLocal(sampleBudget: number): Array<[number, number, number]> {
  const origin = perimeterAnchor();
  return buildPerimeterLedSamples(sampleBudget).map((point) => [
    roundMm(point[0] - origin[0]),
    roundMm(point[1] - origin[1]),
    roundMm(point[2] - origin[2]),
  ]);
}
