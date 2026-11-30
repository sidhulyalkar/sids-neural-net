import * as THREE from "three/src/Three.Core.js";
import { createFishGeometry, createCaudalFinGeometry } from "./worldFaunaGeometry";
import { MARINE_SCHOOLS, sampleFish } from "@/lib/world/schools";

/** Two draw calls per coherent shoal, no new React state or per-fish meshes. */
export function createMarineSchools(kelpRoot:THREE.Group,lagoonRoot:THREE.Group) {
  const bodyGeos={anchovy:createFishGeometry("anchovy","#ffffff",false),rockfish:createFishGeometry("rockfish","#ffffff",false)};
  const finGeo=createCaudalFinGeometry();
  finGeo.setAttribute("color",new THREE.Float32BufferAttribute(new Array(finGeo.getAttribute("position").count*3).fill(1),3));
  const material=new THREE.MeshStandardMaterial({
    vertexColors:true,color:"#ffffff",roughness:0.76,metalness:0.05,side:THREE.DoubleSide,
  });
  const dummy=new THREE.Object3D();
  const groups=MARINE_SCHOOLS.map(spec=>{
    const slender=spec.id!=="lagoon-split";
    const body=new THREE.InstancedMesh(bodyGeos[slender?"anchovy":"rockfish"],material,spec.count);
    const tails=new THREE.InstancedMesh(finGeo,material,spec.count);
    body.name=`school-${spec.id}-body`;
    tails.name=`school-${spec.id}-tails`;
    body.frustumCulled=tails.frustumCulled=false; // moving matrix bounds
    const root=spec.zone==="kelp"?kelpRoot:lagoonRoot;
    root.add(body,tails);
    const base=new THREE.Color(spec.color);
    for(let i=0;i<spec.count;i++){
      const color=base.clone().multiplyScalar(0.76+0.24*((i*7)%11)/10);
      body.setColorAt(i,color);
      tails.setColorAt(i,color.clone().multiplyScalar(.78));
    }
    body.instanceColor!.needsUpdate=true;
    tails.instanceColor!.needsUpdate=true;
    return {spec,body,tails,root,slender};
  });
  let last=-Infinity;
  const update=(time:number,reduceMotion=false)=>{
    if(time-last<0.075 && !reduceMotion)return;
    last=time;
    for(const {spec,body,tails,root,slender} of groups){
      if(!root.visible)continue;
      for(let i=0;i<spec.count;i++){
        const fish=sampleFish(spec,i,reduceMotion?0:time);
        dummy.position.set(fish.x,fish.y,fish.z);
        dummy.rotation.set(0,fish.yaw,0);
        dummy.scale.setScalar(fish.size*1.4);
        dummy.updateMatrix();
        body.setMatrixAt(i,dummy.matrix);
        const backward={x:-Math.sin(fish.yaw),z:-Math.cos(fish.yaw)};
        dummy.position.set(fish.x+backward.x*fish.size*1.4*(slender?1.12:.86),
          fish.y,fish.z+backward.z*fish.size*1.4*(slender?1.12:.86));
        dummy.rotation.set(0,fish.yaw+Math.sin((reduceMotion?0:time)*4+i)*0.12,0);
        dummy.scale.set(fish.size*1.4,fish.size*1.4*(slender?.28:.38),fish.size*.63);
        dummy.updateMatrix();
        tails.setMatrixAt(i,dummy.matrix);
      }
      body.instanceMatrix.needsUpdate=true;
      tails.instanceMatrix.needsUpdate=true;
    }
  };
  // Populate matrices at construction for stable context recovery.
  for(const g of groups) {
    const wasVisible=g.root.visible;
    g.root.visible=true;
    update(0,true);
    g.root.visible=wasVisible;
  }
  return {
    update,
    count:MARINE_SCHOOLS.reduce((a,g)=>a+g.count,0),
    dispose(){
      for(const {body,tails,root} of groups)root.remove(body,tails);
      for(const {body,tails} of groups){body.dispose();tails.dispose();}
      Object.values(bodyGeos).forEach(g=>g.dispose());finGeo.dispose();material.dispose();
    },
  };
}
