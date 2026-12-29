import {SOUTH_CHANNEL_MIN_Z,SOUTH_CHANNEL_SHORE_Z,WORLD_BOUNDS,
  coastlineX,eastCoastlineX,isWater,seaFloorHeight,SEA_SURFACE,waterZone,type Point} from "./model";
import {northShoreZ} from "./skimboarding";

// Reserve a clear horizon beyond the arch, the full swim range and the
// camera orbit. The largest backdrop cone extends 27 units toward shore.
export const SOUTH_PEAK_Z=SOUTH_CHANNEL_MIN_Z-78;

export function oceanOpacity(diving:boolean,swimming:boolean,surf:boolean){
  if(diving)return .48;
  return (swimming ? .58 : .76)*(surf ? .48 : 1);
}

/** Select the closest water-side orbit when the requested camera crosses
 * a beach. A full mirror reverses the view while the movement keys keep
 * their old directions. Sample the intervening shelf as well as the lens. */
export function diveOrbit(player:Point,wanted:Point):Point{
  const dx=wanted.x-player.x,dz=wanted.z-player.z;
  const zone=waterZone(player);
  const fits=(p:Point)=>{
    if(p.x<WORLD_BOUNDS.minX||p.x>WORLD_BOUNDS.maxX||
      p.z<SOUTH_CHANNEL_MIN_Z||p.z>WORLD_BOUNDS.maxZ||
      !isWater(p)||seaFloorHeight(p.x,p.z)>SEA_SURFACE-1.8)return false;
    for(let i=1;i<5;i++){
      const x=player.x+(p.x-player.x)*i/5,z=player.z+(p.z-player.z)*i/5;
      if(!isWater({x,z})||seaFloorHeight(x,z)>SEA_SURFACE-1.25)return false;
    }
    return true;
  };
  if(fits(wanted))return wanted;
  // Prefer the same side of the swim line throughout the transition.
  // Refine the first valid sector so a moving lens does not step by 15 degrees.
  const rotate=(angle:number)=>{
    const c=Math.cos(angle),s=Math.sin(angle);
    return {x:player.x+dx*c-dz*s,z:player.z+dz*c+dx*s};
  };
  for(let i=1;i<=12;i++){
    for(const side of [1,-1]){
      let hi=side*i*Math.PI/12,lo=side*(i-1)*Math.PI/12;
      if(!fits(rotate(hi)))continue;
      for(let j=0;j<5;j++){
        const mid=(hi+lo)/2;
        if(fits(rotate(mid)))hi=mid;
        else lo=mid;
      }
      return rotate(hi);
    }
  }
  // A shallow pocket can lack a full orbit. Stay on the local shelf.
  if(zone==="south-channel")return {x:player.x,z:Math.min(player.z,SOUTH_CHANNEL_SHORE_Z-9)};
  if(zone==="north-shore")return {x:player.x,z:Math.max(player.z,northShoreZ(player.x)+12)};
  const x=zone==="lagoon"?Math.max(player.x,eastCoastlineX(player.z)+6)
    :Math.min(player.x,coastlineX(player.z)-6);
  return {x,z:player.z};
}
