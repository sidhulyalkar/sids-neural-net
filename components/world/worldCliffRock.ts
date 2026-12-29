import * as THREE from "three/src/Three.Core.js";
import {SEA_SURFACE} from "@/lib/world/model";
import {
  CLIFF_BUNKERS, CLIFF_ROCK, bunkerMouth, clipHalf, cliffBackOffset, cliffFaceBaseX, cliffLip, cliffRockBlocks, inBunkerMouth,
  rockBlockOffset, valueNoise, type RockBlock,
} from "@/lib/world/cliffBunkers";

const smooth = (t: number) => {const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x);};

/**
 * The west sea cliff, rendered in three layers that each carry a different scale of detail:
 *   1. Geometry (metres): jointed granite blocks built as bevelled prisms (cliffRockBlocks) in
 *      front of a recessed back face, so joints are straight gaps with real walls and ledges.
 *   2. Vertex colour (decimetres): per-block tone, faces shaded by role (fronts lit, side walls and
 *      undersides dark, as occlusion would), rust streaks, lichen, ledge plants, the wet band.
 *   3. Fragment shader (centimetres): granite grain as a bump on the normal and a speckle on the
 *      albedo, wet rock shinier, both fading out with distance so they never shimmer.
 */
export type RockDetail = {scale: number; bump: number};

