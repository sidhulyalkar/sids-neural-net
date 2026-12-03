import {clamp,SCOOTER as G} from "./geometry";
/** Smooth closed foot trajectory: deck, ground stroke, then recovery to deck. */
export function pushFoot(phase:number):Vec3{
 const p=clamp(phase,0,1),smooth=(t:number)=>t*t*(3-2*t);
 const deck={x:0,y:G.deckTop+.034,z:-.145};
 const start={x:.13,y:.034,z:.09},end={x:.15,y:.034,z:-.30};
 const mix=(a:Vec3,b:Vec3,t:number)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
 if(p<.12)return mix(deck,start,smooth(p/.12));
 if(p<.48)return mix(start,end,smooth((p-.12)/.36));
 const t=smooth((p-.48)/.52),v=mix(end,deck,t);v.y+=.13*Math.sin(Math.PI*t);return v;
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
