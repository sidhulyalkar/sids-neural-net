import {railLiftAt,type SkateRail} from "../skatepark";
import {GROVE_HALFPIPE as H,HALFPIPE_LIP} from "../groveHalfpipe";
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

/** Shared with the actual waterfront renderer. Straight horizontal coping,
 * unlike timber caps, has a known exposed metal top and finite end guards. */
export function halfpipeCopingProfiles(){
 return ([-1,1] as const).map(side=>{
  const x=H.center.x+side*HALFPIPE_LIP,y=H.baseY+H.height+.055;
  return {id:`halfpipe-coping-${side}`,a:{x,y,z:H.center.z-H.halfWidth},b:{x,y,z:H.center.z+H.halfWidth},radius:.055};
 });
}
export function halfpipeScooterRails(origin:Point,scale:number){
 return halfpipeCopingProfiles().map(c=>({
  id:c.id,a:{x:(c.a.x-origin.x)/scale,z:(c.a.z-origin.z)/scale},
  b:{x:(c.b.x-origin.x)/scale,z:(c.b.z-origin.z)/scale},
  y:(c.a.y+c.radius)/scale,friction:.14,contact:"coping" as const,endMargin:.95/scale,
 }));
}
