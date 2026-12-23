import type {Course,Rail} from "./geometry";
/** Dedicated metric qualification course, not a replacement for iLand terrain. */
export const HALF_FLAT = 3;
export const RAMP_RADIUS = 3.4;
export const RAMP_ANGLE = 70 * Math.PI / 180;
export const RAMP_RUN = RAMP_RADIUS * Math.sin(RAMP_ANGLE);
export const RAMP_HEIGHT = RAMP_RADIUS * (1 - Math.cos(RAMP_ANGLE));
export const RAILS: readonly Rail[] = [
 {id:"flat",a:{x:-1.15,z:-2.6},b:{x:-1.15,z:2.6},y:.31,friction:.16},
 {id:"low",a:{x:1.2,z:-2.2},b:{x:1.2,z:2.2},y:.19,friction:.13},
 {id:"down",a:{x:2.05,z:-1.8},b:{x:2.05,z:1.8},y:.43,yEnd:.19,friction:.12},
];
export function labHeight(x:number,z:number):number {
 if(Math.abs(z)>6) return 0;
 const d=Math.max(0,Math.abs(x)-HALF_FLAT);
 return d>=RAMP_RUN ? RAMP_HEIGHT : RAMP_RADIUS-Math.sqrt(RAMP_RADIUS**2-d**2);
}
export const LAB_COURSE: Course = {height:labHeight, rails:RAILS,limit:9,
 allowsMove:(_from,to)=>!(Math.abs(to.z)>5.75&&Math.abs(to.x)>3),
};
