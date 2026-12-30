import {RIDE_RAMPS} from "./activities";
import {BIG_AIR} from "./bigAir";
import {worldFloorHeight} from "./model";
import {isSnowBank,snowBankSurface} from "./snowBank";
import {ROCK_GARDENS} from "./technicalFeatures";

const banks=RIDE_RAMPS.filter(isSnowBank);
const zones=[
  ...banks.map(r=>({x:r.point.x,z:r.point.z-.5,w:3.5,h:5.5})),
  {x:BIG_AIR.lip.x,z:BIG_AIR.lip.z-2,w:3,h:6},
  ...ROCK_GARDENS.map(g=>({...g.center,w:g.halfWidth+1.5,h:g.length/2+1})),
];

/** All rideable earth is one surface. Big Air and the stone beds are already
 * sculpted into worldFloorHeight. The five banks also support bikes on dry days. */
export function rideTerrainHeight(x:number,z:number){
  const base=worldFloorHeight(x,z);
  if(z> -16||z< -57||x< -15||x>14)return base;
  let y=base;
  for(const ramp of banks)y=Math.max(y,snowBankSurface(ramp,{x,z})??base);
  return y;
}

/** Two local subdivision passes preserve the coarse coast and original vertex
 * order. Each shared edge makes one split decision, including at zone borders.
 * Rotate triangles to put the single split (or unsplit) edge first. */
export function refineRideTerrain(vertices:ArrayLike<number>,faces:ArrayLike<number>){
  const xyz=Array.from(vertices);
  let indices=Array.from(faces);
  for(let pass=0;pass<2;pass++){
    const next:number[]=[],midpoints=new Map<number,number>();
    const stride=xyz.length/3;
    function midpoint(a:number,b:number){
      const x=(xyz[a*3]+xyz[b*3])/2,z=(xyz[a*3+2]+xyz[b*3+2])/2;
      if(z>25||z< -60||x< -17||x>49)return -1;
      if(!zones.some(r=>Math.abs(x-r.x)<r.w&&Math.abs(z-r.z)<r.h))return -1;
      const key=Math.min(a,b)*stride+Math.max(a,b);
      const cached=midpoints.get(key);
      if(cached!==undefined)return cached;
      const id=xyz.length/3;
      xyz.push(x,0,z);
      midpoints.set(key,id);
      return id;
    }
    for(let i=0;i<indices.length;i+=3){
      let a=indices[i],b=indices[i+1],c=indices[i+2];
      let u=midpoint(a,b),v=midpoint(b,c),w=midpoint(c,a);
      if(u<0&&v<0&&w<0){next.push(a,b,c);continue;}
      if(u>=0&&v>=0&&w>=0){next.push(a,u,w,u,b,v,w,v,c,u,v,w);continue;}
      while((v<0)!==(w<0)){
        [a,b,c]=[b,c,a];
        [u,v,w]=[v,w,u];
      }
      if(u>=0)next.push(a,u,c,u,b,c);
      else next.push(a,b,v,a,v,w,w,v,c);
    }
    indices=next;
  }
  return {xyz,indices};
}
