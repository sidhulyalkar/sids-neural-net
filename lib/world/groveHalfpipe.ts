import {terrainHeight,type Point} from './model';
/** 3.35 m / 11 ft tall, separate from the small spine and hollow log. */
export const GROVE_HALFPIPE={center:{x:-36,z:48},height:3.35,baseY:1.35,
 flatHalf:1.9,halfWidth:8.4,deck:1.05,angle:80*Math.PI/180,apron:2.1,accessLength:6,accessHalfWidth:1.8} as const;
export const HALFPIPE_RADIUS=GROVE_HALFPIPE.height/(1-Math.cos(GROVE_HALFPIPE.angle));
export const HALFPIPE_RUN=HALFPIPE_RADIUS*Math.sin(GROVE_HALFPIPE.angle);
export const HALFPIPE_LIP=GROVE_HALFPIPE.flatHalf+HALFPIPE_RUN;
export const HALFPIPE_EDGE=HALFPIPE_LIP+GROVE_HALFPIPE.deck;
export function halfpipeProfile(x:number){
 const u=Math.max(0,Math.abs(x)-GROVE_HALFPIPE.flatHalf);
 if(u>=HALFPIPE_RUN)return GROVE_HALFPIPE.height;
 return HALFPIPE_RADIUS-Math.sqrt(Math.max(0,HALFPIPE_RADIUS**2-u*u));
}
export function groveHalfpipeSurface(p:Point):number|null{
 const x=Math.abs(p.x-GROVE_HALFPIPE.center.x),z=Math.abs(p.z-GROVE_HALFPIPE.center.z);
 // A landward access ramp reaches the east deck through a guard opening.
 const signedX=p.x-GROVE_HALFPIPE.center.x;
 if(signedX>HALFPIPE_EDGE&&signedX<=HALFPIPE_EDGE+GROVE_HALFPIPE.accessLength+1e-5&&z<=GROVE_HALFPIPE.accessHalfWidth+1e-5){
  const t=Math.min(1,(signedX-HALFPIPE_EDGE)/GROVE_HALFPIPE.accessLength),blend=t*t*(3-2*t);
  const landing=terrainHeight(GROVE_HALFPIPE.center.x+HALFPIPE_EDGE+GROVE_HALFPIPE.accessLength,p.z);
  return (GROVE_HALFPIPE.baseY+GROVE_HALFPIPE.height)*(1-blend)+landing*blend;
 }
 if(x>HALFPIPE_EDGE+1e-5||z>GROVE_HALFPIPE.halfWidth+1e-5)return null;
 return GROVE_HALFPIPE.baseY+halfpipeProfile(x);
}
export function groveHalfpipeClearance(p:Point){
 return groveHalfpipeSurface(p)!==null||Math.abs(p.x-GROVE_HALFPIPE.center.x)<HALFPIPE_EDGE+1.3 &&
  Math.abs(p.z-GROVE_HALFPIPE.center.z)<GROVE_HALFPIPE.halfWidth+GROVE_HALFPIPE.apron+1;
}

export function halfpipeTravelScale(p:Point,heading:Point){
 const x=p.x-GROVE_HALFPIPE.center.x;
 if(Math.abs(p.z-GROVE_HALFPIPE.center.z)>GROVE_HALFPIPE.halfWidth||Math.abs(x)>=HALFPIPE_LIP)return 1;
 const u=Math.max(0,Math.abs(x)-GROVE_HALFPIPE.flatHalf);
 const grade=u/Math.sqrt(Math.max(.001,HALFPIPE_RADIUS**2-u*u));
 return 1/Math.sqrt(1+(grade*heading.x)**2);
}
export function halfpipeRollback(p:Point,heading:Point,speed:number,pushing:boolean):Point{
 const x=p.x-GROVE_HALFPIPE.center.x;
 if(pushing||speed>.6||Math.abs(p.z-GROVE_HALFPIPE.center.z)>GROVE_HALFPIPE.halfWidth||
  Math.abs(x)<GROVE_HALFPIPE.flatHalf+.25||Math.abs(x)>=HALFPIPE_LIP||x*heading.x<=0)return heading;
 return {x:-heading.x,z:heading.z};
}

/** Only the real surface, not the landscaping reservation, grants contact. */
export function onGroveHalfpipe(p:Point){return groveHalfpipeSurface(p)!==null;}

export type HalfpipeStall={side:1|-1;point:Point;kind:"tail"|"nose"};
/** Swept rider envelope: open flat entrances, solid elevated end fascia and
 * deck guards. Never infer a steep slope by sampling beyond an open edge. */
export function constrainHalfpipeMove(from:Point,to:Point,riderY:number){
 const H=GROVE_HALFPIPE,margin=.72;
 const p={...to},fx=from.x-H.center.x,fz=from.z-H.center.z;
 const on=groveHalfpipeSurface(from)!==null;
 if(on&&(!Number.isFinite(riderY)||riderY<H.baseY+H.height+1.1)){
  if(fx>HALFPIPE_EDGE)p.z=H.center.z+Math.max(-H.accessHalfWidth+.35,Math.min(H.accessHalfWidth-.35,p.z-H.center.z));
  if(fx<=HALFPIPE_EDGE)
   p.z=H.center.z+Math.max(-H.halfWidth+margin,Math.min(H.halfWidth-margin,p.z-H.center.z));
  // Guardrails stop the rider envelope while below their top. Air above
  // the guard remains free; there is no invisible ceiling over the ramp.
  if(!Number.isFinite(riderY)||riderY<H.baseY+H.height+1.1)
   if(!(fx>0&&Math.abs(fz)<H.accessHalfWidth-.3&&Math.abs(to.z-H.center.z)<H.accessHalfWidth-.3))p.x=H.center.x+Math.max(-HALFPIPE_EDGE+margin,Math.min(HALFPIPE_EDGE-margin,p.x-H.center.x));
 }else if(Math.abs(to.x-H.center.x)>H.flatHalf&&
   Math.abs(to.x-H.center.x)<HALFPIPE_EDGE+margin&&
   Math.abs(to.z-H.center.z)<H.halfWidth+margin&&
   riderY<H.baseY+halfpipeProfile(to.x-H.center.x)-.4){
  // Approach the tall fascia from outside: slide along it, never snap onto it.
  if(Math.abs(fz)>=H.halfWidth)p.z=H.center.z+Math.sign(fz)*(H.halfWidth+margin);
  else if(Math.abs(fx)>=HALFPIPE_EDGE)p.x=H.center.x+Math.sign(fx)*(HALFPIPE_EDGE+margin);
 }
 return p;
}
export function captureHalfpipeStall(from:Point,to:Point,heading:Point):HalfpipeStall|null{
 const H=GROVE_HALFPIPE,side=(to.x>=H.center.x?1:-1) as 1|-1;
 if(Math.abs(to.z-H.center.z)>H.halfWidth-.72||side*heading.x<.65||
  side*(from.x-H.center.x)>=HALFPIPE_LIP-.12||side*(to.x-H.center.x)<HALFPIPE_LIP-.12)return null;
 return {side,kind:"tail",point:{x:H.center.x+side*(HALFPIPE_LIP+.28),z:to.z}};
}
export function releaseHalfpipeStall(stall:HalfpipeStall){
 return {point:{...stall.point},heading:{x:-stall.side,z:0},speed:3.8,verticalSpeed:2.8};
}

/** Fixed rider clearance at coping ends, independent of rail length. */
export const HALFPIPE_GRIND_END_MARGIN=.78/(2*GROVE_HALFPIPE.halfWidth);
