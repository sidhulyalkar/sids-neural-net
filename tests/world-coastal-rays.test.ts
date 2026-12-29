import test from 'node:test';
import * as THREE from 'three/src/Three.Core.js';
import {createCoastalRayVisual} from '../components/world/worldCoastalRayVisual';
import {createRayWingGeometry,createFoliageBladeGeometry} from '../components/world/worldFaunaGeometry';
import assert from 'node:assert/strict';
import {COASTAL_RAY_COUNT,coastalRaySample} from '../lib/world/coastalRays';
import {isWater,SEA_SURFACE,seaFloorHeight} from '../lib/world/model';
import {GROVE_HALFPIPE as H,HALFPIPE_EDGE,HALFPIPE_GRIND_END_MARGIN,groveHalfpipeSurface} from '../lib/world/groveHalfpipe';
import {SKATE_PARK_RAILS} from '../lib/world/skatepark';
import {discGolfCourseClearance} from '../lib/world/discGolf';
import {skimBeachClearance} from '../lib/world/skimboarding';
import {groundHeight,stepTravel,type Travel} from '../lib/world/activities';
test('coastal manta routes stay underwater and above seabed, with northeast and skate-coast groups',()=>{
 for(let i=0;i<COASTAL_RAY_COUNT;i++)for(let t=0;t<90;t+=.25){
  const p=coastalRaySample(i,t);
  assert.ok(isWater(p));assert.ok(p.y<SEA_SURFACE-.6);assert.ok(p.y>seaFloorHeight(p.x,p.z)+.4);
  assert.ok(Number.isFinite(p.yaw));
  if(i<3)assert.ok(p.x>58&&p.z>=60);else assert.ok(p.x<H.center.x-HALFPIPE_EDGE);
 }
});
test('coping is three times the original length with fixed end clearance',()=>{
 const rails=SKATE_PARK_RAILS.filter(r=>r.id.startsWith('halfpipe-coping'));
 assert.equal(rails.length,2);
 for(const r of rails)assert.ok(Math.abs(Math.hypot(r.a.x-r.b.x,r.a.z-r.b.z)-16.8)<1e-8);
 assert.ok(Math.abs(HALFPIPE_GRIND_END_MARGIN*16.8-.78)<1e-8);
});
test('land access ramp clears sport routes and supports travel to the deck',()=>{
 for(let x=H.center.x+HALFPIPE_EDGE;x<=H.center.x+HALFPIPE_EDGE+H.accessLength;x+=.1){
  const p={x,z:H.center.z};assert.equal(isWater(p),false);
  assert.equal(skimBeachClearance(p),false);assert.equal(discGolfCourseClearance(p,1),false);
  assert.equal(groundHeight(p),groveHalfpipeSurface(p));
 }
 let t:Travel={point:{x:H.center.x+HALFPIPE_EDGE+H.accessLength-.1,z:H.center.z},heading:{x:-1,z:0},speed:0};
 for(let i=0;i<180;i++)t=stepTravel(t,{x:-1,z:0},1/60,'run',[],false,null,0,groundHeight,false,groundHeight(t.point));
 assert.ok(t.point.x<H.center.x+HALFPIPE_EDGE-.5);
});

test('coastal ray batching retains all animals and separates coast bounds',()=>{
 const scene=new THREE.Scene();
 const sources=[createRayWingGeometry(),new THREE.SphereGeometry(1,8,5),new THREE.CylinderGeometry(.62,1,1,7),new THREE.ConeGeometry(1,1,7)] as const;
 const rays=createCoastalRayVisual(scene,...sources);
 assert.equal(rays.count,5);assert.equal(rays.draws,4);
 const meshes=rays.root.children as THREE.InstancedMesh[];
 assert.equal(meshes.reduce((a,m)=>a+m.count,0),5);
 assert.equal(new Set(meshes.map(m=>m.geometry)).size,2);
 const matrix=new THREE.Matrix4(),p=new THREE.Vector3();
 const check=()=>{
  for(const m of meshes){
   assert.ok(m.boundingSphere&&m.boundingSphere.radius<15);
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);p.setFromMatrixPosition(matrix);
    assert.ok(isWater(p));assert.ok(p.y<SEA_SURFACE-.6);
    assert.ok(m.boundingSphere!.containsPoint(p));
   }
  }
 };
 check();rays.update(22);check();
 const versions=meshes.map(m=>m.instanceMatrix.version);
 rays.update(22);rays.update(25,false);
 assert.equal(rays.root.visible,false);
 assert.deepEqual(meshes.map(m=>m.instanceMatrix.version),versions);
 rays.update(25,true);check();
 assert.ok(meshes.every((m,i)=>m.instanceMatrix.version===versions[i]+1));
 let disposed=0,borrowed=0;
 for(const g of new Set(meshes.map(m=>m.geometry)))g.addEventListener('dispose',()=>disposed++);
 for(const g of sources)g.addEventListener('dispose',()=>borrowed++);
 rays.dispose();assert.equal(disposed,2);assert.equal(borrowed,0);assert.equal(scene.children.length,0);
 for(const g of sources)g.dispose();
});
test('compact small-leaf geometry retains endpoints, midrib and half the triangles',()=>{
 const large=createFoliageBladeGeometry(),small=createFoliageBladeGeometry(4);
 assert.equal(small.index!.count,large.index!.count/2);
 large.computeBoundingBox();small.computeBoundingBox();
 assert.equal(small.boundingBox!.max.y,large.boundingBox!.max.y);
 assert.equal(small.boundingBox!.min.y,0);
 assert.ok(Math.abs(small.boundingBox!.max.z-large.boundingBox!.max.z)<.01);
 assert.ok(Array.from(small.getAttribute('normal').array).every(Number.isFinite));
 large.dispose();small.dispose();
});
