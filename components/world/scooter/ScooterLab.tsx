"use client";
import {memo,useCallback,useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {Canvas,useFrame} from "@react-three/fiber";
import * as THREE from "three";
import {SCOOTER as G,railHeight} from "@/lib/world/scooter/geometry";
import {HALF_FLAT,RAMP_RUN,RAMP_HEIGHT} from "@/lib/world/scooter/course";
import {createPractice,halfpipeVisual,practiceIds,type Practice,type PracticeId} from "@/lib/world/scooter/practice";
import {ScooterSimulation,neutral,scooterStance,type Input,type Trick,type Ride} from "@/lib/world/scooter/simulation";
import styles from "./scooterLab.module.css";
import {terrainPushFoot,ridePosture,scooterCameraProfile,solveLimb} from "@/lib/world/scooter/pose";

const axis=new THREE.Vector3(0,Math.cos(G.headsetTilt),-Math.sin(G.headsetTilt));
const up=new THREE.Vector3(0,1,0);
const pivot=new THREE.Vector3(0,G.headsetY,G.headsetZ);
const gripY=G.barHeight-G.headsetY;
const gripZ=-Math.tan(G.headsetTilt)*gripY;
const metal="#b7c7cb",grip="#252a2e",teal="#467f83";
const keysAllowed=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","shift","q","e","r","f"]);
type Controls={keys:Set<string>;kick:boolean;hop:boolean;trick:Trick|null;reset:boolean;cancel:boolean};
type FrameInput={input:Input;reset:boolean;cancel:boolean};
function Box({position,size,color,roughness=.65}:{position:[number,number,number];size:[number,number,number];color:string;roughness?:number}){
 return <mesh position={position} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={roughness}/></mesh>;
}
function Tube({a,b,r,color}:{a:[number,number,number];b:[number,number,number];r:number;color:string}){
 const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p);
 const rotation=new THREE.Quaternion().setFromUnitVectors(up,d.clone().normalize());
 return <mesh position={p.add(q).multiplyScalar(.5)} quaternion={rotation} castShadow><cylinderGeometry args={[r,r,d.length(),12]}/><meshStandardMaterial color={color} metalness={.45} roughness={.38}/></mesh>;
}
function Wheel({position,spin}:{position:[number,number,number];spin:React.RefObject<THREE.Group|null>}){
 return <group position={position}><group ref={spin}>
  <mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[G.wheelRadius,G.wheelRadius,G.wheelWidth,24]}/><meshStandardMaterial color="#24292e" roughness={.85}/></mesh>
  {[-1,1].map(side=><group key={side} position={[side*.014,0,0]}>
   <mesh rotation={[0,Math.PI/2,0]}><ringGeometry args={[.034,.047,24]}/><meshStandardMaterial color={metal} metalness={.7} roughness={.35} side={THREE.DoubleSide}/></mesh>
   {Array.from({length:5},(_,i)=><mesh key={i} rotation={[i*2*Math.PI/5,0,0]}><boxGeometry args={[.005,.072,.007]}/><meshStandardMaterial color={metal} metalness={.7}/></mesh>)}
   <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.012,.012,.006,12]}/><meshStandardMaterial color={teal}/></mesh>
  </group>)}
 </group></group>;
}
/** All dynamic bones share one reusable unit cylinder; endpoint solver is allocation-free. */
function Rider({bones,head,body}:{bones:React.RefObject<(THREE.Mesh|null)[]>;head:React.RefObject<THREE.Group|null>;body:React.RefObject<THREE.Mesh|null>}){
 return <group>
  <mesh ref={body} castShadow><capsuleGeometry args={[.135,.34,4,10]}/><meshStandardMaterial color="#344b60"/></mesh>
  <group ref={head}>
   <mesh castShadow><sphereGeometry args={[.10,16,12]}/><meshStandardMaterial color="#b98d68"/></mesh>
   <mesh position={[0,.035,-.015]} castShadow><sphereGeometry args={[.108,16,12,0,Math.PI*2,0,Math.PI*.55]}/><meshStandardMaterial color="#283b43"/></mesh>
  </group>
  {Array.from({length:8},(_,i)=><mesh key={i} ref={m=>{bones.current[i]=m;}} castShadow><cylinderGeometry args={[1,1,1,8]}/><meshStandardMaterial color={i<4?"#b98d68":"#39414b"}/></mesh>)}
  {[0,1].map(i=><mesh key={i} ref={m=>{bones.current[8+i]=m;}} castShadow><boxGeometry args={[.077,.06,.145]}/><meshStandardMaterial color="#e3e4d8"/></mesh>)}
 </group>;
}
function Course({practice}:{practice:Practice}){
 const surface=useRef<THREE.BufferGeometry>(null);
 useEffect(()=>{
  const g=surface.current;if(!g)return;
  const positions=g.getAttribute("position");
  for(let i=0;i<positions.count;i++){
   // Derive the immutable grid coordinates; repeated effects must not
   // reinterpret a previously written terrain height as planar Z.
   const x=positions.getX(i),z=(Math.floor(i/145)/144-.5)*practice.size;
   positions.setXYZ(i,x,practice.course.height(x,z),z);
  }
  positions.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
 },[practice]);
 return <group>
  <mesh receiveShadow><planeGeometry ref={surface} args={[practice.size,practice.size,144,144]}/><meshStandardMaterial color={practice.id==="lab"?"#aeb8b4":"#b69672"} roughness={.91} side={THREE.DoubleSide}/></mesh>
  {practice.id==="halfpipe"&&[-1,1].map(side=><Tube key={side} a={[side*halfpipeVisual.lip,practice.course.height(side*halfpipeVisual.lip,0)+.055,-halfpipeVisual.width]} b={[side*halfpipeVisual.lip,practice.course.height(side*halfpipeVisual.lip,0)+.055,halfpipeVisual.width]} r={.055} color={metal}/>)}
  {practice.id==="lab"&&<>
  <gridHelper args={[18,18,"#71837e","#8d9b96"]} position={[0,.008,0]}/>
  {[-1,1].map(side=><group key={side}>
   <Tube a={[side*(HALF_FLAT+RAMP_RUN),RAMP_HEIGHT+.025,-5.95]} b={[side*(HALF_FLAT+RAMP_RUN),RAMP_HEIGHT+.025,5.95]} r={.027} color={metal}/>
   <Box position={[side*8.75,RAMP_HEIGHT+.15,0]} size={[.07,.3,11.8]} color="#536c6c"/>
  </group>)}
  {practice.course.rails.map(r=><group key={r.id}>
   <Tube a={[r.a.x,r.y-.022,r.a.z]} b={[r.b.x,railHeight(r,1)-.022,r.b.z]} r={.022} color={metal}/>
   {[.1,.9].map(t=><Tube key={t} a={[r.a.x+(r.b.x-r.a.x)*t,0,r.a.z+(r.b.z-r.a.z)*t]} b={[r.a.x+(r.b.x-r.a.x)*t,railHeight(r,t)-.022,r.a.z+(r.b.z-r.a.z)*t]} r={.022} color="#597474"/>)}
  </group>)}
  <Box position={[0,-.075,0]} size={[19,.12,19]} color="#74877e"/>
  </>}
 </group>;
}
const v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const Stage=memo(function Stage({practice,readControls,onHud}:{practice:Practice;readControls:()=>FrameInput;onHud:(ride:Ride)=>void}){
 const simulation=useRef<ScooterSimulation|null>(null);
 const root=useRef<THREE.Group>(null),deck=useRef<THREE.Group>(null),fork=useRef<THREE.Group>(null);
 const front=useRef<THREE.Group>(null),rear=useRef<THREE.Group>(null);
 const bones=useRef<(THREE.Mesh|null)[]>([]),body=useRef<THREE.Mesh>(null),head=useRef<THREE.Group>(null);
 const scratch=useRef({a:v(),b:v(),d:v(),hand:v(),foot:v(),knee:v(),hip:v(),shoulder:v(),cam:v(),target:v(),look:v(),q:new THREE.Quaternion()});
 const clock=useRef(0);
 const lastFrame=useRef(0);
 useFrame(({camera},dt)=>{
  const rig=root.current,deckRig=deck.current,forkRig=fork.current;
  if(!rig||!deckRig||!forkRig)return;
  const sim=simulation.current ?? (simulation.current=new ScooterSimulation(practice.course,practice.spawn.x,practice.spawn.z,practice.spawn.yaw));
  const {input,reset,cancel}=readControls();
  if(cancel)sim.clearInput();
  if(reset){sim.reset();lastFrame.current=0;}
  const physical=sim.advance(dt,input),s=sim.visualState();
  rig.position.set(s.x,s.y,s.z);rig.rotation.set(-s.pitch,s.yaw,s.lean,"YXZ");
  deckRig.quaternion.setFromAxisAngle(axis,s.deck);forkRig.quaternion.setFromAxisAngle(axis,s.bar+s.steer);
  if(front.current)front.current.rotation.x=s.wheel;
  if(rear.current)rear.current.rotation.x=s.wheel;
  const t=scratch.current;
  const segment=(idx:number,a:THREE.Vector3,b:THREE.Vector3,r:number)=>{
   const m=bones.current[idx];if(!m)return;
   t.d.subVectors(b,a);const len=t.d.length();if(len<1e-6)return;
   m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(up,t.d.multiplyScalar(1/len));m.scale.set(r,len,r);
  };
  const pose=ridePosture(s.speed,s.lean,s.crouch,s.pushActive?s.kickPhase:null),hipY=pose.hipY,shoulderY=hipY+.40;
  if(body.current){body.current.position.set(pose.hipX,hipY+.22,pose.hipZ+.02);body.current.rotation.x=pose.torsoPitch;}
  if(head.current)head.current.position.set(pose.hipX,shoulderY+.16,.015);
  const whipping=(s.trick==="whip"||s.trick==="heel")&&s.trickTime<.94;
  for(let i=0;i<2;i++){
   const side=i===0?-1:1;
   t.shoulder.set(pose.hipX+side*.155,shoulderY,-.045);
   t.hand.set(side*(G.barWidth/2-.045),gripY,gripZ).applyQuaternion(forkRig.quaternion).add(pivot);
   // Release one hand around a barspin rather than dragging arms through each other.
   if(s.trick==="bar"&&s.trickTime>.12&&s.trickTime<.86&&i===1)t.hand.set(.27,shoulderY-.09,.12);
   const arm=solveLimb(t.shoulder,t.hand,{x:side*.7,y:-1,z:.1},.25,.25);
   t.a.copy(arm.joint);t.hand.copy(arm.end);
   segment(i*2,t.shoulder,t.a,.038);segment(i*2+1,t.a,t.hand,.031);
   t.hip.set(pose.hipX+side*.08,hipY,pose.hipZ);
   t.foot.set(0,G.deckTop+.034,i===0?.012:-.145).sub(pivot).applyQuaternion(deckRig.quaternion).add(pivot);
   if(whipping)t.foot.set(side*.12,.21+.16*Math.sin(Math.PI*s.trickTime),-.09);
   if(i===1&&s.phase==="ground"&&s.pushActive)t.foot.copy(terrainPushFoot(s,practice.course.height));
   const leg=solveLimb(t.hip,t.foot,{x:side*.15,y:0,z:1},.30,.30);
   t.knee.copy(leg.joint);t.foot.copy(leg.end);
   segment(4+i*2,t.hip,t.knee,.052);segment(5+i*2,t.knee,t.foot,.044);
   const shoe=bones.current[8+i];if(shoe){shoe.position.copy(t.foot);shoe.rotation.y=i===0?.13:-.15;}
  }
  // Exponential camera follows travel, not a rotating trick deck.
  const travelYaw=s.phase==="grind"&&s.rail?Math.atan2((s.rail.b.x-s.rail.a.x)*s.railDir,(s.rail.b.z-s.rail.a.z)*s.railDir):Math.hypot(s.vx,s.vz)>.5&&s.phase==="air"?Math.atan2(s.vx,s.vz):s.yaw+(s.speed<-.2?Math.PI:0);
  const profile=scooterCameraProfile(s.phase==="air"?Math.hypot(s.vx,s.vz):s.speed);
  t.cam.set(s.x-Math.sin(travelYaw)*profile.distance+Math.cos(travelYaw)*profile.side,s.y+profile.height,s.z-Math.cos(travelYaw)*profile.distance-Math.sin(travelYaw)*profile.side);
  t.cam.y=Math.max(t.cam.y,practice.course.height(t.cam.x,t.cam.z)+.55);
  const a=1-Math.exp(-Math.max(0,Math.min(dt,.1))*profile.followRate);
  if(camera instanceof THREE.PerspectiveCamera){const fov=58+profile.fovBoost;if(Math.abs(camera.fov-fov)>.05){camera.fov+=(fov-camera.fov)*a;camera.updateProjectionMatrix();}}
  if(lastFrame.current===0){camera.position.copy(t.cam);t.look.set(s.x,s.y+.72,s.z);lastFrame.current=1;}
  else camera.position.lerp(t.cam,a);
  t.target.set(s.x+Math.sin(travelYaw)*profile.lookAhead,s.y+.72,s.z+Math.cos(travelYaw)*profile.lookAhead);t.look.lerp(t.target,a);camera.lookAt(t.look);
  clock.current+=dt;if(clock.current>.1){clock.current=0;onHud(physical);}
 });
 return <>
  <color attach="background" args={["#b8c9cf"]}/><fog attach="fog" args={["#b8c9cf",20,42]}/>
  <hemisphereLight args={["#e3f0f3","#718477",2]}/><directionalLight position={[4,9,5]} intensity={2.4} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10}/>
  <Course practice={practice}/>
  <group ref={root}>
   <group ref={deck} position={pivot}><group position={[-pivot.x,-pivot.y,-pivot.z]}>
    <Box position={[0,(G.deckTop+G.deckBottom)/2,-.012]} size={[G.deckWidth,G.deckTop-G.deckBottom,G.deckLength]} color={metal} roughness={.34}/>
    <Box position={[0,G.deckTop+.003,-.025]} size={[G.deckWidth-.012,.006,G.deckLength-.045]} color={grip} roughness={1}/>
    <Tube a={[0,G.deckTop,.17]} b={[0,G.headsetY,G.headsetZ]} r={.028} color={metal}/>
    <Wheel position={[0,G.wheelRadius,-G.wheelbase/2]} spin={rear}/>
   </group></group>
   <group ref={fork} position={pivot}>
    <Tube a={[0,0,0]} b={[0,gripY,gripZ]} r={.017} color={metal}/>
    <Tube a={[-G.barWidth/2,gripY,gripZ]} b={[G.barWidth/2,gripY,gripZ]} r={.014} color={metal}/>
    {[-1,1].map(side=><Tube key={side} a={[side*(G.barWidth/2-.10),gripY,gripZ]} b={[side*G.barWidth/2,gripY,gripZ]} r={.021} color={grip}/>)}
    <Tube a={[0,-.035,.009]} b={[0,.04,-.01]} r={.024} color={teal}/>
    {[-1,1].map(side=><Tube key={side} a={[side*.025,0,0]} b={[side*.023,G.wheelRadius-G.headsetY,G.wheelbase/2-G.headsetZ]} r={.011} color={metal}/>)}
    <Wheel position={[0,G.wheelRadius-G.headsetY,G.wheelbase/2-G.headsetZ]} spin={front}/>
   </group>
   <Rider bones={bones} head={head} body={body}/>
  </group>
 </>;
});
export default function ScooterLab(){
 const controls=useRef<Controls>({keys:new Set(),kick:false,hop:false,trick:null,reset:false,cancel:false});
 const host=useRef<HTMLDivElement>(null);
 const [hud,setHud]=useState({speed:0,phase:"ground",score:0,message:"Ready",x:0,z:-4,y:0});
 const [practiceId,setPracticeId]=useState<PracticeId>("lab");
 const practice=useMemo(()=>createPractice(practiceId),[practiceId]);
 const changePractice=(id:PracticeId)=>{controls.current.keys.clear();controls.current.kick=false;controls.current.hop=false;controls.current.trick=null;controls.current.cancel=true;controls.current.reset=false;setPracticeId(id);setHud({speed:0,phase:"ground",score:0,message:"Ready",x:0,z:0,y:0});};
 const [supported,setSupported]=useState<boolean|null>(null);
 const readControls=useCallback(():FrameInput=>{
  const k=controls.current,held=(a:string,b:string)=>k.keys.has(a)||k.keys.has(b);
  const result={reset:k.reset,cancel:k.cancel,input:{...neutral,kick:held("w","arrowup"),kickPressed:k.kick,brake:held("s","arrowdown"),steer:Number(held("a","arrowleft"))-Number(held("d","arrowright")),pump:k.keys.has("shift"),preload:k.keys.has(" "),grind:k.keys.has("f"),hop:k.hop,trick:k.trick}};
  k.reset=false;k.cancel=false;k.kick=false;k.hop=false;k.trick=null;return result;
 },[]);
 const updateHud=useCallback((s:Ride)=>setHud({speed:(s.phase==="air"?Math.hypot(s.vx,s.vz):Math.abs(s.speed))*3.6,phase:s.phase,score:s.score,message:s.phase==="ground"?(scooterStance(s)==="push"?"Pushing":"Riding · both feet on deck"):s.message,x:s.x,z:s.z,y:s.y}),[]);
 useEffect(()=>{
  const probe=requestAnimationFrame(()=>{
   const canvas=document.createElement("canvas");
   try{const gl=canvas.getContext("webgl2");setSupported(!!gl);gl?.getExtension("WEBGL_lose_context")?.loseContext();}catch{setSupported(false);}
  });
  const c=controls.current;
  const clear=()=>{c.keys.clear();c.kick=false;c.hop=false;c.trick=null;c.cancel=true;};
  const down=(e:KeyboardEvent)=>{
   if(document.activeElement!==host.current||!keysAllowed.has(e.key.toLowerCase()))return;
   const key=e.key.toLowerCase();e.preventDefault();c.keys.add(key);
   if(!e.repeat){if(key==="w"||key==="arrowup")c.kick=true;if(key==="q")c.trick="whip";if(key==="e")c.trick="heel";if(key==="r")c.trick="bar";}
  };
  const up=(e:KeyboardEvent)=>{const key=e.key.toLowerCase();const was=c.keys.delete(key);if(key===" "&&was)c.hop=true;};
  const visibility=()=>{if(document.hidden)clear();};
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",clear);document.addEventListener("visibilitychange",visibility);
  return()=>{cancelAnimationFrame(probe);clear();window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",clear);document.removeEventListener("visibilitychange",visibility);};
 },[]);
 const hold=(key:string)=>({onPointerDown:(e:React.PointerEvent<HTMLButtonElement>)=>{e.currentTarget.setPointerCapture(e.pointerId);controls.current.keys.add(key);if(key==="w")controls.current.kick=true;},onPointerUp:()=>{if(controls.current.keys.delete(key)&&key===" ")controls.current.hop=true;},onPointerCancel:()=>{controls.current.keys.delete(key);},onLostPointerCapture:()=>{controls.current.keys.delete(key);}});
 const buttons=[["a","Left"],["w","Kick"],["d","Right"],["s","Brake"],[" ","Hop"],["shift","Pump"],["f","Grind"]];
 return <section className={styles.page}>
  <header className={styles.header}><Link href="/world">← Return to iLand</Link><span>Experimental · not a production sport</span></header>
  <section className={styles.intro}><p className={styles.eyebrow}>ILAND / SPORT DYNAMICS 01</p><h1>Freestyle scooter lab</h1><p>Find your line. Kick, carve the transitions, hop onto a rail and land a clean trick.</p></section>
  <div className={styles.locations} role="group" aria-label="Practice location">{practiceIds.map(id=><button key={id} aria-pressed={practiceId===id} onClick={()=>changePractice(id)}>{id==="lab"?"Practice park":id==="halfpipe"?"Grove halfpipe":"Grove spine"}</button>)}</div>
  <p className={styles.note}>{practice.description}</p>
  <div ref={host} tabIndex={0} data-testid="scooter-stage" data-course={practiceId} data-x={hud.x} data-z={hud.z} data-y={hud.y} data-phase={hud.phase} data-stance={hud.phase==="ground"?(hud.message==="Pushing"?"push":"ride"):hud.phase} data-speed={hud.speed} data-score={hud.score} className={styles.stage} aria-label="Scooter practice course. Focus to ride with the keyboard." onPointerDown={e=>{if(!(e.target instanceof HTMLElement&&e.target.closest("button")))host.current?.focus({preventScroll:true});}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node)){controls.current.keys.clear();controls.current.kick=false;controls.current.hop=false;controls.current.trick=null;controls.current.cancel=true;}}}>
   <div className={styles.viewport}>
   {supported?<Canvas shadows dpr={[1,1.5]} camera={{fov:58,near:.05,far:60,position:[0,2,-8]}} gl={{antialias:true}}><Stage key={practiceId} practice={practice} readControls={readControls} onHud={updateHud}/></Canvas>:<p className={styles.fallback}>{supported===null?"Loading practice course…":"WebGL 2 is unavailable. Return to iLand or try a supported browser."}</p>}
   <div className={styles.hud}><span>{hud.speed.toFixed(0)} <small>km/h</small></span><span>{hud.phase}</span><span>{hud.score} <small>pts</small></span></div>
   <div className={styles.feedback} role="status">{hud.message}</div>
   <button className={styles.reset} onClick={()=>{controls.current.keys.clear();controls.current.kick=false;controls.current.hop=false;controls.current.trick=null;controls.current.reset=true;controls.current.cancel=true;host.current?.focus();}}>Reset ride</button>
   </div>
   <div className={styles.touch} aria-label="Scooter controls">{buttons.map(([key,label])=><button key={key} {...hold(key)}>{label}</button>)}{([["whip","Whip"],["heel","Heel"],["bar","Barspin"]] as const).map(([trick,label])=><button key={trick} onClick={()=>{controls.current.trick=trick;}}>{label}</button>)}</div>
  </div>
  <div className={styles.guide}><div><b>Ride</b><span>Hold or tap W to push · release to coast · S brake · A/D steer</span></div><div><b>Air</b><span>Release Space to hop · Q/E whip · R barspin · A/D spin</span></div><div><b>Flow</b><span>Hold Shift to compress, release on transition · F hold to grind · Space to exit</span></div></div>
  <p className={styles.note}>Practice park and sampled island-surface qualification views; physics and rider motion are provisional. Click the course to focus. This sandbox does not modify the island or save personal data.</p>
 </section>;
}
