import {
  SEA_SURFACE, WORLD_BOUNDS, coastlineX, terrainHeight, worldFloorHeight,
  type Obstacle, type Point,
} from "./model";
import {LINEUP_POSTERS} from "./lineupPosters";
import {LOCKER_ROOM_TEAMS,LOCKER_SPORTS} from "./lockerRoom";

/**
 * Hidden bunkers in the Big Sur cliffs on the island's west coast.
 *
 * South of where Fern Falls' creek meets the sea, the west peak drops 8–12 m
 * straight into the kelp. Each bunker is found by walking to the cliff edge:
 * an iron anchor and a fixed line mark the spot. Downclimbing the line brings
 * the visitor to a cave mouth a few metres above the water, and the mouth opens
 * into a room carved into the mountain behind the face. Each room holds one of
 * Sid's interests, so the island reads as places rather than one crowded cave.
 *
 * Everything here is pure geometry shared by the renderer, movement and tests.
 */
export type BunkerId = "listening-room" | "locker-room";

export const BUNKER_SPECS = [
  {id: "listening-room", name: "Listening Room", interest: "Music", z: -64},
  {id: "locker-room", name: "Locker Room", interest: "Sports", z: -77},
] as const satisfies readonly {id: BunkerId; name: string; interest: string; z: number}[];

/** Must match the island terrain mesh: PlaneGeometry(width, depth, 142, 132) over WORLD_BOUNDS. */
export const TERRAIN_GRID = {columns: 142, rows: 132} as const;
const CELL_X = (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX) / TERRAIN_GRID.columns;

export const BUNKER_ROOM = {
  /** Room depth into the mountain (x) and half its width along the cliff (z). */
  depth: 8.2,
  halfWidth: 3.6,
  height: 3.4,
  /** The cave mouth and the short tunnel behind it. */
  tunnelHalfWidth: .85,
  tunnelHeight: 2.35,
  /** Mouth sill above the sea: high enough to stay dry, low enough to feel like a sea cave. */
  floorAboveSea: 2.75,
  /** The buttress (rock block holding the mouth) covers this much cliff either side. */
  buttressHalfWidth: 2.5,
  /** How far the climber's body sits off the vertical face. */
  climbStandoff: .36,
  /** Walking radius against walls and furniture. */
  bodyRadius: .36,
} as const;

/** Total downclimb time (seconds at normal motion). */
export const BUNKER_CLIMB_SECONDS = 4.6;
/** Close enough to a poster, locker or banner to open it rather than walk to it. */
export const BUNKER_READ_DISTANCE = 2.4;
/** How close to the anchor the visitor must stand for the prompt to appear. */
export const BUNKER_HATCH_RADIUS = 1.8;

type Box = {x0: number; x1: number; z0: number; z1: number};
export type CliffBunker = Readonly<{
  id: BunkerId; name: string; interest: string; z: number;
  /** The stretch of rock face around the bunker: face line, lip line, sea floor to lip. */
  buttress: Box & {bottom: number; top: number};
  /** The rock face (before roughness) at the bunker: where the mouth is. */
  faceX: number;
  floorY: number;
  room: Box & {floorY: number; roofY: number};
  tunnel: Box & {floorY: number; roofY: number};
  /** Where the visitor stands on the cliff top before and after the climb. */
  top: Point & {y: number};
  /** A small cairn on the cliff top marking the way down. */
  anchor: Point & {y: number};
  /** Arrival point inside, a step past the doorway. */
  entry: Point;
}>;

const smooth = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The terrain columns either side of the coastline at this z: the rendered cliff lies between them. */
export function cliffCell(z: number) {
  const waterEdge = coastlineX(z) - .35;
  const i = Math.floor((waterEdge - WORLD_BOUNDS.minX) / CELL_X);
  const seaward = WORLD_BOUNDS.minX + i * CELL_X;
  return {seaward, landward: seaward + CELL_X};
}

/**
 * The whole west cliff gets a rock face. The heightfield draws the cliff as one steep cell whose
 * columns jump where the coastline crosses the grid, so the face sits on a smoothed line that is
 * never landward of the seaward column (it always covers the slope), and the cap meets the land at
 * a smoothed line never seaward of the landward column.
 */
