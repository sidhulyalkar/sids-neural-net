import * as THREE from "three/src/Three.Core.js";
import {SEA_SURFACE, terrainHeight} from "@/lib/world/model";
import {
  bunkerDetailVisible, BUNKER_ROOM, CLIFF_BUNKERS, CLIFF_FACE_RANGE, CLIFF_FALLS, LOCKER, bunkerDoorwayAssembly, bunkerMouth, bunkerVineRig, cliffFaceBaseX,
  cliffLip, cliffRockOffset, inBunkerMouth, listeningRoomFurniture, listeningRoomPosterSlots, lockerRoomLayout,
  type BunkerId, type CliffBunker, type WallSlot,
} from "@/lib/world/cliffBunkers";
import {LOCKER_ROOM_TEAMS, LOCKER_SPORTS, SPORTS_ACHIEVEMENTS, lockerSportInteractive} from "@/lib/world/lockerRoom";
import {createLineupPosterWall} from "./worldLineupPosterWall";
import {applyRockDetail, buildCliffBackFace, buildCliffBlocks} from "./worldCliffRock";

/**
 * Cliff bunkers: the outside (a rock buttress with a sea-cave mouth, a leaning
 * tree whose branch hangs a vine past the mouth, the closed blast door at the
 * end of the tunnel) is always
 * drawn; each room's interior is drawn only while the visitor is in or entering it.
 * Interiors are board-formed concrete with steel beams and bulkhead lamps, then
 * furnished per interest: the Listening Room holds the Auditory Cortex flyers, the
 * Locker Room holds the team banners and a locker per sport.
 */
type Disposable = {dispose(): void};

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296;};
}

