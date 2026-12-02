import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {GROVE_HALFPIPE as H,HALFPIPE_EDGE,HALFPIPE_LIP,halfpipeProfile,groveHalfpipeSurface,halfpipeTravelScale,halfpipeRollback} from '../lib/world/groveHalfpipe';
import {groundHeight,sportClearance} from '../lib/world/activities';
import {isWater} from '../lib/world/model';
import {createGroveHalfpipe} from '../components/world/worldGroveHalfpipe';
test('11-foot halfpipe has a level flat, mirrored concave walls and level decks',()=>{
 assert.ok(H.height/.3048>=8&&H.height/.3048<=12);
 assert.equal(halfpipeProfile(0),0);
 assert.equal(halfpipeProfile(H.flatHalf),0);
 for(let x=0;x<=HALFPIPE_EDGE;x+=.07)assert.equal(halfpipeProfile(x),halfpipeProfile(-x));
 assert.ok(Math.abs(halfpipeProfile(HALFPIPE_LIP)-H.height)<1e-10);
 assert.equal(halfpipeProfile(HALFPIPE_EDGE),H.height);
});
test('complete ramp and entry apron stay on dry land with reserved approaches',()=>{
 for(let x=H.center.x-HALFPIPE_EDGE;x<=H.center.x+HALFPIPE_EDGE;x+=.25)
 for(let z=H.center.z-H.halfWidth-H.apron;z<=H.center.z+H.halfWidth+H.apron;z+=.25){
  if(groveHalfpipeSurface({x,z})===null)continue;
  assert.equal(isWater({x,z}),false,JSON.stringify({x,z}));
  assert.ok(sportClearance({x,z}));
 }
});
test('halfpipe mesh matches actual ground collision, uses four draws and disposes',()=>{
 const scene=new THREE.Scene(),pipe=createGroveHalfpipe(scene);
 assert.equal(pipe.root.children.length,4);
 const mesh=pipe.root.getObjectByName('halfpipe-riding-surface') as THREE.Mesh;
 const p=mesh.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(Math.abs(groundHeight({x,z})-p.getY(i))<.003,JSON.stringify({x,z,y:p.getY(i),ground:groundHeight({x,z})}));
 }
 pipe.dispose();assert.equal(scene.children.length,0);
});
test('steep wall travel slows in plan view; stalled coasting rolls back into pipe',()=>{
 const p={x:H.center.x+HALFPIPE_LIP-.01,z:H.center.z};
 assert.ok(halfpipeTravelScale(p,{x:1,z:0})<.25);
 assert.equal(halfpipeTravelScale(p,{x:0,z:1}),1);
 assert.deepEqual(halfpipeRollback(p,{x:1,z:0},.2,false),{x:-1,z:0});
 assert.deepEqual(halfpipeRollback(p,{x:1,z:0},.2,true),{x:1,z:0});
});

test('skate wall ascent remains continuous at 20–120 FPS',async()=>{
 const {stepTravel}=await import('../lib/world/activities');
 for(const fps of [20,30,60,120])for(const sign of [-1,1]){
  let travel:import("../lib/world/activities").Travel={point:{x:H.center.x+sign*(HALFPIPE_LIP-.7),z:H.center.z},heading:{x:sign,z:0},speed:8};
  for(let i=0;i<Math.ceil(fps*.15);i++){
   const next=stepTravel(travel,travel.heading,1/fps,'skate',[],false,null,0,groundHeight);
   assert.ok(next.speed>0,'steep transition must not trigger abrupt step rejection');
   assert.ok(Number.isFinite(groundHeight(next.point)));
   travel=next;
  }
 }
});
