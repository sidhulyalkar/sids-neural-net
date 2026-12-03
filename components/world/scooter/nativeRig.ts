import * as THREE from "three/src/Three.Core.js";
import {SCOOTER as G,NATIVE_SCOOTER_WORLD_SCALE as SCALE} from "@/lib/world/scooter/geometry";
import {scooterWorldPosition} from "@/lib/world/scooter/native";
import {pushFoot,terrainPushFoot,ridePosture,solveLimb} from "@/lib/world/scooter/pose";
import type {Ride} from "@/lib/world/scooter/simulation";
/** Allocated only after native scooter mount; owns and disposes all resources. */
export function createNativeScooterRig(scene:THREE.Scene){
 const root=new THREE.Group(),deck=new THREE.Group(),fork=new THREE.Group();
 root.name="Native scooter rider";root.scale.setScalar(SCALE);scene.add(root);
 const pivot=new THREE.Vector3(0,G.headsetY,G.headsetZ),axis=new THREE.Vector3(0,Math.cos(G.headsetTilt),-Math.sin(G.headsetTilt)),up=new THREE.Vector3(0,1,0);
 deck.position.copy(pivot);fork.position.copy(pivot);root.add(deck,fork);
 const deckFrame=new THREE.Group();deckFrame.position.copy(pivot).negate();deck.add(deckFrame);
 const geometries=[new THREE.BoxGeometry(1,1,1),new THREE.CylinderGeometry(1,1,1,12),new THREE.SphereGeometry(1,12,8),new THREE.CylinderGeometry(G.wheelRadius,G.wheelRadius,G.wheelWidth,20)];
 const [box,cyl,sphere,wheelGeo]=geometries;
 const materials=[new THREE.MeshStandardMaterial({color:"#b7c7cb",metalness:.65,roughness:.36}),new THREE.MeshStandardMaterial({color:"#262b30",roughness:.94}),new THREE.MeshStandardMaterial({color:"#467f83",metalness:.35}),new THREE.MeshStandardMaterial({color:"#d09a4f",roughness:.8}),new THREE.MeshStandardMaterial({color:"#233f48"}),new THREE.MeshStandardMaterial({color:"#b58668"}),new THREE.MeshStandardMaterial({color:"#e3e4d8"})];
 const [metal,rubber,teal,jacket,dark,skin,shoeMat]=materials;
 function mesh(parent:THREE.Group,geometry:THREE.BufferGeometry,material:THREE.Material,x:number,y:number,z:number,sx=1,sy=1,sz=1){
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;
 }
 const delta=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();
 function bone(m:THREE.Mesh,p:THREE.Vector3,q:THREE.Vector3,r:number){
  delta.subVectors(q,p);const length=delta.length();m.position.copy(p).add(q).multiplyScalar(.5);m.scale.set(r,length,r);
  if(length>1e-7)m.quaternion.setFromUnitVectors(up,delta.multiplyScalar(1/length));
 }
 function tube(parent:THREE.Group,start:number[],end:number[],radius:number,material:THREE.Material){
  const m=mesh(parent,cyl,material,0,0,0);bone(m,a.set(start[0],start[1],start[2]),b.set(end[0],end[1],end[2]),radius);return m;
 }
 function wheel(parent:THREE.Group,y:number,z:number){
  const group=new THREE.Group();group.position.set(0,y,z);parent.add(group);
  mesh(group,wheelGeo,rubber,0,0,0).rotation.z=Math.PI/2;
  for(const sign of [-1,1]){
   mesh(group,cyl,metal,sign*.014,0,0,.044,.003,.044).rotation.z=Math.PI/2;
   mesh(group,cyl,teal,sign*.017,0,0,.012,.005,.012).rotation.z=Math.PI/2;
  }
  return group;
 }
 mesh(deckFrame,box,metal,0,(G.deckTop+G.deckBottom)/2,-.012,G.deckWidth,G.deckTop-G.deckBottom,G.deckLength);
 mesh(deckFrame,box,rubber,0,G.deckTop+.003,-.025,G.deckWidth-.012,.006,G.deckLength-.045);
 tube(deckFrame,[0,G.deckTop,.17],[0,G.headsetY,G.headsetZ],.028,metal);
 const rear=wheel(deckFrame,G.wheelRadius,-G.wheelbase/2);
 const gripY=G.barHeight-G.headsetY,gripZ=-Math.tan(G.headsetTilt)*gripY;
 tube(fork,[0,0,0],[0,gripY,gripZ],.017,metal);
 tube(fork,[-G.barWidth/2,gripY,gripZ],[G.barWidth/2,gripY,gripZ],.014,metal);
 for(const side of [-1,1]){
  tube(fork,[side*(G.barWidth/2-.10),gripY,gripZ],[side*G.barWidth/2,gripY,gripZ],.021,rubber);
  tube(fork,[side*.025,0,0],[side*.023,G.wheelRadius-G.headsetY,G.wheelbase/2-G.headsetZ],.011,metal);
 }
 tube(fork,[0,-.035,.009],[0,.04,-.01],.024,teal);
 const front=wheel(fork,G.wheelRadius-G.headsetY,G.wheelbase/2-G.headsetZ);
 // Batch only rigid siblings with identical geometry/material; preserve articulation.
 const batches:THREE.InstancedMesh[]=[];
 function batchRigid(parent:THREE.Group){
  const buckets=new Map<string,THREE.Mesh[]>();
  for(const child of parent.children){if(!(child instanceof THREE.Mesh))continue;const key=child.geometry.uuid+":"+(child.material as THREE.Material).uuid;const group=buckets.get(key)??[];group.push(child);buckets.set(key,group);}
  for(const group of buckets.values()){if(group.length<2)continue;const batch=new THREE.InstancedMesh(group[0].geometry,group[0].material,group.length);for(let i=0;i<group.length;i++){group[i].updateMatrix();batch.setMatrixAt(i,group[i].matrix);parent.remove(group[i]);}batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();parent.add(batch);batches.push(batch);}
 }
 for(const group of [deckFrame,fork,front,rear])batchRigid(group);
 const body=mesh(root,cyl,jacket,0,0,0,.135,.38,.11);
 const head=mesh(root,sphere,skin,0,0,0,.10,.11,.10);
 const helmet=mesh(root,sphere,dark,0,0,0,.108,.065,.108);
 const bones=Array.from({length:8},(_,i)=>mesh(root,cyl,i<4?jacket:dark,0,0,0));
 const shoes=[0,1].map(()=>mesh(root,box,shoeMat,0,0,0,.077,.06,.145));
 const shoulder=new THREE.Vector3(),hand=new THREE.Vector3(),hip=new THREE.Vector3(),foot=new THREE.Vector3(),joint=new THREE.Vector3();
 function update(s:Ride,height?:(x:number,z:number)=>number){
  const position=scooterWorldPosition(s);
  root.position.set(position.x,position.y,position.z);root.rotation.set(-s.pitch,s.yaw,s.lean,"YXZ");
  deck.quaternion.setFromAxisAngle(axis,s.deck);fork.quaternion.setFromAxisAngle(axis,s.bar+s.steer);
  front.rotation.x=rear.rotation.x=s.wheel;
  const pose=ridePosture(s.speed,s.lean,s.crouch,s.pushActive?s.kickPhase:null),hy=pose.hipY,sy=hy+.4;
  body.position.set(pose.hipX,hy+.22,pose.hipZ+.02);body.rotation.x=pose.torsoPitch;
  head.position.set(pose.hipX,sy+.16,.015);helmet.position.set(pose.hipX,sy+.218,.015);
  for(let i=0;i<2;i++){
   const side=i===0?-1:1;
   shoulder.set(pose.hipX+side*.155,sy,-.045);
   hand.set(side*(G.barWidth/2-.045),gripY,gripZ).applyQuaternion(fork.quaternion).add(pivot);
   if(s.trick==="bar"&&s.trickTime>.12&&s.trickTime<.86&&i===1)hand.set(.27,sy-.09,.12);
   const arm=solveLimb(shoulder,hand,{x:side*.7,y:-1,z:.1},.25,.25);
   joint.copy(arm.joint);hand.copy(arm.end);bone(bones[i*2],shoulder,joint,.038);bone(bones[i*2+1],joint,hand,.031);
   hip.set(pose.hipX+side*.08,hy,pose.hipZ);foot.set(0,G.deckTop+.034,i===0?.012:-.145).sub(pivot).applyQuaternion(deck.quaternion).add(pivot);
   if((s.trick==="whip"||s.trick==="heel")&&s.trickTime<.94)foot.set(side*.12,.21+.16*Math.sin(Math.PI*s.trickTime),-.09);
   if(i===1&&s.phase==="ground"&&s.pushActive)foot.copy(height?terrainPushFoot(s,height):pushFoot(s.kickPhase));
   const leg=solveLimb(hip,foot,{x:side*.15,y:0,z:1},.30,.30);
   joint.copy(leg.joint);foot.copy(leg.end);bone(bones[4+i*2],hip,joint,.052);bone(bones[5+i*2],joint,foot,.044);shoes[i].position.copy(foot);
  }
 }
 let disposed=false;
 return {root,update,dispose(){if(disposed)return;disposed=true;scene.remove(root);batches.forEach(b=>b.dispose());geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}

/** One lazy, retained visual per world. Physics is always constructed anew on
 * mount. Detaching the visual keeps it out of scene traversal and draw calls. */
export function createNativeScooterRigPool(scene:THREE.Scene){
 let rig:ReturnType<typeof createNativeScooterRig>|null=null,active=false,disposed=false,allocations=0;
 return {
  acquire(){
   if(disposed)throw new Error("Scooter rig pool disposed");
   if(!rig){rig=createNativeScooterRig(scene);allocations++;}
   else if(!active)scene.add(rig.root);
   active=true;return rig;
  },
  release(){if(rig&&active)rig.root.removeFromParent();active=false;},
  get stats(){return {allocations,resident:rig?1:0,active:active?1:0};},
  dispose(){if(disposed)return;disposed=true;rig?.dispose();rig=null;active=false;},
 };
}
}
