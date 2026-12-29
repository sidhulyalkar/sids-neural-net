import {createIslandScooterCourse} from "./islandCourse";
import {NATIVE_SCOOTER_WORLD_SCALE as SCALE} from "./geometry";
import {ScooterSimulation,neutral,type Input,type Ride,type Trick} from "./simulation";
import type {Point,Obstacle} from "../model";
export type ScooterOwnership={requested:boolean;entered:boolean;paused:boolean;dry:boolean;surface:boolean;free:boolean;airborne:boolean};
export function canOwnScooter(s:ScooterOwnership,alreadyMounted=false){
 return s.requested&&s.entered&&!s.paused&&s.dry&&s.surface&&s.free&&(!s.airborne||alreadyMounted);
}
export function scooterWorldPosition(s:Pick<Ride,'x'|'y'|'z'>,scale=SCALE){return {x:s.x*scale,y:s.y*scale,z:s.z*scale};}
export function scooterHandoff(s:Ride,scale=1){
 const speed=s.phase==="air"?Math.hypot(s.vx,s.vz):Math.abs(s.speed);
 const rail=s.phase==="grind"?s.rail:null;
 const length=rail?Math.hypot(rail.b.x-rail.a.x,rail.b.z-rail.a.z):0;
 const heading=rail&&length>0?{x:(rail.b.x-rail.a.x)*s.railDir/length,z:(rail.b.z-rail.a.z)*s.railDir/length}:s.phase==="air"&&speed>.001?{x:s.vx/speed,z:s.vz/speed}:{x:Math.sin(s.yaw)*(s.speed<0?-1:1),z:Math.cos(s.yaw)*(s.speed<0?-1:1)};
 return {airborne:s.phase==="air",speed:speed*scale,heading,verticalSpeed:s.phase==="air"?s.vy*scale:0};
}
/** Owns a single continuous ride; no teleport, no legacy locomotion integration. */
export class NativeScooter{
 readonly simulation:ScooterSimulation;
 private hop=false;
 private kick=false;
 private trick:Trick|null=null;
 private nearby:Obstacle[]=[];
 private anchor:Point|null=null;
 constructor(point:Point,heading:Point,private readonly obstacles:Obstacle[]){
  this.refresh(point);
  const course=createIslandScooterCourse({x:0,z:0},{scale:SCALE,limit:200/SCALE,obstacles:this.nearby,coping:true});
  this.simulation=new ScooterSimulation(course,point.x/SCALE,point.z/SCALE,Math.atan2(heading.x,heading.z));
 }
 private refresh(point:Point){
  if(this.anchor&&Math.hypot(point.x-this.anchor.x,point.z-this.anchor.z)<2)return;
  this.anchor={...point};this.nearby.length=0;
  for(const o of this.obstacles)if(Math.hypot(o.x-point.x,o.z-point.z)<12+o.radius)this.nearby.push(o);
 }
 queueKick(){this.kick=true;}
 queueHop(){this.hop=true;}
 queueTrick(trick:Trick){this.trick=trick;}
 cancelInput(){this.kick=false;this.hop=false;this.trick=null;this.simulation.clearInput();}
 step(dt:number,input:Partial<Input>):Ride{
  this.refresh(scooterWorldPosition(this.simulation.state));
  const next=this.simulation.advance(dt,{...neutral,...input,kickPressed:this.kick,hop:this.hop,trick:this.trick});
  this.kick=false;this.hop=false;this.trick=null;return next;
 }
}
