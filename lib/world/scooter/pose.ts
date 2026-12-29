import {clamp} from "./geometry";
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