export const CLIFF_FACE_RANGE = {z0: -93, z1: -28, step: .45} as const;
const FACE_WINDOW = 1.2, FACE_SMOOTH = .8;
function windowed(z: number, pick: (z: number) => number, op: (a: number, b: number) => number) {
  let v = pick(z);
  for (let d = -FACE_WINDOW; d <= FACE_WINDOW + 1e-9; d += .1) v = op(v, pick(z + d));
  return v;
}
function smoothed(z: number, f: (z: number) => number) {
  let sum = 0, n = 0;
  for (let d = -FACE_SMOOTH; d <= FACE_SMOOTH + 1e-9; d += .2) {sum += f(z + d); n++;}
  return sum / n;
}
/** Seaward-most x of the rock face at this z (before surface roughness). */
export function cliffFaceBaseX(z: number) {
  return smoothed(z, (q) => windowed(q, (w) => cliffCell(w).seaward, Math.min)) - .02;
}
/** Where the cliff top meets the land, and its height. */
export function cliffLip(z: number) {
  const x = smoothed(z, (q) => windowed(q, (w) => cliffCell(w).landward, Math.max)) + .04;
  return {x, y: terrainHeight(x, z)};
}

export function cliffHash(i: number, j: number) {
  return hash2(i, j);
}
function hash2(i: number, j: number) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function valueNoise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
/** The round sea-cave opening in the face. */
export function bunkerMouth(b: {z: number; floorY: number}) {
  return {z: b.z, y: b.floorY + 1.1, rz: BUNKER_ROOM.tunnelHalfWidth - .03, ry: 1.15};
}
export function inBunkerMouth(b: {z: number; floorY: number}, z: number, y: number, grow = 0) {
  const m = bunkerMouth(b);
  return ((z - m.z) / (m.rz + grow)) ** 2 + ((y - m.y) / (m.ry + grow)) ** 2 < 1;
}
/**
 * Jointed granite, after the Big Sur and Point Reyes sea cliffs: the rock breaks along joint sets
 * into big blocks, and waves pick the joints out as cracks, chimneys and sea caves.
 *
 * Each block is a solid: a Voronoi cell (stretched tall, ≈2.3 × 3.2 m, rows staggered like courses of
 * stone) shrunk to leave a joint, extruded out to sea by its own amount and tilted a little. Blocks
 * stand in front of a recessed back face, so joints are straight-edged gaps with real side walls.
 * Blocks are left out where the climber goes down, around each cave mouth and down the falls gully.
 */
export const CLIFF_ROCK = {cellZ: 2.3, cellY: 3.2, joint: .09, bevel: .11, maxOffset: 2.1, minOffset: .18} as const;
const FALLS_Z = (BUNKER_SPECS[0].z + BUNKER_SPECS[1].z) / 2;
const CLIFF_BOTTOM = SEA_SURFACE - 3.6;

type P2 = {z: number; y: number};
export type RockBlock = Readonly<{
  /** Stable id: cell index plus piece (a cell split by a groove becomes two pieces). */
  id: string; cell: number; tone: number;
  seed: P2;
  /** Convex outline in (z, y), counter-clockwise. */
  poly: readonly P2[];
  /** Protrusion to sea at the seed, and its tilt per metre of z and y. */
  offset: number; tiltZ: number; tiltY: number;
  /** A fracture across the face: line through (z, y) with unit normal n; each side folds by its own slope. */
  crease: Readonly<{z: number; y: number; nz: number; ny: number; a: number; b: number}>;
}>;

