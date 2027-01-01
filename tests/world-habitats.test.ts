import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three/src/Three.Core.js";
import { createHabitats } from "../components/world/worldHabitats";
import { biomeAt, understoryDensityAt } from "../lib/world/biomes";
import { RAINFOREST_CANOPY_WILDLIFE, RAINFOREST_REPTILES, DESERT_ECOLOGY_ANCHORS } from "../lib/world/ecology";
import { coastlineX, eastCoastlineX, isWater, type Obstacle } from "../lib/world/model";
import {DISC_GOLF_HOLES} from "../lib/world/discGolf";
import { sportClearance } from "../lib/world/activities";

test("rainforest gives way to bare beach continuously", () => {
  const z = 36, coast = eastCoastlineX(z);
  const samples = [7, 5, 3, 1, 0].map((offset) => biomeAt({ x: coast - offset, z }));
  for (let i = 1; i < samples.length; i++)
    assert.ok(samples[i].weights.rainforest <= samples[i - 1].weights.rainforest);
  assert.equal(samples.at(-1)!.weights.rainforest, 0);
  assert.equal(samples.at(-1)!.primary, "cold-beach");
});

test("habitat geometry stays deterministic, finite, batched and disposable", () => {
  const scene = new THREE.Scene(), second = new THREE.Scene();
  const obstacles: Obstacle[] = [], repeated: Obstacle[] = [];
  const habitats = createHabitats(scene, obstacles), copy = createHabitats(second, repeated);
  assert.deepEqual(obstacles, repeated);
  assert.ok(scene.children.length <= 21, "three deliberately added batches: native trees, localized clouds and rain");
  let vertices = 0;
  for (const [i, object] of scene.children.entries()) {
    const mesh = object as THREE.Mesh, other = second.children[i] as THREE.Mesh;
    const positions = mesh.geometry.getAttribute("position");
    vertices += positions.count;
    assert.deepEqual(positions.array, other.geometry.getAttribute("position").array);
    assert.ok(Array.from(positions.array).every(Number.isFinite));
    assert.ok(mesh.geometry.boundingSphere!.radius > 0);
  }
  assert.ok(vertices < 320_000, `habitat vertex budget: ${vertices}`);
  const ecotone = scene.children.filter((mesh) => mesh.name.startsWith("scrub-ecotone-"));
  assert.equal(ecotone.length, 6, "spatially bounded scrub restores foothill coverage");
  const rainforest = scene.children.filter((mesh) => mesh.name.startsWith("rainforest-plants-"));
  assert.equal(rainforest.length, 3, "rainforest canopy uses overlapping persistent spatial bands");
  habitats.update({ x: 1000, z: 1000 });
  assert.ok(scene.children.every((mesh) => mesh.visible), "distance alone must not pop whole habitat batches");
  habitats.update({ x: 43, z: 30 });
  assert.ok(rainforest.every((mesh) => mesh.visible));
  habitats.dispose(); copy.dispose();
  assert.equal(scene.children.length, 0);
  assert.equal(second.children.length, 0);
});