function concreteTexture(tone: string, seed: number, boards = true) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = tone; g.fillRect(0, 0, 256, 256);
  const r = rng(seed);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v > .5 ? `rgba(255,255,255,${.025 + r() * .05})` : `rgba(0,0,0,${.03 + r() * .06})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2.5, 1 + r() * 2.5);
  }
  // Board-formed lines and tie holes (walls only).
  for (let y = 0; boards && y < 256; y += 32) {
    g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, y, 256, 1.5);
    g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(0, y + 1.5, 256, 1);
    for (let x = 24; x < 256; x += 96) {
      g.fillStyle = "rgba(0,0,0,.35)";
      g.beginPath(); g.arc(x + (y / 32 % 2) * 48, y + 16, 2.6, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A box from world-space bounds. */
function slab(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
  const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}
/** UVs in metres so one concrete texture tiles evenly on every face. */
function worldUVs(g: THREE.BufferGeometry, scale = .5) {
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i));
    if (ny > .5) uv.setXY(i, x * scale, z * scale);
    else if (nx > .5) uv.setXY(i, z * scale, y * scale);
    else uv.setXY(i, x * scale, y * scale);
  }
  uv.needsUpdate = true;
  return g;
}
function merge(parts: THREE.BufferGeometry[]) {
  // Minimal non-indexed merge (no addon import): positions, normals, uvs.
  const flat = parts.map((p) => p.index ? p.toNonIndexed() : p);
  let count = 0;
  for (const p of flat) count += p.attributes.position.count;
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2);
  let o = 0;
  for (const p of flat) {
    pos.set(p.attributes.position.array as Float32Array, o * 3);
    nor.set(p.attributes.normal.array as Float32Array, o * 3);
    uv.set(p.attributes.uv.array as Float32Array, o * 2);
    o += p.attributes.position.count;
  }
  for (const p of [...parts, ...flat]) p.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere();
  return g;
}

function labelCanvas(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  paint(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function lockerFace(name: string, color: string) {
  return labelCanvas(256, 512, (g) => {
    g.fillStyle = color; g.fillRect(0, 0, 256, 512);
    const shade = g.createLinearGradient(0, 0, 256, 0);
    shade.addColorStop(0, "rgba(255,255,255,.10)"); shade.addColorStop(.5, "rgba(255,255,255,0)");
    shade.addColorStop(1, "rgba(0,0,0,.18)");
    g.fillStyle = shade; g.fillRect(0, 0, 256, 512);
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 496);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = "rgba(0,0,0,.42)"; g.fillRect(70, 40 + i * 16, 116, 6);
      g.fillStyle = "rgba(0,0,0,.42)"; g.fillRect(70, 400 + i * 14, 116, 5);
    }
    // Name plate.
    g.fillStyle = "#e9e4d6"; g.fillRect(40, 168, 176, 56);
    g.fillStyle = "#1c1d1f";
    let size = 34;
    g.font = `700 ${size}px "Helvetica Neue", Arial, sans-serif`;
    while (g.measureText(name.toUpperCase()).width > 160 && size > 14) {size -= 2; g.font = `700 ${size}px "Helvetica Neue", Arial, sans-serif`;}
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(name.toUpperCase(), 128, 197);
    // Handle.
    g.fillStyle = "#cfd3d6"; g.fillRect(200, 250, 14, 56);
  });
}

function bannerTexture(team: (typeof LOCKER_ROOM_TEAMS)[number]) {
  const c = document.createElement("canvas");
  c.width = 384; c.height = 576;
  const g = c.getContext("2d")!;
  const draw = (crest?: HTMLImageElement) => {
    g.clearRect(0, 0, 384, 576);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(384, 0); g.lineTo(384, 480); g.lineTo(192, 576); g.lineTo(0, 480); g.closePath();
    g.fillStyle = team.colors[0]; g.fill();
    g.fillStyle = team.colors[1]; g.fillRect(0, 34, 384, 10); g.fillRect(0, 440, 384, 8);
    if (crest) g.drawImage(crest, 62, 86, 260, 260);
    g.fillStyle = team.colors[1];
    g.textAlign = "center"; g.textBaseline = "middle";
    let size = 48;
    g.font = `800 ${size}px "Helvetica Neue", Arial, sans-serif`;
    while (g.measureText(team.short).width > 330 && size > 20) {size -= 2; g.font = `800 ${size}px "Helvetica Neue", Arial, sans-serif`;}
    g.fillText(team.short, 192, 398);
  };
  draw();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return {texture: t, draw};
}

export type CliffBunkersHandle = ReturnType<typeof createCliffBunkers>;

export function createCliffBunkers(scene: THREE.Scene, mobile: boolean, callbacks: {
  onPostersReady?: (loaded: number) => void; onBannersReady?: (loaded: number) => void;
} = {}) {
  const disposables: Disposable[] = [];
  const keep = <T extends Disposable>(x: T) => {disposables.push(x); return x;};
  const root = new THREE.Group(); root.name = "cliff-bunkers";
  const exterior = new THREE.Group(); exterior.name = "cliff-bunkers-exterior";
  root.add(exterior);
  const interiors = new Map<BunkerId, THREE.Group>();
  const doors = new Map<BunkerId, THREE.Object3D>();
  const lights: THREE.PointLight[] = [];
  const targets: THREE.Mesh[] = [];
  const targetSlots = new Map<string, WallSlot>();
  let alive = true;
  // Declared before the room loop: the furnish functions below are hoisted and run inside it.
  let postersLoaded = 0, bannersLoaded = 0, posterCount = 0, faceTriangles = 0;
  const posterWalls: ReturnType<typeof createLineupPosterWall>[] = [];
  let turntable: THREE.Object3D | null = null;
  const speakerDrivers: {mesh: THREE.Mesh; r: number; phase: number}[] = [];
  const bannerMats = new Map<string, THREE.MeshStandardMaterial>();
  const lockerMats = new Map<string, THREE.MeshStandardMaterial>();
  type VineState = {
    rig: ReturnType<typeof bunkerVineRig>;
    segments: THREE.InstancedMesh; leaves: THREE.InstancedMesh;
    hand: THREE.Vector3 | null; tail: THREE.Vector3 | null;
    releasedAt: number; releaseFrom: THREE.Vector3 | null; phase: number;
  };
  const vines = new Map<BunkerId, VineState>();
  const swayGroups: {group: THREE.Group; phase: number}[] = [];
  const butterflies: {group: THREE.Group; centre: THREE.Vector3; phase: number; wings: THREE.Mesh[]}[] = [];
  const VINE_SEGMENTS = 18, VINE_LEAVES = 14;

  const rockMat = keep(applyRockDetail(new THREE.MeshStandardMaterial({color: "#ffffff", vertexColors: true, roughness: .9, flatShading: true})));
  const stoneMat = keep(applyRockDetail(new THREE.MeshStandardMaterial({color: "#8f8577", roughness: .88, flatShading: true}), {scale: 3, bump: .45}));
  const tunnelMat = keep(new THREE.MeshStandardMaterial({color: "#3c3934", roughness: .95, emissive: new THREE.Color("#0d0c0b"), emissiveIntensity: .4}));
  // The two rooms are different places: Listening is a warm, dark,
  // wood-and-vinyl cavern; Locker is a bright athletic room with painted
  // block walls and a court floor. Shared shell geometry, distinct skins.
  const roomSkin = (wall: string, floor: string, seed: number, glow: string, glowI: number) => ({
    wall: keep(new THREE.MeshStandardMaterial({
      color: "#ffffff", map: keep(concreteTexture(wall, seed)), roughness: .9,
      emissive: new THREE.Color(glow), emissiveIntensity: glowI,
    })),
    floor: keep(new THREE.MeshStandardMaterial({
      color: "#ffffff", map: keep(concreteTexture(floor, seed + 12, false)), roughness: .6, metalness: .04,
      emissive: new THREE.Color(glow), emissiveIntensity: glowI * .8,
    })),
  });
  const listeningSkin = roomSkin("#77624f", "#4e3d2f", 11, "#2e2015", .42);
  const lockerSkin = roomSkin("#c3cdc9", "#66787c", 31, "#39434a", .3);
  const steel = keep(new THREE.MeshStandardMaterial({color: "#3b4248", roughness: .45, metalness: .65}));
  const rust = keep(new THREE.MeshStandardMaterial({color: "#6a4433", roughness: .8, metalness: .35}));
  const lampMat = keep(new THREE.MeshStandardMaterial({color: "#fff3d6", emissive: new THREE.Color("#ffcf86"), emissiveIntensity: 1.1}));
  const throatMat = keep(new THREE.MeshStandardMaterial({color: "#2a2622", roughness: 1, side: THREE.DoubleSide, flatShading: true}));
  const dark = keep(new THREE.MeshBasicMaterial({color: "#0b0c0d"}));
  // Vine tree: wind-leaned trunk and branch, canopy blobs, and a segmented
  // vine (shared geometry/material, matrices rewritten per frame) with
  // instanced leaves along its length.
  const barkMat = keep(new THREE.MeshStandardMaterial({color: "#6d4c36", roughness: .9, flatShading: true}));
  // White base: per-instance colours carry the canopy tones.
  const canopyMats = ["#ffffff", "#6d8a52", "#4e6b42"].map((c) =>
    keep(new THREE.MeshStandardMaterial({color: c, roughness: .95, flatShading: true})));
  const vineMat = keep(new THREE.MeshStandardMaterial({color: "#4c6b3a", roughness: .85, flatShading: true}));
  const leafMat = keep(new THREE.MeshStandardMaterial({color: "#6f9a4e", roughness: .9, flatShading: true, side: THREE.DoubleSide}));
  const trunkGeo = keep(new THREE.CylinderGeometry(.16, .3, 1, 7));
  const branchGeo = keep(new THREE.CylinderGeometry(.07, .15, 1, 7));
  const canopyGeo = keep(new THREE.IcosahedronGeometry(1, 1));
  const vineSegGeo = keep(new THREE.CylinderGeometry(1, 1, 1, 6));
  const leafGeo = keep(new THREE.IcosahedronGeometry(.16, 0));
  // Cliff-top ecosystem dressing, in the island's coastal-scrub palette
  // (coyote brush, sage, bluff grass, poppies) so the vine tree belongs to
  // the same bluff as the scrub around it. All instanced, shared materials.
  const coyoteMat = keep(new THREE.MeshStandardMaterial({color: "#687b3d", roughness: .95, flatShading: true}));
  const sageMat = keep(new THREE.MeshStandardMaterial({color: "#9da68b", roughness: .95, flatShading: true}));
  const fernMat = keep(new THREE.MeshStandardMaterial({color: "#4e7a4a", roughness: .9, flatShading: true}));
  const grassMat = keep(new THREE.MeshStandardMaterial({color: "#8ca474", roughness: .95, flatShading: true}));
  const mossMat = keep(new THREE.MeshStandardMaterial({color: "#5d7a4a", roughness: 1, flatShading: true}));
  const poppyMat = keep(new THREE.MeshStandardMaterial({color: "#ffa82e", roughness: .8, flatShading: true, side: THREE.DoubleSide}));
  const litterMat = keep(new THREE.MeshStandardMaterial({color: "#6b5636", roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1}));
  const shrubGeo = keep(new THREE.IcosahedronGeometry(1, 0));
  const fernGeo = keep(new THREE.ConeGeometry(1, 1, 7));
  const grassGeo = keep(new THREE.ConeGeometry(.09, 1, 5));
  const mossGeo = keep(new THREE.IcosahedronGeometry(1, 0));
  const poppyGeo = keep(new THREE.ConeGeometry(.09, .12, 5, 1, true));
  const litterGeo = keep(new THREE.CircleGeometry(1, 20));
  // Ecosystem pass 2: hanging moss, mushrooms, talus, worn path, dapple.
  const hangMossMat = keep(new THREE.MeshStandardMaterial({color: "#7d9471", roughness: 1, flatShading: true}));
  const mushroomCapMat = keep(new THREE.MeshStandardMaterial({color: "#b56545", roughness: .8, flatShading: true}));
  const mushroomStemMat = keep(new THREE.MeshStandardMaterial({color: "#e8dcc4", roughness: .9, flatShading: true}));
  const pathMat = keep(new THREE.MeshStandardMaterial({color: "#9a8560", roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
  const dappleMat = keep(new THREE.MeshBasicMaterial({color: "#ffe9b0", transparent: true, opacity: .16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}));
  const wingMat = keep(new THREE.MeshStandardMaterial({color: "#f2a541", roughness: .7, side: THREE.DoubleSide, emissive: new THREE.Color("#5a3205"), emissiveIntensity: .35}));
  const hangMossGeo = keep(new THREE.ConeGeometry(.07, 1, 5));
  const mushroomCapGeo = keep(new THREE.ConeGeometry(.09, .07, 8));
  const mushroomStemGeo = keep(new THREE.CylinderGeometry(.025, .035, .09, 6));
  const talusGeo = keep(new THREE.DodecahedronGeometry(1, 0));
  const wingGeo = keep(new THREE.CircleGeometry(.09, 6));
  const limb = (from: THREE.Vector3, to: THREE.Vector3, geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(geo, mat);
    const dir = to.clone().sub(from), len = dir.length();
    mesh.position.copy(from).addScaledVector(dir, .5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    return mesh;
  };

  const dressing: {site: CliffBunker["top"]; group: THREE.Group}[] = [];
  for (const b of CLIFF_BUNKERS) {
    const R = BUNKER_ROOM, bt = b.buttress, tn = b.tunnel, rm = b.room;
    const seed = rng(b.z * -97);
    // --- Outside: the cliff face (built once for the whole coast below) holds a round mouth. ---
    // Scree at the waterline under the mouth.
    const boulder = keep(new THREE.DodecahedronGeometry(1, 0));
    const stones: THREE.Matrix4[] = [];
    const addStone = (x: number, y: number, z: number, s: number) => {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(seed() * 3, seed() * 3, seed() * 3));
      stones.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s * (1 + seed() * .4), s, s * (.8 + seed() * .4))));
    };
    for (let i = 0; i < 7; i++) addStone(b.faceX - .2 - seed() * .5, SEA_SURFACE - .6 + seed() * .5, bt.z0 + seed() * (bt.z1 - bt.z0), .4 + seed() * .4);
    // A ring of broken rock frames the opening.
    const mouth = bunkerMouth(b);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + seed() * .2;
      if (Math.sin(a) < -.75) continue; // leave the sill clear to step over
      addStone(b.faceX - .14 - seed() * .08, mouth.y + Math.sin(a) * (mouth.ry + .24), b.z + Math.cos(a) * (mouth.rz + .26),
        .13 + seed() * .09);
    }
    const stoneMesh = new THREE.InstancedMesh(boulder, stoneMat, stones.length);
    stones.forEach((m, i) => stoneMesh.setMatrixAt(i, m));
    stoneMesh.name = "bunker-mouth-stones-" + b.id; stoneMesh.castShadow = stoneMesh.receiveShadow = true;
    stoneMesh.instanceMatrix.needsUpdate = true;
    stoneMesh.computeBoundingSphere();
    exterior.add(stoneMesh);
    // Tunnel: concrete liner from the mouth back to the room.
    const tunnelGeo = merge([
      slab(tn.x0, tn.x1 - .02, tn.floorY - .12, tn.floorY + .02, tn.z0, tn.z1),
      slab(tn.x0, tn.x1 - .02, tn.roofY, tn.roofY + .14, tn.z0, tn.z1),
      slab(tn.x0, tn.x1 - .02, tn.floorY, tn.roofY, tn.z0 - .14, tn.z0),
      slab(tn.x0, tn.x1 - .02, tn.floorY, tn.roofY, tn.z1, tn.z1 + .14),
    ].map((g) => worldUVs(g)));
    const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
    tunnel.name = "bunker-tunnel-" + b.id; tunnel.receiveShadow = true;
    exterior.add(tunnel); keep(tunnelGeo);
    // Blast door at the room end of the tunnel: closed from outside, open (hidden) when inside.
    const doorGroup = new THREE.Group(); doorGroup.name = "bunker-door-" + b.id;
    // Sealed portal assembly (see bunkerDoorwayAssembly): the door overlaps
    // the opening on every side, edges embedded in the tunnel liner.
    const portal = bunkerDoorwayAssembly(b);
    const doorGeo = slab(portal.door.x0, portal.door.x1, portal.door.y0, portal.door.y1, portal.door.z0, portal.door.z1);
    const door = new THREE.Mesh(doorGeo, steel); doorGroup.add(door); keep(doorGeo);
    const wheelGeo = keep(new THREE.TorusGeometry(.22, .035, 6, 18));
    const wheel = new THREE.Mesh(wheelGeo, rust);
    wheel.position.set(portal.door.x0 - .02, tn.floorY + 1.15, b.z); wheel.rotation.y = Math.PI / 2;
    doorGroup.add(wheel);
    // The island's cliff slope passes through the tunnel a little way in. From outside, a short
    // round rock throat ending in darkness makes the mouth read as a natural sea cave; inside, both hide.
    const throatGeo = keep(new THREE.CylinderGeometry(1, 1.08, .46, 22, 1, true));
    const throat = new THREE.Mesh(throatGeo, throatMat);
    throat.rotation.z = Math.PI / 2;
    throat.scale.set(mouth.ry, 1, mouth.rz);
    throat.position.set(b.faceX + .2, mouth.y, b.z);
    throat.name = "bunker-mouth-throat-" + b.id;
    doorGroup.add(throat);
    const voidGeo = keep(new THREE.CircleGeometry(1, 28));
    const backing = new THREE.Mesh(voidGeo, dark);
    backing.rotation.y = -Math.PI / 2;
    backing.scale.set(mouth.rz * 1.1, mouth.ry * 1.1, 1);
    backing.position.set(b.faceX + .4, mouth.y, b.z);
    backing.name = "bunker-mouth-dark-" + b.id;
    doorGroup.add(backing);
    exterior.add(doorGroup); doors.set(b.id, doorGroup);
    // A small cairn marks the vine tree at the cliff edge.
    const cairnGeo = keep(new THREE.DodecahedronGeometry(1, 0));
    const cairnSizes = [.28, .22, .17, .12, .08];
    const cairn = keep(new THREE.InstancedMesh(cairnGeo, stoneMat, cairnSizes.length));
    const stone = new THREE.Object3D();
    let cy = b.anchor.y - .04;
    cairnSizes.forEach((r, i) => {
      stone.scale.set(r, r * .55, r * (.9 + (i % 2) * .15));
      cy += r * .5;
      stone.position.set(b.anchor.x + (i % 2 ? .02 : -.02), cy, b.anchor.z);
      stone.rotation.y = i * 1.3;
      cy += r * .45;
      stone.updateMatrix();
      cairn.setMatrixAt(i, stone.matrix);
    });
    cairn.instanceMatrix.needsUpdate = true;
    cairn.computeBoundingSphere();
    cairn.name = "bunker-cairn-" + b.id;
    exterior.add(cairn);
    // The vine tree: trunk rooted inland, leaning seaward; one long branch
    // reaches over the face to the pivot the vine hangs from.
    const rig = bunkerVineRig(b);
    const tree = new THREE.Group(); tree.name = "bunker-vine-tree-" + b.id;
    const base = new THREE.Vector3(rig.treeBase.x, rig.treeBase.y - .25, rig.treeBase.z);
    const crown = new THREE.Vector3(b.top.x + .55, b.buttress.top + 3.15, b.z + 1.25);
    const pivot = new THREE.Vector3(rig.pivot.x, rig.pivot.y, rig.pivot.z);
    tree.add(limb(base, crown, trunkGeo, barkMat));
    tree.add(limb(crown, pivot, branchGeo, barkMat));
    tree.add(limb(crown, new THREE.Vector3(crown.x + 1.15, crown.y + .75, crown.z + .9), branchGeo, barkMat));
    // Secondary branches fill the crown out to the sides — kept off the
    // swing plane (z = b.z) so nothing crosses the arc or the sightline.
    tree.add(limb(crown, new THREE.Vector3(crown.x - .9, crown.y + .55, crown.z - 1.25), branchGeo, barkMat));
    tree.add(limb(crown, new THREE.Vector3(crown.x + .35, crown.y + 1.05, crown.z - .55), branchGeo, barkMat));
    tree.add(limb(crown, new THREE.Vector3(crown.x - 1.5, crown.y + .15, crown.z + 1.5), branchGeo, barkMat));
    const canopySeed = rng(b.z * -31);
    const canopy = new THREE.InstancedMesh(canopyGeo, canopyMats[0], 11);
    canopy.name = "bunker-vine-canopy-" + b.id;
    canopy.castShadow = true;
    for (let i = 0; i < 11; i++) {
      const along = Math.min(1, i / 5);
      const r = (i < 6 ? 1.05 - along * .4 : .62) + canopySeed() * .3;
      const centre = i < 6
        ? new THREE.Vector3(
            crown.x + (pivot.x - crown.x) * along * .55 + (canopySeed() - .5) * 1.1,
            crown.y + .45 + canopySeed() * .8 - along * .35,
            crown.z + (pivot.z - crown.z) * along * .55 + (canopySeed() - .5) * 1.2)
        : new THREE.Vector3(
            crown.x + (canopySeed() - .5) * 2.6,
            crown.y + .55 + canopySeed() * .9,
            crown.z + (canopySeed() - .5) * 2.8);
      canopy.setMatrixAt(i, new THREE.Matrix4().compose(centre,
        new THREE.Quaternion().setFromEuler(new THREE.Euler(canopySeed() * 3, canopySeed() * 3, canopySeed() * 3)),
        new THREE.Vector3(r * 1.25, r * .72, r)));
    }
    canopy.instanceMatrix.needsUpdate = true;
    // Per-cluster colour variation so the crown reads sunlit, not uniform.
    const canopyTones = ["#5d7a4a", "#75955a", "#4e6b42", "#87a05e", "#67854f"];
    for (let i = 0; i < 11; i++)
      canopy.setColorAt(i, new THREE.Color(canopyTones[i % canopyTones.length]));
    if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;
    canopy.computeBoundingSphere();
    tree.add(canopy);
    // A second, thinner decorative vine hangs from a side branch, offset
    // from the swing plane; it sways gently so the tree feels alive.
    const hangTop = new THREE.Vector3(crown.x - 1.5, crown.y + .15, crown.z + 1.5);
    const sideVine = new THREE.Group();
    sideVine.name = "bunker-side-vine-" + b.id;
    sideVine.position.copy(hangTop);
    let vinePt = new THREE.Vector3(0, 0, 0);
    for (let i = 0; i < 3; i++) {
      const next = new THREE.Vector3(Math.sin(i * 1.4 + b.z) * .14, -.78 * (i + 1), Math.cos(i * 1.1) * .1);
      sideVine.add(limb(vinePt, next, branchGeo, vineMat));
      vinePt = next;
    }
    const sideLeaves = new THREE.InstancedMesh(leafGeo, leafMat, 8);
    sideLeaves.name = "bunker-side-vine-leaves-" + b.id;
    for (let i = 0; i < 8; i++) {
      const t = (i + .5) / 8;
      sideLeaves.setMatrixAt(i, new THREE.Matrix4().compose(
        new THREE.Vector3(Math.sin(t * 4 + b.z) * .16 + (i % 2 ? .13 : -.13), -2.34 * t, Math.cos(t * 3) * .12),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.7, i * 2.3, i % 2 ? .7 : -.7)),
        new THREE.Vector3(1.1, .45, .8)));
    }
    sideLeaves.instanceMatrix.needsUpdate = true;
    sideLeaves.computeBoundingSphere();
    sideVine.add(sideLeaves);
    tree.add(sideVine);
    swayGroups.push({group: sideVine, phase: b.z});
    exterior.add(tree);
    // --- Ecosystem dressing: scrub, ferns, grass, moss and poppies round
    // the trunk and along the cliff edge, leaf litter under the canopy,
    // roots gripping the slope, a fallen log. Spots keep clear of the
    // stand point, the cairn and the swing corridor. ---
    {
      const detail = new THREE.Group();
      detail.name = "bunker-ground-detail-" + b.id;
      dressing.push({site: b.top, group: detail});
      exterior.add(detail);
      const eco = rng(b.z * 13 + 7);
      const clear = (x: number, z: number) =>
        Math.hypot(x - b.top.x, z - b.top.z) > 1.7 &&
        Math.hypot(x - b.anchor.x, z - b.anchor.z) > .9 &&
        !(Math.abs(z - b.z) < 1.2 && x < b.top.x + .6);
      const spots: {x: number; z: number}[] = [];
      for (let i = 0; i < 90 && spots.length < 46; i++) {
        const a = eco() * Math.PI * 2, r = .8 + eco() * 2.4;
        const x = rig.treeBase.x + Math.cos(a) * r, z = rig.treeBase.z + Math.sin(a) * r;
        if (clear(x, z)) spots.push({x, z});
      }
      for (let i = 0; i < 40 && spots.length < 64; i++) {
        const x = b.top.x - .6 + eco() * 2.6;
        const z = b.z + (eco() > .5 ? 1 : -1) * (1.45 + eco() * 1.9);
        if (clear(x, z)) spots.push({x, z});
      }
      const place = (geo: THREE.BufferGeometry, mat: THREE.Material, name: string,
        list: {x: number; z: number}[], size: (i: number) => [number, number, number], sink = 0) => {
        if (!list.length) return;
        const mesh = new THREE.InstancedMesh(geo, mat, list.length);
        mesh.name = name + "-" + b.id;
        mesh.castShadow = mesh.receiveShadow = true;
        list.forEach((pt, i) => {
          const [sx, sy, sz] = size(i);
          mesh.setMatrixAt(i, new THREE.Matrix4().compose(
            new THREE.Vector3(pt.x, terrainHeight(pt.x, pt.z) + sy * .5 - sink, pt.z),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, eco() * Math.PI * 2, 0)),
            new THREE.Vector3(sx, sy, sz)));
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
        detail.add(mesh);
      };
      const shrubs = spots.filter((_, i) => i % 5 === 0);
      place(shrubGeo, coyoteMat, "bunker-shrubs", shrubs.filter((_, i) => i % 2 === 0),
        () => {const s = .42 + eco() * .4; return [s, s * .68, s * .85];}, .12);
      place(shrubGeo, sageMat, "bunker-sage", shrubs.filter((_, i) => i % 2 === 1),
        () => {const s = .36 + eco() * .34; return [s * .8, s * .8, s * .8];}, .1);
      place(fernGeo, fernMat, "bunker-ferns", spots.filter((_, i) => i % 5 === 1 || i % 5 === 2),
        () => {const s = .3 + eco() * .26; return [s, s * .62, s];}, .05);
      place(grassGeo, grassMat, "bunker-grass", spots.filter((_, i) => i % 5 === 3),
        () => [1, .3 + eco() * .3, 1], .03);
      place(mossGeo, mossMat, "bunker-moss", spots.filter((_, i) => i % 5 === 4),
        () => {const s = .34 + eco() * .3; return [s, s * .16, s * .8];}, .02);
      place(poppyGeo, poppyMat, "bunker-poppies", spots.filter((_, i) => i % 7 === 3),
        () => [1, 1, 1], -.24);
      // Moss cushions on the mouth sill stones, either side of the landing.
      const sillMoss = new THREE.InstancedMesh(mossGeo, mossMat, 4);
      sillMoss.name = "bunker-sill-moss-" + b.id;
      [[-1.18, .3], [1.18, .34], [-1.45, .22], [1.45, .24]].forEach(([dz, s], i) =>
        sillMoss.setMatrixAt(i, new THREE.Matrix4().compose(
          new THREE.Vector3(b.faceX - .12, b.floorY - .04, b.z + dz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i * 1.6, 0)),
          new THREE.Vector3(s, s * .34, s * .85))));
      sillMoss.instanceMatrix.needsUpdate = true;
      sillMoss.computeBoundingSphere();
      detail.add(sillMoss);
      // Leaf litter under the canopy so the trunk stands in its own ground.
      for (const [dx, dz, r] of [[0, 0, 1.55], [.9, -.7, .95], [-.7, .8, .8]] as const) {
        const litter = new THREE.Mesh(litterGeo, litterMat);
        litter.rotation.x = -Math.PI / 2;
        litter.scale.setScalar(r);
        const lx = rig.treeBase.x + dx, lz = rig.treeBase.z + dz;
        litter.position.set(lx, terrainHeight(lx, lz) + .035, lz);
        litter.name = "bunker-leaf-litter-" + b.id;
        litter.receiveShadow = true;
        detail.add(litter);
      }
      // Roots gripping the slope, and a fallen log beside the trunk.
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * Math.PI * 2 + .5;
        const ex = rig.treeBase.x + Math.cos(a) * 1.15, ez = rig.treeBase.z + Math.sin(a) * 1.15;
        detail.add(limb(
          new THREE.Vector3(rig.treeBase.x, rig.treeBase.y + .32, rig.treeBase.z),
          new THREE.Vector3(ex, terrainHeight(ex, ez) - .06, ez), branchGeo, barkMat));
      }
      const logA = new THREE.Vector3(rig.treeBase.x + .5, 0, rig.treeBase.z + 1.45);
      const logB = new THREE.Vector3(rig.treeBase.x + 2.1, 0, rig.treeBase.z + .75);
      logA.y = terrainHeight(logA.x, logA.z) + .16;
      logB.y = terrainHeight(logB.x, logB.z) + .16;
      detail.add(limb(logA, logB, trunkGeo, barkMat));
      // --- Pass 2: layered understory, hanging moss, mushrooms, talus,
      // a worn path to the grab point, dappled light, butterflies. ---
      // Back row of taller understory shrubs, inland of the trunk.
      const backRow: {x: number; z: number}[] = [];
      for (let i = 0; i < 26 && backRow.length < 9; i++) {
        const x = rig.treeBase.x + .9 + eco() * 2.2;
        const z = rig.treeBase.z + (eco() - .5) * 5.2;
        if (clear(x, z)) backRow.push({x, z});
      }
      place(shrubGeo, coyoteMat, "bunker-understory", backRow,
        () => {const sc = .65 + eco() * .55; return [sc, sc * .95, sc * .9];}, .16);
      place(fernGeo, fernMat, "bunker-understory-ferns", backRow.filter((_, i) => i % 2 === 0),
        () => {const sc = .5 + eco() * .3; return [sc, sc * .8, sc];}, .06);
      // Hanging moss strands from the side branches, clear of the swing plane.
      const mossSpots: THREE.Matrix4[] = [];
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1;
        const hx = crown.x + (eco() - .5) * 2.4;
        const hz = crown.z + side * (1.05 + eco() * .9);
        const hy = crown.y + .1 + eco() * .7;
        const len = .5 + eco() * .8;
        mossSpots.push(new THREE.Matrix4().compose(
          new THREE.Vector3(hx, hy - len / 2, hz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI + (eco() - .5) * .25, eco() * 3, (eco() - .5) * .25)),
          new THREE.Vector3(1, len, 1)));
      }
      const hangMoss = new THREE.InstancedMesh(hangMossGeo, hangMossMat, mossSpots.length);
      hangMoss.name = "bunker-hanging-moss-" + b.id;
      mossSpots.forEach((m, i) => hangMoss.setMatrixAt(i, m));
      hangMoss.instanceMatrix.needsUpdate = true;
      hangMoss.computeBoundingSphere();
      detail.add(hangMoss);
      // Mushrooms clustered at the fallen log and root flares.
      const shroomPts: {x: number; z: number}[] = [];
      for (let i = 0; i < 8; i++) {
        const t = eco();
        shroomPts.push({x: logA.x + (logB.x - logA.x) * t + (eco() - .5) * .3,
          z: logA.z + (logB.z - logA.z) * t + (eco() - .5) * .3});
      }
      for (let i = 0; i < 5; i++) {
        const a = eco() * Math.PI * 2;
        shroomPts.push({x: rig.treeBase.x + Math.cos(a) * (.55 + eco() * .4),
          z: rig.treeBase.z + Math.sin(a) * (.55 + eco() * .4)});
      }
      const caps = new THREE.InstancedMesh(mushroomCapGeo, mushroomCapMat, shroomPts.length);
      const stems = new THREE.InstancedMesh(mushroomStemGeo, mushroomStemMat, shroomPts.length);
      caps.name = "bunker-mushrooms-" + b.id; stems.name = "bunker-mushroom-stems-" + b.id;
      shroomPts.forEach((pt, i) => {
        const gy = terrainHeight(pt.x, pt.z);
        const sc = .7 + eco() * .9;
        stems.setMatrixAt(i, new THREE.Matrix4().compose(
          new THREE.Vector3(pt.x, gy + .045 * sc, pt.z),
          new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc)));
        caps.setMatrixAt(i, new THREE.Matrix4().compose(
          new THREE.Vector3(pt.x, gy + .1 * sc, pt.z),
          new THREE.Quaternion().setFromEuler(new THREE.Euler((eco() - .5) * .3, eco() * 3, (eco() - .5) * .3)),
          new THREE.Vector3(sc, sc, sc)));
      });
      caps.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = true;
      caps.computeBoundingSphere(); stems.computeBoundingSphere();
      detail.add(caps, stems);
      // Talus stones scattered downslope of the trunk.
      const talus: {x: number; z: number}[] = [];
      for (let i = 0; i < 24 && talus.length < 10; i++) {
        const x = rig.treeBase.x - .4 - eco() * 1.8;
        const z = rig.treeBase.z + (eco() > .5 ? 1 : -1) * (1.3 + eco() * 1.6);
        if (clear(x, z)) talus.push({x, z});
      }
      place(talusGeo, stoneMat, "bunker-talus", talus,
        () => {const sc = .1 + eco() * .2; return [sc * 1.3, sc * .7, sc];}, .04);
      // A worn dirt path from inland to the grab point: flattened discs
      // following the terrain, ending at the stand point, not through it.
      for (let i = 0; i < 7; i++) {
        const t = i / 7;
        const px = rig.treeBase.x + 2.6 + (b.top.x - rig.treeBase.x - 2.6) * t + Math.sin(t * 5 + b.z) * .22;
        const pz = rig.treeBase.z + (b.top.z - rig.treeBase.z) * t + Math.cos(t * 4) * .18;
        const disc = new THREE.Mesh(litterGeo, pathMat);
        disc.rotation.x = -Math.PI / 2;
        disc.scale.set(.52, .34, 1);
        disc.position.set(px, terrainHeight(px, pz) + .028, pz);
        disc.name = "bunker-worn-path-" + b.id;
        disc.receiveShadow = true;
        detail.add(disc);
      }
      // Dappled light pools under the canopy (cheap translucent discs).
      for (let i = 0; i < 6; i++) {
        const dx = (eco() - .5) * 3.2, dz = (eco() - .5) * 3.4;
        const px = rig.treeBase.x + dx, pz = rig.treeBase.z + dz;
        const pool = new THREE.Mesh(litterGeo, dappleMat);
        pool.rotation.x = -Math.PI / 2;
        pool.scale.set(.5 + eco() * .7, .35 + eco() * .5, 1);
        pool.position.set(px, terrainHeight(px, pz) + .045, pz);
        pool.name = "bunker-dapple-" + b.id;
        detail.add(pool);
      }
      // Two butterflies working the poppies, clear of the swing corridor.
      for (let i = 0; i < 2; i++) {
        const group = new THREE.Group();
        group.name = "bunker-butterfly-" + b.id;
        const wings: THREE.Mesh[] = [];
        for (const side of [-1, 1]) {
          const wing = new THREE.Mesh(wingGeo, wingMat);
          wing.position.x = side * .07;
          wing.rotation.x = -Math.PI / 2.6;
          group.add(wing); wings.push(wing);
        }
        detail.add(group);
        butterflies.push({group, wings, phase: b.z + i * 2.4,
          centre: new THREE.Vector3(rig.treeBase.x + .8, rig.treeBase.y + 1.15,
            rig.treeBase.z + (i ? 1.9 : -1.9))});
      }
    }
    const segments = new THREE.InstancedMesh(vineSegGeo, vineMat, VINE_SEGMENTS);
    segments.name = "bunker-vine-" + b.id;
    exterior.add(segments);
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, VINE_LEAVES);
    leaves.name = "bunker-vine-leaves-" + b.id;
    exterior.add(leaves);
    vines.set(b.id, {rig, segments, leaves, hand: null, tail: null,
      releasedAt: -Infinity, releaseFrom: null, phase: b.z});

    // --- Inside: the room shell. ---
    const room = new THREE.Group(); room.name = "bunker-interior-" + b.id; room.visible = false;
    const t = .2;
    const shellGeo = merge([
      slab(rm.x0 - t, rm.x1 + t, rm.roofY, rm.roofY + t, rm.z0 - t, rm.z1 + t),
      slab(rm.x1, rm.x1 + t, rm.floorY, rm.roofY, rm.z0, rm.z1),
      slab(rm.x0, rm.x1, rm.floorY, rm.roofY, rm.z0 - t, rm.z0),
      slab(rm.x0, rm.x1, rm.floorY, rm.roofY, rm.z1, rm.z1 + t),
      // West wall around the doorway.
      slab(rm.x0 - t, rm.x0, rm.floorY, rm.roofY, rm.z0, tn.z0),
      slab(rm.x0 - t, rm.x0, rm.floorY, rm.roofY, tn.z1, rm.z1),
      slab(rm.x0 - t, rm.x0, tn.roofY, rm.roofY, tn.z0, tn.z1),
    ].map((g) => worldUVs(g)));
    const skin = b.id === "listening-room" ? listeningSkin : lockerSkin;
    const shell = new THREE.Mesh(shellGeo, skin.wall); shell.name = "bunker-shell-" + b.id; shell.receiveShadow = true;
    room.add(shell); keep(shellGeo);
    // Doorway: shallow steel trim on the west wall, reveal tube sealing the
    // passage, flush threshold — one overlapping assembly, no raw cut and
    // no slit for sky or lit wall to leak through at oblique angles.
    // Frame trim plus the reveal tube that seals liner-to-wall-to-frame:
    // overlapping steel, no exact-fit seams for parallax to open up.
    const frameGeo = merge([...portal.frame, ...portal.reveal].map((q) =>
      slab(q.x0, q.x1, q.y0, q.y1, q.z0, q.z1)));
    const frame = new THREE.Mesh(frameGeo, steel); frame.name = "bunker-door-frame-" + b.id;
    frame.castShadow = frame.receiveShadow = true; room.add(frame); keep(frameGeo);
    const th = portal.threshold;
    const thresholdGeo = keep(slab(th.x0, th.x1, th.y0, th.y1, th.z0, th.z1));
    const threshold = new THREE.Mesh(thresholdGeo, rust); threshold.name = "bunker-threshold-" + b.id;
    threshold.receiveShadow = true; room.add(threshold);
    // A bulkhead lamp in the tunnel: the passage has depth and a lit floor
    // instead of a black void with the sea glaring through it.
    const tunnelLampGeo = keep(new THREE.BoxGeometry(.2, .07, .07));
    const tunnelLamp = new THREE.Mesh(tunnelLampGeo, lampMat);
    tunnelLamp.position.set(tn.x1 - .55, tn.roofY - .12, b.z); room.add(tunnelLamp);
    const tunnelLight = new THREE.PointLight("#ffd9a3", 3.2, 5.5, 1.7);
    tunnelLight.position.set(tn.x1 - .55, tn.roofY - .3, b.z);
    tunnelLight.visible = false; room.add(tunnelLight); lights.push(tunnelLight);
    const floorGeo = worldUVs(slab(rm.x0 - t, rm.x1 + t, rm.floorY - .15, rm.floorY, rm.z0 - t, rm.z1 + t), .35);
    const floor = new THREE.Mesh(floorGeo, skin.floor); floor.name = "bunker-floor-" + b.id; floor.receiveShadow = true;
    room.add(floor); keep(floorGeo);
    // Steel beams across the ceiling, and bulkhead lamps along both walls.
    const beamGeo = keep(new THREE.BoxGeometry(.16, .22, rm.z1 - rm.z0));
    const beams = new THREE.InstancedMesh(beamGeo, steel, 5);
    for (let i = 0; i < 5; i++) beams.setMatrixAt(i, new THREE.Matrix4().makeTranslation(rm.x0 + .9 + i * (rm.x1 - rm.x0 - 1.8) / 4, rm.roofY - .11, b.z));
    beams.name = "bunker-beams-" + b.id; beams.frustumCulled = false; room.add(beams);
    const lampSpots: THREE.Matrix4[] = [];
    for (const x of [rm.x0 + 1.8, rm.x0 + 4.1, rm.x0 + 6.4]) for (const dz of [-1.8, 1.8])
      lampSpots.push(new THREE.Matrix4().makeTranslation(x, rm.roofY - .05, b.z + dz));
    const housingGeo = keep(new THREE.BoxGeometry(.95, .07, .3));
    const housings = new THREE.InstancedMesh(housingGeo, steel, lampSpots.length);
    lampSpots.forEach((m, i) => housings.setMatrixAt(i, m));
    housings.name = "bunker-lamp-housings-" + b.id; housings.frustumCulled = false; room.add(housings);
    const lampGeo = keep(new THREE.BoxGeometry(.84, .03, .21));
    const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampSpots.length);
    lampSpots.forEach((m, i) => lamps.setMatrixAt(i,
      m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -.045, 0))));
    lamps.name = "bunker-lamps-" + b.id; lamps.frustumCulled = false; room.add(lamps);
    // A painted band runs round the room at picture-rail height: warm wood
    // tone in the Listening Room, court teal in the Locker Room.
    const bandMat = keep(new THREE.MeshStandardMaterial({
      color: b.id === "listening-room" ? "#8a5a34" : "#1f8a92", roughness: .7,
      emissive: new THREE.Color(b.id === "listening-room" ? "#2e1c0d" : "#0a2e33"), emissiveIntensity: .35,
    }));
    const bandGeo = merge([
      slab(rm.x0 + .01, rm.x1 - .01, rm.floorY + 2.56, rm.floorY + 2.74, rm.z0 + .014, rm.z0 + .058),
      slab(rm.x0 + .01, rm.x1 - .01, rm.floorY + 2.56, rm.floorY + 2.74, rm.z1 - .058, rm.z1 - .014),
      slab(rm.x1 - .058, rm.x1 - .014, rm.floorY + 2.56, rm.floorY + 2.74, rm.z0, rm.z1),
    ]);
    const band = new THREE.Mesh(bandGeo, bandMat); band.name = "bunker-band-" + b.id;
    room.add(band); keep(bandGeo);
    for (const x of [rm.x0 + 2.2, rm.x0 + 6.0]) {
      const light = new THREE.PointLight("#ffd9a3", 7, 9.5, 1.6);
      light.position.set(x, rm.roofY - .45, b.z);
      light.visible = false;
      room.add(light); lights.push(light);
    }
    if (b.id === "listening-room") furnishListening(b, room);
    else furnishLocker(b, room);
    root.add(room);
    interiors.set(b.id, room);
  }

  function addTarget(mesh: THREE.Mesh, id: string, bunker: BunkerId, slot: WallSlot) {
    mesh.userData.discovery = id;
    mesh.userData.bunker = bunker;
    targets.push(mesh);
    targetSlots.set(id, slot);
  }

  function furnishListening(b: CliffBunker, room: THREE.Group) {
    const slots = listeningRoomPosterSlots(b);
    const posterWall = createLineupPosterWall(room, slots, mobile, (n) => {postersLoaded = n; callbacks.onPostersReady?.(n);});
    posterWalls.push(posterWall); posterCount = slots.length;
    posterWall.targets.forEach((mesh, i) => addTarget(mesh, slots[i].id, b.id, slots[i]));
    const f = listeningRoomFurniture(b);
    const wood = keep(new THREE.MeshStandardMaterial({color: "#6b4a32", roughness: .7}));
    const vinyl = keep(new THREE.MeshStandardMaterial({color: "#111113", roughness: .35, metalness: .2}));
    const label = keep(new THREE.MeshStandardMaterial({color: "#d6533b", roughness: .6, emissive: new THREE.Color("#3a120a"), emissiveIntensity: .4}));
    const cone = keep(new THREE.MeshStandardMaterial({color: "#2f3135", roughness: .5, metalness: .3}));
    const cabinet = keep(new THREE.MeshStandardMaterial({color: "#18191b", roughness: .75}));
    const p = f.plinth;
    const plinthGeo = keep(slab(p.x - p.halfX, p.x + p.halfX, b.floorY, b.floorY + p.height, p.z - p.halfZ, p.z + p.halfZ));
    room.add(new THREE.Mesh(plinthGeo, wood));
    const deck = new THREE.Group(); deck.position.set(p.x, b.floorY + p.height, p.z);
    const baseGeo = keep(new THREE.BoxGeometry(.74, .07, .92));
    const base = new THREE.Mesh(baseGeo, cabinet); base.position.y = .035; deck.add(base);
    // Platter, label and groove rings are one rotating group, so the spin reads.
    const platterGroup = new THREE.Group(); platterGroup.position.set(0, .085, -.09); deck.add(platterGroup);
    const platterGeo = keep(new THREE.CylinderGeometry(.3, .3, .025, 48));
    platterGroup.add(new THREE.Mesh(platterGeo, vinyl));
    const labelGeo = keep(new THREE.CylinderGeometry(.095, .095, .027, 28));
    platterGroup.add(new THREE.Mesh(labelGeo, label));
    for (const r of [.16, .21, .26]) {
      const grooveGeo = keep(new THREE.TorusGeometry(r, .0035, 5, 48));
      const groove = new THREE.Mesh(grooveGeo, cone);
      groove.rotation.x = Math.PI / 2; groove.position.y = .014; platterGroup.add(groove);
    }
    const spindleGeo = keep(new THREE.CylinderGeometry(.012, .012, .05, 10));
    const spindle = new THREE.Mesh(spindleGeo, steel); spindle.position.y = .02; platterGroup.add(spindle);
    const armBaseGeo = keep(new THREE.CylinderGeometry(.05, .06, .07, 16));
    const armBase = new THREE.Mesh(armBaseGeo, steel); armBase.position.set(.27, .1, .3); deck.add(armBase);
    const armGeo = keep(new THREE.BoxGeometry(.02, .02, .44));
    const arm = new THREE.Mesh(armGeo, steel); arm.position.set(.19, .135, .1); arm.rotation.y = .42; deck.add(arm);
    room.add(deck);
    turntable = platterGroup;
    // The deck itself is clickable: its panel says what is spinning.
    base.name = "listening-turntable";
    addTarget(base, "turntable", b.id, {
      id: "turntable",
      centre: {x: p.x, y: b.floorY + p.height + .1, z: p.z},
      normal: {x: -1, z: 0}, yaw: -Math.PI / 2,
      view: {x: p.x - 1.7, z: p.z},
    });
    // Speaker stacks either side of the back wall flyers.
    const boxGeo = keep(new THREE.BoxGeometry(1, 1, 1));
    const driverGeo = keep(new THREE.CylinderGeometry(1, 1, .04, 28));
    for (const s of f.speakers) {
      const body = new THREE.Mesh(boxGeo, cabinet);
      body.scale.set(s.halfX * 2, s.height, s.halfZ * 2);
      body.position.set(s.x, b.floorY + s.height / 2, s.z); room.add(body);
      for (const [h, r] of [[s.height * .7, .27], [s.height * .3, .27], [s.height * .92, .1]] as const) {
        const d = new THREE.Mesh(driverGeo, cone);
        d.scale.set(r, 1, r); d.rotation.z = Math.PI / 2;
        d.position.set(s.x - s.halfX - .015, b.floorY + h, s.z); room.add(d);
        if (r > .2) speakerDrivers.push({mesh: d, r, phase: s.z});
      }
    }
    // Round rug under the deck.
    const rugTex = keep(labelCanvas(256, 256, (g) => {
      for (let i = 8; i > 0; i--) {
        g.fillStyle = i % 2 ? "#7a2f2a" : "#d9a24a";
        g.beginPath(); g.arc(128, 128, i * 16, 0, Math.PI * 2); g.fill();
      }
    }));
    const rugMat = keep(new THREE.MeshStandardMaterial({map: rugTex, roughness: .95, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
    const rugGeo = keep(new THREE.CircleGeometry(1.8, 48));
    const rug = new THREE.Mesh(rugGeo, rugMat);
    rug.rotation.x = -Math.PI / 2; rug.position.set(p.x, b.floorY + .02, p.z); room.add(rug);
  }

  function furnishLocker(b: CliffBunker, room: THREE.Group) {
    const layout = lockerRoomLayout(b);
    const bodyGeo = keep(new THREE.BoxGeometry(LOCKER.width, LOCKER.height, LOCKER.depth));
    const faceGeo = keep(new THREE.PlaneGeometry(LOCKER.width - .02, LOCKER.height - .02));
    const bodyMat = keep(new THREE.MeshStandardMaterial({color: "#3d4549", roughness: .5, metalness: .55}));
    layout.lockers.forEach((slot, i) => {
      const sport = LOCKER_SPORTS[i];
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.set(slot.centre.x, slot.centre.y, slot.centre.z); body.rotation.y = slot.yaw;
      room.add(body);
      const tex = keep(lockerFace(sport.name, sport.color));
      const mat = keep(new THREE.MeshStandardMaterial({
        map: tex, roughness: .45, metalness: .35, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: .12,
      }));
      lockerMats.set("locker:" + sport.id, mat);
      const face = new THREE.Mesh(faceGeo, mat);
      face.position.set(slot.centre.x + slot.normal.x * (LOCKER.depth / 2 + .016), slot.centre.y,
        slot.centre.z + slot.normal.z * (LOCKER.depth / 2 + .016));
      face.rotation.y = slot.yaw; face.name = "locker-" + sport.id;
      room.add(face);
      if (lockerSportInteractive(sport)) addTarget(face, "locker:" + sport.id, b.id, slot);
    });
    // Bench down the middle.
    const wood = keep(new THREE.MeshStandardMaterial({color: "#9a6b3f", roughness: .65}));
    const bench = layout.bench;
    const seatGeo = keep(slab(bench.x - bench.halfX, bench.x + bench.halfX, b.floorY + bench.height - .06, b.floorY + bench.height,
      bench.z - bench.halfZ, bench.z + bench.halfZ));
    room.add(new THREE.Mesh(seatGeo, wood));
    const legGeo = keep(new THREE.BoxGeometry(.06, bench.height - .06, bench.halfZ * 1.6));
    for (const dx of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, steel);
      leg.position.set(bench.x + dx * (bench.halfX - .25), b.floorY + (bench.height - .06) / 2, bench.z); room.add(leg);
    }
    // Team banners hung from a rod on the back wall.
    const bannerGeo = keep(new THREE.PlaneGeometry(1.45, 2.175));
    const rodGeo = keep(new THREE.CylinderGeometry(.02, .02, 1.65, 8));
    const loader = new THREE.TextureLoader();
    layout.banners.forEach((slot, i) => {
      const team = LOCKER_ROOM_TEAMS[i];
      const {texture, draw} = bannerTexture(team);
      keep(texture);
      const mat = keep(new THREE.MeshStandardMaterial({
        map: texture, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .85,
        emissive: new THREE.Color("#ffffff"), emissiveMap: texture, emissiveIntensity: .16,
      }));
      bannerMats.set("team:" + team.id, mat);
      const banner = new THREE.Mesh(bannerGeo, mat);
      banner.position.set(slot.centre.x, slot.centre.y, slot.centre.z); banner.rotation.y = slot.yaw;
      banner.name = "team-banner-" + team.id;
      room.add(banner);
      const rod = new THREE.Mesh(rodGeo, steel);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(slot.centre.x - .02, slot.centre.y + 1.12, slot.centre.z); room.add(rod);
      addTarget(banner, "team:" + team.id, b.id, slot);
      loader.load(team.crest, (crest) => {
        if (!alive) {crest.dispose(); return;}
        draw(crest.image as HTMLImageElement);
        texture.needsUpdate = true;
        crest.dispose();
        bannersLoaded++;
        callbacks.onBannersReady?.(bannersLoaded);
      });
    });
    // Court floor: painted lines and a centre circle over the rubber base,
    // so the room reads athletic the moment you step in.
    const courtTex = keep(labelCanvas(512, 448, (g) => {
      g.fillStyle = "#5d7377"; g.fillRect(0, 0, 512, 448);
      const r = rng(97);
      for (let i = 0; i < 1600; i++) {
        g.fillStyle = r() > .5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)";
        g.fillRect(r() * 512, r() * 448, 2, 2);
      }
      g.strokeStyle = "rgba(245,248,246,.85)"; g.lineWidth = 5;
      g.strokeRect(26, 26, 460, 396);
      g.beginPath(); g.moveTo(256, 26); g.lineTo(256, 422); g.stroke();
      g.beginPath(); g.arc(256, 224, 62, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "rgba(31,138,146,.9)"; g.lineWidth = 10;
      g.beginPath(); g.arc(256, 224, 74, 0, Math.PI * 2); g.stroke();
    }));
    const courtMat = keep(new THREE.MeshStandardMaterial({map: courtTex, roughness: .65, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
    const courtGeo = keep(new THREE.PlaneGeometry(b.room.x1 - b.room.x0 - .1, b.room.z1 - b.room.z0 - .1));
    const court = new THREE.Mesh(courtGeo, courtMat);
    court.rotation.x = -Math.PI / 2;
    court.position.set((b.room.x0 + b.room.x1) / 2, b.floorY + .022, b.z);
    court.name = "locker-court-floor"; court.receiveShadow = true; room.add(court);
    // Athlete profile plaque under the banners: the way through to /athlete.
    const plaqueTex = keep(labelCanvas(1024, 320, (g) => {
      g.fillStyle = "#10161c"; g.fillRect(0, 0, 1024, 320);
      g.strokeStyle = "#67e8f9"; g.lineWidth = 4; g.strokeRect(14, 14, 996, 292);
      g.textAlign = "center";
      g.fillStyle = "#67e8f9"; g.font = "600 34px ui-monospace, Menlo, monospace";
      g.fillText("A T H L E T E   P R O F I L E", 512, 92);
      g.fillStyle = "#e8edf2"; g.font = "300 64px ui-monospace, Menlo, monospace";
      g.fillText("Sid — by the numbers", 512, 178);
      g.fillStyle = "#93a1b3"; g.font = "30px ui-monospace, Menlo, monospace";
      g.fillText("capacities · ski record · sport families", 512, 248);
    }));
    const plaqueMat = keep(new THREE.MeshStandardMaterial({
      map: plaqueTex, roughness: .5, emissive: new THREE.Color("#ffffff"),
      emissiveMap: plaqueTex, emissiveIntensity: .35,
    }));
    bannerMats.set("athlete-profile", plaqueMat);
    const plaqueGeo = keep(new THREE.PlaneGeometry(2.5, .78));
    const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaque.position.set(b.room.x1 - .08, b.floorY + .62, b.z);
    plaque.rotation.y = -Math.PI / 2; plaque.name = "athlete-profile-plaque";
    room.add(plaque);
    addTarget(plaque, "athlete-profile", b.id, {
      id: "athlete-profile",
      centre: {x: plaque.position.x, y: plaque.position.y, z: b.z},
      normal: {x: -1, z: 0}, yaw: -Math.PI / 2, view: {x: b.room.x1 - 2.1, z: b.z},
    });
    // Trophy shelf only once Sid has listed results.
    if (SPORTS_ACHIEVEMENTS.length) {
      const shelfGeo = keep(slab(b.room.x1 - .32, b.room.x1, b.floorY + .9, b.floorY + .95, b.z - 2.6, b.z + 2.6));
      room.add(new THREE.Mesh(shelfGeo, wood));
      const gold = keep(new THREE.MeshStandardMaterial({color: "#d2a63c", roughness: .3, metalness: .8}));
      const cupGeo = keep(new THREE.CylinderGeometry(.09, .05, .2, 16));
      SPORTS_ACHIEVEMENTS.slice(0, 8).forEach((_, i, list) => {
        const z = b.z + (i - (list.length - 1) / 2) * .6;
        const cup = new THREE.Mesh(cupGeo, gold);
        cup.position.set(b.room.x1 - .16, b.floorY + 1.05, z); room.add(cup);
        const slot: WallSlot = {id: String(i), centre: {x: cup.position.x, y: cup.position.y, z}, normal: {x: -1, z: 0}, yaw: -Math.PI / 2, view: {x: b.room.x1 - 1.6, z}};
        addTarget(cup, "trophy:" + i, b.id, slot);
      });
    }
  }

  // --- The rock face along the whole west cliff, with each bunker's mouth cut round. ---
  {
    const F = CLIFF_FACE_RANGE;
    const backFace = buildCliffBackFace(F), blocks = buildCliffBlocks();
    keep(backFace.geometry); keep(blocks.geometry);
    const face = new THREE.Mesh(backFace.geometry, rockMat);
    face.name = "west-cliff-back-face"; face.receiveShadow = true;
    exterior.add(face);
    const blockMesh = new THREE.Mesh(blocks.geometry, rockMat);
    blockMesh.name = "west-cliff-granite-blocks"; blockMesh.receiveShadow = true; blockMesh.castShadow = true;
    exterior.add(blockMesh);
    faceTriangles = backFace.triangles + blocks.triangles;
    // Scree along the foot of the cliff.
    const r = rng(41);
    const screeGeo = keep(new THREE.DodecahedronGeometry(1, 0));
    const scree: THREE.Matrix4[] = [];
    for (let z = F.z0 + 1; z < F.z1 - 1; z += 1.4 + r() * 1.6) {
      if (CLIFF_BUNKERS.some((b) => Math.abs(z - b.z) < 1.2)) continue;
      const s2 = .35 + r() * .6;
      scree.push(new THREE.Matrix4().compose(
        new THREE.Vector3(cliffFaceBaseX(z) - cliffRockOffset(z, SEA_SURFACE) - .25 - r() * .8,
          SEA_SURFACE - .5 + r() * .45, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)),
        new THREE.Vector3(s2 * (1 + r() * .5), s2 * (.6 + r() * .4), s2)));
    }
    const screeMesh = new THREE.InstancedMesh(screeGeo, stoneMat, scree.length);
    scree.forEach((m, i) => screeMesh.setMatrixAt(i, m));
    screeMesh.instanceMatrix.needsUpdate = true;
    screeMesh.computeBoundingSphere(); screeMesh.name = "west-cliff-scree";
    exterior.add(screeMesh);
  }

  // McWay-style fall between the bunkers: a ribbon of water off the lip into a foam ring.
  const fallCanvas = document.createElement("canvas");
  fallCanvas.width = 64; fallCanvas.height = 256;
  {
    const g = fallCanvas.getContext("2d")!;
    const r = rng(7);
    g.clearRect(0, 0, 64, 256);
    for (let i = 0; i < 90; i++) {
      const x = r() * 64, w = 1 + r() * 4, a = .25 + r() * .55;
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, `rgba(235,248,255,${a})`); grad.addColorStop(.5, `rgba(190,228,240,${a * .7})`);
      grad.addColorStop(1, `rgba(235,248,255,${a})`);
      g.fillStyle = grad; g.fillRect(x, 0, w, 256);
    }
  }
  const fallTex = keep(new THREE.CanvasTexture(fallCanvas));
  fallTex.wrapS = fallTex.wrapT = THREE.RepeatWrapping;
  fallTex.colorSpace = THREE.SRGBColorSpace;
  const F = CLIFF_FALLS, fallHeight = F.top - SEA_SURFACE;
  fallTex.repeat.set(1, fallHeight / 3);
  const fallMat = keep(new THREE.MeshStandardMaterial({
    map: fallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .2,
    emissive: new THREE.Color("#cfeefa"), emissiveMap: fallTex, emissiveIntensity: .35,
  }));
  const fallGeo = keep(new THREE.PlaneGeometry(F.width, fallHeight, 1, 20));
  // Water slides over the lip, then bows out a little as it falls (local +z is seaward).
  {
    const pos = fallGeo.attributes.position;
    const back = F.lipX - F.x;
    for (let i = 0; i < pos.count; i++) {
      const t = (fallHeight / 2 - pos.getY(i)) / fallHeight;
      const over = Math.min(1, t / .1), ease = over * over * (3 - 2 * over);
      pos.setZ(i, -back * (1 - ease) + Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) * .5 * (1 - t * .4));
    }
    fallGeo.computeVertexNormals();
  }
  const fall = new THREE.Mesh(fallGeo, fallMat);
  fall.rotation.y = -Math.PI / 2;
  fall.position.set(F.x, SEA_SURFACE + fallHeight / 2, F.z);
  fall.name = "cliff-falls"; fall.renderOrder = 6;
  exterior.add(fall);
  const foamCanvas = document.createElement("canvas");
  foamCanvas.width = foamCanvas.height = 128;
  {
    const g = foamCanvas.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,.85)"); grad.addColorStop(.55, "rgba(240,250,255,.45)"); grad.addColorStop(1, "rgba(240,250,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  }
  const foamTex = keep(new THREE.CanvasTexture(foamCanvas));
  const foamMat = keep(new THREE.MeshBasicMaterial({map: foamTex, transparent: true, depthWrite: false}));
  const foamGeo = keep(new THREE.CircleGeometry(1.9, 32));
  const foam = new THREE.Mesh(foamGeo, foamMat);
  foam.rotation.x = -Math.PI / 2; foam.position.set(F.x - .9, SEA_SURFACE + .04, F.z);
  foam.name = "cliff-falls-foam"; foam.renderOrder = 6;
  exterior.add(foam);
  const springGeo = keep(new THREE.DodecahedronGeometry(1, 0));
  const spring = new THREE.InstancedMesh(springGeo, stoneMat, 4);
  [[-.75, .35], [.7, .3], [-.35, .22], [.45, .18]].forEach(([dz, s], i) =>
    spring.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(F.lipX + .1 + i * .05, F.top + .05, F.z + dz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(i, i * 2, 0)), new THREE.Vector3(s, s * .8, s))));
  spring.instanceMatrix.needsUpdate = true;
  spring.computeBoundingSphere(); spring.name = "cliff-falls-spring";
  exterior.add(spring);

  scene.add(root);
  let active: BunkerId | null = null;
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(),
    vD = new THREE.Vector3(), vQ = new THREE.Quaternion(), vM = new THREE.Matrix4(),
    vS = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  /**
   * Lay the vine out as a gentle curve pivot -> grip -> free tail. Idle it
   * hangs past the mouth with a slow sway; held, the curve sags a little
   * under load; just released, the free end keeps swinging with damped
   * oscillation before settling back to the idle hang.
   */
  function layoutVine(v: VineState, elapsed: number) {
    const {pivot, sill} = v.rig;
    const idleEnd = vD.set(sill.x - .15 + Math.sin(elapsed * .65 + v.phase) * .16,
      sill.y + 1.92, sill.z + Math.cos(elapsed * .5 + v.phase) * .12);
    let grip: THREE.Vector3, tail: THREE.Vector3, sag: number;
    if (v.hand) {
      grip = v.hand; tail = v.tail ?? v.hand; sag = .1;
    } else if (v.releaseFrom && elapsed - v.releasedAt < 4) {
      const dt = elapsed - v.releasedAt;
      const amp = Math.exp(-dt * 1.15);
      grip = vA.copy(idleEnd).lerp(v.releaseFrom, amp * .55)
        .add(vB.set(Math.sin(dt * 3.1) * 1.15 * amp, Math.abs(Math.sin(dt * 3.1)) * .35 * amp,
          Math.cos(dt * 2.6) * .4 * amp));
      tail = grip; sag = .22;
    } else {
      grip = idleEnd; tail = idleEnd; sag = .18;
    }
    const points: THREE.Vector3[] = [];
    const heldShare = .72;
    for (let i = 0; i <= VINE_SEGMENTS; i++) {
      const t = i / VINE_SEGMENTS;
      const pt = new THREE.Vector3();
      if (t <= heldShare) {
        const w = t / heldShare;
        // Quadratic bow: control point pulled seaward/down by the sag.
        vB.set((pivot.x + grip.x) / 2 - sag, (pivot.y + grip.y) / 2 - sag * .4,
          (pivot.z + grip.z) / 2 + Math.sin(elapsed * .8 + v.phase) * .05);
        pt.set(
          (1 - w) * (1 - w) * pivot.x + 2 * (1 - w) * w * vB.x + w * w * grip.x,
          (1 - w) * (1 - w) * pivot.y + 2 * (1 - w) * w * vB.y + w * w * grip.y,
          (1 - w) * (1 - w) * pivot.z + 2 * (1 - w) * w * vB.z + w * w * grip.z);
      } else {
        const w = (t - heldShare) / (1 - heldShare);
        pt.copy(grip).lerp(tail, w);
        pt.x -= Math.sin(w * Math.PI) * .12;
        pt.z += Math.sin(w * Math.PI + elapsed * 1.4 + v.phase) * .07;
      }
      points.push(pt);
    }
    for (let i = 0; i < VINE_SEGMENTS; i++) {
      const a = points[i], b2 = points[i + 1];
      vC.copy(b2).sub(a);
      const len = Math.max(.001, vC.length());
      const radius = .045 - .02 * (i / VINE_SEGMENTS);
      vM.compose(
        vA.copy(a).addScaledVector(vC, .5),
        vQ.setFromUnitVectors(UP, vC.normalize()),
        vS.set(radius, len * 1.04, radius));
      v.segments.setMatrixAt(i, vM);
    }
    v.segments.instanceMatrix.needsUpdate = true;
    v.segments.computeBoundingSphere();
    for (let i = 0; i < VINE_LEAVES; i++) {
      const t = (i + .5) / VINE_LEAVES;
      const idx = Math.min(VINE_SEGMENTS, Math.floor(t * VINE_SEGMENTS));
      const pt = points[idx];
      const side = i % 2 ? 1 : -1;
      vM.compose(
        vA.set(pt.x + side * .13, pt.y + .04, pt.z + Math.cos(i * 2.4) * .12),
        vQ.setFromEuler(new THREE.Euler(i * 1.7, i * 2.3, side * .7)),
        vS.set(1.15, .45, .8));
      v.leaves.setMatrixAt(i, vM);
    }
    v.leaves.instanceMatrix.needsUpdate = true;
    v.leaves.computeBoundingSphere();
  }
  return {
    root, exterior, targets,
    updateDetail(camera: THREE.Vector3) {
      let visible = 0;
      for (const {site, group} of dressing) {
        group.visible = bunkerDetailVisible(camera, site, group.visible);
        if (group.visible) visible++;
      }
      return visible;
    },
    slotFor: (id: string) => targetSlots.get(id) ?? null,
    get postersLoaded() {return postersLoaded;},
    get bannersLoaded() {return bannersLoaded;},
    /** Show one interior (or none) and its lights; the blast door hides while you are inside. */
    setActive(id: BunkerId | null) {
      if (id === active) return;
      active = id;
      for (const [key, group] of interiors) group.visible = key === id;
      for (const light of lights) light.visible = !!id && light.parent === interiors.get(id);
      for (const [key, door] of doors) door.visible = key !== id;
    },
    setHighlight(id: string | null) {
      for (const wall of posterWalls) wall.setHighlight(id);
      for (const [key, mat] of bannerMats) mat.emissiveIntensity = key === id ? .55 : .16;
      for (const [key, mat] of lockerMats) mat.emissiveIntensity = key === id ? .45 : .12;
    },
    /** Feed the held grip/tail while swinging; null returns the vine to its idle hang. */
    setVineSwing(id: BunkerId, hand: {x: number; y: number; z: number} | null,
      tail?: {x: number; y: number; z: number} | null) {
      const v = vines.get(id);
      if (!v) return;
      v.hand = hand ? new THREE.Vector3(hand.x, hand.y, hand.z) : null;
      v.tail = tail ? new THREE.Vector3(tail.x, tail.y, tail.z) : null;
      if (hand) v.releaseFrom = null;
    },
    /** Let go: the free end keeps swinging, damped, back to its idle hang. */
    releaseVine(id: BunkerId, elapsed: number) {
      const v = vines.get(id);
      if (!v || !v.hand) return;
      v.releaseFrom = (v.tail ?? v.hand).clone();
      v.releasedAt = elapsed;
      v.hand = null; v.tail = null;
    },
    update(elapsed: number) {
      for (const v of vines.values()) layoutVine(v, elapsed);
      for (const bf of butterflies) {
        const t = elapsed * .45 + bf.phase;
        bf.group.position.set(
          bf.centre.x + Math.sin(t * 1.7) * 1.15,
          bf.centre.y + Math.sin(elapsed * 2.1 + bf.phase) * .28,
          bf.centre.z + Math.cos(t * 1.3) * .85);
        bf.group.rotation.y = -t * 1.7;
        const flap = Math.sin(elapsed * 16 + bf.phase) * .85;
        bf.wings[0].rotation.z = flap;
        bf.wings[1].rotation.z = -flap;
      }
      for (const sw of swayGroups) {
        sw.group.rotation.x = Math.sin(elapsed * .7 + sw.phase) * .035;
        sw.group.rotation.z = Math.cos(elapsed * .55 + sw.phase) * .03;
      }
      fallTex.offset.y = elapsed * .9;
      foam.scale.setScalar(1 + Math.sin(elapsed * 2.3) * .06);
      if (active === "listening-room" && turntable) turntable.rotation.y = -elapsed * 3.49;
      if (active === "listening-room")
        for (const d of speakerDrivers) {
          const pulse = d.r * (1 + Math.sin(elapsed * 7.3 + d.phase) * .045);
          d.mesh.scale.set(pulse, 1, pulse);
        }
    },
    diagnostics: {
      bunkers: CLIFF_BUNKERS.length,
      posters: posterCount,
      lockers: LOCKER_SPORTS.length, banners: LOCKER_ROOM_TEAMS.length,
      trophies: SPORTS_ACHIEVEMENTS.length,
      get cliffTriangles() {return faceTriangles;},
    },
    dispose() {
      alive = false;
      scene.remove(root);
      for (const wall of posterWalls) wall.dispose();
      for (const d of disposables) d.dispose();
      root.clear();
    },
  };
}