function rockSeed(cu: number, cv: number): P2 {
  const R = CLIFF_ROCK;
  const pu = cu + .15 + hash2(cu, cv) * .7 + (cv % 2 ? .35 : 0);
  const pv = cv + .2 + hash2(cv * 7 + 3, cu * 13 - 5) * .6;
  return {z: pu * R.cellZ, y: pv * R.cellY};
}
/** Keep the side of a convex polygon where (p - o)·n <= 0. */
export function clipHalf(poly: readonly P2[], oz: number, oy: number, nz: number, ny: number): P2[] {
  const out: P2[] = [];
  const side = (p: P2) => (p.z - oz) * nz + (p.y - oy) * ny;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
      const t = sa / (sa - sb);
      out.push({z: a.z + (b.z - a.z) * t, y: a.y + (b.y - a.y) * t});
    }
  }
  return out;
}
const polyArea = (poly: readonly P2[]) => {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {const p = poly[i], q = poly[(i + 1) % poly.length]; a += p.z * q.y - q.z * p.y;}
  return a / 2;
};

/** Grooves cut through the blocks: the climbing chimney above each mouth, and the falls gully. */
function rockGrooves() {
  const floorY = SEA_SURFACE + BUNKER_ROOM.floorAboveSea;
  return [
    ...BUNKER_SPECS.map((b) => ({z: b.z, half: BUNKER_ROOM.tunnelHalfWidth + .3, fromY: CLIFF_BOTTOM})),
    {z: FALLS_Z, half: .95, fromY: CLIFF_BOTTOM},
  ].map((g) => ({...g, floorY}));
}

const blockCache = new Map<number, RockBlock[]>();
function cellBlocks(cu: number, cv: number): RockBlock[] {
  const key = cu * 4096 + cv;
  const hit = blockCache.get(key);
  if (hit) return hit;
  const R = CLIFF_ROCK, seed = rockSeed(cu, cv);
  let poly: P2[] = [
    {z: seed.z - R.cellZ * 2, y: seed.y - R.cellY * 2}, {z: seed.z + R.cellZ * 2, y: seed.y - R.cellY * 2},
    {z: seed.z + R.cellZ * 2, y: seed.y + R.cellY * 2}, {z: seed.z - R.cellZ * 2, y: seed.y + R.cellY * 2},
  ];
  for (let du = -2; du <= 2; du++) for (let dv = -2; dv <= 2; dv++) {
    if (!du && !dv) continue;
    const nb = rockSeed(cu + du, cv + dv);
    const nz = nb.z - seed.z, ny = nb.y - seed.y, len = Math.hypot(nz, ny);
    // Bisector moved half a joint toward this seed.
    const t = .5 - R.joint / 2 / len;
    poly = clipHalf(poly, seed.z + nz * t, seed.y + ny * t, nz, ny);
    if (poly.length < 3) break;
  }
  const pieces: P2[][] = [];
  if (poly.length >= 3) {
    const zs = poly.map((p) => p.z);
    const zMin = Math.min(...zs), zMax = Math.max(...zs);
    // Stay inside the faced stretch of coast, above the sea floor and below the lip.
    poly = clipHalf(poly, CLIFF_FACE_RANGE.z0 + .4, 0, -1, 0);
    poly = clipHalf(poly, CLIFF_FACE_RANGE.z1 - .4, 0, 1, 0);
    poly = clipHalf(poly, 0, CLIFF_BOTTOM, 0, -1);
    let lipTop = Infinity;
    for (let t = 0; t <= 1.0001; t += .2) lipTop = Math.min(lipTop, cliffLip(zMin + (zMax - zMin) * t).y - .14);
    poly = clipHalf(poly, 0, lipTop, 0, 1);
    let work: P2[][] = poly.length >= 3 ? [poly] : [];
    for (const g of rockGrooves()) {
      const next: P2[][] = [];
      for (const piece of work) {
        const pz = piece.map((p) => p.z);
        if (Math.max(...pz) < g.z - g.half || Math.min(...pz) > g.z + g.half) {next.push(piece); continue;}
        const left = clipHalf(piece, g.z - g.half, 0, 1, 0), right = clipHalf(piece, g.z + g.half, 0, -1, 0);
        if (left.length >= 3) next.push(left);
        if (right.length >= 3) next.push(right);
      }
      work = next;
    }
    for (const piece of work) if (Math.abs(polyArea(piece)) > .18) pieces.push(polyArea(piece) < 0 ? piece.reverse() : piece);
  }
  const cell = cu * 7919 + cv;
  const h = (k: number) => hash2(cell * 31 + k, cell ^ (k * 977));
  const swell = (valueNoise(seed.z * .07 + 11, 2) - .35) * 1.1;
  // Mostly modest blocks, the odd one jutting well out.
  const offset = Math.max(R.minOffset, Math.min(R.maxOffset - .45, .22 + h(3) ** 1.6 * 1.35 + swell));
  const angle = h(6) * Math.PI;
  const fold = (h(7) - .5) * .7;
  const blocks = pieces.map((piece, i) => {
    let cz = 0, cy = 0;
    for (const p of piece) {cz += p.z; cy += p.y;}
    cz /= piece.length; cy /= piece.length;
    return {
      id: `${cell}:${i}`, cell, tone: h(5), seed, poly: piece, offset,
      tiltZ: (h(1) - .5) * .3, tiltY: (h(2) - .5) * .2 - .05,
      // Folding both sides the same way makes a ridge (fold < 0) or a valley (fold > 0).
      crease: {z: cz + (h(8) - .5) * .5, y: cy + (h(9) - .5) * .5, nz: Math.cos(angle), ny: Math.sin(angle),
        a: fold * (.7 + h(10) * .6), b: fold * (.7 + h(11) * .6)},
    };
  });
  blockCache.set(key, blocks);
  return blocks;
}

