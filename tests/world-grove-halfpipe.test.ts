import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {GROVE_HALFPIPE as H,HALFPIPE_EDGE,HALFPIPE_LIP,halfpipeProfile,groveHalfpipeSurface,halfpipeTravelScale,halfpipeRollback} from '../lib/world/groveHalfpipe';
import {groundHeight,sportClearance} from '../lib/world/activities';
import {isWater} from '../lib/world/model';
import {createGroveHalfpipe} from '../components/world/worldGroveHalfpipe';
import {halfpipeCopingProfiles} from '../lib/world/scooter/railProfiles';
test('11-foot halfpipe has a level flat, mirrored concave walls and level decks',()=>{
 assert.ok(H.height/.3048>=8&&H.height/.3048<=12);
 assert.equal(halfpipeProfile(0),0);
 assert.equal(halfpipeProfile(H.flatHalf),0);
 for(let x=0;x<=HALFPIPE_EDGE;x+=.07)assert.equal(halfpipeProfile(x),halfpipeProfile(-x));
 assert.ok(Math.abs(halfpipeProfile(HALFPIPE_LIP)-H.height)<1e-10);
 assert.equal(halfpipeProfile(HALFPIPE_EDGE),H.height);
});
test('waterfront ramp remains solid above the water with reserved approaches',()=>{
 for(let x=H.center.x-HALFPIPE_EDGE;x<=H.center.x+HALFPIPE_EDGE;x+=.25)
 for(let z=H.center.z-H.halfWidth-H.apron;z<=H.center.z+H.halfWidth+H.apron;z+=.25){
  if(groveHalfpipeSurface({x,z})===null)continue;

  assert.equal(groundHeight({x,z}),groveHalfpipeSurface({x,z}));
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

test('relocated footprint clears skimboarding, disc golf, log and spine',async()=>{
 const {skimBeachClearance}=await import('../lib/world/skimboarding');
 const {discGolfCourseClearance}=await import('../lib/world/discGolf');
 const {GROVE_TUNNEL,insideSkatePark}=await import('../lib/world/skatepark');
 const {groveSpineSurface}=await import('../lib/world/groveSpine');
 for(let x=H.center.x-HALFPIPE_EDGE;x<=H.center.x+HALFPIPE_EDGE;x+=.3)
 for(let z=H.center.z-H.halfWidth-H.apron;z<=H.center.z+H.halfWidth+H.apron;z+=.3){
  const p={x,z};
  if(groveHalfpipeSurface(p)===null)continue;
  assert.equal(insideSkatePark(p,.2),false);
  assert.equal(skimBeachClearance(p),false);
  assert.equal(discGolfCourseClearance(p,1),false);
  assert.equal(groveSpineSurface(p),null);
  assert.ok(Math.abs(x-GROVE_TUNNEL.center.x)>GROVE_TUNNEL.halfLength+2);
 }
 assert.equal(groveHalfpipeSurface({x:2,z:68.4}),null,'old skim beach must lose all halfpipe collision');
});

test('surface frame follows both walls and diagonal travel without double bank',async()=>{
 const {halfpipeSkateContact}=await import('../components/world/halfpipeSkateContact');
 for(const side of [-1,1])for(const offset of [.3,1,2,3.7])for(const angle of [0,.5,1.2,Math.PI]){
  const p={x:H.center.x+side*(H.flatHalf+offset),z:H.center.z};
  const heading={x:Math.cos(angle),z:Math.sin(angle)};
  const c=halfpipeSkateContact(p,heading)!;
  const up=new THREE.Vector3(0,1,0).applyQuaternion(c.rotation);
  assert.ok(up.dot(c.up)>.999999);
  assert.ok(Math.abs(c.forward.dot(c.up))<1e-8);
  assert.ok(c.position.distanceTo(new THREE.Vector3(p.x,groveHalfpipeSurface(p)!,p.z))<.9);
  for(const end of [-1,1])for(const width of [-.33,.33]){
   const w=new THREE.Vector3(width,-.02,end*.63).applyQuaternion(c.rotation).add(c.position);
   const h=groveHalfpipeSurface({x:w.x,z:w.z});
   if(h!==null)assert.ok((w.y-h)*c.up.y>.105,'wheel must clear ramp');
  }
 }
});
test('drop-in stance transitions continuously and remains frame-rate independent',async()=>{
 const {advanceHalfpipeStance}=await import('../components/world/halfpipeSkateContact');
 const p={x:H.center.x+H.flatHalf+2,z:H.center.z};
 const values=[];
 for(const fps of [20,30,60,120]){
  let crouch=0;for(let i=0;i<fps;i++)crouch=advanceHalfpipeStance(crouch,p,{x:-1,z:0},7,1/fps);
  values.push(crouch);
 }
 assert.ok(Math.max(...values)-Math.min(...values)<1e-8);
 assert.ok(values[0]>.15&&values[0]<=.26);
 const exit=advanceHalfpipeStance(values[0],{x:1e6,z:1e6},{x:1,z:0},7,1/60);
 assert.ok(exit>0&&exit<values[0]);
});

test('rider envelope cannot leave tall sides or pass through deck guards; access gate stays open',async()=>{
 const {constrainHalfpipeMove}=await import('../lib/world/groveHalfpipe');
 for(const side of [-1,1]){
  const from={x:H.center.x+side*(HALFPIPE_LIP+.1),z:H.center.z};
  const p=constrainHalfpipeMove(from,{x:H.center.x+side*(HALFPIPE_EDGE+2),z:H.center.z+8},H.baseY+H.height);
  assert.ok(Math.abs(p.x-H.center.x)<=HALFPIPE_EDGE-.71);
  assert.ok(Math.abs(p.z-H.center.z)<=H.halfWidth-.71);
  const flat={x:H.center.x+HALFPIPE_EDGE-.1,z:H.center.z};
  const exit={x:flat.x+.3,z:flat.z};
  assert.deepEqual(constrainHalfpipeMove(flat,exit,H.baseY),exit);
  const air={x:from.x+side*.1,z:from.z};
  assert.deepEqual(constrainHalfpipeMove(from,air,H.baseY+H.height+2),air);
 }
});
test('tail stalls capture only outward lip crossings and release inward without teleporting',async()=>{
 const {captureHalfpipeStall,releaseHalfpipeStall}=await import('../lib/world/groveHalfpipe');
 for(const side of [-1,1] as const){
  const a={x:H.center.x+side*(HALFPIPE_LIP-.2),z:H.center.z};
  const b={x:H.center.x+side*(HALFPIPE_LIP-.05),z:H.center.z};
  const stall=captureHalfpipeStall(a,b,{x:side,z:0});assert.ok(stall);
  assert.equal(captureHalfpipeStall(a,b,{x:0,z:1}),null);
  assert.equal(captureHalfpipeStall(b,a,{x:-side,z:0}),null);
  const release=releaseHalfpipeStall(stall);
  assert.deepEqual(release.point,stall.point);assert.equal(release.heading.x,-side);
  assert.ok(release.speed>0&&release.verticalSpeed>0);
 }
});

test('normal travel reaches either coping stall across common frame rates',async()=>{
 const {stepTravel}=await import('../lib/world/activities');
 const {captureHalfpipeStall}=await import('../lib/world/groveHalfpipe');
 for(const side of [-1,1])for(const fps of [20,30,60,120]){
  let travel:import("../lib/world/activities").Travel={point:{x:H.center.x,z:H.center.z},heading:{x:side,z:0},speed:7};
  let captured=false;
  for(let i=0;i<fps*12;i++){
   const before=travel.point;
   travel=stepTravel(travel,{x:side,z:0},1/fps,'skate',[],false,null,0,groundHeight,false,groundHeight(before));
   if(captureHalfpipeStall(before,travel.point,travel.heading)){captured=true;break;}
  }
  assert.ok(captured,`cannot reach coping: side=${side}, fps=${fps}`);
 }
});

test('coping contact profiles match the actual instanced metal top and length',()=>{
 const scene=new THREE.Scene(),pipe=createGroveHalfpipe(scene);
 try{
  const mesh=pipe.root.getObjectByName('halfpipe-coping');
  assert.ok(mesh instanceof THREE.InstancedMesh);
  const profiles=halfpipeCopingProfiles();
  assert.equal(mesh.count,profiles.length);
  const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
  profiles.forEach((c,index)=>{
   mesh.getMatrixAt(index,m);m.decompose(p,q,scale);
   assert.ok(p.distanceTo(new THREE.Vector3(c.a.x,c.a.y,(c.a.z+c.b.z)/2))<1e-5);
   assert.ok(Math.abs(scale.x-c.radius)<1e-6&&Math.abs(scale.y-(c.b.z-c.a.z))<1e-5&&Math.abs(scale.z-c.radius)<1e-6);
   assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(q).distanceTo(new THREE.Vector3(0,0,1))<1e-5);
  });
 }finally{pipe.dispose();}
});