/** Adds world-space granite grain (bump, speckle) and a shiny wet band to a standard material. */
export function applyRockDetail(material: THREE.MeshStandardMaterial, detail: RockDetail = {scale: 2.4, bump: .55}) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRockScale = {value: detail.scale};
    shader.uniforms.uRockBump = {value: detail.bump};
    shader.uniforms.uSeaY = {value: SEA_SURFACE};
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRockWorld;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvRockWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vRockWorld;
uniform float uRockScale;
uniform float uRockBump;
uniform float uSeaY;
float rockHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float rockNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rockHash(i), rockHash(i + vec3(1, 0, 0)), f.x),
                 mix(rockHash(i + vec3(0, 1, 0)), rockHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(rockHash(i + vec3(0, 0, 1)), rockHash(i + vec3(1, 0, 1)), f.x),
                 mix(rockHash(i + vec3(0, 1, 1)), rockHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float rockFbm(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * rockNoise(p); p = p * 2.07 + vec3(1.7, 9.2, 3.1); a *= 0.5; }
  return s;
}
vec3 rockPerturb(vec3 surfPos, vec3 surfNorm, vec2 dHdxy, float faceDir) {
  vec3 sx = normalize(dFdx(surfPos)), sy = normalize(dFdy(surfPos));
  vec3 r1 = cross(sy, surfNorm), r2 = cross(surfNorm, sx);
  float det = dot(sx, r1) * faceDir;
  vec3 grad = sign(det) * (dHdxy.x * r1 + dHdxy.y * r2);
  return normalize(abs(det) * surfNorm - grad);
}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
float rockFade = 1.0 - smoothstep(16.0, 60.0, length(vViewPosition));
vec3 rockP = vRockWorld * uRockScale;
// Feldspar and quartz speckle with the odd dark biotite fleck.
float rockSpeck = rockNoise(rockP * 6.3);
diffuseColor.rgb *= mix(1.0, 0.9 + 0.2 * rockSpeck - 0.18 * step(0.86, rockNoise(rockP * 11.0 + 4.0)), rockFade);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
float rockWet = 1.0 - smoothstep(uSeaY + 0.15, uSeaY + 1.3, vRockWorld.y);
roughnessFactor = mix(roughnessFactor, 0.34, rockWet);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
float rockH = rockFbm(rockP) * 0.75 + rockNoise(rockP * 4.1) * 0.25;
vec2 rockD = vec2(dFdx(rockH), dFdy(rockH)) * uRockBump * rockFade;
normal = rockPerturb(-vViewPosition, normal, rockD, faceDirection);`);
  };
  material.customProgramCacheKey = () => `rock-detail-${detail.scale}-${detail.bump}`;
  return material;
}

// Salinian granodiorite: warm greys, a little buff where it weathers.
// Salinian granodiorite: warm greys, a little buff where it weathers.
const GRANITE = ["#aaa49b", "#9d978f", "#b5afa6", "#928d86", "#b9b1a5", "#a39c92", "#aba395"].map((c) => new THREE.Color(c));
const BACK = new THREE.Color("#5f5b56"), WET = new THREE.Color("#3b3935"), SPLASH = new THREE.Color("#7a736a");
const RUST = new THREE.Color("#8d6342"), LICHEN = new THREE.Color("#bf9450"), PLANT = new THREE.Color("#6f8546");
const CAP = new THREE.Color("#b8ad93"), LAND = new THREE.Color("#d4ccb4");

/** Shared weathering: rust under joints, lichen up high, the splash zone and wet band at the sea. */
function weather(c: THREE.Color, z: number, y: number, seed: number, rust = 1) {
  const streak = valueNoise(z * 4.2 + seed * 40, y * .09);
  if (streak > .72) c.lerp(RUST, Math.min(.25, (streak - .72) * 1.3) * rust);
  if (y > SEA_SURFACE + 3.5 && valueNoise(z * 3.1 + 3, y * 3.1) > .8) c.lerp(LICHEN, .26);
  if (y < SEA_SURFACE + 2.2 && y > SEA_SURFACE + .6) c.lerp(SPLASH, (1 - (y - SEA_SURFACE - .6) / 1.6) * .45);
  if (y < SEA_SURFACE + .8) c.lerp(WET, Math.min(1, (SEA_SURFACE + .8 - y) / .7));
  return c;
}

export type CliffMesh = {geometry: THREE.BufferGeometry; triangles: number};

/**
 * The recessed back face behind the blocks: what shows in joints, the climbing chimneys, the
 * cave-mouth recesses and the falls gully. Holds each round mouth, and the rounded cap over the lip.
 */
export function buildCliffBackFace(range: {z0: number; z1: number}, opts: {stepZ?: number; rows?: number} = {}): CliffMesh {
  const stepZ = opts.stepZ ?? .3, ROWS = opts.rows ?? 44, CAP_ROWS = 5;
  const bottom = SEA_SURFACE - 3.6;
  const cols: {z: number; base: number; lip: {x: number; y: number}}[] = [];
  for (let z = range.z0; z <= range.z1 + 1e-9; z += stepZ) cols.push({z, base: cliffFaceBaseX(z), lip: cliffLip(z)});
  const project = (z: number, y: number) => {
    for (const b of CLIFF_BUNKERS) {
      if (!inBunkerMouth(b, z, y)) continue;
      const m = bunkerMouth(b);
      const nz = (z - m.z) / m.rz, ny = (y - m.y) / m.ry, len = Math.hypot(nz, ny) || 1;
      return {z: m.z + nz / len * m.rz, y: m.y + ny / len * m.ry, hole: true};
    }
    return {z, y, hole: false};
  };
  const perCol = ROWS + 1 + CAP_ROWS, n = cols.length * perCol;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), hole = new Uint8Array(n);
  const tmp = new THREE.Color();
  cols.forEach((c, k) => {
    const top = c.lip.y - .02;
    for (let r = 0; r <= ROWS; r++) {
      const i = k * perCol + r;
      const p = project(c.z, bottom + (top - bottom) * r / ROWS);
      const rim = smooth((top - p.y) / .9);
      pos[i * 3] = c.base - cliffBackOffset(p.z, p.y) * rim; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
      hole[i] = p.hole ? 1 : 0;
      tmp.copy(BACK).lerp(GRANITE[Math.floor(valueNoise(p.z * .4, p.y * .4) * GRANITE.length) % GRANITE.length], .22);
      weather(tmp, p.z, p.y, 3, .3);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    const edge = k * perCol + ROWS;
    for (let q = 1; q <= CAP_ROWS; q++) {
      const t = q / CAP_ROWS, i = k * perCol + ROWS + q;
      pos[i * 3] = pos[edge * 3] + (c.lip.x - pos[edge * 3]) * t;
      pos[i * 3 + 1] = pos[edge * 3 + 1] + (c.lip.y + .03 - pos[edge * 3 + 1]) * t + Math.sin(t * Math.PI) * .14;
      pos[i * 3 + 2] = c.z;
      tmp.copy(CAP).lerp(LAND, t).multiplyScalar(.93 + valueNoise(c.z * 1.3, 4) * .12);
      if (valueNoise(c.z * .6, 9) > .55) tmp.lerp(PLANT, .35 * t);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
  });
  const index: number[] = [];
  for (let k = 0; k < cols.length - 1; k++) for (let r = 0; r < perCol - 1; r++) {
    const a = k * perCol + r, b = (k + 1) * perCol + r, c = b + 1, d = a + 1;
    if (hole[a] && hole[b] && hole[c] && hole[d]) continue;
    index.push(a, b, c, a, c, d);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return {geometry, triangles: index.length / 3};
}

/**
 * The granite blocks: each a prism whose front face is a tilted plane, with a bevel round its
 * edge and side walls running back into the cliff. Faces are coloured by role: lit fronts in the
 * block's own tone, bevels a touch darker, side walls darker still, undersides darkest (the
 * occlusion a joint or overhang would give), block tops greened where soil and ice plant collect.
 */
export function buildCliffBlocks(blocks: readonly RockBlock[] = cliffRockBlocks()): CliffMesh {
  const pos: number[] = [], col: number[] = [];
  const tmp = new THREE.Color(), a = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nrm = new THREE.Vector3();
  const xAt = (z: number) => cliffFaceBaseX(z);
  for (const block of blocks) {
    const poly = block.poly;
    let cz = 0, cy = 0;
    for (const p of poly) {cz += p.z; cy += p.y;}
    cz /= poly.length; cy /= poly.length;
    const inner = poly.map((p) => {
      const dz = cz - p.z, dy = cy - p.y, len = Math.hypot(dz, dy) || 1, k = Math.min(CLIFF_ROCK.bevel, len * .3) / len;
      return {z: p.z + dz * k, y: p.y + dy * k};
    });
    const front = (p: {z: number; y: number}) => new THREE.Vector3(xAt(p.z) - rockBlockOffset(block, p.z, p.y), p.y, p.z);
    const rim = (p: {z: number; y: number}) => new THREE.Vector3(xAt(p.z) - rockBlockOffset(block, p.z, p.y) + CLIFF_ROCK.bevel * .8, p.y, p.z);
    const back = (p: {z: number; y: number}) => new THREE.Vector3(xAt(p.z) + .06, p.y, p.z);
    const centre = new THREE.Vector3(xAt(cz) - block.offset * .5, cy, cz);
    const tone = GRANITE[Math.floor(block.tone * GRANITE.length) % GRANITE.length];
    /** Emits a triangle facing away from the block's centre (or to sea for the front). */
    const tri = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, shade: (n: THREE.Vector3, v: THREE.Vector3) => THREE.Color, frontFace = false) => {
      e1.subVectors(q, p); e2.subVectors(r, p); nrm.crossVectors(e1, e2);
      const out = frontFace ? -nrm.x : nrm.dot(a.copy(p).add(q).add(r).multiplyScalar(1 / 3).sub(centre));
      const verts = out >= 0 ? [p, q, r] : [p, r, q];
      if (out < 0) nrm.negate();
      nrm.normalize();
      for (const v of verts) {
        const color = shade(nrm, v);
        pos.push(v.x, v.y, v.z); col.push(color.r, color.g, color.b);
      }
    };
    const shadeFront = (_n: THREE.Vector3, v: THREE.Vector3) => weather(tmp.copy(tone), v.z, v.y, block.tone);
    const shadeBevel = (n: THREE.Vector3, v: THREE.Vector3) => weather(tmp.copy(tone).multiplyScalar(n.y < -.3 ? .78 : .92), v.z, v.y, block.tone);
    const shadeSide = (n: THREE.Vector3, v: THREE.Vector3) => {
      tmp.copy(tone);
      if (n.y > .55 && v.y > SEA_SURFACE + 1.8) tmp.lerp(PLANT, Math.min(.7, (n.y - .55) * 2));
      else tmp.multiplyScalar(n.y < -.4 ? .5 : .68);
      return weather(tmp, v.z, v.y, block.tone);
    };
    const F = inner.map(front), Ro = poly.map(rim), B = poly.map(back);
    // The front folds along its fracture: triangulate each side of the crease on its own.
    const c = block.crease;
    for (const sign of [1, -1]) {
      const half = clipHalf(inner, c.z, c.y, -c.nz * sign, -c.ny * sign);
      if (half.length < 3) continue;
      const H = half.map(front);
      for (let i = 1; i < H.length - 1; i++) tri(H[0], H[i], H[i + 1], shadeFront, true);
    }
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length;
      tri(F[i], F[j], Ro[j], shadeBevel); tri(F[i], Ro[j], Ro[i], shadeBevel);
      tri(Ro[i], Ro[j], B[j], shadeSide); tri(Ro[i], B[j], B[i], shadeSide);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return {geometry, triangles: pos.length / 9};
}