/** Every block on the west cliff. */
export function cliffRockBlocks(): RockBlock[] {
  const R = CLIFF_ROCK, out: RockBlock[] = [];
  const u0 = Math.floor(CLIFF_FACE_RANGE.z0 / R.cellZ) - 1, u1 = Math.ceil(CLIFF_FACE_RANGE.z1 / R.cellZ) + 1;
  const v0 = Math.floor(CLIFF_BOTTOM / R.cellY) - 1, v1 = Math.ceil(16 / R.cellY) + 1;
  for (let cu = u0; cu <= u1; cu++) for (let cv = v0; cv <= v1; cv++) out.push(...cellBlocks(cu, cv));
  return out;
}

/** A block's protrusion to sea at (z, y) on its front face, metres. */
export function rockBlockOffset(b: RockBlock, z: number, y: number) {
  const c = b.crease, d = (z - c.z) * c.nz + (y - c.y) * c.ny;
  const fold = d >= 0 ? -c.a * d : c.b * d;
  return Math.max(.05, Math.min(CLIFF_ROCK.maxOffset,
    b.offset + b.tiltZ * (z - b.seed.z) + b.tiltY * (y - b.seed.y) + fold));
}
function insidePoly(poly: readonly P2[], z: number, y: number) {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if ((b.z - a.z) * (y - a.y) - (b.y - a.y) * (z - a.z) < 0) return false;
  }
  return true;
}
/** Gentle relief of the recessed back face (what shows in joints, grooves and the gully). */
export function cliffBackOffset(z: number, y: number) {
  return valueNoise(z * .8, y * .8) * .1;
}

export type CliffRockSample = {offset: number; block: RockBlock | null};
/** What the rock is at (z, y): the block there (and its front's protrusion) or the back face. */
export function cliffRockSample(z: number, y: number): CliffRockSample {
  const R = CLIFF_ROCK;
  const iu = Math.floor(z / R.cellZ), iv = Math.floor(y / R.cellY);
  let best: [number, number] = [iu, iv], d1 = Infinity;
  for (let du = -1; du <= 1; du++) for (let dv = -1; dv <= 1; dv++) {
    const s = rockSeed(iu + du, iv + dv), d = Math.hypot(z - s.z, y - s.y);
    if (d < d1) {d1 = d; best = [iu + du, iv + dv];}
  }
  for (const b of cellBlocks(best[0], best[1]))
    if (insidePoly(b.poly, z, y)) return {offset: rockBlockOffset(b, z, y), block: b};
  return {offset: cliffBackOffset(z, y), block: null};
}
/** How far the rock stands out to sea at (z, y), metres, 0 to CLIFF_ROCK.maxOffset. */
export function cliffRockOffset(z: number, y: number) {
  return cliffRockSample(z, y).offset;
}

