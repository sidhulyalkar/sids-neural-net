import {SCOOTER as G, GRAVITY as g,TICK,TAU,clamp,wrap,railHeight,type Course,type Rail} from "./geometry";
export type Phase="ground"|"air"|"grind"|"recover";
export type Trick="whip"|"heel"|"bar";
export type Input={kick:boolean;kickPressed?:boolean;brake:boolean;steer:number;pump:boolean;preload?:boolean;hop:boolean;grind:boolean;trick:Trick|null};
export const neutral:Input={kick:false,brake:false,steer:0,pump:false,hop:false,grind:false,trick:null};
export type Contact={y:number;pitch:number;gradient:number;frontError:number;rearError:number};
export type Ride={
 x:number;y:number;z:number;yaw:number;pitch:number;lean:number;steer:number;
 speed:number;vx:number;vy:number;vz:number;phase:Phase;wheel:number;kickPhase:number;pushActive:boolean;pushQueued:boolean;
 crouch:number;pumpCharge:number;pumpEnergy:number;deck:number;bar:number;spin:number;trick:Trick|null;trickTime:number; combo:readonly Trick[];
 rail:Rail|null;railT:number;railDir:number;grindStyle:"50-50"|"boardslide"|null;
 recovery:number;balance:number;grindCredit:number;score:number;message:string;tick:number;
};
/** Vertical support of a wheel circle against the height field in its rolling plane.
 * Sampling includes the actual circle surface, not merely the terrain under its axle.
 * The height field still cannot represent overhangs or finite-width wheel sidewalls. */
