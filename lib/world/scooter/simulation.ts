import {SCOOTER as G, GRAVITY as g,TICK,TAU,clamp,wrap,type Course,type Rail} from "./geometry";
export type Phase="ground"|"air"|"grind"|"recover";
export type Trick="whip"|"heel"|"bar";
export type Input={kick:boolean;brake:boolean;steer:number;pump:boolean;preload?:boolean;hop:boolean;grind:boolean;trick:Trick|null};
export const neutral:Input={kick:false,brake:false,steer:0,pump:false,hop:false,grind:false,trick:null};
export type Contact={y:number;pitch:number;gradient:number};
export type Ride={
 x:number;y:number;z:number;yaw:number;pitch:number;lean:number;steer:number;
 speed:number;vx:number;vy:number;vz:number;phase:Phase;wheel:number;kickPhase:number;
 crouch:number;deck:number;bar:number;spin:number;trick:Trick|null;trickTime:number;
 rail:Rail|null;railT:number;railDir:number;grindStyle:"50-50"|"boardslide"|null;
 recovery:number;grindCredit:number;score:number;message:string;tick:number;
};
export function contact(course:Course,x:number,z:number,yaw:number):Contact{
 const dx=Math.sin(yaw),dz=Math.cos(yaw),h=G.wheelbase/2;
 // Iterate horizontal projection of the rigid wheelbase onto the local incline.
 let pitch=0, front=0,rear=0;
 for(let i=0;i<5;i++){
  const d=h*Math.cos(pitch);
  front=course.height(x+dx*d,z+dz*d);rear=course.height(x-dx*d,z-dz*d);
  pitch=Math.atan2(front-rear,Math.max(.015,2*d));
 }
 return {y:(front+rear)/2+G.wheelRadius*(1-Math.cos(pitch)),pitch,gradient:Math.sin(pitch)};
}
export function createRide(course:Course,x=0,z=-4,yaw=0):Ride{
 const c=contact(course,x,z,yaw);
 return {x,y:c.y,z,yaw,pitch:c.pitch,lean:0,steer:0,speed:0,vx:0,vy:0,vz:0,phase:"ground",wheel:0,kickPhase:0,crouch:0,deck:0,bar:0,spin:0,trick:null,trickTime:0,rail:null,railT:0,railDir:1,grindStyle:null,recovery:0,grindCredit:0,score:0,message:"Ready",tick:0};
}
const approach=(a:number,b:number,k:number)=>a+(b-a)*Math.min(1,k*TICK);
function resetArticulation(s:Ride){s.deck=0;s.bar=0;s.spin=0;s.trick=null;s.trickTime=0;}
function launch(s:Ride,impulse:number){
 const horizontal=s.speed*Math.cos(s.pitch);
 s.vx=Math.sin(s.yaw)*horizontal;s.vz=Math.cos(s.yaw)*horizontal;
 s.vy=s.speed*Math.sin(s.pitch)+impulse;s.phase="air";s.rail=null;s.grindStyle=null;
 resetArticulation(s);s.message="Airborne";
}
function railProjection(r:Rail,x:number,z:number){
 const dx=r.b.x-r.a.x,dz=r.b.z-r.a.z,len=Math.hypot(dx,dz);
 if(len<.01)return null;
 const tx=dx/len,tz=dz/len,t=(x-r.a.x)*tx+(z-r.a.z)*tz;
 return {tx,tz,len,t,d:(x-r.a.x)*tz-(z-r.a.z)*tx};
}
function capture(s:Ride,course:Course,prev:Readonly<Ride>){
 if(s.vy>=0||Math.abs(s.pitch)>.45||s.trick!==null||Math.abs(s.deck)>.12||Math.abs(s.bar)>.12)return false;
 const oldY=prev.y+G.deckBottom,newY=s.y+G.deckBottom;
 for(const rail of course.rails){
  if(oldY<rail.y||newY>rail.y||oldY===newY)continue;
  const f=clamp((oldY-rail.y)/(oldY-newY),0,1);
  const x=prev.x+(s.x-prev.x)*f,z=prev.z+(s.z-prev.z)*f;
  const p=railProjection(rail,x,z);
  if(!p||p.t<.12||p.t>p.len-.12||Math.abs(p.d)>.075)continue;
  const along=s.vx*p.tx+s.vz*p.tz;
  if(Math.abs(along)<1.1)continue;
  const heading=Math.atan2(p.tx,p.tz),delta=wrap(s.yaw-heading);
  const parallel=Math.min(Math.abs(delta),Math.abs(Math.PI-Math.abs(delta)));
  const cross=Math.abs(Math.abs(delta)-Math.PI/2);
  if(parallel>.26&&cross>.26)continue;
  // A longitudinal grind rides the deck edge, not the wheel track. The lab
  // rail radius is .022 m; allow a little clearance for .026 m wide wheels.
  if(parallel<=.26&&(Math.abs(p.d)<.038||Math.abs(p.d)>.060))continue;
  const offset=parallel<=.26?Math.sign(p.d)*.048:0;
  s.phase="grind";s.rail=rail;s.railT=p.t;s.railDir=Math.sign(along);
  s.grindStyle=parallel<=.26?"50-50":"boardslide";s.speed=Math.abs(along);
  s.x=rail.a.x+p.t*p.tx+offset*p.tz;s.z=rail.a.z+p.t*p.tz-offset*p.tx;s.y=rail.y-G.deckBottom;
  s.pitch=0;s.vy=0;s.grindCredit=100;s.message=s.grindStyle;return true;
 }
 return false;
}
function land(s:Ride,c:Contact){
 const err=Math.abs(wrap(s.spin));
 const half=Math.abs(err-Math.PI);
 const horizontal=Math.hypot(s.vx,s.vz);
 const lateral=s.vx*Math.cos(s.yaw)-s.vz*Math.sin(s.yaw);
 const bodyOK=horizontal>.5?Math.abs(lateral)/horizontal<.36:Math.min(err,half)<.38;
 const complete=s.trick===null||s.trickTime>=.999;
 const valid=bodyOK&&complete&&Math.abs(s.pitch-c.pitch)<.7;
 const landedTrick=s.trick;
 const degrees=Math.min(err,half)<.38?Math.round(Math.abs(s.spin)/Math.PI)*180:0;
 const forward=s.vx*Math.sin(s.yaw)+s.vz*Math.cos(s.yaw);
 s.y=c.y;s.pitch=c.pitch;s.vy=0;s.lean=0;
 s.speed=forward*(valid?.91:.25);
 if(valid){
  s.phase="ground";
  s.message=[degrees?degrees+"°":"",landedTrick==="whip"?"Tailwhip":landedTrick==="heel"?"Heelwhip":landedTrick==="bar"?"Barspin":""].filter(Boolean).join(" + ")||"Clean landing";
  s.score+=(landedTrick?250:0)+degrees+s.grindCredit;
 }else{s.phase="recover";s.recovery=.45;s.message="Bail · reset stance";}
 s.grindCredit=0;resetArticulation(s);
}
/** One deterministic tick. Angles use +Z forward, +Y up. All tuning values are provisional. */
export function step(s:Ride,input:Input,course:Course):Ride{
 const n={...s,tick:s.tick+1};
 const steer=clamp(Number.isFinite(input.steer)?input.steer:0,-1,1);
 n.crouch=approach(s.crouch,input.pump||input.preload||input.hop?.8:s.phase==="air"?.55:0,12);
 if(n.phase==="recover"){
  n.recovery-=TICK;n.speed=0;if(n.recovery<=0)n.phase="ground";return n;
 }
 if(n.phase==="grind"&&n.rail){
  const r=n.rail,p=railProjection(r,n.x,n.z);
  if(!p){n.phase="recover";n.rail=null;n.recovery=.4;return n;}
  n.speed=Math.max(0,n.speed-r.friction*g*TICK);
  n.railT+=n.speed*TICK*n.railDir;
  n.railT=clamp(n.railT,0,p.len);
  const offset=n.grindStyle==="50-50"?Math.sign(p.d)*.048:0;
  n.x=r.a.x+n.railT*p.tx+offset*p.tz;n.z=r.a.z+n.railT*p.tz-offset*p.tx;
  n.lean=approach(n.lean,steer*.17,9);
  if(input.hop||n.railT===0||n.railT===p.len||n.speed<.25){
   n.vx=p.tx*n.speed*n.railDir;n.vz=p.tz*n.speed*n.railDir;n.vy=input.hop?2.7:0;
   n.phase="air";n.rail=null;n.grindStyle=null;n.message="Grind exit";resetArticulation(n);
  }
  return n;
 }
 if(n.phase==="ground"){
  const c=contact(course,n.x,n.z,n.yaw);
  n.steer=approach(n.steer,steer*Math.min(.5,2.4/Math.max(2,Math.abs(n.speed))**2),10);
  const yawRate=clamp(n.speed*Math.tan(n.steer)/G.wheelbase,-2.8,2.8);
  n.yaw+=yawRate*TICK;
  n.lean=approach(n.lean,clamp(-Math.atan(n.speed*yawRate/g),-.55,.55),8);
  n.kickPhase=(n.kickPhase+(input.kick?1.8:0)*TICK)%1;
  const kick=input.kick&&n.kickPhase<.47&&n.speed<6.5?4.0*Math.sin(Math.PI*n.kickPhase/.47):0;
  const pump=input.pump&&Math.abs(c.pitch)>.12&&n.speed*c.gradient>0?.9:0;
  const force=kick-g*c.gradient+Math.sign(n.speed)*pump;
  let v=n.speed+force*TICK;
  const resistance=(.22+.035*v*v+(input.brake?5.8:0))*TICK;
  v=Math.sign(v)*Math.max(0,Math.abs(v)-resistance);n.speed=clamp(v,-9,11);
  if(input.hop){launch(n,3.15);return n;}
  const oldX=n.x,oldZ=n.z,dx=Math.sin(n.yaw)*n.speed*Math.cos(c.pitch)*TICK,dz=Math.cos(n.yaw)*n.speed*Math.cos(c.pitch)*TICK;
  n.x+=dx;n.z+=dz;
  if(Math.abs(n.x)>course.limit||Math.abs(n.z)>course.limit||Math.abs(n.z)>5.75&&Math.abs(n.x)>3){
   n.x=oldX;n.z=oldZ;n.speed=0;n.message="Course edge";return n;
  }
  const next=contact(course,n.x,n.z,n.yaw);
  // No ground-following across a sharp drop. Release with the incoming tangent.
  const tangentY=c.y+n.speed*Math.sin(c.pitch)*TICK;
  if(tangentY-next.y>.012&&Math.abs(n.speed)>1.8){
   n.x=oldX;n.z=oldZ;n.y=c.y;n.pitch=c.pitch;launch(n,0);return n;
  }
  n.y=next.y;n.pitch=next.pitch;n.wheel+=n.speed*TICK/G.wheelRadius;
  return n;
 }
 // Airborne translation is independent of trick orientation.
 n.vy-=g*TICK;n.x+=n.vx*TICK;n.z+=n.vz*TICK;n.y+=s.vy*TICK-.5*g*TICK*TICK;
 const turn=steer*4.9*TICK;n.yaw+=turn;n.spin+=turn;
 n.lean=approach(n.lean,0,7);n.steer=approach(n.steer,0,10);
 const target=contact(course,n.x,n.z,n.yaw);
 n.pitch=approach(n.pitch,clamp(Math.atan2(n.vy,Math.max(.5,Math.hypot(n.vx,n.vz)))*.45,-.45,.45),5);
 if(input.trick&&!n.trick){n.trick=input.trick;n.trickTime=0;}
 if(n.trick){
  const duration=n.trick==="bar"?.43:.55;
  n.trickTime=Math.min(1,n.trickTime+TICK/duration);
  const t=n.trickTime,angle=TAU*t*t*(3-2*t);
  n.deck=n.trick==="whip"?angle:n.trick==="heel"?-angle:0;
  n.bar=n.trick==="bar"?angle:0;
 }
 if(input.grind&&capture(n,course,s))return n;
 if(Math.abs(n.x)>course.limit||Math.abs(n.z)>course.limit){
  n.x=clamp(n.x,-course.limit,course.limit);n.z=clamp(n.z,-course.limit,course.limit);
  n.vx=0;n.vz=0;
 }
 if(n.vy<=0&&n.y<=target.y)land(n,target);
 return n;
}
/** Frame accumulator, edge-triggered input survives render frames with no fixed tick. */
export class ScooterSimulation{
 state:Ride;
 private remainder=0;
 private pendingHop=false;
 private pendingTrick:Trick|null=null;
 constructor(readonly course:Course,x=0,z=-4,yaw=0){this.state=createRide(course,x,z,yaw);}
 reset(){this.state=createRide(this.course);this.remainder=0;this.pendingHop=false;this.pendingTrick=null;}
 clearInput(){this.pendingHop=false;this.pendingTrick=null;}
 advance(seconds:number,input:Input){
  this.pendingHop ||= input.hop;this.pendingTrick=input.trick??this.pendingTrick;
  this.remainder+=clamp(Number.isFinite(seconds)?seconds:0,0,.1);
  while(this.remainder+1e-10>=TICK){
   this.state=step(this.state,{...input,hop:this.pendingHop,trick:this.pendingTrick},this.course);
   this.pendingHop=false;this.pendingTrick=null;this.remainder-=TICK;
  }
  return this.state;
 }
}
