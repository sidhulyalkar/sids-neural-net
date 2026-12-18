import {railLiftAt,type SkateRail} from "../skatepark";
import type {Point} from "../model";
import {SCOOTER,NATIVE_SCOOTER_WORLD_SCALE} from "./geometry";
export type RailVertex=Point&{y:number};
export type RailCylinder={a:RailVertex;b:RailVertex;radius:number};
/** Same finite cylinders used by the grove renderer. Halfpipe coping has its
 * own renderer and must be qualified independently. Radius is the enclosing
 * circular radius, not a claim of exact contact with the nine-sided mesh. */
export function groveRailRenderProfile(rail:SkateRail,support:(p:Point)=>number){
 const log=rail.id==="park-flat-bar"||rail.id.startsWith("root-")||rail.id.startsWith("canyon-root-");
 const a={...rail.a,y:support(rail.a)+rail.lift},b={...rail.b,y:support(rail.b)+railLiftAt(rail,1)};
 const offset=log?.1:.058;
 return {id:rail.id,kind:log?"log" as const:"hybrid" as const,
  beam:{a,b,radius:log?.14:.085},
  cap:{a:{...a,y:a.y+offset},b:{...b,y:b.y+offset},radius:.023}};
}
/** Conservative vertical section envelope for a circular cylinder, away
 * from its end caps. Slope increases the vertical section radius. */
export function cylinderTopBound(c:RailCylinder,t:number){
 const length=Math.hypot(c.b.x-c.a.x,c.b.z-c.a.z);
 if(length<=1e-8)throw new RangeError("Degenerate rail");
 const dy=c.b.y-c.a.y,f=Math.max(0,Math.min(1,t));
 return c.a.y+dy*f+c.radius*Math.hypot(length,dy)/length;
}
/** Necessary (not sufficient) lateral room for a parallel deck-edge grind.
 * Wheel and beam must be disjoint; deck must still reach the centerline.
 * Broad timber rails cannot inherit the narrow laboratory's 50-50 rule. */
export function parallelGrindClearance(radius:number,scale=NATIVE_SCOOTER_WORLD_SCALE){
 const minOffset=radius+SCOOTER.wheelWidth*scale/2;
 const maxOffset=SCOOTER.deckWidth*scale/2;
 return {minOffset,maxOffset,possible:minOffset<maxOffset};
}
