import type {Vec3} from './body';
export type Point2=[number,number];
/** Projected depth used only for painter ordering of illustrative reference volumes. */
export function viewDepth(p:Vec3,azimuth:number){
 const a=azimuth*Math.PI/180;return p[2]*Math.cos(a)-p[0]*Math.sin(a);
}
/** A tapered capsule outline in projected pixels; null for degenerate geometry. */
export function taperedOutline(a:Point2,b:Point2,ra:number,rb:number):string|null{
 if(![...a,...b,ra,rb].every(Number.isFinite)||ra<=0||rb<=0)return null;
 const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
 if(length<.5)return null;
 const ux=dx/length,uy=dy/length,nx=-uy,ny=ux;
 const p=(x:number,y:number)=>x.toFixed(2)+' '+y.toFixed(2);
 const A=p(a[0]+nx*ra,a[1]+ny*ra),B=p(b[0]+nx*rb,b[1]+ny*rb),
 C=p(b[0]-nx*rb,b[1]-ny*rb),D=p(a[0]-nx*ra,a[1]-ny*ra);
 return 'M'+A+' L'+B+' Q'+p(b[0]+ux*rb*1.2,b[1]+uy*rb*1.2)+' '+C+' L'+D+' Q'+p(a[0]-ux*ra*1.2,a[1]-uy*ra*1.2)+' '+A+' Z';
}
