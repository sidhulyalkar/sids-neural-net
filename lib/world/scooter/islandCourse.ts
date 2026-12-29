import {groundHeight} from "../activities";
import {constrainHalfpipeMove,groveHalfpipeSurface} from "../groveHalfpipe";
import {jetSkiPierHeight} from "../jetSkiPier";
import {constrainMove,isWater,nextCaveLayer, type Obstacle} from "../model";
import type {Course,Point} from "./geometry";
import {halfpipeScooterRails} from "./railProfiles";
/**
 * Adapter for qualification against existing island surfaces, not a registered sport.
 * Local coordinates are relative to an explicit world origin; height stays in world Y.
 * The existing world uses authored world units. Scale defaults to 1 for the metric
 * halfpipe fixture, not a claim that all avatar/terrain geometry is physically scaled.
 * Explicit coping option enables only the shared exposed metal cylinders.
 */
/** Water classification is geographic; an authored elevated deck is still dry support. */
export function scooterDrySupport(p:Point){return !isWater(p)||groveHalfpipeSurface(p)!==null||jetSkiPierHeight(p)!==null;}
export function createIslandScooterCourse(origin:Point,options:{
 support?:(p:Point)=>number;obstacles?:Obstacle[];scale?:number;limit?:number;coping?:boolean;
}={}):Course{
 const scale=options.scale??1;
 if(!Number.isFinite(scale)||scale<=0)throw new RangeError("Invalid scooter world scale");
 const support=options.support??groundHeight;
 const obstacles=options.obstacles??[];
 const world=(p:Point)=>({x:origin.x+p.x*scale,z:origin.z+p.z*scale});
 return {
  limit:options.limit??100,rails:options.coping?halfpipeScooterRails(origin,scale):[],
  height:(x,z)=>support(world({x,z}))/scale,
  allowsMove:(from,to,y,airborne)=>{
   const a=world(from),b=world(to),worldY=y*scale;
   if(!scooterDrySupport(b)||nextCaveLayer("surface",a,b,worldY)!=="surface")return false;
   if(!airborne&&support(b)>worldY+.35*scale)return false;
   const solids=airborne?obstacles.filter(o=>o.topY===undefined||worldY<=o.topY+.45):obstacles;
   const constrained=constrainHalfpipeMove(a,constrainMove(a,b,solids),worldY);
   return Math.hypot(constrained.x-b.x,constrained.z-b.z)<1e-5;
  },
 };
}
