import {clamp,SCOOTER as G,type Course} from "./geometry";
import type {Ride} from "./simulation";
/** Smooth closed foot trajectory: deck, ground stroke, then recovery to deck. */
export function pushFoot(phase:number):Vec3{
 const p=clamp(phase,0,1),smooth=(t:number)=>t*t*(3-2*t);
 const deck={x:0,y:G.deckTop+.034,z:-.145};
 if(p===0||p===1)return deck;
 const start={x:.13,y:.034,z:.09},end={x:.15,y:.034,z:-.30};
 const mix=(a:Vec3,b:Vec3,t:number)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
 if(p<.12)return mix(deck,start,smooth(p/.12));
 if(p<.48)return mix(start,end,smooth((p-.12)/.36));
 const t=smooth((p-.48)/.52),v=mix(end,deck,t);v.y+=.13*Math.sin(Math.PI*t);return v;
}
/** Apply the same YXZ rotation as the native and practice rider roots. Coordinates are metric. */
export function riderPoint(s:Pick<Ride,"x"|"y"|"z"|"yaw"|"pitch"|"lean">,p:Vec3):Vec3{
 const cl=Math.cos(s.lean),sl=Math.sin(s.lean),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch),cy=Math.cos(s.yaw),sy=Math.sin(s.yaw);
 const x=cl*p.x-sl*p.y,y=sl*p.x+cl*p.y;
 const z=-sp*y+cp*p.z;
 return {x:s.x+cy*x+sy*z,y:s.y+cp*y+sp*p.z,z:s.z-sy*x+cy*z};
}
/** Bounded visual correction at the ground stroke; deck endpoints stay exact.
 * Height-field contact only: no claim of full foot orientation or finite sole contact. */
export function terrainPushFoot(s:Ride,height:Course["height"]):Vec3{
 const p=s.kickPhase,foot=pushFoot(p);
 if(s.phase!=="ground"||!s.pushActive||p<=0||p>=1)return foot;
 const weight=clamp(Math.min(p/.12,(.70-p)/.22),0,1);
 if(weight<=0)return foot;
 const up=Math.cos(s.pitch)*Math.cos(s.lean);
 if(up<.5)return foot;
 const initial=foot.y;
 for(let i=0;i<3;i++){
  const w=riderPoint(s,foot),floor=height(w.x,w.z);
  if(!Number.isFinite(floor))return pushFoot(p);
  const correction=clamp((floor+.034-w.y)/up,-.14,.14);
  foot.y=clamp(foot.y+correction,initial-.14,initial+.14);
 }
 foot.y=initial+(foot.y-initial)*weight;return foot;
}
/** Speed-sensitive rider posture and camera are visual only. */
export function ridePosture(speed:number,lean:number,crouch:number,pushPhase:number|null){
 const fast=clamp(Math.abs(speed)/10,0,1),stroke=pushPhase===null?0:Math.sin(Math.PI*clamp(pushPhase,0,1));
 return {hipY:.60-.19*crouch-.065*stroke-.035*fast,hipZ:-.095-.025*fast,torsoPitch:.15+.25*crouch+.11*fast+.08*stroke,hipX:clamp(-lean*.075,-.045,.045)};
}
export function scooterCameraProfile(speed:number){
 const fast=clamp(Math.abs(speed)/10,0,1);
 return {distance:3.07+.65*fast,height:1.72+.16*fast,side:.65,lookAhead:.18+.85*fast,fovBoost:6*fast,followRate:8+2*fast};
}
export type Vec3={x:number;y:number;z:number};
export type Limb={joint:Vec3;end:Vec3;reachError:number};
/** Two-bone analytic IK with an explicit pole direction and fixed segment lengths.
 * For unreachable targets, clamp to the nearest reachable point; report the residual. */
export function solveLimb(start:Vec3,target:Vec3,pole:Vec3,upper:number,lower:number):Limb{
 let dx=target.x-start.x,dy=target.y-start.y,dz=target.z-start.z;
 const raw=Math.hypot(dx,dy,dz);
 if(raw<1e-8){dx=0;dy=-1;dz=0;}else{dx/=raw;dy/=raw;dz/=raw;}
 const distance=clamp(raw,Math.abs(upper-lower)+1e-6,upper+lower-1e-6);
 const along=(upper*upper-lower*lower+distance*distance)/(2*distance);
 const height=Math.sqrt(Math.max(0,upper*upper-along*along));
 let px=pole.x,py=pole.y,pz=pole.z;
 const dot=px*dx+py*dy+pz*dz;px-=dot*dx;py-=dot*dy;pz-=dot*dz;
 let norm=Math.hypot(px,py,pz);
 if(norm<1e-8){const a=Math.abs(dx)<.8?1:0,b=a?0:1;const dot=a*dx+b*dy;px=a-dot*dx;py=b-dot*dy;pz=-dot*dz;norm=Math.hypot(px,py,pz);}
 return {joint:{x:start.x+dx*along+px/norm*height,y:start.y+dy*along+py/norm*height,z:start.z+dz*along+pz/norm*height},
 end:{x:start.x+dx*distance,y:start.y+dy*distance,z:start.z+dz*distance},reachError:Math.abs(raw-distance)};
}
