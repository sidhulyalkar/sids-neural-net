import {terrainHeight,type Point} from './model';
/** 3.35 m / 11 ft tall, separate from the small spine and hollow log. */
export const GROVE_HALFPIPE={center:{x:-27.25,z:48},height:3.35,baseY:1.35,
 flatHalf:1.9,halfWidth:2.8,deck:1.05,angle:80*Math.PI/180,apron:2.1} as const;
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
 if(x>HALFPIPE_EDGE+1e-5)return null;
 if(z<=GROVE_HALFPIPE.halfWidth+1e-5)return GROVE_HALFPIPE.baseY+halfpipeProfile(x);
 // Two open flat-bottom entrances meet the beach continuously. Tall side
 // walls have no invisible exterior sloped collision ramp.
 if(x>GROVE_HALFPIPE.flatHalf+1e-5||z>GROVE_HALFPIPE.halfWidth+GROVE_HALFPIPE.apron+1e-5)return null;
 const t=Math.min(1,(z-GROVE_HALFPIPE.halfWidth)/GROVE_HALFPIPE.apron);
 const blend=t*t*(3-2*t);
 return GROVE_HALFPIPE.baseY*(1-blend)+terrainHeight(p.x,p.z)*blend;
}
export function groveHalfpipeClearance(p:Point){
 return Math.abs(p.x-GROVE_HALFPIPE.center.x)<HALFPIPE_EDGE+1.3 &&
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
