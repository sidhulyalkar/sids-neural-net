import {beachSurfaceHeight} from "./beachSurface";
import {terrainHeight,type Point} from './model';
/** Clearing southwest of the hollow log; long crest runs across both transitions. */
export const GROVE_SPINE={center:{x:-10,z:63.5},halfWidth:2.6,halfRun:3.6,height:1.65} as const;
export function groveSpineSurface(p:Point):number|null {
 const x=Math.abs(p.x-GROVE_SPINE.center.x),z=Math.abs(p.z-GROVE_SPINE.center.z);
 if(x>GROVE_SPINE.halfWidth+1e-8||z>GROVE_SPINE.halfRun+1e-8)return null;
 // Quadratic quarter transitions: zero slope at both ground entries.
 const run=Math.max(0,1-z/GROVE_SPINE.halfRun);
 const edge=Math.max(0,Math.min(1,(GROVE_SPINE.halfWidth-x)/.5));
 const taper=edge*edge*(3-2*edge);
 return (beachSurfaceHeight(p)??terrainHeight(p.x,p.z))+GROVE_SPINE.height*run*run*taper;
}

export function groveSpineClearance(p:Point){
 return Math.abs(p.x-GROVE_SPINE.center.x)<GROVE_SPINE.halfWidth+2 &&
  Math.abs(p.z-GROVE_SPINE.center.z)<GROVE_SPINE.halfRun+4;
}
