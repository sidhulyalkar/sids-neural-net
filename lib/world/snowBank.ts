import {terrainHeight,type Point} from './model';
export type SnowBankRamp={id:string;point:Point;heading:Point};
export const isSnowBank=(r:SnowBankRamp)=>['ski-kicker','bowl-small','bowl-medium','bowl-large','tree-kicker'].includes(r.id);
/** Rounded, solid mound with an uphill takeoff and a smooth rear landing. */
export function snowBankSurface(r:SnowBankRamp,p:Point):number|null{
 const n=Math.hypot(r.heading.x,r.heading.z),fx=r.heading.x/n,fz=r.heading.z/n;
 const x=p.x-r.point.x,z=p.z-r.point.z,a=x*fx+z*fz,b=x*fz-z*fx;
 if(a< -5||a>4||Math.abs(b)>2.5)return null;
 const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 const profile=a<=0?smooth((a+5)/5):1-smooth(a/4);
 const edge=1-smooth(Math.abs(b)/2.5);
 return terrainHeight(p.x,p.z)+1.05*profile*edge;
}

/** Fade the conforming skirt before it becomes coplanar with the terrain. */
export function bankEdgeOpacity(liftFraction:number){
 const t=Math.max(0,Math.min(1,liftFraction/.12));
 return t*t*(3-2*t);
}
