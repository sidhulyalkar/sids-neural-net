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
 return terrainHeight(p.x,p.z)+2.4*profile*edge;
}

/** Match the island terrain triangles, avoiding a separate floating mesh. */
export function snowBankTerrainSurface(r:SnowBankRamp,p:Point):number|null{
 const dx=186/142,dz=200/132,i=Math.floor((p.x+92)/dx),j=Math.floor((p.z+96)/dz);
 const x=-92+i*dx,z=-96+j*dz,u=(p.x-x)/dx,v=(p.z-z)/dz;
 const points=[{x,z},{x:x+dx,z},{x,z:z+dz},{x:x+dx,z:z+dz}];
 if(points.every(q=>snowBankSurface(r,q)===null))return null;
 const h=points.map(q=>snowBankSurface(r,q)??terrainHeight(q.x,q.z));
 return u+v<=1?h[0]*(1-u-v)+h[1]*u+h[2]*v:h[3]*(u+v-1)+h[2]*(1-u)+h[1]*(1-v);
}