function buildBunker(spec: (typeof BUNKER_SPECS)[number]): CliffBunker {
  const R = BUNKER_ROOM;
  const samples = (half: number) => {
    const out: number[] = [];
    for (let z = spec.z - half; z <= spec.z + half + 1e-9; z += .25) out.push(z);
    return out;
  };
  const buttressZ = samples(R.buttressHalfWidth);
  const cells = buttressZ.map((z) => ({z, ...cliffCell(z)}));
  const faceX = cliffFaceBaseX(spec.z);
  const backX = Math.max(...cells.map((c) => c.landward));
  // Level with the lip at the bunker itself.
  const top = cliffLip(spec.z).y - .08;
  const floorY = SEA_SURFACE + R.floorAboveSea;
  // The room starts behind the rendered slope everywhere along its width.
  const roomZ = samples(R.halfWidth + .3);
  const roomX0 = Math.max(...roomZ.map((z) => cliffCell(z).landward)) + .2;
  const standX = backX + .65;
  return {
    id: spec.id, name: spec.name, interest: spec.interest, z: spec.z,
    buttress: {
      x0: faceX, x1: backX, z0: spec.z - R.buttressHalfWidth, z1: spec.z + R.buttressHalfWidth,
      bottom: SEA_SURFACE - 3.2, top,
    },
    faceX,
    floorY,
    room: {
      x0: roomX0, x1: roomX0 + R.depth, z0: spec.z - R.halfWidth, z1: spec.z + R.halfWidth,
      floorY, roofY: floorY + R.height,
    },
    tunnel: {
      x0: faceX, x1: roomX0, z0: spec.z - R.tunnelHalfWidth, z1: spec.z + R.tunnelHalfWidth,
      floorY, roofY: floorY + R.tunnelHeight,
    },
    top: {x: standX, z: spec.z, y: terrainHeight(standX, spec.z)},
    anchor: {x: backX + .22, z: spec.z + .55, y: terrainHeight(backX + .22, spec.z + .55)},
    entry: {x: roomX0 + 2.3, z: spec.z},
  };
}

export const CLIFF_BUNKERS: readonly CliffBunker[] = BUNKER_SPECS.map(buildBunker);
export const bunkerById = (id: string) => CLIFF_BUNKERS.find((b) => b.id === id);
export const isBunkerId = (id: string): id is BunkerId => !!bunkerById(id);

/** The bunker whose anchor the visitor is standing beside, if any. */
export function bunkerHatchNear(p: Point): CliffBunker | null {
  let best: CliffBunker | null = null, bestD = BUNKER_HATCH_RADIUS;
  for (const b of CLIFF_BUNKERS) {
    const d = Math.hypot(p.x - b.top.x, p.z - b.top.z);
    if (d < bestD) {best = b; bestD = d;}
  }
  return best;
}

export type BunkerPose = {
  point: Point; y: number;
  /** Body facing (unit, horizontal). */
  facing: Point;
  /** Hand-over-hand on the face (drives the climbing limbs). */
  climbing: boolean;
  /** Feet moving (drives the walk cycle). */
  moving: boolean;
  /** Fade to black at the mouth: 0 clear, 1 black. */
  veil: number;
};

/**
 * Downclimb choreography, t from 0 (on the cliff top) to 1 (inside the mouth).
 * The ascent plays the same path backwards. `start` is where the visitor was when
 * they took the line; the ascent starts and ends on `b.top`.
 *   0.00–0.16  walk to the edge
 *   0.16–0.30  turn to face the rock and lower over the lip
 *   0.30–0.84  downclimb the face, hand over hand
 *   0.84–1.00  step into the mouth while the view fades (from 0.87)
 */
