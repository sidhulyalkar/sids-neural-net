import * as THREE from "three/src/Three.Core.js";
import {COASTAL_RAY_COUNT,coastalRaySample} from "@/lib/world/coastalRays";
import {GeometryBatch} from "./worldGeometry";

/** Surface-visible mantas share rigid geometry by color, with spatially separate
 * coastal cohorts so frustum culling does not submit both sides of the island.
 * Borrowed input geometries remain owned by the world renderer. */
export function createCoastalRayVisual(scene:THREE.Scene,wing:THREE.BufferGeometry,body:THREE.BufferGeometry,cylinder:THREE.BufferGeometry,cone:THREE.BufferGeometry){
 const root=new THREE.Group();root.name="shore-visible-mantas";scene.add(root);
 const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.88});
 const geometries:THREE.BufferGeometry[]=[],batches:{mesh:THREE.InstancedMesh;ids:number[]}[]=[];
 const v=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
 for(const color of ["#243e49","#344e58"]){
  const b=new GeometryBatch();
  b.add(wing,color,v(0,0,0),v(2.25,1.55,1),new THREE.Euler(Math.PI/2,0,0));
  b.add(body,color,v(0,.045,.12),v(.4,.12,.68));
  b.add(cylinder,color,v(0,0,-1.325),v(.04,1.55,.04),new THREE.Euler(-Math.PI/2,0,0));
  for(const side of [-1,1])b.add(cone,"#485b62",v(side*.3,.02,.72),v(.16,.34,.14),new THREE.Euler(-Math.PI/2,0,0));
  const geometry=b.finish();geometries.push(geometry);
  const parity=color==="#243e49"?0:1;
  for(const east of [true,false]){
   const ids=Array.from({length:COASTAL_RAY_COUNT},(_,i)=>i).filter(i=>i%2===parity&&(i<3)===east);
   if(!ids.length)continue;
   const mesh=new THREE.InstancedMesh(geometry,material,ids.length);
   mesh.name=(east?"northeast":"skate-coast")+"-manta-"+parity;
   mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.castShadow=true;mesh.receiveShadow=true;
   root.add(mesh);batches.push({mesh,ids});
  }
 }
 const dummy=new THREE.Object3D();let last=NaN;
 function update(time:number,visible=true){
  root.visible=visible;
  if(!visible||time===last)return;
  last=time;
  for(const {mesh,ids} of batches){
   ids.forEach((id,i)=>{
    const p=coastalRaySample(id,time);
    dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,p.yaw,p.bank);
    dummy.scale.setScalar(id%2?.78:1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   });
   mesh.instanceMatrix.needsUpdate=true;
   mesh.computeBoundingSphere();
  }
 }
 update(0);
 return {root,count:COASTAL_RAY_COUNT,draws:batches.length,update,dispose(){
  root.removeFromParent();for(const {mesh} of batches)mesh.dispose();
  for(const g of geometries)g.dispose();material.dispose();
 }};
}