test("rainforest cloud bank, rain and California tree floor detail are grounded and disposable",()=>{
 const scene=new THREE.Scene(),obstacles:Obstacle[]=[];
 const habitat=createHabitats(scene,obstacles);
 const cloud=scene.getObjectByName("rainforest-cloud-bank") as THREE.Mesh;
 const rain=scene.getObjectByName("rainforest-local-rain") as THREE.LineSegments;
 const natives=scene.getObjectByName("california-native-trees") as THREE.Mesh;
 assert.ok(cloud?.geometry,"rainforest has a batched local cloud bank");
 assert.ok(rain?.geometry,"rainclouds create localized rainfall geometry");
 assert.ok(natives?.geometry,"redwood biome includes mixed California native trees");
 const rainPositions=rain.geometry.getAttribute("position");
 assert.ok(rainPositions.count>=60&&rainPositions.count<=500,
  "rainfall must be visible without dense particles");
 for(let i=0;i<rainPositions.count;i++){
  const x=rainPositions.getX(i),z=rainPositions.getZ(i);
  assert.ok(x>30&&x<60&&z>17&&z<55,
   "rain remains spatially inside the canopy neighborhood");
 }
 habitat.update({x:42,z:36},5);
 assert.ok(rain.position.y<=0&&rain.position.y>=-1.8);
 habitat.update({x:42,z:36},7);
 assert.ok(rain.geometry===(scene.getObjectByName("rainforest-local-rain") as THREE.LineSegments)?.geometry,
  "animation must not rebuild buffers or create new draw calls");
 habitat.dispose();
 assert.equal(scene.children.length,0);
});
test("both shores blend continuously into distinct marine communities", () => {
  for (const [zone, coast, sign] of [["kelp", coastlineX(30), -1], ["lagoon", eastCoastlineX(30), 1]] as const) {
    let previous = biomeAt({ x: coast, z: 30 });
    for (let offshore = 0.01; offshore < 7; offshore += 0.01) {
      const sample = biomeAt({ x: coast + sign * offshore, z: 30 });
      for (const id of Object.keys(sample.weights) as (keyof typeof sample.weights)[])
        assert.ok(Math.abs(sample.weights[id] - previous.weights[id]) < 0.005, `${zone} shoreline ${offshore}`);
      assert.equal(sample.weights[zone === "kelp" ? "lagoon" : "kelp"], 0);
      previous = sample;
    }
    assert.equal(previous.primary, zone);
    assert.equal(previous.weights[zone], 1);
  }
});

test("every authored ecosystem has a dominant habitat and bounded substrate fields", () => {
  const primaries = new Set<string>();
  for (let x = -50; x <= 75; x += 2)
    for (let z = -95; z <= 65; z += 2) {
      const sample = biomeAt({ x, z });
      primaries.add(sample.primary);
      for (const value of Object.values(sample.substrate))
        assert.ok(Number.isFinite(value) && value >= -1e-9 && value <= 1 + 1e-9);
    }
  assert.deepEqual([...primaries].sort(), ["alpine", "redwood", "coastal-scrub", "cold-beach", "kelp", "lagoon", "rainforest", "desert"].sort());
});

test("island vegetation density reserves alpine, surf, desert and authored ride lines", () => {
  assert.equal(understoryDensityAt({ x: 75, z: 20 }), 0, "marine shelf");
  const valley = understoryDensityAt({ x: 12, z: 18 });
  const desert = understoryDensityAt({ x: 38, z: -31 });
  const alpine = understoryDensityAt({ x: 8, z: -67 });
  assert.ok(valley > 0.08, `valley understory opportunity: ${valley}`);
  assert.ok(desert < valley, "desert is significantly less grassy than ecotone");
  assert.ok(alpine < valley, "high mountain remains visibly open");
  let opportunities = 0, sampled = 0;
  for (let x = -25; x <= 50; x += 5)
    for (let z = -53; z <= 45; z += 7) {
      const density = understoryDensityAt({x,z});
      assert.ok(density >= 0 && density <= 0.72 && Number.isFinite(density));
      if (density > 0.13) opportunities++;
      sampled++;
    }
  assert.ok(opportunities > sampled * 0.2, "meaningful habitat opportunity across island interior");
});