const wheelSamples=Array.from({length:17},(_,i)=>{const a=(i-8)*Math.PI/16;return [G.wheelRadius*Math.sin(a),G.wheelRadius*Math.cos(a)] as const;});
function wheelSupport(course:Course,x:number,z:number,dx:number,dz:number){
 let top=-Infinity;
 for(const [offset,rise] of wheelSamples){
  top=Math.max(top,course.height(x+dx*offset,z+dz*offset)+rise);
 }
 return top;
}
export function contact(course:Course,x:number,z:number,yaw:number):Contact{
 const dx=Math.sin(yaw),dz=Math.cos(yaw),h=G.wheelbase/2,r=G.wheelRadius;
 let lo=-1.48,hi=1.48,pitch=0,front=0,rear=0;
 const sample=(angle:number)=>{
  const c=Math.cos(angle),s=Math.sin(angle),shift=-r*s;
  front=wheelSupport(course,x+dx*(shift+h*c),z+dz*(shift+h*c),dx,dz);
  rear=wheelSupport(course,x+dx*(shift-h*c),z+dz*(shift-h*c),dx,dz);
  return front-rear-2*h*s;
 };
 // On flat ground or symmetric transitions, avoid the iterative solve.
 const initial=sample(0);
 if(Math.abs(initial)>1e-7){
  const estimate=Math.atan2(initial,2*h);
  let prevAngle=0,prevResidual=initial,angle=estimate,residual=sample(angle);
  // Smooth inclines converge quickly with a secant correction. Accept only
  // a residual-verified solution within the original pitch envelope; sharp
  // transitions or ill-conditioned derivatives retain the original bisection.
  for(let i=0;i<3&&Math.abs(residual)>1e-7;i++){
   const denominator=residual-prevResidual;
   if(Math.abs(denominator)<1e-10)break;
   const candidate=angle-residual*(angle-prevAngle)/denominator;
   if(!Number.isFinite(candidate)||candidate<=lo||candidate>=hi||Math.abs(candidate-angle)>.35)break;
   prevAngle=angle;prevResidual=residual;angle=candidate;residual=sample(angle);
  }
  if(Math.abs(residual)<=1e-7){pitch=angle;}else{
   for(let i=0;i<14;i++){
    pitch=(lo+hi)/2;
    if(sample(pitch)>0)lo=pitch;else hi=pitch;
   }
   pitch=(lo+hi)/2;sample(pitch);
  }
 }
 const f=front-r*Math.cos(pitch)-h*Math.sin(pitch);
 const b=rear-r*Math.cos(pitch)+h*Math.sin(pitch);
 const y=Math.max(f,b);
 return {y,pitch,gradient:Math.sin(pitch),frontError:y-f,rearError:y-b};
}
export function createRide(course:Course,x=0,z=-4,yaw=0):Ride{
 const c=contact(course,x,z,yaw);
 return {x,y:c.y,z,yaw,pitch:c.pitch,lean:0,steer:0,speed:0,vx:0,vy:0,vz:0,phase:"ground",wheel:0,kickPhase:0,pushActive:false,pushQueued:false,crouch:0,pumpCharge:0,pumpEnergy:0,deck:0,bar:0,spin:0,trick:null,trickTime:0,combo:[],rail:null,railT:0,railDir:1,grindStyle:null,recovery:0,balance:0,grindCredit:0,score:0,message:"Ready",tick:0};
}
const approach=(a:number,b:number,k:number)=>a+(b-a)*Math.min(1,k*TICK);
function resetArticulation(s:Ride){s.deck=0;s.bar=0;s.spin=0;s.trick=null;s.trickTime=0;s.combo=[];}
function launch(s:Ride,impulse:number){
 const horizontal=s.speed*Math.cos(s.pitch);
 s.vx=Math.sin(s.yaw)*horizontal;s.vz=Math.cos(s.yaw)*horizontal;
 s.vy=s.speed*Math.sin(s.pitch)+impulse;s.phase="air";s.rail=null;s.grindStyle=null;
 s.pushActive=false;s.pushQueued=false;s.kickPhase=0;s.pumpCharge=0;resetArticulation(s);s.message="Airborne";
}
function railProjection(r:Rail,x:number,z:number){
 const dx=r.b.x-r.a.x,dz=r.b.z-r.a.z,len=Math.hypot(dx,dz);
 if(len<.01)return null;
 const tx=dx/len,tz=dz/len,t=(x-r.a.x)*tx+(z-r.a.z)*tz;
 return {tx,tz,len,t,d:(x-r.a.x)*tz-(z-r.a.z)*tx};
}
/** Check both level rolling circles against authored support, not just the deck center. */
function clearCopingWheels(course:Course,x:number,z:number,y:number,yaw:number){
 const dx=Math.sin(yaw),dz=Math.cos(yaw),h=G.wheelbase/2;
 return [-1,1].every(side=>wheelSupport(course,x+side*h*dx,z+side*h*dz,dx,dz)<=y+G.wheelRadius-.002);
}
function capture(s:Ride,course:Course,prev:Readonly<Ride>){
 if(s.vy>=0||Math.abs(s.pitch)>.45||s.trick!==null||Math.abs(s.deck)>.12||Math.abs(s.bar)>.12||s.combo.length>0)return false;
 const oldY=prev.y+G.deckBottom,newY=s.y+G.deckBottom;
 for(const rail of course.rails){
  const p0=railProjection(rail,prev.x,prev.z),p1=railProjection(rail,s.x,s.z);
  if(!p0||!p1)continue;
  const a=oldY-railHeight(rail,p0.t/p0.len),b=newY-railHeight(rail,p1.t/p1.len);
  if(a<0||b>0||a<=b)continue;
  const f=clamp(a/(a-b),0,1);
  const x=prev.x+(s.x-prev.x)*f,z=prev.z+(s.z-prev.z)*f;
  const p=railProjection(rail,x,z);
  const margin=rail.endMargin??.12;
  if(!p||p.t<margin||p.t>p.len-margin||Math.abs(p.d)>.075)continue;
  const along=s.vx*p.tx+s.vz*p.tz;
  if(Math.abs(along)<1.1)continue;
  const heading=Math.atan2(p.tx,p.tz),delta=wrap(s.yaw-heading);
  const parallel=Math.min(Math.abs(delta),Math.abs(Math.PI-Math.abs(delta)));
  const cross=Math.abs(Math.abs(delta)-Math.PI/2);
  if(parallel>.26&&cross>.26)continue;
  // Exposed coping is deliberately boardslide-only for the initial island release.
  // Tight acquisition limits bound positional and angular correction.
  if(rail.contact==="coping"){
   const yaw=heading+Math.sign(delta||1)*Math.PI/2;
   const rx=rail.a.x+p.t*p.tx,rz=rail.a.z+p.t*p.tz,ry=railHeight(rail,p.t/p.len)-G.deckBottom;
   const lateral=s.vx*p.tz-s.vz*p.tx;
   if(cross>.12||Math.abs(p.d)>.025||Math.hypot(s.x-rx,s.z-rz)>.06||Math.abs(s.pitch)>.12||Math.abs(s.lean)>.08||Math.abs(lateral)>.35*Math.abs(along)||!clearCopingWheels(course,rx,rz,ry,yaw)||course.allowsMove?.(prev,{x:rx,z:rz},ry,true)===false)continue;
   s.yaw=yaw;s.lean=0;s.steer=0;
  }
  // A longitudinal grind rides the deck edge, not the wheel track. The lab
  // rail radius is .022 m; allow a little clearance for .026 m wide wheels.
  if(parallel<=.26&&(Math.abs(p.d)<.038||Math.abs(p.d)>.060))continue;
  const offset=parallel<=.26?Math.sign(p.d)*.048:0;
  s.phase="grind";s.rail=rail;s.railT=p.t;s.railDir=Math.sign(along);
  s.grindStyle=parallel<=.26?"50-50":"boardslide";s.speed=Math.abs(along);
  s.x=rail.a.x+p.t*p.tx+offset*p.tz;s.z=rail.a.z+p.t*p.tz-offset*p.tx;s.y=railHeight(rail,p.t/p.len)-G.deckBottom;
  s.pitch=parallel<=.26?Math.atan2((rail.yEnd??rail.y)-rail.y,p.len)*Math.sign(Math.cos(delta)):0;s.vy=0;s.balance=0;s.grindCredit=100;s.message=s.grindStyle;return true;
 }
 return false;
}
function land(s:Ride,c:Contact){
 const err=Math.abs(wrap(s.spin));
 const half=Math.abs(err-Math.PI);
 const horizontal=Math.hypot(s.vx,s.vz);
 const lateral=s.vx*Math.cos(s.yaw)-s.vz*Math.sin(s.yaw);
 const bodyOK=horizontal>.5?Math.abs(lateral)/horizontal<.36:Math.min(err,half)<.38;
 const complete=s.trick===null;
 const valid=bodyOK&&complete&&Math.abs(s.pitch-c.pitch)<.7;
 const landedTricks=s.combo;
 const degrees=Math.min(err,half)<.38?Math.round(Math.abs(s.spin)/Math.PI)*180:0;
 const forward=s.vx*Math.sin(s.yaw)+s.vz*Math.cos(s.yaw);
 s.y=c.y;s.pitch=c.pitch;s.vy=0;s.lean=0;
 s.speed=forward*(valid?.91:.25);
 if(valid){
  s.phase="ground";
  s.message=[degrees?degrees+"°":"",...landedTricks.map(trick=>trick==="whip"?"Tailwhip":trick==="heel"?"Heelwhip":"Barspin")].filter(Boolean).join(" + ")||"Clean landing";
  s.score+=landedTricks.length*250+degrees+s.grindCredit;
 }else{s.phase="recover";s.recovery=.45;s.message="Bail · reset stance";}
 s.grindCredit=0;resetArticulation(s);
}
/** One deterministic tick. Angles use +Z forward, +Y up. All tuning values are provisional. */
export const PUSH_TUNING=Object.freeze({cadence:1.85,driveEnd:.48,force:13.5,cruiseStart:8.8,driveLimit:10,maxSpeed:13});
export const FLOW_TUNING=Object.freeze({lateralAcceleration:4.8,maxSteer:.55,maxYawRate:2.8,minPumpSpeed:2,chargeSeconds:.28,minCurvature:.08,maxCurvature:.35,maxPumpWork:2.5,maxPumpDelta:.55});
/** Bound steering by lateral acceleration, not a constant yaw sensitivity. */
export function carveLimit(speed:number){const v=Math.abs(speed);return Math.min(FLOW_TUNING.maxSteer,Math.atan(G.wheelbase*FLOW_TUNING.lateralAcceleration/Math.max(1,v*v)));}
/** Positive signed curvature denotes a concave transition in either direction. */
export function pumpRelease(speed:number,charge:number,curvature:number){
 const t=FLOW_TUNING,v=Math.abs(speed);
 if(v<t.minPumpSpeed||charge<.35||curvature<=t.minCurvature)return 0;
 const quality=clamp((curvature-t.minCurvature)/(t.maxCurvature-t.minCurvature),0,1);
 const work=t.maxPumpWork*clamp(charge,0,1)*quality;
 return Math.min(t.maxPumpDelta,Math.max(0,PUSH_TUNING.maxSpeed-v),Math.sqrt(v*v+2*work)-v);
}
export function scooterStance(s:Ride){return s.phase==="ground"?(s.pushActive?"push":"ride"):s.phase;}
export function step(s:Ride,input:Input,course:Course,contactAt:(x:number,z:number,yaw:number)=>Contact=(x,z,yaw)=>contact(course,x,z,yaw)):Ride{
 const n={...s,tick:s.tick+1};
 if(n.phase!=="ground"||input.brake){n.pushActive=false;n.pushQueued=false;n.kickPhase=0;n.pumpCharge=0;}
 const steer=clamp(Number.isFinite(input.steer)?input.steer:0,-1,1);
 n.crouch=approach(s.crouch,input.pump||input.preload||input.hop?.8:s.phase==="air"?.55:0,12);
 if(n.phase==="recover"){
  n.recovery-=TICK;n.speed=0;if(n.recovery<=0){n.phase="ground";n.message="Ready";}return n;
 }
 if(n.phase==="grind"&&n.rail){
  const r=n.rail,p=railProjection(r,n.x,n.z);
  if(!p){n.phase="recover";n.rail=null;n.recovery=.4;return n;}
  const slope=Math.atan2((r.yEnd??r.y)-r.y,p.len);
  n.speed=Math.max(0,n.speed-g*(Math.sin(slope)*n.railDir+r.friction*Math.cos(slope))*TICK);
  n.railT+=n.speed*Math.cos(slope)*TICK*n.railDir;
  const margin=r.endMargin??0;
  n.railT=clamp(n.railT,margin,p.len-margin);
  const offset=n.grindStyle==="50-50"?Math.sign(p.d)*.048:0;
  n.x=r.a.x+n.railT*p.tx+offset*p.tz;n.z=r.a.z+n.railT*p.tz-offset*p.tx;
  n.y=railHeight(r,n.railT/p.len)-G.deckBottom;
  n.balance=clamp(n.balance+(steer*.9-n.balance*.65)*TICK,-1,1);
  n.lean=r.contact==="coping"?0:approach(n.lean,n.balance*.35,9);
  if(r.contact==="coping"&&(!clearCopingWheels(course,n.x,n.z,n.y,n.yaw)||course.allowsMove?.(s,n,n.y,true)===false)){
   n.x=s.x;n.y=s.y;n.z=s.z;n.railT=s.railT;n.grindCredit=0;n.phase="air";n.rail=null;n.grindStyle=null;n.vx=0;n.vz=0;n.vy=0;n.message="Coping clearance lost";return n;
  }
  if(Math.abs(n.balance)>.82){n.grindCredit=0;n.phase="air";n.rail=null;n.grindStyle=null;n.vx=p.tx*n.speed*n.railDir;n.vz=p.tz*n.speed*n.railDir;n.vy=0;n.message="Lost rail balance";return n;}
  if(input.hop||n.railT<=margin||n.railT>=p.len-margin||n.speed<.25){
   n.vx=p.tx*n.speed*Math.cos(slope)*n.railDir;n.vz=p.tz*n.speed*Math.cos(slope)*n.railDir;n.vy=n.speed*Math.sin(slope)*n.railDir+(input.hop?2.7:0);
   n.phase="air";n.rail=null;n.grindStyle=null;n.message="Grind exit";resetArticulation(n);
  }
  return n;
 }
 if(n.phase==="ground"){
  const c=contactAt(n.x,n.z,n.yaw);
  const steerLimit=carveLimit(n.speed);
  n.steer=clamp(approach(n.steer,steer*steerLimit,12),-steerLimit,steerLimit);
  const yawRate=clamp(n.speed*Math.tan(n.steer)/G.wheelbase,-FLOW_TUNING.maxYawRate,FLOW_TUNING.maxYawRate);
  n.yaw+=yawRate*TICK;
  n.lean=approach(n.lean,clamp(-Math.atan(n.speed*yawRate/g),-.55,.55),8);
  const p=PUSH_TUNING;
  if(!input.brake&&!input.hop){
   if(input.kickPressed&&n.speed<p.cruiseStart)n.pushQueued=true;
   if(!n.pushActive&&(input.kick||n.pushQueued)&&n.speed<p.cruiseStart){n.pushActive=true;n.pushQueued=false;n.kickPhase=0;}
  }else{n.pushActive=false;n.pushQueued=false;n.kickPhase=0;}
  if(n.pushActive){n.kickPhase=Math.min(1,n.kickPhase+p.cadence*TICK);if(n.kickPhase>=1){n.pushActive=false;n.kickPhase=0;}}
  if(n.speed>=p.cruiseStart&&!n.pushActive)n.pushQueued=false;
  const kick=n.pushActive&&n.kickPhase<p.driveEnd&&n.speed<p.driveLimit?p.force*Math.sin(Math.PI*n.kickPhase/p.driveEnd)*clamp((p.driveLimit-n.speed)/1.2,0,1):0;
  // Charge while compressing; release once. Holding Shift does not create continuous thrust.
  const pumpEligible=!input.brake&&!input.hop&&!input.kick&&!input.kickPressed&&!n.pushActive&&Math.abs(n.speed)>=FLOW_TUNING.minPumpSpeed;
  const releasedCharge=pumpEligible&&!input.pump?s.pumpCharge:0;
  n.pumpCharge=pumpEligible&&input.pump?clamp(s.pumpCharge+TICK/FLOW_TUNING.chargeSeconds,0,1):0;
  const force=kick-g*c.gradient;
  let v=n.speed+force*TICK;
  // Tyre scrub grows with lateral load. Straight runs and pump timing
  // remain unchanged, while a sustained full carve costs up to .36 m/s².
  const load=clamp(Math.abs(n.speed*yawRate)/FLOW_TUNING.lateralAcceleration,0,1);
  const resistance=(.14+.016*v*v+.36*load*load+(input.brake?7.5:0))*TICK;
  v=Math.sign(v)*Math.max(0,Math.abs(v)-resistance);n.speed=clamp(v,-9,PUSH_TUNING.maxSpeed);
  if(input.hop){launch(n,3.15+.65*clamp(s.crouch,0,.8));return n;}
  const oldX=n.x,oldZ=n.z,dx=Math.sin(n.yaw)*n.speed*Math.cos(c.pitch)*TICK,dz=Math.cos(n.yaw)*n.speed*Math.cos(c.pitch)*TICK;
  n.x+=dx;n.z+=dz;
  if(Math.abs(n.x)>course.limit||Math.abs(n.z)>course.limit||course.allowsMove?.({x:oldX,z:oldZ},n,n.y,false)===false){
   n.x=oldX;n.z=oldZ;n.speed=0;n.pumpCharge=0;n.message="Course edge";return n;
  }
  const next=contactAt(n.x,n.z,n.yaw);
  // No ground-following across a sharp drop. Release with the incoming tangent.
  const tangentY=c.y+n.speed*Math.sin(c.pitch)*TICK;
  if(tangentY-next.y>.012&&Math.abs(n.speed)>1.8){
   n.x=oldX;n.z=oldZ;n.y=c.y;n.pitch=c.pitch;launch(n,0);return n;
  }
  n.y=next.y;n.pitch=next.pitch;n.wheel+=n.speed*TICK/G.wheelRadius;
  const distance=Math.hypot(dx,dz)*Math.sign(n.speed);
  if(releasedCharge>0&&Math.abs(distance)>.005&&Math.abs(n.steer)<.12&&Math.max(c.frontError,c.rearError,next.frontError,next.rearError)<.003){
   const curvature=(next.pitch-c.pitch)/distance;
   const gain=pumpRelease(n.speed,releasedCharge,curvature);
   if(gain>0){const before=n.speed;n.speed+=Math.sign(n.speed)*gain;n.pumpEnergy+=(n.speed*n.speed-before*before)/2;}
  }
  return n;
 }
 // Airborne translation is independent of trick orientation.
 n.vy-=g*TICK;n.x+=n.vx*TICK;n.z+=n.vz*TICK;n.y+=s.vy*TICK-.5*g*TICK*TICK;
 const turn=steer*4.9*TICK;n.yaw+=turn;n.spin+=turn;
 n.lean=approach(n.lean,0,7);n.steer=approach(n.steer,0,10);
 n.wheel+=Math.hypot(n.vx,n.vz)*TICK/G.wheelRadius;
 n.pitch=approach(n.pitch,clamp(Math.atan2(n.vy,Math.max(.5,Math.hypot(n.vx,n.vz)))*.45,-.45,.45),5);
 if(input.trick&&!n.trick&&n.combo.length<4){n.trick=input.trick;n.trickTime=0;}
 if(n.trick){
  const duration=n.trick==="bar"?.43:.55;
  n.trickTime=Math.min(1,n.trickTime+TICK/duration);
  const t=n.trickTime,angle=TAU*t*t*(3-2*t);
  n.deck=n.trick==="whip"?angle:n.trick==="heel"?-angle:0;
  n.bar=n.trick==="bar"?angle:0;
  if(t>=.999){n.combo=[...n.combo,n.trick];n.trick=null;n.trickTime=0;n.deck=0;n.bar=0;}
 }
 if(Math.abs(n.x)>course.limit||Math.abs(n.z)>course.limit||course.allowsMove?.(s,n,n.y,true)===false){
  n.x=s.x;n.z=s.z;n.vx=0;n.vz=0;
 }else if(input.grind&&capture(n,course,s))return n;
 if(n.vy<=0){const target=contactAt(n.x,n.z,n.yaw);if(n.y<=target.y)land(n,target);}
 return n;
}
/** Presentation only: interpolate one tick behind, never across contact/phase changes. */
export function interpolateRide(previous:Ride,current:Ride,alpha:number):Ride{
 if(previous.phase!==current.phase||previous.rail!==current.rail||previous.tick+1!==current.tick)return current;
 const a=clamp(alpha,0,1),mix=(x:number,y:number)=>x+(y-x)*a,angle=(x:number,y:number)=>x+wrap(y-x)*a;
 return {...current,x:mix(previous.x,current.x),y:mix(previous.y,current.y),z:mix(previous.z,current.z),yaw:angle(previous.yaw,current.yaw),pitch:mix(previous.pitch,current.pitch),lean:mix(previous.lean,current.lean),steer:mix(previous.steer,current.steer),wheel:mix(previous.wheel,current.wheel),crouch:mix(previous.crouch,current.crouch),speed:mix(previous.speed,current.speed),kickPhase:previous.pushActive&&current.pushActive&&current.kickPhase>=previous.kickPhase?mix(previous.kickPhase,current.kickPhase):current.kickPhase,deck:previous.trick===current.trick?angle(previous.deck,current.deck):current.deck,bar:previous.trick===current.trick?angle(previous.bar,current.bar):current.bar,trickTime:previous.trick===current.trick?mix(previous.trickTime,current.trickTime):current.trickTime};
}
/** Frame accumulator, edge-triggered input survives render frames with no fixed tick. */
export class ScooterSimulation{
 state:Ride;
 private previous:Ride;
 private remainder=0;
 private pendingHop=false;
 private pendingKick=false;
 private kickHeld=false;
 private cachedContact:{x:number;z:number;yaw:number;value:Contact}|null=null;
 private contactAt=(x:number,z:number,yaw:number)=>{const c=this.cachedContact;if(c&&c.x===x&&c.z===z&&c.yaw===yaw)return c.value;const value=contact(this.course,x,z,yaw);this.cachedContact={x,z,yaw,value};return value;};
 private pendingTrick:Trick|null=null;
 private spawn:{x:number;z:number;yaw:number};
 constructor(readonly course:Course,x=0,z=-4,yaw=0){this.spawn={x,z,yaw};this.state=createRide(course,x,z,yaw);this.previous=this.state;}
 reset(){this.state=createRide(this.course,this.spawn.x,this.spawn.z,this.spawn.yaw);this.remainder=0;this.cachedContact=null;this.clearInput();}
 clearInput(){this.pendingHop=false;this.pendingTrick=null;this.pendingKick=false;this.kickHeld=false;this.state={...this.state,pushActive:false,pushQueued:false,kickPhase:0,pumpCharge:0};this.previous=this.state;}
 visualState(){return interpolateRide(this.previous,this.state,this.remainder/TICK);}
 advance(seconds:number,input:Input){
  this.pendingHop ||= input.hop;this.pendingTrick=input.trick??this.pendingTrick;
  this.pendingKick ||= !!input.kickPressed||(input.kick&&!this.kickHeld);this.kickHeld=input.kick;
  this.remainder+=clamp(Number.isFinite(seconds)?seconds:0,0,.1);
  while(this.remainder+1e-10>=TICK){
   this.previous=this.state;
   this.state=step(this.state,{...input,kickPressed:this.pendingKick,hop:this.pendingHop,trick:this.pendingTrick},this.course,this.contactAt);
   this.pendingHop=false;this.pendingKick=false;this.pendingTrick=null;this.remainder-=TICK;
  }
  return this.state;
 }
}
