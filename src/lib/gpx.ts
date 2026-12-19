/**
 * Minimal GPX track parser (no deps, works server + browser).
 * Slopes exports one <trkseg> per lift/run; segments are classified by
 * net elevation change (median of first/last 3 points): downhill = run,
 * uphill = lift. Validated on Alpine Meadows 2026-12-13: 11 runs /
 * 11 lifts alternating, downhill distance 11.89 mi (card: 11.9),
 * longest run 1.40 mi (card: 1.4), tallest net drop 956 ft (card: 959),
 * summed net drop 8,775 ft vs card 8,841 ft (0.7% — card presumably uses
 * Slopes' internal smoothing; raw point-to-point loss is 9,295 ft and
 * overstates due to GPS elevation noise).
 */
export type GpxPoint = {
  lat: number;
  lon: number;
  eleM: number;
  time?: string;
  /** Slopes gpxtpx speed extension, m/s. */
  speedMps?: number;
};

export type GpxSegment = {
  kind: 'run' | 'lift' | 'flat';
  points: GpxPoint[];
  distanceMi: number;
  netEleFt: number;
  maxSpeedMph: number;
};

const FT_PER_M = 3.28084;
const MI_PER_M = 1 / 1609.344;

function haversineM(a: GpxPoint, b: GpxPoint): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function median(values: number[]): number {
  const sorted = [...values].sort((x, y) => x - y);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

export function parseGpx(xml: string): GpxSegment[] {
  const segments: GpxSegment[] = [];
  const segBlocks = xml.split(/<trkseg>/).slice(1);
  for (const block of segBlocks) {
    const points: GpxPoint[] = [];
    const ptRe = /<trkpt\s+lat="([\d.-]+)"\s+lon="([\d.-]+)">([\s\S]*?)<\/trkpt>/g;
    let match: RegExpExecArray | null;
    while ((match = ptRe.exec(block)) !== null) {
      const body = match[3];
      const ele = /<ele>([\d.-]+)<\/ele>/.exec(body);
      const time = /<time>([^<]+)<\/time>/.exec(body);
      const speed = /<gpxtpx:speed>([\d.]+)<\/gpxtpx:speed>/.exec(body);
      points.push({
        lat: Number(match[1]),
        lon: Number(match[2]),
        eleM: ele ? Number(ele[1]) : 0,
        time: time?.[1],
        speedMps: speed ? Number(speed[1]) : undefined,
      });
    }
    if (points.length < 2) continue;
    // Fill missing speeds from position/time deltas.
    for (let i = 0; i < points.length; i++) {
      if (points[i].speedMps !== undefined) continue;
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(points.length - 1, i + 1)];
      const dt = a.time && b.time ? (Date.parse(b.time) - Date.parse(a.time)) / 1000 : 0;
      points[i].speedMps = dt > 0 ? haversineM(a, b) / dt : 0;
    }
    let distanceM = 0;
    for (let i = 1; i < points.length; i++) distanceM += haversineM(points[i - 1], points[i]);
    const netEleFt =
      (median(points.slice(-3).map((p) => p.eleM)) - median(points.slice(0, 3).map((p) => p.eleM))) *
      FT_PER_M;
    segments.push({
      kind: netEleFt < -50 ? 'run' : netEleFt > 50 ? 'lift' : 'flat',
      points,
      distanceMi: distanceM * MI_PER_M,
      netEleFt,
      maxSpeedMph: Math.max(...points.map((p) => (p.speedMps ?? 0) * 2.23694)),
    });
  }
  return segments;
}

export function summarizeSegments(segments: GpxSegment[]) {
  const runs = segments.filter((s) => s.kind === 'run');
  const lifts = segments.filter((s) => s.kind === 'lift');
  return {
    runs: runs.length,
    lifts: lifts.length,
    downhillMi: runs.reduce((sum, s) => sum + s.distanceMi, 0),
    netVerticalFt: -runs.reduce((sum, s) => sum + s.netEleFt, 0),
    longestRunMi: Math.max(0, ...runs.map((s) => s.distanceMi)),
    tallestRunFt: Math.max(0, ...runs.map((s) => -s.netEleFt)),
    topSpeedMph: Math.max(0, ...segments.map((s) => s.maxSpeedMph)),
  };
}