test("authored tropical wildlife is sparse, supported and colorful", () => {
  assert.deepEqual(
    RAINFOREST_CANOPY_WILDLIFE.map(animal => animal.kind).sort(),
    ["macaw", "macaw", "parrot", "parrot", "sloth", "toucan", "toucan"],
  );
  for (const animal of RAINFOREST_CANOPY_WILDLIFE) {
    assert.ok(animal.height > 6 && animal.height < 12, animal.id);
    assert.ok(biomeAt(animal.point).weights.rainforest > 0.30,
      animal.id + " must belong in tropical canopy, not desert or ocean");
  }
  const scene = new THREE.Scene(), obstacles: Obstacle[] = [];
  const habitat = createHabitats(scene, obstacles);
  const mesh = scene.children.find(x => x.name === "rainforest-canopy-fauna") as THREE.Mesh;
  assert.ok(mesh && mesh.geometry, "authored wildlife geometry built");
  const hasColor = (target: string) => [mesh, ...habitat.captureTargets.map(t => t.mesh)].some(part => {
    const colors = part.geometry.getAttribute("color");
    const c = new THREE.Color(target);
    for(let i=0;i<colors.count;i++) {
      if(Math.abs(colors.getX(i)-c.r)<0.015 &&
         Math.abs(colors.getY(i)-c.g)<0.015 &&
         Math.abs(colors.getZ(i)-c.b)<0.015) return true;
    }
    return false;
  });
  assert.ok(hasColor("#c53e38"), "scarlet macaw red");
  assert.ok(hasColor("#2869ad"), "macaw blue wings");
  assert.ok(hasColor("#e7a83f"), "toucan bill");
  assert.ok(hasColor("#c9bea3"), "photo-informed sloth face");
  assert.ok(hasColor("#e1c65f"), "yellow eyelash viper");
  assert.ok(hasColor("#987650"), "tree boa");
  assert.ok(hasColor("#3d9a65"), "parrot green");
  habitat.dispose();
});


test("desert reptile and rainforest snake anchors stay authored and separated", () => {
  assert.ok(DESERT_ECOLOGY_ANCHORS.length>=5);
  assert.ok(DESERT_ECOLOGY_ANCHORS.some(a=>a.kind==="sidewinder"));
  assert.ok(DESERT_ECOLOGY_ANCHORS.some(a=>a.kind==="chuckwalla"));
  assert.ok(DESERT_ECOLOGY_ANCHORS.some(a=>a.kind==="roadrunner"));
  for(const animal of DESERT_ECOLOGY_ANCHORS) {
    assert.ok(!isWater(animal.point),animal.id+" must actually exist on land");
    assert.ok(!sportClearance(animal.point),
      animal.id+" must be present after riding clearance (not just in the manifest)");
  }
  assert.ok(RAINFOREST_REPTILES.filter(r=>r.kind==="eyelash-viper").length===2);
  assert.ok(RAINFOREST_REPTILES.filter(r=>r.kind==="boa").length===2);
  assert.equal(RAINFOREST_REPTILES.filter(r=>r.kind==="anaconda").length,1,
    "one explicitly designated visiting South American species");
  for(const snake of RAINFOREST_REPTILES) {
    assert.ok(biomeAt(snake.point).weights.rainforest>.30,snake.id);
    assert.ok(snake.height>4 && snake.height<11);
  }
  const scene=new THREE.Scene(),obstacles:Obstacle[]=[];
  const habitats=createHabitats(scene,obstacles);
  const granite=scene.children.find(o=>o.name==="desert-granite") as THREE.Mesh;
  const colors=granite.geometry.getAttribute("color");
  const expected=new THREE.Color("#ad9976");
  let found=false;
  for(let i=0;i<colors.count;i++) if(Math.abs(colors.getX(i)-expected.r)<.015
    && Math.abs(colors.getY(i)-expected.g)<.015){found=true;break;}
  assert.ok(found,"snake palette appears in the desert batch");
  habitats.dispose();
});

 test("habitat scatter cannot place a trunk in any disc-golf tee or green",()=>{
  const scene=new THREE.Scene(),obstacles:Obstacle[]=[];
  const habitats=createHabitats(scene,obstacles);
  for(const hole of DISC_GOLF_HOLES)for(const p of [hole.tee,hole.target])
   assert.ok(obstacles.every(o=>Math.hypot(p.x-o.x,p.z-o.z)>=o.radius+1.5),hole.id);
  habitats.dispose();
 });
