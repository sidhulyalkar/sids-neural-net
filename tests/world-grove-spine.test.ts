import {beachSurfaceHeight} from "../lib/world/beachSurface";
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {GROVE_SPINE as s,groveSpineSurface} from '../lib/world/groveSpine';
import {groundHeight,RIDE_RAMPS,rampImpulseAt} from '../lib/world/activities';
import {terrainHeight,isWater} from '../lib/world/model';
import {SKATE_PARK_RAILS} from '../lib/world/skatepark';
import {createWorldSkateGrove} from '../components/world/worldSkateGroveGeometry';
test('spine has two concave ground-level entries and one connected coping',()=>{
 for(const side of [-1,1]){
  let previous=0;
  for(let i=0;i<=36;i++){
   const p={x:s.center.x,z:s.center.z+side*s.halfRun*(1-i/36)};
   assert.equal(isWater(p),false);
   const y=groveSpineSurface(p)!;
   assert.ok(y-(beachSurfaceHeight(p)??terrainHeight(p.x,p.z))>=previous-1e-8);
   assert.ok(Math.abs(groundHeight(p)-y)<1e-7);
   previous=y-(beachSurfaceHeight(p)??terrainHeight(p.x,p.z));
  }
 }
 const rail=SKATE_PARK_RAILS.find(r=>r.id==='grove-spine-coping')!;
 for(const p of [rail.a,rail.b])assert.equal(p.z,s.center.z);
 assert.ok(Math.abs(rail.a.x-rail.b.x)>=4);
});
test('old log-to-park kickers have neither plank collision nor launch triggers',()=>{
 for(const id of ['sequoia-return-kicker','grove-home-kicker'])assert.ok(!RIDE_RAMPS.some(r=>String(r.id)===id));
 for(const p of [{x:-7.1,z:57},{x:-6.8,z:53.3}])assert.equal(rampImpulseAt(p,{x:0,z:-1},'skate',8),null);
});
test('spine mesh and physics agree across both ramps',()=>{
 const scene=new THREE.Scene(),grove=createWorldSkateGrove(scene,groundHeight);
 const mesh=scene.getObjectByName('grove-timber-spine') as THREE.Mesh;
 assert.ok(mesh);
 const p=mesh.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(Math.abs(p.getY(i)-groundHeight({x,z})-.015)<.002);
 }
 grove.dispose();
});

test('spine approaches reserve room for landing and steering',async()=>{
 const {sportClearance}=await import('../lib/world/activities');
 for(const side of [-1,1])assert.ok(sportClearance({x:s.center.x,z:s.center.z+side*(s.halfRun+3)}));
});
