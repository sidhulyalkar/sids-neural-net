import {type Point} from './model';
import {GROVE_HALFPIPE as H,HALFPIPE_LIP,groveHalfpipeSurface,constrainHalfpipeMove} from './groveHalfpipe';
import {skateParkSurface} from './skatepark';
import {discGolfSurfaceHeight} from './discGolfSurface';
/** Shared solid surface, including authored skate structures. */
export function shastaSupport(p:Point){return Math.max(discGolfSurfaceHeight(p),groveHalfpipeSurface(p)??-Infinity,skateParkSurface(p)??-Infinity);}
export function stepShastaRamp(previous:Point,point:Point,sliding:boolean,dt:number){
 const h=Math.max(0,Math.min(.05,dt));
 const p=constrainHalfpipeMove(previous,point,shastaSupport(previous));
 const x=p.x-H.center.x,on=groveHalfpipeSurface(p)!==null;
 const slide=on&&Math.abs(x)<HALFPIPE_LIP&&(sliding?Math.abs(previous.x-H.center.x)>H.flatHalf+.08:Math.abs(x)>H.flatHalf+.9);
 if(slide)p.x=H.center.x+Math.sign(x)*Math.max(H.flatHalf,Math.min(Math.abs(x),Math.abs(previous.x-H.center.x))-2.8*h);
 return {point:p,sliding:slide};
}

/** Route to an open flat-bottom apron instead of walking through tall fascia. */
export function shastaRampWaypoint(p:Point,target:Point):Point{
 if(groveHalfpipeSurface(p)!==null||groveHalfpipeSurface(target)===null)return target;
 const side=p.z>=H.center.z?1:-1;
 return {x:H.center.x,z:H.center.z+side*(H.halfWidth+.5)};
}
