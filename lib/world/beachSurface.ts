import {worldFloorHeight,isWater,type Point} from './model';
import {northShoreZ} from './skimboarding';
export const BEACH_GRID={minX:-31,width:62,nx:100,minOffset:-11,depth:23,nz:28,lift:.027} as const;
/** Exact triangle interpolation of the visible, warped shoreline mesh. */
export function beachSurfaceHeight(p:Point):number|null{
 const g=BEACH_GRID,dx=g.width/g.nx,dz=g.depth/g.nz;
 const u=(p.x-g.minX)/dx;if(u<0||u>g.nx)return null;
 const i=Math.min(g.nx-1,Math.floor(u)),s=u-i,x=g.minX+i*dx;
 const shore=northShoreZ(x)*(1-s)+northShoreZ(x+dx)*s;
 const v=(p.z-shore-g.minOffset)/dz;if(v<0||v>g.nz)return null;
 const j=Math.min(g.nz-1,Math.floor(v)),t=v-j;
 const h=(a:number,b:number)=>worldFloorHeight(x+a*dx,northShoreZ(x+a*dx)+g.minOffset+(j+b)*dz)+g.lift;
 return s+t<=1?h(0,0)*(1-s-t)+h(1,0)*s+h(0,1)*t:
  h(1,1)*(s+t-1)+h(0,1)*(1-s)+h(1,0)*(1-t);
}
export const onBeachSurface=(p:Point)=>!isWater(p)&&beachSurfaceHeight(p)!==null;
