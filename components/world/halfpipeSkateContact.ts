import {groundHeight} from "@/lib/world/activities";
import {onBeachSurface} from "@/lib/world/beachSurface";
import * as THREE from 'three/src/Three.Core.js';
import {REDWOOD_BOWL,skateParkSurface} from '@/lib/world/skatepark';
import type {Point} from '@/lib/world/model';
import {GROVE_HALFPIPE as H,HALFPIPE_LIP,HALFPIPE_RADIUS,groveHalfpipeSurface,halfpipeProfile} from '@/lib/world/groveHalfpipe';

export function onSkateTransition(p:Point){
 return onBeachSurface(p)||groveHalfpipeSurface(p)!==null||Math.hypot(p.x-REDWOOD_BOWL.center.x,p.z-REDWOOD_BOWL.center.z)<REDWOOD_BOWL.barkRadius;
}
export function skateSurfaceContact(p:Point,heading:Point){
 if(groveHalfpipeSurface(p)!==null)return halfpipeSkateContact(p,heading);
 if(onBeachSurface(p))return surfaceWheelContact(p,heading,groundHeight);
 return onSkateTransition(p)?surfaceWheelContact(p,heading,skateParkSurface):null;
}
export function halfpipeSkateContact(p:Point,heading:Point){return surfaceWheelContact(p,heading,groveHalfpipeSurface);}
function surfaceWheelContact(p:Point,heading:Point,sample:(p:Point)=>number|null){
 const y=sample(p);
 if(y===null)return null;
 const height=(x:number,z:number)=>sample({x,z})??y;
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
 for(let pass=0;pass<8;pass++){
  let lift=0;
  for(const end of [-1,1])for(const side of [-1,1]){
   const wheel=new THREE.Vector3(side*.33,-.02,end*.63).applyQuaternion(rotation).add(position);
   const h=sample({x:wheel.x,z:wheel.z});
   if(h===null)continue;
   lift=Math.max(lift,.1111-(wheel.y-h)*up.y);
  }
  if(lift<.0001)break;
  position.addScaledVector(up,Math.min(.25,Math.max(0,lift)));
 }
 return {position,rotation,up,forward,slope:dx*heading.x+dz*heading.z};
}
export function advanceHalfpipeStance(current:number,p:Point,heading:Point,speed:number,dt:number){
 const contact=skateSurfaceContact(p,heading);
 let target=0;
 if(contact){
  const x=Math.abs(p.x-H.center.x),onArc=x>H.flatHalf&&x<HALFPIPE_LIP;
  const height=Math.min(1,halfpipeProfile(p.x-H.center.x)/H.height);
  const compression=onArc?Math.min(1,speed*speed/(9.81*HALFPIPE_RADIUS))*(1-height):0;
  // Lower on descent/flat; extend as the ascent develops. Cosmetic stance,
  // not unearned propulsion or a claim of fitted human biomechanics.
  target=Math.min(.26,.09+(contact.slope<-.1?.12:0)+compression*.08-(contact.slope>.1?height*.07:0));
 }
 return current+(target-current)*(1-Math.exp(-10*Math.max(0,Math.min(.1,dt))));
}

/** The selected board end is the pivot, exactly on the coping centerline. */
export function halfpipeStallPose(stall:import('@/lib/world/groveHalfpipe').HalfpipeStall){
 const nose=stall.kind==='nose',tilt=.95;
 const rotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),stall.side*Math.PI/2+(nose?Math.PI:0));
 rotation.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),nose?tilt:-tilt));
 const pivot=new THREE.Vector3(0,0,nose?.78:-.78);
 const contact=new THREE.Vector3(H.center.x+stall.side*HALFPIPE_LIP,H.baseY+H.height+.055,stall.point.z);
 return {position:contact.clone().sub(pivot.clone().applyQuaternion(rotation)),rotation,pivot,contact};
}
