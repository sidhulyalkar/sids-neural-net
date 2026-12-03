/** Metric reference geometry. Wheelbase and headset angle are provisional. */
export const SCOOTER = Object.freeze({
  wheelRadius: .06, wheelWidth: .026, wheelbase: .57,
  deckLength: .495, deckWidth: .127, deckBottom: .035, deckTop: .065,
  barWidth: .56, barHeight: .865, mass: 3.36,
  headsetY: .16, headsetZ: .205, headsetTilt: 14 * Math.PI / 180,
});
/** Native island avatar uses authored world units, not calibrated meters.
 * Apply uniformly to geometry, terrain sampling and world-space handoff. */
export const NATIVE_SCOOTER_WORLD_SCALE=1.45;
export const GRAVITY = 9.81;
export const TICK = 1 / 120;
export const TAU = 2 * Math.PI;
export const clamp = (v:number, lo:number, hi:number) => Math.max(lo, Math.min(hi,v));
export const wrap = (v:number) => Math.atan2(Math.sin(v),Math.cos(v));
export type Point = {x:number;z:number};
export type Rail = {id:string; a:Point; b:Point; y:number; yEnd?:number; friction:number; contact?:"coping"; endMargin?:number};
export function railHeight(rail:Rail,fraction:number){return rail.y+((rail.yEnd??rail.y)-rail.y)*clamp(fraction,0,1);}
export type Course = {height:(x:number,z:number)=>number; rails:readonly Rail[]; limit:number;
  allowsMove?:(from:Point,to:Point,y:number,airborne:boolean)=>boolean;
};
