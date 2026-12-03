import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {beachSurfaceHeight,BEACH_GRID} from '../lib/world/beachSurface';
import {terrainHeight,worldFloorHeight} from '../lib/world/model';
import {northShoreZ} from '../lib/world/skimboarding';
import {RIDE_RAMPS,rampSurface,groundHeight,stepTravel,type Travel} from '../lib/world/activities';
import {isSnowBank,snowBankSurface,snowBankTerrainSurface} from '../lib/world/snowBank';
import {skateSurfaceContact} from '../components/world/halfpipeSkateContact';
import {GROVE_HALFPIPE as H,HALFPIPE_EDGE} from '../lib/world/groveHalfpipe';
test('snow mounds meet terrain at every edge and share collision profiles',()=>{
 const banks=RIDE_RAMPS.filter(isSnowBank);assert.equal(banks.length,5);
 for(const r of banks){
  for(const a of [-5,-3,0,2,4])for(const b of [-2.5,-1,0,1,2.5]){
   const p={x:r.point.x+b,z:r.point.z+a};const y=snowBankSurface(r,p)!;
   assert.equal(rampSurface(r,p),snowBankTerrainSurface(r,p));assert.ok(groundHeight(p)>=(snowBankTerrainSurface(r,p)??0)-1e-8);
   assert.ok(y>=terrainHeight(p.x,p.z));
   if(a===-5||a===4||Math.abs(b)===2.5)assert.equal(y,terrainHeight(p.x,p.z));
  }
 }
});
test('beach support reproduces mesh vertices and diagonal interpolation',()=>{
 const g=BEACH_GRID,dx=g.width/g.nx,dz=g.depth/g.nz;
 for(const i of [10,30,50,70,90]){
  const x=g.minX+i*dx,z=northShoreZ(x)+g.minOffset+6*dz;
  assert.ok(Math.abs(beachSurfaceHeight({x,z})!-worldFloorHeight(x,z)-g.lift)<1e-8);
  const x2=x+dx,z2=northShoreZ(x2)+g.minOffset+7*dz;
  const p={x:(x+x2)/2,z:(z+z2)/2};
  const opposite1={x:x2,z:northShoreZ(x2)+g.minOffset+6*dz};
  const opposite2={x,z:northShoreZ(x)+g.minOffset+7*dz};
  const expected=(worldFloorHeight(opposite1.x,opposite1.z)+worldFloorHeight(opposite2.x,opposite2.z))/2+g.lift;
  assert.ok(Math.abs(beachSurfaceHeight(p)!-expected)<1e-8);
 }
});
test('beach skateboard clears sand and preserves perpendicular board axes',()=>{
 for(const x of [-20,0,20])for(const offset of [-8,-5,-2]){
  const p={x,z:northShoreZ(x)+offset},c=skateSurfaceContact(p,{x:.6,z:.8})!;
  assert.ok(c);assert.ok(Math.abs(c.forward.dot(c.up))<1e-8);
  for(const side of [-.33,.33])for(const end of [-.63,.63]){
   const w=new THREE.Vector3(side,-.02,end).applyQuaternion(c.rotation).add(c.position);
   assert.ok((w.y-groundHeight({x:w.x,z:w.z}))*c.up.y>.1);
  }
 }
});
test('wide access traverses both directions off-center without position jumps',()=>{
 assert.equal(H.accessHalfWidth*2,3.6);
 for(const hz of [20,60,120])for(const z of [-1.2,1.2])for(const direction of [-1,1]){
  let t:Travel={point:{x:H.center.x+HALFPIPE_EDGE+(direction<0?H.accessLength-.1:.05),z:H.center.z+z},heading:{x:direction,z:0},speed:3};
  const start=t.point.x;
  for(let i=0;i<hz;i++){
   const before=t.point;
   t=stepTravel(t,{x:direction,z:0},1/hz,'run',[],false,null,0,groundHeight,false,groundHeight(before));
   assert.ok(Math.hypot(t.point.x-before.x,t.point.z-before.z)<.5);
   assert.ok(Math.abs(t.point.z-(H.center.z+z))<.01);
  }
  assert.ok((t.point.x-start)*direction>2);
 }
});
