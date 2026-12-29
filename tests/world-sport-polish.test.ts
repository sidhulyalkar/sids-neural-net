import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {skateSurfaceContact,halfpipeStallPose} from '../components/world/halfpipeSkateContact';
import {REDWOOD_BOWL as B,skateParkSurface} from '../lib/world/skatepark';
import {GROVE_HALFPIPE as H,HALFPIPE_LIP,groveHalfpipeSurface} from '../lib/world/groveHalfpipe';
import {shastaRampWaypoint,shastaSupport,stepShastaRamp} from '../lib/world/shastaRamp';
import {stepTravel,type Travel} from '../lib/world/activities';

test('bowl contact follows surface normals and clears four wheels around the rim',()=>{
 for(const radius of [1,3,4.7,5.5,6.4])for(let a=0;a<Math.PI*2;a+=Math.PI/8){
  const p={x:B.center.x+radius*Math.cos(a),z:B.center.z+radius*Math.sin(a)};
  for(const heading of [{x:Math.cos(a),z:Math.sin(a)},{x:-Math.sin(a),z:Math.cos(a)}]){
   const c=skateSurfaceContact(p,heading)!;assert.ok(c);
   assert.ok(Math.abs(c.up.dot(c.forward))<1e-8);
   assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(c.rotation).dot(c.up)>.99999);
   for(const x of [-.33,.33])for(const z of [-.63,.63]){
    const w=new THREE.Vector3(x,-.02,z).applyQuaternion(c.rotation).add(c.position);
    assert.ok((w.y-skateParkSurface({x:w.x,z:w.z})!)*c.up.y>.105,JSON.stringify({p,heading,w,up:c.up,clearance:(w.y-skateParkSurface({x:w.x,z:w.z})!)*c.up.y}));
   }
  }
 }
});
test('nose and tail stalls anchor the selected end on either coping',()=>{
 for(const side of [-1,1] as const)for(const kind of ['tail','nose'] as const){
  const pose=halfpipeStallPose({side,kind,point:{x:H.center.x+side*HALFPIPE_LIP,z:H.center.z}});
  const actual=pose.pivot.clone().applyQuaternion(pose.rotation).add(pose.position);
  assert.ok(actual.distanceTo(pose.contact)<1e-9);
  assert.ok(pose.position.y>pose.contact.y);
 }
});
test('Shasta stays above ramp and slides down both walls despite uphill pursuit',()=>{
 for(const side of [-1,1]){
  let p:{x:number;z:number}={x:H.center.x+side*(H.flatHalf+2),z:H.center.z};
  let sliding=false;
  assert.ok(shastaSupport(p)>=groveHalfpipeSurface(p)!);
  for(let i=0;i<80;i++){
   const next=stepShastaRamp(p,{x:p.x+side*.1,z:p.z},sliding,1/60);
   if(next.sliding)assert.ok(Math.abs(next.point.x-H.center.x)<Math.abs(p.x-H.center.x));
   p=next.point;sliding=next.sliding;
  }
  assert.ok(Math.abs(p.x-H.center.x)<H.flatHalf+.9);
 }
});
test('ski heading is rate limited while run steering remains direct',()=>{
 const start:Travel={point:{x:0,z:0},heading:{x:0,z:1},speed:3};
 const ski=stepTravel(start,{x:1,z:0},.05,'ski',[]);
 assert.ok(Math.atan2(ski.heading.x,ski.heading.z)<=1.8*.05+1e-9);
 const run=stepTravel(start,{x:1,z:0},.05,'run',[]);
 assert.equal(run.heading.x,1);assert.equal(run.heading.z,0);
});

test('Shasta approaches through a flat entrance and resumes following on the apron',()=>{
 const outside={x:H.center.x+HALFPIPE_LIP,z:H.center.z+H.halfWidth+1};
 const target={x:H.center.x,z:H.center.z};
 const entry=shastaRampWaypoint(outside,target);
 assert.equal(entry.x,H.center.x);assert.ok(groveHalfpipeSurface(entry)!==null);
 assert.deepEqual(shastaRampWaypoint(entry,target),target);
});
