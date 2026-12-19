import * as THREE from 'three/src/Three.Core.js';
import {GROVE_HALFPIPE as H,HALFPIPE_LIP,HALFPIPE_EDGE,groveHalfpipeSurface,halfpipeProfile} from '@/lib/world/groveHalfpipe';
import {worldFloorHeight} from '@/lib/world/model';
import {halfpipeCopingProfiles} from '@/lib/world/scooter/railProfiles';

export function createGroveHalfpipe(scene:THREE.Scene){
 const root=new THREE.Group();root.name='Beach timber halfpipe';scene.add(root);
 const wood=new THREE.MeshStandardMaterial({color:'#bf8a57',roughness:.84,side:THREE.DoubleSide});
 const framing=new THREE.MeshStandardMaterial({color:'#684936',roughness:.9});
 const coping=new THREE.MeshStandardMaterial({color:'#c6d0cd',metalness:.65,roughness:.3});
 const geos:THREE.BufferGeometry[]=[];
 const positions:number[]=[],indices:number[]=[];
 function patch(x0:number,x1:number,z0:number,z1:number,nx:number,nz:number){
  const base=positions.length/3;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;
   positions.push(x,groveHalfpipeSurface({x,z})??worldFloorHeight(x,z),z);
   if(i<nx&&j<nz){const a=base+j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;indices.push(a,c,b,b,c,d);}
  }
 }
 // Split at tangent/crest boundaries, so no triangles shortcut the flat or deck.
 const breaks=[-HALFPIPE_EDGE,-HALFPIPE_LIP,-H.flatHalf,H.flatHalf,HALFPIPE_LIP,HALFPIPE_EDGE];
 for(let i=0;i<breaks.length-1;i++)patch(H.center.x+breaks[i],H.center.x+breaks[i+1],H.center.z-H.halfWidth,H.center.z+H.halfWidth,64,8);
 patch(H.center.x+HALFPIPE_EDGE,H.center.x+HALFPIPE_EDGE+H.accessLength,H.center.z-H.accessHalfWidth,H.center.z+H.accessHalfWidth,32,8);
 const surface=new THREE.BufferGeometry();surface.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));surface.setIndex(indices);surface.computeVertexNormals();geos.push(surface);
 const mesh=new THREE.Mesh(surface,wood);mesh.name='halfpipe-riding-surface';mesh.receiveShadow=true;root.add(mesh);
 // Exposed end fascia closes the underside of each transition, so the tall
 // ramp reads as a built structure rather than a floating curved sheet.
 const fascia:number[]=[],fi:number[]=[];
 for(const side of [-1,1])for(let i=0;i<=160;i++){
  const x=-HALFPIPE_EDGE+2*HALFPIPE_EDGE*i/160,z=H.center.z+side*H.halfWidth;
  const a=fascia.length/3;
  fascia.push(H.center.x+x,worldFloorHeight(H.center.x+x,z),z,
   H.center.x+x,H.baseY+halfpipeProfile(x)-.015,z);
  if(i<160)fi.push(a,a+1,a+2,a+1,a+3,a+2);
 }
 const skirtGeo=new THREE.BufferGeometry();skirtGeo.setAttribute('position',new THREE.Float32BufferAttribute(fascia,3));skirtGeo.setIndex(fi);skirtGeo.computeVertexNormals();geos.push(skirtGeo);
 const skirtMat=new THREE.MeshStandardMaterial({color:'#77533d',roughness:.9,side:THREE.DoubleSide});
 const skirt=new THREE.Mesh(skirtGeo,skirtMat);skirt.name='halfpipe-end-fascia';root.add(skirt);
 const cylinder=new THREE.CylinderGeometry(1,1,1,8);geos.push(cylinder);
 const beams:{a:THREE.Vector3;b:THREE.Vector3;r:number}[]=[],rails:typeof beams=[];
 const v=(x:number,y:number,z:number)=>new THREE.Vector3(H.center.x+x,y,H.center.z+z);
 for(const c of halfpipeCopingProfiles())rails.push({a:new THREE.Vector3(c.a.x,c.a.y,c.a.z),b:new THREE.Vector3(c.b.x,c.b.y,c.b.z),r:c.radius});
 for(const side of [-1,1]){
  const lip=side*HALFPIPE_LIP,back=side*HALFPIPE_EDGE,top=H.baseY+H.height;
  // Deck backing railings, supporting posts and cross braces stay behind coping.
  for(const z of Array.from({length:7},(_,i)=>-H.halfWidth+i*H.halfWidth/3).filter(z=>side<0||Math.abs(z)>H.accessHalfWidth+.05)){
   const foot=worldFloorHeight(H.center.x+back,H.center.z+z);
   beams.push({a:v(back,foot,z),b:v(back,top+1,z),r:.075});
   beams.push({a:v(lip,foot,z),b:v(lip,top-.08,z),r:.07});
  }
  for(const y of [top+.45,top+1]){
   if(side<0)beams.push({a:v(back,y,-H.halfWidth),b:v(back,y,H.halfWidth),r:.055});
   else for(const sign of [-1,1])beams.push({a:v(back,y,sign*(H.accessHalfWidth+.05)),b:v(back,y,sign*H.halfWidth),r:.055});
  }
  for(const z of [-H.halfWidth,H.halfWidth]){
   beams.push({a:v(lip,top-.18,z),b:v(back,top-.18,z),r:.1});
   beams.push({a:v(lip,top+.9,z),b:v(back,top+.9,z),r:.055});
   beams.push({a:v(back,H.baseY,z),b:v(lip,top-.2,z),r:.065});
  }
 }
 for(const sign of [-1,1]){
  const z=sign*H.halfWidth;
  beams.push({a:v(-H.flatHalf,H.baseY+.9,z),b:v(H.flatHalf,H.baseY+.9,z),r:.055});
 }
 for(const sign of [-1,1])for(let i=0;i<12;i++){
  const x0=HALFPIPE_EDGE+i*.5,x1=x0+.5,z=sign*H.accessHalfWidth;
  const y0=groveHalfpipeSurface({x:H.center.x+x0,z:H.center.z+z})!;
  const y1=groveHalfpipeSurface({x:H.center.x+x1,z:H.center.z+z})!;
  beams.push({a:v(x0,y0+.9,z),b:v(x1,y1+.9,z),r:.045});
  if(i%2===0)beams.push({a:v(x0,y0,z),b:v(x0,y0+.9,z),r:.05});
 }
 // Thin transverse joints give the wide timber surface a readable scale.
 for(let x=-HALFPIPE_LIP+.12;x<HALFPIPE_LIP;x+=.32){
  const y=H.baseY+halfpipeProfile(x)+.008;
  beams.push({a:v(x,y,-H.halfWidth),b:v(x,y,H.halfWidth),r:.008});
 }
 function pool(parts:typeof beams,mat:THREE.Material,name:string){
  const m=new THREE.InstancedMesh(cylinder,mat,parts.length),d=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);
  parts.forEach((p,i)=>{const axis=p.b.clone().sub(p.a);d.position.copy(p.a).add(p.b).multiplyScalar(.5);d.scale.set(p.r,axis.length(),p.r);d.quaternion.setFromUnitVectors(up,axis.normalize());d.updateMatrix();m.setMatrixAt(i,d.matrix);});
  m.name=name;m.computeBoundingSphere();root.add(m);
 }
 pool(beams,framing,'halfpipe-timber-frame');pool(rails,coping,'halfpipe-coping');
 return {root,dispose(){scene.remove(root);root.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});geos.forEach(g=>g.dispose());[wood,framing,coping,skirtMat].forEach(m=>m.dispose());}};
}