export function bunkerClimbPose(b: CliffBunker, t: number, start: Point & {y: number} = b.top): BunkerPose {
  const u = Math.max(0, Math.min(1, t));
  const R = BUNKER_ROOM;
  const lineX = b.faceX - R.climbStandoff;
  const lip = {x: lineX, y: b.buttress.top - .55};
  const sill = {x: lineX, y: b.floorY + .02};
  // A short step: the rendered cliff slope crosses the tunnel ~0.4 m in, hidden by the fade.
  const inside = {x: b.faceX + .5, y: b.floorY};
  const toRock = {x: 1, z: 0};
  if (u < .16) {
    const e = smooth(u / .16);
    const x = lerp(start.x, b.top.x, e), z = lerp(start.z, b.top.z, e);
    const dx = b.top.x - start.x, dz = b.top.z - start.z, len = Math.hypot(dx, dz);
    return {
      point: {x, z}, y: lerp(start.y, b.top.y, e),
      facing: len > .05 ? {x: dx / len, z: dz / len} : {x: -1, z: 0},
      climbing: false, moving: len > .05 && e < .98, veil: 0,
    };
  }
  if (u < .30) {
    const e = smooth((u - .16) / .14);
    return {
      point: {x: lerp(b.top.x, lip.x, e), z: b.z},
      y: lerp(b.top.y, lip.y, e) + Math.sin(Math.PI * e) * .22,
      facing: toRock, climbing: e > .35, moving: false, veil: 0,
    };
  }
  if (u < .84) {
    const s = (u - .30) / .54, e = smooth(s);
    const cycle = bunkerClimbCycle(u);
    return {
      // Hips stay close to the rock; the only lateral motion is the deliberate
      // weight shift onto the planted side before each reach.
      point: {x: lineX - .03, z: b.z + cycle.hipShift * .045},
      y: lerp(lip.y, sill.y, e),
      facing: toRock, climbing: true, moving: false, veil: 0,
    };
  }
  const e = smooth((u - .84) / .16);
  return {
    point: {x: lerp(sill.x, inside.x, e), z: b.z},
    y: lerp(sill.y, inside.y, e),
    facing: toRock, climbing: false, moving: e < .98, veil: smooth((u - .87) / .1),
  };
}

/**
 * A spring-fed fall pouring off the cliff straight into the sea between the two
 * bunkers, in the manner of McWay Falls: the landmark that leads visitors to the edge.
 */
export const CLIFF_FALLS = (() => {
  const z = (BUNKER_SPECS[0].z + BUNKER_SPECS[1].z) / 2;
  const lip = cliffLip(z);
  return {z, x: cliffFaceBaseX(z) - .5, lipX: lip.x, top: lip.y - .05, width: 1.15};
})();

/** Walkable floor: the room, plus the tunnel up to (not out of) the mouth. */
export function bunkerConstrain(b: CliffBunker, from: Point, to: Point, obstacles: readonly Obstacle[] = []): Point {
  const r = BUNKER_ROOM.bodyRadius;
  const westOfRoom = (x: number) => x < b.room.x0 + r;
  const inDoorway = (z: number) => z >= b.tunnel.z0 + r && z <= b.tunnel.z1 - r;
  let x = Math.max(b.faceX + .55, Math.min(b.room.x1 - r, to.x));
  let z = Math.max(b.room.z0 + r, Math.min(b.room.z1 - r, to.z));
  if (westOfRoom(x)) {
    // West of the room is only the tunnel, entered through the doorway.
    if (westOfRoom(from.x)) z = Math.max(b.tunnel.z0 + r, Math.min(b.tunnel.z1 - r, z));
    else if (!inDoorway(z)) x = b.room.x0 + r;
  }
  for (const o of obstacles) {
    const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), min = o.radius + r;
    if (d < min) {
      if (d < 1e-6) {x = o.x - min; continue;}
      x = o.x + dx / d * min; z = o.z + dz / d * min;
    }
  }
  return {x, z};
}

