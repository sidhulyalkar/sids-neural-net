import * as THREE from 'three/src/Three.Core.js';
import type {Point} from '@/lib/world/model';
import {GROVE_HALFPIPE as H,HALFPIPE_LIP,HALFPIPE_RADIUS,groveHalfpipeSurface,halfpipeProfile} from '@/lib/world/groveHalfpipe';

export function halfpipeSkateContact(p:Point,heading:Point){
 const y=groveHalfpipeSurface(p);
 if(y===null)return null;
 const height=(x:number,z:number)=>groveHalfpipeSurface({x,z})??y;
 const e=.015;
 const dx=(height(p.x+e,p.z)-height(p.x-e,p.z))/(2*e);
 const dz=(height(p.x,p.z+e)-height(p.x,p.z-e))/(2*e);
 const up=new THREE.Vector3(-dx,1,-dz).normalize();
 const n=Math.hypot(heading.x,heading.z)||1;
 const forward=new THREE.Vector3(heading.x/n,(dx*heading.x+dz*heading.z)/n,heading.z/n).normalize();
 const right=new THREE.Vector3().crossVectors(up,forward).normalize();
 const rotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,forward));
 const position=new THREE.Vector3(p.x,y,p.z).addScaledVector(up,.1311);
 // Rigid axle footprint. Correct in the normal direction, not a large world-Y
 // lift that also shifts a steeply pitched board through the transition.
 for(let pass=0;pass<3;pass++){
  let lift=0;
  for(const end of [-1,1])for(const side of [-1,1]){
   const wheel=new THREE.Vector3(side*.33,-.02,end*.63).applyQuaternion(rotation).add(position);
   const h=groveHalfpipeSurface({x:wheel.x,z:wheel.z});
   if(h===null)continue;
   lift=Math.max(lift,.1111-(wheel.y-h)*up.y);
  }
  position.addScaledVector(up,Math.min(.25,Math.max(0,lift)));
 }
 return {position,rotation,up,forward,slope:dx*heading.x+dz*heading.z};
}
export function advanceHalfpipeStance(current:number,p:Point,heading:Point,speed:number,dt:number){
 const contact=halfpipeSkateContact(p,heading);
 let target=0;
 if(contact){
  const x=Math.abs(p.x-H.center.x),onArc=x>H.flatHalf&&x<HALFPIPE_LIP;
  const height=halfpipeProfile(p.x-H.center.x)/H.height;
  const compression=onArc?Math.min(1,speed*speed/(9.81*HALFPIPE_RADIUS))*(1-height):0;
  // Lower on descent/flat; extend as the ascent develops. Cosmetic stance,
  // not unearned propulsion or a claim of fitted human biomechanics.
  target=Math.min(.26,.09+(contact.slope<-.1?.12:0)+compression*.08-(contact.slope>.1?height*.07:0));
 }
 return current+(target-current)*(1-Math.exp(-10*Math.max(0,Math.min(.1,dt))));
}
