import * as THREE from "three/src/Three.Core.js";
import {SEA_SURFACE} from "@/lib/world/model";
import {
  BUNKER_ROOM, CLIFF_BUNKERS, CLIFF_FACE_RANGE, CLIFF_FALLS, LOCKER, bunkerMouth, cliffFaceBaseX,
  cliffLip, cliffRockOffset, inBunkerMouth, listeningRoomFurniture, listeningRoomPosterSlots, lockerRoomLayout,
  type BunkerId, type CliffBunker, type WallSlot,
} from "@/lib/world/cliffBunkers";
import {LOCKER_ROOM_TEAMS, LOCKER_SPORTS, SPORTS_ACHIEVEMENTS, lockerSportInteractive} from "@/lib/world/lockerRoom";
import {createLineupPosterWall} from "./worldLineupPosterWall";

/**
 * Cliff bunkers: the outside (a rock buttress with a sea-cave mouth, a fixed line
 * from an iron anchor, the closed blast door at the end of the tunnel) is always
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

  const rockMat = keep(new THREE.MeshStandardMaterial({color: "#ffffff", vertexColors: true, roughness: .97, flatShading: true}));
  const stoneMat = keep(new THREE.MeshStandardMaterial({color: "#7a6f60", roughness: .95, flatShading: true}));
  const tunnelMat = keep(new THREE.MeshStandardMaterial({color: "#3c3934", roughness: .95, emissive: new THREE.Color("#0d0c0b"), emissiveIntensity: .4}));
  const wallTex = keep(concreteTexture("#8b877f", 11));
  const floorTex = keep(concreteTexture("#55534e", 23, false));
  const concrete = keep(new THREE.MeshStandardMaterial({
    color: "#ffffff", map: wallTex, roughness: .9,
    emissive: new THREE.Color("#2a2622"), emissiveIntensity: .35,
  }));
  const floorMat = keep(new THREE.MeshStandardMaterial({
    color: "#ffffff", map: floorTex, roughness: .55, metalness: .05,
    emissive: new THREE.Color("#1d1b18"), emissiveIntensity: .3,
  }));
  const steel = keep(new THREE.MeshStandardMaterial({color: "#3b4248", roughness: .45, metalness: .65}));
  const rust = keep(new THREE.MeshStandardMaterial({color: "#6a4433", roughness: .8, metalness: .35}));
  const lampMat = keep(new THREE.MeshStandardMaterial({color: "#fff3d6", emissive: new THREE.Color("#ffcf86"), emissiveIntensity: 1.1}));
  const throatMat = keep(new THREE.MeshStandardMaterial({color: "#2a2622", roughness: 1, side: THREE.DoubleSide, flatShading: true}));
  const dark = keep(new THREE.MeshBasicMaterial({color: "#0b0c0d"}));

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
      addStone(b.faceX - .06 - seed() * .08, mouth.y + Math.sin(a) * (mouth.ry + .12), b.z + Math.cos(a) * (mouth.rz + .14),
        .17 + seed() * .13);
    }
    const stoneMesh = new THREE.InstancedMesh(boulder, stoneMat, stones.length);
    stones.forEach((m, i) => stoneMesh.setMatrixAt(i, m));
    stoneMesh.name = "bunker-mouth-stones-" + b.id; stoneMesh.castShadow = stoneMesh.receiveShadow = true;
    stoneMesh.frustumCulled = false;
    exterior.add(stoneMesh);
    // Tunnel: concrete liner from the mouth back to the room.
    const tunnelGeo = merge([
      slab(tn.x0, tn.x1 + .02, tn.floorY - .12, tn.floorY, tn.z0, tn.z1),
      slab(tn.x0, tn.x1 + .02, tn.roofY, tn.roofY + .14, tn.z0, tn.z1),
      slab(tn.x0, tn.x1 + .02, tn.floorY, tn.roofY, tn.z0 - .14, tn.z0),
      slab(tn.x0, tn.x1 + .02, tn.floorY, tn.roofY, tn.z1, tn.z1 + .14),
    ].map((g) => worldUVs(g)));
    const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
    tunnel.name = "bunker-tunnel-" + b.id; tunnel.receiveShadow = true;
    exterior.add(tunnel); keep(tunnelGeo);
    // Blast door at the room end of the tunnel: closed from outside, open (hidden) when inside.
    const doorGroup = new THREE.Group(); doorGroup.name = "bunker-door-" + b.id;
    const doorGeo = slab(tn.x1 - .12, tn.x1 - .02, tn.floorY, tn.roofY - .02, tn.z0 + .02, tn.z1 - .02);
    const door = new THREE.Mesh(doorGeo, steel); doorGroup.add(door); keep(doorGeo);
    const wheelGeo = keep(new THREE.TorusGeometry(.22, .035, 6, 18));
    const wheel = new THREE.Mesh(wheelGeo, rust);
    wheel.position.set(tn.x1 - .14, tn.floorY + 1.15, b.z); wheel.rotation.y = Math.PI / 2;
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
    // A small cairn marks the way down. No rope: the climb is free.
    const cairnGeo = keep(new THREE.DodecahedronGeometry(1, 0));
    let cy = b.anchor.y - .04;
    [.28, .22, .17, .12, .08].forEach((r, i) => {
      const stone = new THREE.Mesh(cairnGeo, stoneMat);
      stone.scale.set(r, r * .55, r * (.9 + (i % 2) * .15));
      cy += r * .5;
      stone.position.set(b.anchor.x + (i % 2 ? .02 : -.02), cy, b.anchor.z);
      stone.rotation.y = i * 1.3;
      cy += r * .45;
      stone.name = "bunker-cairn-" + b.id;
      exterior.add(stone);
    });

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
    const shell = new THREE.Mesh(shellGeo, concrete); shell.name = "bunker-shell-" + b.id; shell.receiveShadow = true;
    room.add(shell); keep(shellGeo);
    const floorGeo = worldUVs(slab(rm.x0 - t, rm.x1 + t, rm.floorY - .15, rm.floorY, rm.z0 - t, rm.z1 + t), .35);
    const floor = new THREE.Mesh(floorGeo, floorMat); floor.name = "bunker-floor-" + b.id; floor.receiveShadow = true;
    room.add(floor); keep(floorGeo);
    // Steel beams across the ceiling, and bulkhead lamps along both walls.
    const beamGeo = keep(new THREE.BoxGeometry(.16, .22, rm.z1 - rm.z0));
    const beams = new THREE.InstancedMesh(beamGeo, steel, 5);
    for (let i = 0; i < 5; i++) beams.setMatrixAt(i, new THREE.Matrix4().makeTranslation(rm.x0 + .9 + i * (rm.x1 - rm.x0 - 1.8) / 4, rm.roofY - .11, b.z));
    beams.name = "bunker-beams-" + b.id; beams.frustumCulled = false; room.add(beams);
    const lampGeo = keep(new THREE.BoxGeometry(.24, .1, .08));
    const lampSpots: THREE.Matrix4[] = [];
    for (const x of [rm.x0 + 1.6, rm.x0 + 4.1, rm.x0 + 6.6]) for (const z of [rm.z0 + .06, rm.z1 - .06])
      lampSpots.push(new THREE.Matrix4().makeTranslation(x, rm.roofY - .55, z));
    const lamps = new THREE.InstancedMesh(lampGeo, lampMat, lampSpots.length);
    lampSpots.forEach((m, i) => lamps.setMatrixAt(i, m));
    lamps.name = "bunker-lamps-" + b.id; lamps.frustumCulled = false; room.add(lamps);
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
    const baseGeo = keep(new THREE.BoxGeometry(.5, .06, .62));
    const base = new THREE.Mesh(baseGeo, cabinet); base.position.y = .03; deck.add(base);
    const platterGeo = keep(new THREE.CylinderGeometry(.2, .2, .02, 40));
    const platter = new THREE.Mesh(platterGeo, vinyl); platter.position.set(0, .07, -.06); deck.add(platter);
    const labelGeo = keep(new THREE.CylinderGeometry(.06, .06, .022, 24));
    const lab = new THREE.Mesh(labelGeo, label); lab.position.set(0, .072, -.06); deck.add(lab);
    const armGeo = keep(new THREE.BoxGeometry(.018, .018, .3));
    const arm = new THREE.Mesh(armGeo, steel); arm.position.set(.17, .1, .02); arm.rotation.y = .35; deck.add(arm);
    room.add(deck);
    turntable = platter;
    // Speaker stacks either side of the back wall flyers.
    const boxGeo = keep(new THREE.BoxGeometry(1, 1, 1));
    const driverGeo = keep(new THREE.CylinderGeometry(1, 1, .04, 28));
    for (const s of f.speakers) {
      const body = new THREE.Mesh(boxGeo, cabinet);
      body.scale.set(s.halfX * 2, s.height, s.halfZ * 2);
      body.position.set(s.x, b.floorY + s.height / 2, s.z); room.add(body);
      for (const [h, r] of [[s.height * .72, .2], [s.height * .32, .2], [s.height * .92, .07]] as const) {
        const d = new THREE.Mesh(driverGeo, cone);
        d.scale.set(r, 1, r); d.rotation.z = Math.PI / 2;
        d.position.set(s.x - s.halfX - .01, b.floorY + h, s.z); room.add(d);
      }
    }
    // Round rug under the deck.
    const rugTex = keep(labelCanvas(256, 256, (g) => {
      for (let i = 8; i > 0; i--) {
        g.fillStyle = i % 2 ? "#7a2f2a" : "#d9a24a";
        g.beginPath(); g.arc(128, 128, i * 16, 0, Math.PI * 2); g.fill();
      }
    }));
    const rugMat = keep(new THREE.MeshStandardMaterial({map: rugTex, roughness: .95, transparent: true}));
    const rugGeo = keep(new THREE.CircleGeometry(1.45, 48));
    const rug = new THREE.Mesh(rugGeo, rugMat);
    rug.rotation.x = -Math.PI / 2; rug.position.set(p.x, b.floorY + .006, p.z); room.add(rug);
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
      const face = new THREE.Mesh(faceGeo, mat);
      face.position.set(slot.centre.x + slot.normal.x * (LOCKER.depth / 2 + .004), slot.centre.y,
        slot.centre.z + slot.normal.z * (LOCKER.depth / 2 + .004));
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
    const bannerGeo = keep(new THREE.PlaneGeometry(1.15, 1.725));
    const rodGeo = keep(new THREE.CylinderGeometry(.018, .018, 1.35, 8));
    const loader = new THREE.TextureLoader();
    layout.banners.forEach((slot, i) => {
      const team = LOCKER_ROOM_TEAMS[i];
      const {texture, draw} = bannerTexture(team);
      keep(texture);
      const mat = keep(new THREE.MeshStandardMaterial({
        map: texture, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .85,
        emissive: new THREE.Color("#ffffff"), emissiveMap: texture, emissiveIntensity: .16,
      }));
      const banner = new THREE.Mesh(bannerGeo, mat);
      banner.position.set(slot.centre.x, slot.centre.y, slot.centre.z); banner.rotation.y = slot.yaw;
      banner.name = "team-banner-" + team.id;
      room.add(banner);
      const rod = new THREE.Mesh(rodGeo, steel);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(slot.centre.x - .02, slot.centre.y + .9, slot.centre.z); room.add(rod);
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
    const F = CLIFF_FACE_RANGE, ROWS = 30, bottom = SEA_SURFACE - 3.6;
    const cols: {z: number; base: number; lip: {x: number; y: number}}[] = [];
    for (let z = F.z0; z <= F.z1 + 1e-9; z += F.step) cols.push({z, base: cliffFaceBaseX(z), lip: cliffLip(z)});
    // A mouth's grid vertices are pulled onto its ellipse so the opening is round, not stepped.
    const project = (z: number, y: number) => {
      for (const b of CLIFF_BUNKERS) {
        if (!inBunkerMouth(b, z, y)) continue;
        const m = bunkerMouth(b);
        const nz = (z - m.z) / m.rz, ny = (y - m.y) / m.ry, len = Math.hypot(nz, ny) || 1;
        return {z: m.z + nz / len * m.rz, y: m.y + ny / len * m.ry, hole: true};
      }
      return {z, y, hole: false};
    };
    const palette = ["#8b806f", "#7d7262", "#988c78", "#6f6556", "#a19580", "#857a69"].map((c) => new THREE.Color(c));
    const wet = new THREE.Color("#47443f"), moss = new THREE.Color("#6e7a4c"), cap = new THREE.Color("#a49882");
    const colorAt = (z: number, y: number, top: number, out: THREE.Color) => {
      const band = Math.floor(y / .9 + Math.sin(z * .21) * .8);
      out.copy(palette[((band % palette.length) + palette.length) % palette.length]);
      out.multiplyScalar(.9 + ((Math.sin(z * 7.3 + y * 3.1) + 1) * .5) * .16);
      if (y < SEA_SURFACE + .45) out.lerp(wet, Math.min(1, (SEA_SURFACE + .45 - y) / .8));
      if (top - y < .8 && Math.sin(z * 1.7) > .2) out.lerp(moss, .45 * (1 - (top - y) / .8));
      return out;
    };
    const pos: number[] = [], col: number[] = [];
    const tmp = new THREE.Color();
    type V = {x: number; y: number; z: number; hole: boolean; top: number};
    const grid: V[][] = cols.map((c) => {
      const top = c.lip.y - .02;
      const column: V[] = [];
      for (let r = 0; r <= ROWS; r++) {
        const y0 = bottom + (top - bottom) * r / ROWS;
        const p = project(c.z, y0);
        const base = p.hole ? cliffFaceBaseX(p.z) : c.base;
        column.push({x: base - cliffRockOffset(p.z, p.y, top), y: p.y, z: p.z, hole: p.hole, top});
      }
      return column;
    });
    const tri = (a: V, b: V, c: V) => {
      for (const v of [a, b, c]) {pos.push(v.x, v.y, v.z); colorAt(v.z, v.y, v.top, tmp); col.push(tmp.r, tmp.g, tmp.b);}
    };
    for (let k = 0; k < grid.length - 1; k++) for (let r = 0; r < ROWS; r++) {
      const a = grid[k][r], b2 = grid[k + 1][r], c = grid[k + 1][r + 1], d = grid[k][r + 1];
      if (a.hole && b2.hole && c.hole && d.hole) continue;
      // Wound to face the sea (-x).
      tri(a, b2, c); tri(a, c, d);
    }
    // Rounded cap from the face's top edge back over the lip to the land.
    const capRow = (k: number, t: number): V => {
      const c = cols[k], top = grid[k][ROWS];
      const x = top.x + (c.lip.x - top.x) * t;
      const y = top.y + (c.lip.y + .03 - top.y) * t + Math.sin(t * Math.PI) * .12;
      return {x, y, z: c.z, hole: false, top: y};
    };
    const capPos: number[] = [], capCol: number[] = [];
    for (let k = 0; k < cols.length - 1; k++) for (const [t0, t1] of [[0, .35], [.35, .7], [.7, 1]] as const) {
      const a = capRow(k, t0), b2 = capRow(k + 1, t0), c = capRow(k + 1, t1), d = capRow(k, t1);
      for (const v of [a, b2, c, a, c, d]) {
        capPos.push(v.x, v.y, v.z);
        tmp.copy(cap).multiplyScalar(.92 + ((Math.sin(v.z * 5.1) + 1) * .5) * .12);
        capCol.push(tmp.r, tmp.g, tmp.b);
      }
    }
    const faceGeo = new THREE.BufferGeometry();
    faceGeo.setAttribute("position", new THREE.Float32BufferAttribute([...pos, ...capPos], 3));
    faceGeo.setAttribute("color", new THREE.Float32BufferAttribute([...col, ...capCol], 3));
    faceGeo.computeVertexNormals();
    faceGeo.computeBoundingSphere();
    keep(faceGeo);
    const face = new THREE.Mesh(faceGeo, rockMat);
    face.name = "west-cliff-rock-face"; face.receiveShadow = true; face.castShadow = true;
    exterior.add(face);
    faceTriangles = (pos.length + capPos.length) / 9;
    // Scree along the foot of the cliff.
    const r = rng(41);
    const screeGeo = keep(new THREE.DodecahedronGeometry(1, 0));
    const scree: THREE.Matrix4[] = [];
    for (let z = F.z0 + 1; z < F.z1 - 1; z += 1.4 + r() * 1.6) {
      if (CLIFF_BUNKERS.some((b) => Math.abs(z - b.z) < 1.2)) continue;
      const s2 = .35 + r() * .6;
      scree.push(new THREE.Matrix4().compose(
        new THREE.Vector3(cliffFaceBaseX(z) - .3 - r() * .9, SEA_SURFACE - .5 + r() * .45, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)),
        new THREE.Vector3(s2 * (1 + r() * .5), s2 * (.6 + r() * .4), s2)));
    }
    const screeMesh = new THREE.InstancedMesh(screeGeo, stoneMat, scree.length);
    scree.forEach((m, i) => screeMesh.setMatrixAt(i, m));
    screeMesh.frustumCulled = false; screeMesh.name = "west-cliff-scree";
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
  spring.frustumCulled = false; spring.name = "cliff-falls-spring";
  exterior.add(spring);

  scene.add(root);
  let active: BunkerId | null = null;
  return {
    root, targets,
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
    update(elapsed: number) {
      fallTex.offset.y = elapsed * .9;
      foam.scale.setScalar(1 + Math.sin(elapsed * 2.3) * .06);
      if (active === "listening-room" && turntable) turntable.rotation.y = -elapsed * 3.49;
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