export type BunkerWalk = {point: Point; heading: Point; speed: number};
export const BUNKER_WALK_SPEED = 3.1;
export function bunkerStepWalk(
  b: CliffBunker, current: BunkerWalk, input: Point, seconds: number,
  destination: Point | null | undefined, obstacles: readonly Obstacle[] = [],
): BunkerWalk {
  const dt = Math.max(0, Math.min(Number.isFinite(seconds) ? seconds : 0, .5));
  const magnitude = Math.hypot(input.x, input.z);
  const walking = magnitude > .001;
  const heading = walking ? {x: input.x / magnitude, z: input.z / magnitude} : current.heading;
  let point = current.point, speed = Math.max(0, Math.min(BUNKER_WALK_SPEED, current.speed));
  let remaining = dt;
  while (remaining > 1e-7) {
    const step = Math.min(.04, remaining);
    remaining -= step;
    speed = walking ? Math.min(BUNKER_WALK_SPEED, speed + 9 * step) : Math.max(0, speed - 12 * step);
    if (speed < 1e-7) continue;
    const limit = destination ? Math.hypot(destination.x - point.x, destination.z - point.z) : Infinity;
    const advance = Math.min(speed * step, limit);
    if (advance <= 1e-7) {speed = 0; break;}
    const next = bunkerConstrain(b, point, {x: point.x + heading.x * advance, z: point.z + heading.z * advance}, obstacles);
    const moved = Math.hypot(next.x - point.x, next.z - point.z);
    point = next;
    if (moved < advance * .2) {speed = 0; break;}
  }
  return {point, heading, speed};
}

/**
 * One deliberate climbing cycle, three points of contact throughout: limbs
 * move one at a time in sequence (hand, opposite foot, other hand, other
 * foot), each with a reach -> grip -> settle ease, while the other three
 * stay planted. `move` is 0 while planted, peaking mid-reach. Driven by the
 * same t as the pose, so the climb-out plays the sequence in reverse.
 */
export function bunkerClimbCycle(u: number) {
  const s = Math.max(0, Math.min(1, (u - .30) / .54));
  const cycles = 3, phase = (s * cycles) % 1;
  const limb = (slot: number) => {
    const local = phase * 4 - slot;
    if (local <= 0 || local >= 1) return 0;
    // Reach (0-.45), grip (.45-.6), settle (.6-1): no overshoot, no flop.
    return local < .45 ? smooth(local / .45)
      : local < .6 ? 1
      : 1 - smooth((local - .6) / .4);
  };
  const armL = limb(0), legR = limb(1), armR = limb(2), legL = limb(3);
  return {
    armL, armR, legL, legR,
    // Weight shifts toward the planted side before the free limb reaches.
    hipShift: (armR + legR - armL - legL) * .5,
  };
}

/** Standing in the doorway or tunnel: offer the climb out. */
export function bunkerAtDoor(b: CliffBunker, p: Point) {
  return p.x < b.room.x0 + 1.0 && Math.abs(p.z - b.z) < BUNKER_ROOM.tunnelHalfWidth + .25;
}
/** Walked all the way down the tunnel to the light: climb out without a prompt. */
export function bunkerAtMouth(b: CliffBunker, p: Point) {
  return p.x < b.faceX + .62;
}

/** Wall-mounted item: centre, outward normal, and where to stand to read it. */
export type WallSlot = {
  id: string;
  centre: {x: number; y: number; z: number};
  normal: Point;
  yaw: number;
  view: Point;
};
const slotYaw = (n: Point) => Math.atan2(n.x, n.z);

/** Poster geometry for the Listening Room (3:4 flyers). */
export const LISTENING_POSTER = {width: 1.02, height: 1.36, pitch: 1.22, centreHeight: 1.62, standoff: .045, viewDistance: 1.9} as const;

/**
 * Thirteen Auditory Cortex flyers, read clockwise from the doorway:
 * 2014–2018 down the left wall, 2019–2021 across the back, 2022–2026 back up the right.
 */
