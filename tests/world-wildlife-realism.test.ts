import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {createCoastalFishGeometry,createPinnipedGeometry,createAlpineSmallMammalGeometry,createFoliageBladeGeometry} from '../components/world/worldFaunaGeometry';
import {createAlpineWildlife} from '../components/world/worldAlpineWildlife';
import {ALPINE_WILDLIFE,alpineWildlifeSiteAllowed} from '../lib/world/alpineWildlife';
import {southGeometry,createSouthCoastalEcology} from '../components/world/worldSouthCoastalEcology';

test('new wildlife has finite attributes, bounds and bounded geometry cost',()=>{
 const sources=[...(['garibaldi','sheephead','kelp-bass'] as const).map(createCoastalFishGeometry),
 ...(['harbor-seal','sea-lion'] as const).map(createPinnipedGeometry),
 ...(['pika','snowshoe-hare'] as const).map(createAlpineSmallMammalGeometry)];
 for(const g of sources){
  const p=g.getAttribute('position');
  for(const name of ['position','normal','color']){
   const a=g.getAttribute(name);assert.equal(a.count,p.count);assert.ok(Array.from(a.array).every(Number.isFinite));
  }
  assert.ok(p.count/3<2200);assert.ok(g.boundingSphere!.radius>0);g.dispose();
 }
});
test('south shore uses the shared fish and pinniped geometry',()=>{
 for(const kind of ['garibaldi','sheephead','kelp-bass','harbor-seal','sea-lion'] as const){
  const actual=southGeometry(kind),expected=kind==='harbor-seal'||kind==='sea-lion'?createPinnipedGeometry(kind):createCoastalFishGeometry(kind);
  assert.deepEqual(actual.getAttribute('position').array,expected.getAttribute('position').array);actual.dispose();expected.dispose();
 }
});
test('alpine sites remain on mountain shoulders and release their scene resources',()=>{
 assert.equal(ALPINE_WILDLIFE.length,6);
 assert.ok(ALPINE_WILDLIFE.every(a=>alpineWildlifeSiteAllowed(a.point)));
 const scene=new THREE.Scene(),wildlife=createAlpineWildlife(scene);assert.equal(wildlife.count,6);
 const root=scene.getObjectByName('alpine-wildlife')!;assert.equal(root.children.length,3);assert.equal(root.visible,false);
 wildlife.update({x:0,z:70});assert.equal(root.visible,false);
 wildlife.update({x:0,z:-60});assert.equal(root.visible,true);
 wildlife.update({x:0,z:-60},false);assert.equal(root.visible,false);
 wildlife.update({x:0,z:-60},true);assert.equal(root.visible,true);
 let disposed=0;root.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.addEventListener('dispose',()=>disposed++);});
 wildlife.dispose();assert.equal(scene.children.length,0);assert.equal(disposed,3);
});
test('foliage is thin, curved and cheaper than volumetric leaf clusters',()=>{
 const g=createFoliageBladeGeometry();g.computeBoundingBox();
 assert.equal(g.index!.count/3,32);assert.ok(g.boundingBox!.max.z<.3);
 assert.ok(g.boundingBox!.max.y===1);g.dispose();
});

import {createTropicalFishGeometry,createSeaOtterGeometry,createOctopusGeometry} from '../components/world/worldFaunaGeometry';
import {buildShape} from '../components/world/worldMarineHabitatPatches';
import {terrainHeight} from '../lib/world/model';

test('tropical fish, otter and octopus retain finite data within 1800 triangles',()=>{
 for(const g of [createTropicalFishGeometry('clownfish'),createTropicalFishGeometry('angelfish'),createSeaOtterGeometry(),createOctopusGeometry()]){
  for(const name of ['position','normal','color'])assert.ok(Array.from(g.getAttribute(name).array).every(Number.isFinite));
  assert.ok(g.getAttribute('position').count/3<1800);
  assert.ok(g.boundingSphere&&g.boundingSphere.radius<2);g.dispose();
 }
});
test('tropical species have distinct deep and elongated silhouettes in the habitat path',()=>{
 const clown=buildShape('clownfish'),angel=buildShape('angelfish');
 clown.computeBoundingBox();angel.computeBoundingBox();
 const c=clown.boundingBox!.getSize(new THREE.Vector3()),a=angel.boundingBox!.getSize(new THREE.Vector3());
 assert.ok(a.y>c.y*1.8);assert.ok(a.x<c.x*.85);
 assert.ok(c.z>c.y);clown.dispose();angel.dispose();
});
test('octopus has eight spread arm tips near the bottom rather than upright sticks',()=>{
 const g=createOctopusGeometry(),p=g.getAttribute('position'),sectors=new Set<number>();
 for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i),p.getZ(i))>.98){
  assert.ok(p.getY(i)<.12);
  sectors.add(Math.floor(((Math.atan2(p.getZ(i),p.getX(i))+Math.PI*2)%(Math.PI*2))/(Math.PI/4)));
 }
 assert.equal(sectors.size,8);g.dispose();
});
test('alpine paws rest on actual rock or terrain surfaces',()=>{
 const scene=new THREE.Scene(),system=createAlpineWildlife(scene),root=scene.getObjectByName('alpine-wildlife')!;
 root.updateMatrixWorld(true);
 const rocks=root.children.find(o=>o instanceof THREE.Mesh&&!(o instanceof THREE.InstancedMesh))!;
 const ray=new THREE.Raycaster(),matrix=new THREE.Matrix4();
 for(const kind of ['pika','snowshoe-hare'] as const){
  const mesh=root.getObjectByName(kind) as THREE.InstancedMesh;
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);
   const gaps:number[]=[];
   for(const side of [-1,1])for(const front of [false,true]){
    const hare=kind==='snowshoe-hare';
    const paw=new THREE.Vector3(side*(front?.075:hare?.15:.10),front?0:hare?0:.01,front?(hare?.25:.17):(hare?-.09:-.08)).applyMatrix4(matrix);
    let support=terrainHeight(paw.x,paw.z);
    if(!hare){
     ray.set(new THREE.Vector3(paw.x,paw.y+1,paw.z),new THREE.Vector3(0,-1,0));
     const hits=ray.intersectObject(rocks,false);assert.ok(hits.length);support=hits[0].point.y;
    }
    gaps.push(paw.y-support);
   }
   assert.ok(gaps.every(g=>g>=-.002&&g<.04),`${kind}: ${gaps}`);
  }
 }
 system.dispose();
});

test('south coastal animation performs no matrix writes while hidden and refreshes on reentry',()=>{
 const parent=new THREE.Group(),ecology=createSouthCoastalEcology(parent);
 const root=parent.getObjectByName("south-coastal-ecology")!;
 const meshes:THREE.InstancedMesh[]=[];root.traverse(o=>{if(o instanceof THREE.InstancedMesh)meshes.push(o);});
 const versions=()=>meshes.map(m=>m.instanceMatrix.version);
 const initial=versions();parent.visible=false;
 ecology.update(1);ecology.update(2);assert.deepEqual(versions(),initial);
 parent.visible=true;ecology.update(2);
 const resumed=versions();assert.ok(resumed.some((v,i)=>v>initial[i]));
 ecology.update(2.01);assert.deepEqual(versions(),resumed);
 ecology.update(2.02,undefined,true);
 const frozen=versions();assert.ok(frozen.some((v,i)=>v>resumed[i]));
 ecology.update(20,undefined,true);assert.deepEqual(versions(),frozen);
 ecology.update(20.01,undefined,false);assert.ok(versions().some((v,i)=>v>frozen[i]));
 ecology.dispose();assert.equal(parent.children.length,0);
});
