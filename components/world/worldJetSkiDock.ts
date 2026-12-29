import * as THREE from "three/src/Three.Core.js";
import {GeometryBatch} from "./worldGeometry";
import {JET_SKI_DOCK,JET_SKI_GATES,JET_SKI_START} from "@/lib/world/jetSkiRace";
import {SEA_SURFACE} from "@/lib/world/model";
import {JET_SKI_PIER,jetSkiPierHeight} from "@/lib/world/jetSkiPier";
import {jetSkiWaterSample} from "@/lib/world/jetSkiWater";
export type JetSkiWakePoint={x:number;z:number;heading:number;speed:number;age:number;boosting:boolean};
/** Lightweight dock and race markings, entirely independent of marine ecology. */
export function createJetSkiDock(scene:THREE.Scene){
 const root=new THREE.Group();root.name="Jet ski pier and craft";scene.add(root);
 const wood=new THREE.MeshStandardMaterial({color:"#876a48",roughness:.88});
 const individual = new THREE.Group();
 root.add(individual);
 const hullColors=["#f3c24d","#e96c48","#39bdc5"];
 const make=(material:THREE.Material,size:[number,number,number],position:[number,number,number],parent:THREE.Object3D=root)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
  mesh.position.set(...position);parent.add(mesh);return mesh;
 };
 // Continuous structural deck beneath planks, following the shore ramp
 // exactly. The zero-gap geometry starts inland of the coastline.
 const span=JET_SKI_PIER.endX-JET_SKI_PIER.landX;
 const deckVertices:number[]=[],deckFaces:number[]=[];
 const subdivisions=96;
 for(let i=0;i<=subdivisions;i++){
  const x=JET_SKI_PIER.landX+span*i/subdivisions;
  for(const side of [-1,1]){
   const z=JET_SKI_PIER.centerZ+side*JET_SKI_PIER.halfWidth;
   const y=jetSkiPierHeight({x,z})??JET_SKI_PIER.deckHeight;
   deckVertices.push(x,y-.12,z);
  }
  if(i<subdivisions){
   const j=i*2;deckFaces.push(j,j+1,j+2,j+1,j+3,j+2);
  }
 }
 const deckGeometry=new THREE.BufferGeometry();
 deckGeometry.setAttribute("position",new THREE.Float32BufferAttribute(deckVertices,3));
 deckGeometry.setIndex(deckFaces);deckGeometry.computeVertexNormals();
 const deckSurface=new THREE.Mesh(deckGeometry,new THREE.MeshStandardMaterial({
  color:"#715e49",roughness:.95,side:THREE.DoubleSide,
 }));
 deckSurface.receiveShadow=true;
 deckSurface.name="continuous-walkable-pier-surface";
 root.add(deckSurface);
 // Static pier planks and pilings share one unit box, material and draw.
 const pierParts:{size:[number,number,number];position:[number,number,number]}[]=[];
 // Planks and ramp use the SAME sampled walking height as player physics.
 for(let x=JET_SKI_PIER.landX+.48;x<JET_SKI_PIER.endX;x+=.94){
  const top=jetSkiPierHeight({x,z:JET_SKI_PIER.centerZ});
  if(top===null)continue;
  pierParts.push({size:[.88,.19,5.35],position:[x,top-.095,JET_SKI_PIER.centerZ]});
 }
 for(const z of [JET_SKI_PIER.centerZ-2.25,JET_SKI_PIER.centerZ+2.25]){
  for(const x of [59.7,62.3,64.6]){
   const top=jetSkiPierHeight({x,z})??JET_SKI_PIER.deckHeight;
   pierParts.push({size:[.26,2.7,.26],position:[x,top-1.35,z]});
  }
 }
 const pierTimber=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),wood,pierParts.length);
 pierTimber.name="pier-planks-and-pilings";
 const timberPose=new THREE.Object3D();
 pierParts.forEach(({size,position},i)=>{timberPose.position.set(...position);timberPose.scale.set(...size);timberPose.updateMatrix();pierTimber.setMatrixAt(i,timberPose.matrix);});
 pierTimber.instanceMatrix.needsUpdate=true;pierTimber.computeBoundingSphere();root.add(pierTimber);
 const skis:THREE.Group[]=[];
 hullColors.forEach((color,i)=>{
  const ski=new THREE.Group();individual.add(ski);
  // Moor all three hulls outside the end of the pier, visibly on open water.
  ski.position.set(JET_SKI_DOCK.x+i*1.9,SEA_SURFACE+.17,
    JET_SKI_DOCK.z-3.4+i*2.1);
  const hull=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.55,4,8),
   new THREE.MeshStandardMaterial({color,metalness:.18,roughness:.38}));
  hull.rotation.x=Math.PI/2;ski.add(hull);
  make(new THREE.MeshStandardMaterial({color:"#222c30"}),[.65,.35,.7],[0,.45,.05],ski);
  make(new THREE.MeshStandardMaterial({color:"#263e49"}),[1,.1,.13],[0,.72,.2],ski);
  skis.push(ski);
 });
 // From shore all three moored craft are static. Bake their exact poses and
 // colors once, leaving the original selectable models for close interaction.
 const hulls = new GeometryBatch(), fittings = new GeometryBatch();
 for (const ski of skis) for (const part of ski.children) {
  if (!(part instanceof THREE.Mesh) || !(part.material instanceof THREE.MeshStandardMaterial)) continue;
  const batch = part.geometry instanceof THREE.CapsuleGeometry ? hulls : fittings;
  batch.add(part.geometry, "#" + part.material.color.getHexString(),
    ski.position.clone().add(part.position), part.scale, part.rotation);
 }
 const parkedHulls = new THREE.Mesh(hulls.finish(), new THREE.MeshStandardMaterial({
  vertexColors:true,metalness:.18,roughness:.38,
 }));
 const parkedFittings = new THREE.Mesh(fittings.finish(), new THREE.MeshStandardMaterial({vertexColors:true}));
 // Invisible when the static camera occlusion snapshot is taken, so only
 // the individual models contribute to the camera's obstacle field.
 parkedHulls.visible = parkedFittings.visible = false;
 root.add(parkedHulls, parkedFittings);
 function updateParked(camera: {x:number;z:number}) {
  const distant = Math.hypot(camera.x-JET_SKI_DOCK.x,camera.z-JET_SKI_DOCK.z) > 24;
  const pooled = distant && skis.every(ski => ski.visible);
  individual.visible = !pooled;
  parkedHulls.visible = parkedFittings.visible = pooled;
 }
 const buoyMaterial=new THREE.MeshStandardMaterial({color:"#fa9b3f",emissive:"#ab3e10",emissiveIntensity:.25});
 const buoyGeo=new THREE.SphereGeometry(.42,9,6);
 const buoys=JET_SKI_GATES.map(g=>{
  const marker=new THREE.Mesh(buoyGeo,buoyMaterial);
  marker.position.set(g.x,SEA_SURFACE+.55,g.z);
  marker.visible=false;root.add(marker);return marker;
 });
 // All racers share a light procedural model, preserving the project's
 // no-external-asset world aesthetic. Independent groups allow turning/lean.
 const riderSuit=new THREE.MeshStandardMaterial({color:"#24414c",roughness:.8});
 const helmetMat=new THREE.MeshStandardMaterial({color:"#fff1cf",roughness:.4});
 const buildCraft=(color:string)=>{
  const group=new THREE.Group();root.add(group);
  const hull=new THREE.Mesh(new THREE.CapsuleGeometry(.51,1.4,5,10),
   new THREE.MeshStandardMaterial({color,metalness:.23,roughness:.37}));
  hull.rotation.x=Math.PI/2;group.add(hull);
  make(new THREE.MeshStandardMaterial({color:"#24333c"}),[.75,.4,.65],[0,.42,0],group);
  make(riderSuit,[.48,.6,.37],[0,.96,-.2],group);
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.26,9,7),helmetMat);
  helmet.position.set(0,1.39,-.16);group.add(helmet);
  make(riderSuit,[1.0,.13,.14],[0,.81,.25],group);
  return {group,hull};
 };
 const playerCraft=buildCraft("#f3c24d");
 // A dedicated focus beacon stays on the next *mandatory* gate.
 // Subtle enough not to swallow the sea arch, tall enough to read at speed.
 const focusBeam=new THREE.Group();root.add(focusBeam);
 const beamMat=new THREE.MeshBasicMaterial({
  color:"#a5f8ec",transparent:true,opacity:.37,depthWrite:false,
  side:THREE.DoubleSide,
 });
 const column=new THREE.Mesh(new THREE.CylinderGeometry(.13,.37,5.8,9),beamMat);
 column.position.y=3;focusBeam.add(column);
 const guideRing=new THREE.Mesh(new THREE.TorusGeometry(2.7,.14,5,24),beamMat);
 guideRing.rotation.x=Math.PI/2;guideRing.position.y=.12;
 focusBeam.add(guideRing);focusBeam.visible=false;
 function updateGateFocus(gate:number,time:number,active:boolean){
  focusBeam.visible=active&&gate>=0&&gate<JET_SKI_GATES.length;
  if(!focusBeam.visible)return;
  const p=JET_SKI_GATES[gate];
  focusBeam.position.set(p.x,SEA_SURFACE+jetSkiWaterSample(p,time).height,p.z);
  guideRing.scale.setScalar(1+.09*Math.sin(time*3));
  column.scale.y=.92+.08*Math.sin(time*2.2);
 }
 const activeSki=playerCraft.group;
 const opponents=[buildCraft("#e96c48").group,buildCraft("#39bdc5").group];
 opponents.forEach(g=>{g.visible=false;});
 activeSki.visible=false;
 const wakeMaterial=new THREE.MeshBasicMaterial({
  color:"#e3ffff",transparent:true,opacity:.58,depthWrite:false,
  side:THREE.DoubleSide,
 });
 const wake=new THREE.Mesh(new THREE.RingGeometry(.7,1.04,24,1,Math.PI*.12,Math.PI*1.76),wakeMaterial);
 wake.rotation.x=-Math.PI/2;
 wake.position.y=SEA_SURFACE+.055;
 wake.visible=false;root.add(wake);
 // Bounded pooled foam strips, two arms per wake sample. One draw call,
 // rather than allocating a new mesh for every spray/foam fragment.
 const wakeFoam=new THREE.MeshBasicMaterial({
  color:"#eaffff",transparent:true,opacity:.66,depthWrite:false,
  // Instance colors are provided by InstancedMesh.setColorAt. PlaneGeometry
  // does not have a vertex-color attribute, so leave vertexColors disabled.
  side:THREE.DoubleSide,
 });
 const foamGeo=new THREE.PlaneGeometry(.85,2);
 foamGeo.rotateX(-Math.PI/2);
 const trail=new THREE.InstancedMesh(foamGeo,wakeFoam,80);
 trail.count=0;trail.frustumCulled=false;
 trail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 trail.visible=false;root.add(trail);
 const dummy=new THREE.Object3D();
 const tint=new THREE.Color();
 function updateWakeTrail(points:readonly JetSkiWakePoint[],time:number){
  let used=0;
  const maxAge=1.9;
  for(const point of points){
   const life=Math.max(0,1-point.age/maxAge);
   if(life<=0||point.speed<2||used+2>trail.instanceMatrix.count)continue;
   const forwardX=Math.sin(point.heading),forwardZ=Math.cos(point.heading);
   const sideX=forwardZ,sideZ=-forwardX;
   const separation=.45+point.age*.85;
   const swell=jetSkiWaterSample({x:point.x,z:point.z},time).height;
   for(const side of [-1,1]){
    dummy.position.set(point.x+sideX*side*separation,
     SEA_SURFACE+.09+swell,point.z+sideZ*side*separation);
    dummy.rotation.set(0,point.heading,0);
    const width=(point.boosting?.9:.65)*(.45+.55*life);
    const length=(1.1+Math.min(2.6,point.speed/12))*life;
    dummy.scale.set(width,1,Math.max(.09,length));
    dummy.updateMatrix();
    trail.setMatrixAt(used,dummy.matrix);
    tint.setRGB(1,1,1).multiplyScalar(.26+.74*life);
    trail.setColorAt(used,tint);
    used++;
   }
  }
  trail.count=used;trail.visible=used>0;
  trail.instanceMatrix.needsUpdate=true;
  if(trail.instanceColor)trail.instanceColor.needsUpdate=true;
 }
 return {root,skis,updateParked,buoys,activeSki,activeHull:playerCraft.hull,
  opponents,wake,trail,focusBeam,updateWakeTrail,updateGateFocus,start:JET_SKI_START};
}