export function listeningRoomPosterSlots(b: CliffBunker = bunkerById("listening-room")!): WallSlot[] {
  const P = LISTENING_POSTER, y = b.floorY + P.centreHeight;
  const years = LINEUP_POSTERS.map((p) => p.year);
  const slots: WallSlot[] = [];
  const firstX = b.room.x0 + 2.55;
  const push = (year: number, x: number, z: number, n: Point) => slots.push({
    id: "lineup-poster:" + year, centre: {x: x + n.x * P.standoff, y, z: z + n.z * P.standoff},
    normal: n, yaw: slotYaw(n), view: {x: x + n.x * P.viewDistance, z: z + n.z * P.viewDistance},
  });
  years.slice(0, 5).forEach((year, i) => push(year, firstX + i * P.pitch, b.room.z0, {x: 0, z: 1}));
  years.slice(5, 8).forEach((year, i) => push(year, b.room.x1, b.z + (i - 1) * P.pitch * 1.25, {x: -1, z: 0}));
  years.slice(8).forEach((year, i) => push(year, firstX + (4 - i) * P.pitch, b.room.z1, {x: 0, z: -1}));
  return slots;
}

/** Listening Room furniture footprint: turntable plinth and the two speaker stacks. */
export function listeningRoomFurniture(b: CliffBunker = bunkerById("listening-room")!) {
  return {
    plinth: {x: b.room.x0 + 4.9, z: b.z, halfX: .55, halfZ: .8, height: .92},
    speakers: [-1, 1].map((s) => ({x: b.room.x1 - .62, z: b.z + s * 2.72, halfX: .4, halfZ: .42, height: 1.95})),
  };
}

/** Locker Room layout: lockers along both side walls, team banners on the back wall, a bench down the middle. */
export const LOCKER = {width: .72, height: 2.1, depth: .55, pitch: .78} as const;
export function lockerRoomLayout(b: CliffBunker = bunkerById("locker-room")!,
  lockerCount: number = LOCKER_SPORTS.length, teamCount: number = LOCKER_ROOM_TEAMS.length) {
  const left = Math.ceil(lockerCount / 2), right = lockerCount - left;
  const firstX = b.room.x0 + 2.25;
  const lockers: WallSlot[] = [];
  for (let i = 0; i < lockerCount; i++) {
    const onLeft = i < left;
    const k = onLeft ? i : i - left;
    const n = onLeft ? {x: 0, z: 1} : {x: 0, z: -1};
    const wallZ = onLeft ? b.room.z0 : b.room.z1;
    const x = onLeft ? firstX + k * LOCKER.pitch : firstX + (right - 1 - k) * LOCKER.pitch + (left - right) * LOCKER.pitch / 2;
    const out = LOCKER.depth / 2 + .02;
    lockers.push({
      id: String(i),
      centre: {x, y: b.floorY + LOCKER.height / 2, z: wallZ + n.z * out},
      normal: n, yaw: slotYaw(n),
      view: {x, z: wallZ + n.z * (LOCKER.depth + 1.15)},
    });
  }
  const banners: WallSlot[] = [];
  for (let i = 0; i < teamCount; i++) {
    const z = b.z + (i - (teamCount - 1) / 2) * 2.05;
    const n = {x: -1, z: 0};
    banners.push({
      id: String(i), centre: {x: b.room.x1 - .05, y: b.floorY + 2.15, z},
      normal: n, yaw: slotYaw(n), view: {x: b.room.x1 - 2.0, z},
    });
  }
  const bench = {x: b.room.x0 + 4.4, z: b.z, halfX: 1.9, halfZ: .3, height: .5};
  return {lockers, banners, bench};
}

/** Circle obstacles for walking, per room. */
export function bunkerObstacles(id: BunkerId): Obstacle[] {
  const b = bunkerById(id)!;
  if (id === "listening-room") {
    const f = listeningRoomFurniture(b);
    return [
      {x: f.plinth.x, z: f.plinth.z - .38, radius: .62}, {x: f.plinth.x, z: f.plinth.z + .38, radius: .62},
      ...f.speakers.map((s) => ({x: s.x, z: s.z, radius: .58})),
    ];
  }
  const {bench, lockers} = lockerRoomLayout(b);
  const out: Obstacle[] = [];
  // Locker fronts: keep the visitor a step off the doors.
  for (const l of lockers) out.push({x: l.centre.x, z: l.centre.z, radius: LOCKER.depth / 2 + .08});
  for (let x = bench.x - bench.halfX + .2; x <= bench.x + bench.halfX - .2 + 1e-9; x += .4)
    out.push({x, z: bench.z, radius: .3});
  return out;
}
